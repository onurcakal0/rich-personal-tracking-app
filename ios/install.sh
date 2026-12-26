#!/bin/zsh
# Builds Rich and puts it on the connected iPhone. Also renews it: a free Apple ID signs for 7 days only.
set -e
cd "${0:A:h}/.."
TEAM=$(grep -oE 'DEVELOPMENT_TEAM = [A-Z0-9]{10}' ios/Rich.xcodeproj/project.pbxproj | head -1 | awk '{print $3}')
[[ -z $TEAM ]] && { echo "Önce ios/Rich.xcodeproj > Signing & Capabilities > Team kısmında kendini seç."; exit 1; }
# Newer Xcode lists simulators here too; only a real iPhone will do.
LIST=$(mktemp); xcrun devicectl list devices --json-output "$LIST" >/dev/null 2>&1 || true
PHONE=$(python3 - "$LIST" <<'P'
import json, sys
try: ds = json.load(open(sys.argv[1]))["result"]["devices"]
except Exception: ds = []
for d in ds:
    h = d.get("hardwareProperties", {}); c = d.get("connectionProperties", {})
    if h.get("reality") == "physical" and h.get("platform") == "iOS" and c.get("tunnelState") != "unavailable":
        print(h.get("udid") or d["identifier"]); break
P
)
[[ -z $PHONE ]] && { echo "iPhone bulunamadı. Kabloyla bağla, kilidini aç, “Bu bilgisayara güven” de."; exit 1; }
npm run build >/dev/null; rm -rf ios/web; cp -R dist ios/web
xcodebuild -project ios/Rich.xcodeproj -scheme Rich -configuration Release -destination "id=$PHONE" -derivedDataPath "$TMPDIR/rich-ios" -allowProvisioningUpdates -allowProvisioningDeviceRegistration DEVELOPMENT_TEAM=$TEAM -quiet build
xcrun devicectl device install app --device "$PHONE" "$TMPDIR/rich-ios/Build/Products/Release-iphoneos/Rich.app"
echo "Rich telefonunda."
