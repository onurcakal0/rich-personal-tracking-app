/* key: name | generator muscle | primary ; secondary | equipment | level 1-3 | movement | cue */
export type Mus = 'chest' | 'lats' | 'traps' | 'fdelt' | 'sdelt' | 'rdelt' | 'biceps' | 'triceps' | 'forearm' | 'abs' | 'obliques' | 'lowback' | 'quads' | 'hams' | 'glutes' | 'calves' | 'adductors'
export const MUS: Record<Mus, string> = { chest: 'Göğüs', lats: 'Kanat', traps: 'Trapez', fdelt: 'Ön omuz', sdelt: 'Yan omuz', rdelt: 'Arka omuz', biceps: 'Ön kol', triceps: 'Arka kol', forearm: 'Bilek', abs: 'Karın', obliques: 'Yan karın', lowback: 'Bel', quads: 'Ön bacak', hams: 'Arka bacak', glutes: 'Kalça', calves: 'Baldır', adductors: 'İç bacak' }
export type Cat = 'Kuvvet' | 'Kardiyo' | 'Esneme' | 'Sıçrama'
export const EQ: Record<string, string> = { B: 'Barbell', D: 'Dambıl', M: 'Makine', C: 'Kablo', V: 'Vücut ağırlığı', K: 'Kettlebell', L: 'Lastik', P: 'Barfiks barı', T: 'Diğer' }
export type Ex = { n: string; m: string; pri: Mus[]; sec: Mus[]; eq: string; lv: 1 | 2 | 3; mv: string; tip: string; cat: Cat }
const KUVVET = `Bench press|Göğüs|chest;triceps,fdelt|B|2|bench|Bar göğsün altına insin, kürekler sıkı kalsın.
Incline bench press|Göğüs|chest;fdelt,triceps|B|2|bench|Sehpa 30 derece olsun, dikleştikçe yük omuza kayar.
Decline bench press|Göğüs|chest;triceps|B|2|bench|Bar alt göğse insin, boyna değil.
Incline dumbbell press|Göğüs|chest;fdelt,triceps|D|1|bench|Üstte dambılları çarpma, gerginliği koru.
Dumbbell bench press|Göğüs|chest;triceps,fdelt|D|1|bench|Altta bir saniye esne, sonra it.
Dumbbell floor press|Göğüs|chest;triceps|D|1|floorp|Dirsek yere değince dur, sonra it.
Dar tutuş bench press|Arka kol|triceps;chest,fdelt|B|2|bench|Eller omuz genişliğinde, daha dar bileği yorar.
Cable fly|Göğüs|chest;fdelt|C|1|fly|Kucaklar gibi kapat, dirsek açısı değişmesin.
Dumbbell fly|Göğüs|chest;fdelt|D|2|fly|Hafif çalış, omuz hizasının altına inme.
Pec deck|Göğüs|chest;fdelt|M|1|fly|Ortada bir saniye sık.
Chest press makinesi|Göğüs|chest;triceps,fdelt|M|1|bench|Kulplar meme hizasında olsun.
Şınav|Göğüs|chest;triceps,fdelt,abs|V|1|push|Baştan topuğa tek çizgi kal.
Geniş şınav|Göğüs|chest;fdelt|V|1|push|Eller omuzdan bir karış dışarıda.
Decline şınav|Göğüs|chest;fdelt,triceps|V|2|push|Ayaklar yüksekte, bel çökmesin.
Diz üstü şınav|Göğüs|chest;triceps|V|1|push|Kalçayı geride bırakma.
Okçu şınavı|Göğüs|chest;triceps,abs|V|3|push|Bir kol düz uzasın, diğeri çalışsın.
Göğüs dips|Göğüs|chest;triceps,fdelt|V|3|dip|Öne eğil, dirsekler hafif açılsın.
Landmine press|Omuz|fdelt;chest,triceps|B|2|ohp|Barı öne ve yukarı it, bele yaslanma.
Lat pulldown|Sırt|lats;biceps,rdelt|C|1|pulld|Barı köprücük kemiğine çek, dirsekleri cebe sok.
Ters tutuş lat pulldown|Sırt|lats;biceps|C|1|pulld|Avuçlar sana baksın, dirsek gövdeye yakın.
Barfiks|Sırt|lats;biceps,traps|P|3|pull|Önce kürekleri indir, sonra kendini çek.
Lastik destekli barfiks|Sırt|lats;biceps|P|1|pull|Lastik azaldıkça gerçek barfikse yaklaşırsın.
Negatif barfiks|Sırt|lats;biceps|P|2|pull|Yukarı zıpla, 5 saniyede in.
Chin-up|Ön kol|biceps;lats|P|2|pull|Avuçlar sana, çene barı geçsin.
Barbell row|Sırt|lats;traps,rdelt,biceps|B|2|row|Gövde 45 derece, barı göbeğe çek.
Pendlay row|Sırt|lats;traps,lowback|B|3|row|Her tekrar yerden başlasın.
T-bar row|Sırt|lats;traps,biceps|B|2|row|Göğsü dik tut, sallanma.
Tek kol dumbbell row|Sırt|lats;biceps,rdelt|D|1|row|Dirseği kalçaya doğru çek.
Chest supported row|Sırt|lats;rdelt,traps|D|1|row|Göğüs sehpada, bel dinlenir.
Seated cable row|Sırt|lats;biceps,traps|C|1|srow|Gövdeyi sallamadan çek, bir saniye sık.
Straight arm pulldown|Sırt|lats;triceps|C|1|pushd|Kollar düz, hareket omuzdan gelsin.
Dumbbell pullover|Sırt|lats;chest|D|2|pullo|Dirsek hafif kırık, kaburga açılmasın.
Ters şınav (masa altı row)|Sırt|lats;biceps,rdelt|V|1|irow|Gövde düz, göğsü bara değdir.
Superman|Sırt|lowback;glutes|V|1|cobra|Boynu uzat, iki saniye bekle.
Back extension|Sırt|lowback;glutes,hams|M|1|hinge|Düz çizgide dur, geriye kırılma.
Deadlift|Kalça|hams;lowback,glutes,traps|B|3|dead|Bar bacağa sürtünsün, bel düz kalsın.
Sumo deadlift|Kalça|glutes;adductors,quads,lowback|B|3|dead|Dizler ayak ucuna baksın.
Trap bar deadlift|Kalça|quads;glutes,hams,traps|B|2|dead|Yeni başlayan için en dostça deadlift.
Rack pull|Sırt|traps;lowback,glutes|B|2|dead|Bar diz hizasından başlar.
Shrug|Sırt|traps;forearm|D|1|shrug|Omzu kulağa kaldır, döndürme.
Barbell shrug|Sırt|traps;forearm|B|1|shrug|Üstte bir saniye tut.
Overhead press|Omuz|fdelt;sdelt,triceps|B|2|ohp|Kalçayı sık, başı barın altından geçir.
Dumbbell shoulder press|Omuz|fdelt;sdelt,triceps|D|1|ohp|Dirsekler gövdenin biraz önünde.
Arnold press|Omuz|fdelt;sdelt,triceps|D|2|ohp|Avuçlar sana başlar, iterken döner.
Push press|Omuz|fdelt;triceps,quads|B|3|ohp|Dizden kısa bir yaylanma ver.
Omuz press makinesi|Omuz|fdelt;triceps|M|1|ohp|Sırt pedden ayrılmasın.
Lateral raise|Omuz|sdelt;traps|D|1|raise|Serçe parmak hafif yukarı, omuz hizasında dur.
Cable lateral raise|Omuz|sdelt;|C|1|raise|Kablo arkadan geçerse gerginlik artar.
Front raise|Omuz|fdelt;|D|1|raise|Göz hizası yeter.
Rear delt fly|Omuz|rdelt;traps|D|1|row|Ağırlığı değil dirsekleri aç.
Reverse pec deck|Omuz|rdelt;traps|M|1|facep|Kürekleri sıkıştırmadan aç.
Face pull|Omuz|rdelt;traps|C|1|facep|İpi alnına çek, dirsek yüksekte.
Upright row|Omuz|sdelt;traps|B|2|curl|Dirsek omuz hizasını geçmesin.
Pike şınav|Omuz|fdelt;triceps|V|2|pike|Kalça yukarıda, baş yere yaklaşsın.
Duvarda amuda şınav|Omuz|fdelt;triceps|V|3|pike|Önce duvarda 30 saniye durabil.
Omuz dokunuşlu plank|Omuz|abs;fdelt|V|1|plank|Kalça sallanmasın, yavaş dokun.
Barbell curl|Ön kol|biceps;forearm|B|1|curl|Dirsek yerinde kalsın.
EZ bar curl|Ön kol|biceps;forearm|B|1|curl|Bileğe daha yumuşak.
Dumbbell curl|Ön kol|biceps;forearm|D|1|curl|Kaldırırken bileği dışa çevir.
Hammer curl|Ön kol|biceps;forearm|D|1|curl|Avuçlar birbirine baksın.
Incline curl|Ön kol|biceps;|D|2|curl|Kol geride, tam esneme var.
Preacher curl|Ön kol|biceps;|M|1|curl|Altta kolu birden bırakma.
Concentration curl|Ön kol|biceps;|D|1|curl|Dirsek uyluğa yaslı.
Cable curl|Ön kol|biceps;forearm|C|1|curl|Gerginlik baştan sona aynı.
Triceps pushdown|Arka kol|triceps;|C|1|pushd|Altta ipi iki yana aç.
Overhead triceps extension|Arka kol|triceps;|D|1|ohtri|Dirsekler kulağın yanında.
Skull crusher|Arka kol|triceps;|B|2|skull|Barı alnın arkasına indir.
Triceps kickback|Arka kol|triceps;|D|1|row|Üst kol yere paralel kalsın.
Sandalyede dips|Arka kol|triceps;fdelt|V|1|bdip|Kalça sandalyeye yakın insin.
Paralel dips|Arka kol|triceps;chest|V|2|dip|Gövde dik, dirsek geride.
Elmas şınav|Arka kol|triceps;chest|V|2|push|Baş ve işaret parmakları birleşsin.
Wrist curl|Ön kol|forearm;|D|1|curl|Küçük ve yavaş hareket.
Farmer’s walk|Sırt|forearm;traps,abs|D|1|walk|Kısa adım, dik gövde.
Dead hang|Sırt|forearm;lats|P|1|hang|Omuzları kulaktan uzak tut.
Squat|Bacak|quads;glutes,lowback|B|2|squat|Diz ayak ucunu izlesin, topuk yerde.
Front squat|Bacak|quads;abs,glutes|B|3|squat|Dirsekler yukarı, gövde dik.
Box squat|Bacak|glutes;quads,hams|B|2|squat|Kutuya otur, gevşeme.
Hack squat|Bacak|quads;glutes|M|1|squat|Ayak aşağıda olursa ön bacak artar.
Leg press|Bacak|quads;glutes,hams|M|1|legp|Bel pedden kalkmadan önce dur.
Goblet squat|Bacak|quads;glutes,abs|D|1|gsquat|Dirsekler dizlerin içine insin.
Vücut ağırlığı squat|Bacak|quads;glutes|V|1|gsquat|Üç saniyede in, bir saniyede kalk.
Pistol squat|Bacak|quads;glutes,abs|V|3|gsquat|Önce bir kutuya oturarak çalış.
Duvarda oturuş|Bacak|quads;|V|1|wall|Dizler 90 derece, nefes tutma.
Bulgarian split squat|Bacak|quads;glutes,hams|D|2|lunge|Yükün çoğu ön topukta.
Yürüyen lunge|Bacak|quads;glutes,hams|D|1|lunge|Adım uzadıkça kalça çalışır.
Geri lunge|Bacak|glutes;quads|D|1|lunge|Dize en nazik lunge budur.
Yan lunge|Bacak|adductors;glutes,quads|V|1|lunge|Diğer bacak düz kalsın.
Step-up|Bacak|quads;glutes|D|1|step|Arka ayakla itme.
Leg extension|Bacak|quads;|M|1|legext|Üstte bir saniye sık.
Leg curl|Bacak|hams;calves|M|1|legcurl|Kalça pedden kalkmasın.
Nordic curl|Bacak|hams;glutes|V|3|nordic|İnişi olabildiğince yavaşlat.
Adductor makinesi|Bacak|adductors;|M|1|legext|Açarken iki saniye say.
Calf raise|Bacak|calves;|D|1|calf|Altta topuğu tam indir.
Oturarak calf raise|Bacak|calves;|M|1|calf|Diz kırıkken alt baldır çalışır.
Romanian deadlift|Kalça|hams;glutes,lowback|B|2|hinge|Kalçayı geriye it, diz hafif kırık.
Dumbbell Romanian deadlift|Kalça|hams;glutes|D|1|hinge|Dambıllar bacak boyunca insin.
Tek bacak Romanian deadlift|Kalça|hams;glutes,abs|D|2|hinge|Kalça yere paralel kalsın.
Good morning|Kalça|hams;lowback,glutes|B|3|gm|Boş barla başla.
Hip thrust|Kalça|glutes;hams|B|1|thrust|Üstte kaburgayı kapat, beli bükme.
Glute bridge|Kalça|glutes;hams|V|1|thrust|Topuktan it, iki saniye sık.
Tek bacak glute bridge|Kalça|glutes;hams,abs|V|2|thrust|Kalça iki yana kaymasın.
Cable kickback|Kalça|glutes;hams|C|1|kick|Küçük hareket, bel sabit.
Kettlebell swing|Kalça|glutes;hams,lowback|K|2|swing|Güç kalçadan gelir, kol ip gibidir.
Turkish get-up|Karın|abs;fdelt,glutes|K|3|ohp|Göz sürekli ağırlıkta.
Plank|Karın|abs;obliques|V|1|plank|Kuyruk sokumunu içeri al.
Yan plank|Karın|obliques;abs|V|1|plank|Kalça düşmesin.
RKC plank|Karın|abs;glutes|V|2|plank|Her şeyi 10 saniye sonuna kadar sık.
Crunch|Karın|abs;|V|1|crunch|Boynu elle çekme.
Bicycle crunch|Karın|obliques;abs|V|1|crunch|Dirsek değil omuz dönsün.
Cable crunch|Karın|abs;|C|1|crunch|Kalça sabit, gövdeyi kıvır.
Hanging leg raise|Karın|abs;obliques|P|3|legr|Sallanma, leğeni kıvır.
Asılı diz çekme|Karın|abs;|P|2|legr|Dizleri göğse yaklaştır.
Yatarak bacak kaldırma|Karın|abs;|V|1|lyleg|Bel yerden kalkarsa daha az indir.
Dead bug|Karın|abs;obliques|V|1|lyleg|Bel yere yapışık kalsın.
Hollow hold|Karın|abs;|V|2|lyleg|Omuz ve ayak yerden bir karış.
Russian twist|Karın|obliques;abs|V|1|crunch|Gövde dönsün, kollar değil.
Ab wheel|Karın|abs;lats|T|3|wheel|Bel çökmeden dönebildiğin kadar aç.
Pallof press|Karın|obliques;abs|C|1|facep|Kablonun seni çevirmesine izin verme.
Mountain climber|Karın|abs;quads,fdelt|V|1|climb|Kalça alçak, adım hızlı.
Bird dog|Karın|lowback;glutes,abs|V|1|bird|Bir bardak su taşır gibi yavaş.
Clean|Kalça|hams;traps,quads,glutes|B|3|dead|Önce çek, sonra altına gir.
Power snatch|Kalça|hams;traps,fdelt|B|3|ohp|Boş barla teknik öğren.
Thruster|Bacak|quads;fdelt,glutes|B|2|squat|Kalkışın hızını itişe aktar.
Kettlebell goblet lunge|Bacak|quads;glutes|K|1|lunge|Ağırlık göğse yakın.
Kettlebell high pull|Omuz|traps;glutes,sdelt|K|2|swing|Dirsek yüksekte.
Lastik row|Sırt|lats;biceps|L|1|srow|Lastiği kapıya bağla, yavaş bırak.
Lastik pull apart|Omuz|rdelt;traps|L|1|facep|Günde 50 tekrar duruşa iyi gelir.
Lastik göğüs itiş|Göğüs|chest;triceps|L|1|ohp|Lastik kürek hizasından geçsin.`
const KARDIYO = `Koşu bandı (tempolu)|Kardiyo|quads;calves,hams|M|1|run|Konuşabildiğin hız doğru hızdır.
Eğimli yürüyüş|Kardiyo|glutes;calves,hams|M|1|walk|Eğim %10-12, tutunma.
Koşu|Kardiyo|quads;calves,hams|V|1|run|Adımı kısalt, sıklaştır.
İnterval koşu|Kardiyo|quads;hams,calves|V|2|run|1 dakika hızlı, 2 dakika yavaş.
Sprint|Kardiyo|hams;glutes,quads,calves|V|3|run|Tam ısınmadan yapma.
Merdiven tırmanma|Kardiyo|glutes;quads,calves|M|1|step|Tırabzana yaslanma.
Kürek makinesi|Kardiyo|lats;quads,hams,biceps|M|2|rower|Önce bacak, sonra gövde, en son kol.
Bisiklet|Kardiyo|quads;calves,glutes|M|1|bike|Sele kalça kemiği hizasında.
Assault bike|Kardiyo|quads;fdelt,lats|M|2|bike|20 saniye tam güç, 100 saniye rahat.
Eliptik|Kardiyo|quads;glutes|M|1|walk|Dizi yormayan seçenek.
Yüzme|Kardiyo|lats;fdelt,abs|T|2|swim|Nefesi suya ver, dışarıda yalnız al.
Yürüyüş|Kardiyo|calves;glutes|V|1|walk|Yemekten sonra 10 dakika bile işe yarar.
Boks (torba)|Kardiyo|fdelt;obliques,triceps|T|2|box|Güç ayaktan gelir.
Savaş halatı|Kardiyo|fdelt;abs,forearm|T|2|box|Kalça alçak, dalga kesintisiz.
İp atlama|Kardiyo|calves;quads,forearm|T|1|hop|Bilekle çevir, alçak zıpla.
Bear crawl|Kardiyo|abs;fdelt,quads|V|2|climb|Dizler yerden bir karış.`
const SICRAMA = `Burpee|Kardiyo|quads;chest,abs|V|2|burpee|Yorulunca zıplamayı değil şınavı bırak.
Jumping jack|Kardiyo|calves;sdelt|V|1|hop|Isınma için bir dakika yeter.
Squat jump|Bacak|quads;glutes,calves|V|2|jump|Yumuşak in, ses çıkmasın.
Box jump|Bacak|quads;glutes,calves|T|2|jump|Kutudan zıplayarak değil adımla in.
Zıplayarak lunge|Bacak|quads;glutes|V|3|lunge|Havada bacak değiştir.
Uzun atlama|Bacak|glutes;quads,hams|V|2|jump|Kolları geriden savur.
Tuck jump|Bacak|quads;abs,calves|V|3|jump|Dizleri göğse çek.
Yan sıçrama (skater)|Bacak|glutes;adductors,quads|V|2|jump|Tek ayak üstünde dengeni bul.
Plyo şınav|Göğüs|chest;triceps|V|3|push|Eller yerden kısa bir an kalksın.
High knees|Kardiyo|quads;abs,calves|V|1|run|Dizler kalça hizasına.
Depth jump|Bacak|calves;quads,glutes|T|3|jump|Yerde kalma süren kısa olsun.
Medball slam|Karın|abs;lats,fdelt|T|1|swing|Topu yere bütün gövdenle vur.`
const ESNEME = `Ayakta öne eğilme|Bacak|hams;lowback|V|1|fold|Dizi hafif kır, 30 saniye bekle.
Oturarak öne uzanma|Bacak|hams;lowback|V|1|sfold|Sırtı yuvarlama, kalçadan uzan.
Ön bacak esnetme|Bacak|quads;|V|1|qst|Dizler yan yana, kalça önde.
Kalça fleksör esnetme|Kalça|quads;glutes|V|1|lunge|Arka kalçayı sık, öne kay.
Güvercin pozu|Kalça|glutes;adductors|V|2|sfold|Dizde acı olursa bırak.
Kelebek esnetme|Bacak|adductors;|V|1|sfold|Dirsekle dizlere bastırma.
Kobra|Karın|abs;lowback|V|1|cobra|Kalça yerde, omuz aşağıda.
Çocuk pozu|Sırt|lowback;lats|V|1|child|Kollar uzasın, alın yerde.
Kedi-inek|Sırt|lowback;abs|V|1|cat|Nefesle birlikte 10 tekrar.
Aşağı bakan köpek|Bacak|hams;calves,lats|V|1|pike|Topukları yere yaklaştır.
Göğüs kapı esnetmesi|Göğüs|chest;fdelt|V|1|raise|Dirsek omuz hizasında.
Omuz çapraz esnetme|Omuz|rdelt;|V|1|facep|Omzu kulaktan uzak tut.
Triceps esnetme|Arka kol|triceps;lats|V|1|ohtri|Dirseği başın arkasına çek.
Baldır duvar esnetmesi|Bacak|calves;|V|1|walk|Arka topuk yerde.
Dünyanın en iyi esnetmesi|Kalça|glutes;hams,obliques|V|2|lunge|Lunge, dirsek yere, sonra göğü göster.
Derin squat bekleme|Bacak|adductors;glutes,calves|V|2|gsquat|Topuk kalkarsa altına plaka koy.
Barda asılı esneme|Sırt|lats;forearm|P|1|hang|30 saniye, omurga uzar.
Boyun yana esnetme|Sırt|traps;|V|1|shrug|Eli çekmek için değil ağırlık için koy.`
const load = (raw: string, cat: Cat): Ex[] => raw.split('\n').map(l => { const [n, m, mus, eq, lv, mv, tip] = l.split('|'), [a, b] = mus.split(';'); return { n, m, pri: a.split(',').filter(Boolean) as Mus[], sec: b.split(',').filter(Boolean) as Mus[], eq, lv: +lv as 1 | 2 | 3, mv, tip, cat } })
export const LIB: Ex[] = [...load(KUVVET, 'Kuvvet'), ...load(KARDIYO, 'Kardiyo'), ...load(SICRAMA, 'Sıçrama'), ...load(ESNEME, 'Esneme')]
export const byName = new Map(LIB.map(x => [x.n, x]))

/** How-to and usual mistakes, shared by movements of the same kind. */
type G = [string[], string[]]
const press: G = [['Kürekleri geriye ve aşağıya sabitle.', 'Bilek dirseğin tam üstünde olsun.', 'İki saniyede kontrollü indir, nefes al.', 'İterken nefes ver, omzu öne kaçırma.'], ['Dirsekleri 90 derece yana açmak', 'Ağırlığı göğüste sektirmek', 'Kalçayı kaldırmak']]
const pull: G = [['Göğsü dik tut, omuzları kulaktan indir.', 'Harekete elle değil dirsekle başla.', 'Sonda bir saniye sık.', 'Kolu tam açılana kadar yavaş bırak.'], ['Gövdeyle sallanmak', 'Yarım tekrar yapmak', 'Ağırlığı birden bırakmak']]
const legs: G = [['Ayaklar omuz genişliğinde, uçlar hafif dışa.', 'Karnı sık, kalçayı geriye gönderip otur.', 'Diz ayak ucuyla aynı yöne baksın.', 'Topuktan iterek kalk.'], ['Dizlerin içe çökmesi', 'Topuğun kalkması', 'Belin yuvarlanması']]
const hinge: G = [['Dizi hafif kır, sırt düz olsun.', 'Kalçayı arkadaki duvara değdirir gibi it.', 'Arka bacakta gerginlik hissedince dur.', 'Kalçayı öne sürerek dik dur.'], ['Beli yuvarlamak', 'Hareketi squat’a çevirmek', 'Ağırlığı gövdeden uzaklaştırmak']]
const arm: G = [['Dirseği tek noktada sabitle.', 'Yalnızca ön kol hareket etsin.', 'Sonda bir saniye sık.', 'Üç saniyede geri dön.'], ['Dirseği oynatmak', 'Belden güç almak', 'İnişi atlamak']]
const core: G = [['Beli yere ya da düz çizgiye sabitle.', 'Karnı bir yumruk gelecekmiş gibi sık.', 'Kısa ve düzenli nefes al.', 'Form bozulunca bırak.'], ['Nefes tutmak', 'Belin çukurlaşması', 'Boyundan çekmek']]
const cardio: G = [['5 dakika yavaş başla.', 'Omuzları gevşek, bakışı ileride tut.', 'Nefesini adımına uydur.', 'Son 3 dakikada tempoyu düşür.'], ['İlk dakikada fazla hızlanmak', 'Isınmayı atlamak', 'Ağrıya rağmen sürdürmek']]
const jump: G = [['Dizleri ve kalçayı hafif kır.', 'Kolları geriden savurarak patla.', 'Ayak ucuyla değil tüm tabanla yumuşak in.', 'Her tekrarda dengeyi yeniden kur.'], ['Dizler kilitli inmek', 'Yorgunken yüksek tekrar', 'Sert zeminde çok hacim']]
const flex: G = [['Isınmış kasla başla.', 'Hafif gerginlikte dur, ağrıya gitme.', 'Nefes verirken biraz daha uzan.', '30 saniye kal, iki taraf için 2-3 tur yap.'], ['Yaylanmak', 'Nefesi tutmak', 'Soğuk kasla zorlamak']]
const OF: Record<string, G> = { bench: press, floorp: press, fly: press, push: press, dip: press, bdip: press, ohp: press, pike: press, pulld: pull, pull, row: pull, srow: pull, irow: pull, pullo: pull, facep: pull, shrug: pull, hang: pull, squat: legs, gsquat: legs, lunge: legs, step: legs, legp: legs, legext: legs, legcurl: legs, wall: legs, calf: legs, nordic: legs, dead: hinge, hinge, gm: hinge, swing: hinge, thrust: hinge, kick: hinge, curl: arm, pushd: arm, ohtri: arm, skull: arm, raise: arm }
export const guide = (x: Ex): G => x.cat === 'Esneme' ? flex : x.cat === 'Kardiyo' ? cardio : x.cat === 'Sıçrama' ? jump : OF[x.mv] ?? core
/** Same main muscle first, then same movement. */
export const similar = (x: Ex) => LIB.filter(y => y !== x && y.cat === x.cat && y.pri[0] === x.pri[0]).sort((a, b) => +(b.mv === x.mv) - +(a.mv === x.mv) || Math.abs(a.lv - x.lv) - Math.abs(b.lv - x.lv)).slice(0, 6)

export type Preset = { n: string; d: string; lv: string; days: [string, string[]][] }
export const PRESETS: Preset[] = [
  { n: 'İlk ay', d: 'Haftada 3 gün, bütün vücut. Hiç başlamadıysan buradan başla.', lv: 'Yeni', days: [['Tüm vücut A', ['Goblet squat', 'Chest press makinesi', 'Lat pulldown', 'Glute bridge', 'Plank']], ['Tüm vücut B', ['Leg press', 'Dumbbell shoulder press', 'Seated cable row', 'Leg curl', 'Dead bug']], ['Tüm vücut C', ['Geri lunge', 'Dumbbell bench press', 'Tek kol dumbbell row', 'Calf raise', 'Yan plank']]] },
  { n: 'İtiş, çekiş, bacak', d: 'Klasik üçlü bölünme. Haftada 3 ya da iki tur 6 gün.', lv: 'Orta', days: [['İtiş', ['Bench press', 'Overhead press', 'Incline dumbbell press', 'Lateral raise', 'Triceps pushdown', 'Cable fly']], ['Çekiş', ['Deadlift', 'Barfiks', 'Seated cable row', 'Face pull', 'Barbell curl', 'Hammer curl']], ['Bacak', ['Squat', 'Romanian deadlift', 'Leg press', 'Leg curl', 'Calf raise', 'Hanging leg raise']]] },
  { n: 'Üst alt', d: 'Haftada 4 gün. Güç ve kas için dengeli.', lv: 'Orta', days: [['Üst vücut, güç', ['Bench press', 'Barbell row', 'Overhead press', 'Barfiks', 'Skull crusher']], ['Alt vücut, güç', ['Squat', 'Romanian deadlift', 'Bulgarian split squat', 'Calf raise', 'Plank']], ['Üst vücut, hacim', ['Incline dumbbell press', 'Lat pulldown', 'Lateral raise', 'Cable fly', 'Incline curl', 'Overhead triceps extension']], ['Alt vücut, hacim', ['Leg press', 'Hip thrust', 'Leg extension', 'Leg curl', 'Oturarak calf raise']]] },
  { n: 'Güç 5×5', d: 'Az hareket, ağır set. Her antrenman biraz yük ekle.', lv: 'Orta', days: [['A günü', ['Squat', 'Bench press', 'Barbell row']], ['B günü', ['Squat', 'Overhead press', 'Deadlift']]] },
  { n: 'Evde ekipmansız', d: 'Haftada 4 gün, yalnız vücut ağırlığı.', lv: 'Yeni', days: [['İtiş', ['Şınav', 'Pike şınav', 'Sandalyede dips', 'Elmas şınav', 'Plank']], ['Bacak', ['Vücut ağırlığı squat', 'Geri lunge', 'Tek bacak glute bridge', 'Duvarda oturuş', 'Calf raise']], ['Çekiş ve karın', ['Ters şınav (masa altı row)', 'Superman', 'Bird dog', 'Bicycle crunch', 'Hollow hold']], ['Nefes açan', ['Jumping jack', 'Mountain climber', 'Squat jump', 'High knees', 'Burpee']]] },
  { n: 'Yağ yakma devresi', d: 'Haftada 3 gün, kısa dinlenme, tempo yüksek.', lv: 'Orta', days: [['Devre 1', ['Kettlebell swing', 'Şınav', 'Goblet squat', 'Kürek makinesi', 'Plank']], ['Devre 2', ['Thruster', 'Lastik row', 'Yürüyen lunge', 'İp atlama', 'Russian twist']], ['Devre 3', ['Step-up', 'Dumbbell shoulder press', 'Medball slam', 'Eğimli yürüyüş', 'Mountain climber']]] },
  { n: 'Barfikse giden yol', d: 'İlk barfiksini çekene kadar haftada 3 gün.', lv: 'Yeni', days: [['Tutuş', ['Dead hang', 'Lat pulldown', 'Tek kol dumbbell row', 'Hammer curl']], ['Negatif', ['Negatif barfiks', 'Ters şınav (masa altı row)', 'Face pull', 'Hollow hold']], ['Destekli', ['Lastik destekli barfiks', 'Seated cable row', 'Straight arm pulldown', 'Barbell curl']]] },
  { n: 'Her sabah esneme', d: '12 dakika. Masa başında oturan beden için.', lv: 'Yeni', days: [['Sabah akışı', ['Kedi-inek', 'Çocuk pozu', 'Kobra', 'Dünyanın en iyi esnetmesi', 'Kalça fleksör esnetme', 'Ayakta öne eğilme', 'Göğüs kapı esnetmesi']]] },
]

export const INFO: { t: string; k: string; b: string }[] = [
  { k: 'Temel', t: 'Aşamalı yüklenme', b: 'Kas, alıştığından fazlasını görünce büyür. Hedef tekrarın üstünü iki antrenman üst üste tamamladıysan ağırlığı en küçük adımla artır. Artmıyorsa bir tekrar ya da bir set ekle.' },
  { k: 'Temel', t: 'Haftada kaç set?', b: 'Kas grubu başına haftada 10-20 zorlu set çoğu insanda iyi sonuç verir. Yeni başlayana 6-10 set yeter. Seti iki güne bölmek tek güne yığmaktan kolaydır.' },
  { k: 'Temel', t: 'Tükenişe ne kadar yakın?', b: 'Setin sonunda 1-3 tekrar daha yapabilecek gibi kal. Buna RIR denir. Her seti tükenişe götürmek yorgunluğu artırır, kazancı aynı oranda artırmaz.' },
  { k: 'Temel', t: 'Güç mü, hacim mi?', b: 'Güç için 3-6 tekrar ve 3-5 dakika dinlenme. Kas için 6-15 tekrar ve 1,5-3 dakika dinlenme. Dayanıklılık için 15 üstü tekrar ve kısa dinlenme.' },
  { k: 'Hazırlık', t: 'Isınma', b: '5 dakika hafif kardiyo, sonra o gün çalışacak eklemlere hareket ver. İlk ağır harekete boş barla başla, 2-4 ısınma setiyle çalışma ağırlığına çık.' },
  { k: 'Hazırlık', t: 'Karın basıncı', b: 'Ağır kaldırıştan önce burnundan karnına nefes al, karnı her yöne sık ve tekrar boyunca koru. Tansiyon sorunun varsa nefes tutma, önce doktora danış.' },
  { k: 'Toparlanma', t: 'Uyku', b: 'Toparlanmanın büyük kısmı uykuda olur. 7-9 saat hedefle. Az uyuduğun günde ağırlığı değil set sayısını azalt.' },
  { k: 'Toparlanma', t: 'Hafif hafta', b: '6-8 haftada bir, set sayısını yarıya indir. Eklem ağrısı, düşen ağırlıklar ve isteksizlik hafif haftanın işaretidir.' },
  { k: 'Toparlanma', t: 'Kas ağrısı', b: 'Antrenmandan 24-72 saat sonra gelen tutukluk normaldir ve iyi antrenmanın ölçüsü değildir. Keskin, tek noktada ya da eklemde ağrı farklıdır: dur, geçmezse uzmana git.' },
  { k: 'Beslenme', t: 'Protein', b: 'Kas için kilo başına günde 1,6-2,2 g protein yeterli kabul edilir. 3-5 öğüne bölmek kolaylaştırır.' },
  { k: 'Beslenme', t: 'Kilo alma ve verme', b: 'Almak için günde 200-300 kcal fazla, vermek için 300-500 kcal açık iyi bir başlangıçtır. Haftada vücut ağırlığının %0,5-1’inden hızlı verme.' },
  { k: 'Beslenme', t: 'Kreatin', b: 'En çok araştırılmış takviyelerden biri. Günde 3-5 g kreatin monohidrat, saati önemli değil. Böbrek hastalığın varsa ya da ilaç kullanıyorsan önce doktora sor.' },
  { k: 'Beslenme', t: 'Su', b: 'İdrar rengi açık sarıysa iyisin. Terli antrenmanda saatte yaklaşık 0,5 litre ekle.' },
  { k: 'Kardiyo', t: 'Nabız bölgeleri', b: '2. bölge, konuşabildiğin tempodur ve kalbin temelini kurar. Haftada 2-3 kez 30-45 dakika iyi gelir. 4-5. bölge kısa ve sert aralıklardır, haftada bir yeter.' },
  { k: 'Kardiyo', t: 'Kardiyo kası eritir mi?', b: 'Makul miktarda hayır. Aynı günse önce ağırlık, sonra kardiyo yap. Bacak gününün ertesine sert koşu koyma.' },
  { k: 'Temel', t: 'Plato', b: 'Üç hafta ilerleme yoksa sırayla bak: uyku, yemek, set sayısı, hareket seçimi. Hepsini aynı anda değiştirme.' },
]
/** MET values, rounded from the Compendium of Physical Activities. */
export const MET: [string, number][] = [['Yürüyüş', 3.5], ['Koşu', 9.8], ['Bisiklet', 7], ['Yüzme', 7], ['Futbol', 8], ['Basketbol', 6.5], ['Voleybol', 4], ['Tenis', 7.3], ['İp atlama', 11], ['Boks', 7.8], ['Yoga', 2.8], ['Pilates', 3], ['Dans', 5.5], ['Doğa yürüyüşü', 6], ['Kürek', 7], ['HIIT', 8], ['Esneme', 2.3], ['Ev temizliği', 3.3]]
