#!/bin/zsh
# Packs dist/ into a double-clickable Rich.app next to package.json.
set -e
# Command Line Tools are enough here; the full Xcode is only needed for the iPhone build.
[[ -d /Library/Developer/CommandLineTools ]] && export DEVELOPER_DIR=/Library/Developer/CommandLineTools
cd "${0:A:h}/.."
# Built and signed in a temp folder: Desktop sync can tag files and break codesign.
OUT=$PWD/Rich.app; B=$(mktemp -d); APP=$B/Rich.app
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources" "$B/icon.iconset"
cp -R dist "$APP/Contents/Resources/web"
# UNIVERSAL=1 builds for Apple silicon and Intel; otherwise only for this Mac.
ARCHS=($(uname -m)); [[ -n $UNIVERSAL ]] && ARCHS=(arm64 x86_64)
for a in $ARCHS; do swiftc -O -target $a-apple-macos13.3 -framework Security -framework Network -o "$B/Rich-$a" mac/main.swift mac/spotify.swift native/*.swift -framework Cocoa -framework WebKit; done
lipo -create $B/Rich-* -output "$APP/Contents/MacOS/Rich"
swift mac/icon.swift public/icon.svg "$B/icon.png"
for s in 16 32 128 256 512; do
  sips -z $s $s "$B/icon.png" --out "$B/icon.iconset/icon_${s}x${s}.png" >/dev/null
  sips -z $((s*2)) $((s*2)) "$B/icon.png" --out "$B/icon.iconset/icon_${s}x${s}@2x.png" >/dev/null
done
iconutil -c icns "$B/icon.iconset" -o "$APP/Contents/Resources/icon.icns"
cat > "$APP/Contents/Info.plist" <<P
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleName</key><string>Rich</string><key>CFBundleIdentifier</key><string>local.rich.app</string><key>CFBundleExecutable</key><string>Rich</string>
<key>CFBundleIconFile</key><string>icon</string><key>CFBundlePackageType</key><string>APPL</string><key>CFBundleShortVersionString</key><string>1.0</string>
<key>LSMinimumSystemVersion</key><string>13.3</string><key>NSHighResolutionCapable</key><true/><key>CFBundleDevelopmentRegion</key><string>tr</string>
<key>NSMicrophoneUsageDescription</key><string>Sesle not eklemek için.</string><key>NSLocalNetworkUsageDescription</key><string>iPhone’undaki Rich ile aynı Wi-Fi üzerinden eşitlemek için.</string><key>NSBonjourServices</key><array><string>_richsync._tcp</string></array><key>NSAppleEventsUsageDescription</key><string>Spotify’da çalan şarkıyı göstermek ve değiştirmek için.</string><key>NSSpeechRecognitionUsageDescription</key><string>Söylediklerini yazıya çevirmek için.</string>
</dict></plist>
P
xattr -cr "$APP"
codesign --force --deep -s - "$APP"
rm -rf "$OUT"; ditto --noextattr "$APP" "$OUT"; rm -rf "$B"
echo "Hazır: $OUT"
