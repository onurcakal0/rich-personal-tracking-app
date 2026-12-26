export type Food = { n: string; u: string; k: number; p: number; c: number; f: number; custom?: boolean; g?: string }
/** Yaklaşık değerler; bir porsiyon için kcal, protein, karbonhidrat, yağ. Paketli ürünler etiketteki 100 g değerinden porsiyona çevrildi. */
const raw = `#Kahvaltı
Haşlanmış yumurta|1 adet|78|6.3|0.6|5.3
Sahanda yumurta|2 adet|210|13|1|17
Yumurta akı|1 adet|17|3.6|0.2|0.1
Çırpılmış yumurta|2 yumurta|200|13|2|15.5
Çılbır|1 porsiyon|290|17|8|21
Menemen|1 porsiyon|230|12|9|16
Kaşarlı menemen|1 porsiyon|330|19|10|24
Sucuklu yumurta|1 porsiyon|390|22|2|33
Pastırmalı yumurta|1 porsiyon|300|23|1.5|22
Kavurmalı yumurta|1 porsiyon|430|29|1.5|34
Kıymalı yumurta|1 porsiyon|350|25|4|26
Ispanaklı yumurta|1 porsiyon|230|15|7|16
Patatesli yumurta|1 porsiyon|360|14|28|21
Omlet|2 yumurta|190|13|1.5|15
Kaşarlı omlet|2 yumurta|300|20|2|24
Mantarlı omlet|2 yumurta|220|15|4|16
Peynirli omlet|2 yumurta|270|18|2|21
Beyaz peynir|30 g|80|5|0.8|6.5
Light beyaz peynir|30 g|50|5.5|0.9|2.7
Kaşar peyniri|30 g|105|7.5|0.5|8.2
Eski kaşar|30 g|120|8|0.5|9.7
Tulum peyniri|30 g|108|6.5|0.8|8.8
Ezine peyniri|30 g|90|5|0.6|7.5
Keçi peyniri|30 g|90|5.5|0.3|7.5
Çeçil peyniri|30 g|75|9|0.6|4
Dil peyniri|30 g|88|7|0.6|6.5
Örgü peyniri|30 g|85|6.5|0.6|6.3
Hellim|30 g|95|6.5|0.7|7.5
Mozzarella|30 g|80|6|0.6|6
Cheddar|30 g|121|7|0.4|10
Parmesan|10 g|40|3.6|0.3|2.7
Gravyer|30 g|122|8.5|0.1|9.7
Rokfor|30 g|106|6.4|0.7|8.6
Labne|1 yemek kaşığı (25 g)|50|1.5|1|4.4
Krem peynir|1 yemek kaşığı (20 g)|50|1.2|0.8|4.7
Üçgen peynir|1 adet|35|1.5|0.8|2.8
Çökelek|50 g|55|9|2|1
Lor peyniri|100 g|98|11|3.4|4.3
Cottage peyniri|100 g|98|11|3.4|4.3
Zeytin|5 adet|35|0.2|1|3.5
Yeşil zeytin|5 adet|28|0.2|0.7|2.8
Sucuk|4 dilim (30 g)|125|6|0.6|11
Pastırma|3 dilim (30 g)|75|9|0.3|4.2
Salam|3 dilim (30 g)|70|4.5|0.9|5.5
Sosis|1 adet|120|5.5|1.5|10.5
Jambon (hindi)|50 g|55|9|1.2|1.5
Hindi füme|50 g|52|9|1|1.3
Kavurma|50 g|165|13|0|12.5
Bal|1 yemek kaşığı|64|0|17|0
Reçel|1 yemek kaşığı|50|0|13|0
Kaymak|1 yemek kaşığı (20 g)|115|0.5|0.6|12.3
Bal kaymak|1 porsiyon|180|0.6|18|12.3
Tahin|1 yemek kaşığı|90|2.6|3.2|8
Üzüm pekmezi|1 yemek kaşığı|58|0.1|14.5|0
Tahin pekmez|2 yemek kaşığı|148|2.7|17.5|8
Fıstık ezmesi|1 yemek kaşığı|95|4|3|8
Fındık ezmesi|1 yemek kaşığı|100|2.5|3.5|8.8
Badem ezmesi (şekersiz)|1 yemek kaşığı|98|3.4|3|8.9
Nutella|1 yemek kaşığı (15 g)|81|0.9|8.6|4.6
Sarelle|1 yemek kaşığı (15 g)|84|0.9|8|5.4
Tahin helvası|1 dilim (40 g)|210|5|20|12.5
Tereyağı|1 tatlı kaşığı|36|0|0|4
Yulaf|50 g|190|6.5|33|3.5
Yulaf lapası (sütlü)|1 kase|300|13|42|9
Overnight oats|1 kase|350|15|50|10
Granola|50 g|230|5|32|9
Müsli|50 g|185|5|32|3.5
Mısır gevreği|30 g|113|2|25|0.3
Çikolatalı mısır gevreği (Nesquik)|30 g|114|2.6|22.5|1.3
Bal kaplı gevrek|30 g|116|1.8|26|0.5
Özel K tipi gevrek|30 g|113|2.7|23.5|0.5
Chia tohumu|1 yemek kaşığı|58|2|5|3.7
Keten tohumu|1 yemek kaşığı|55|1.9|3|4.3
Pankek|2 adet|230|6.5|30|9
Protein pankek|2 adet|220|20|22|5.5
Krep|1 adet|130|4|16|5.5
Çikolatalı krep|1 adet|330|6.5|42|15
Fransız tostu|2 dilim|300|11|34|13
Waffle|1 porsiyon|620|10|82|28
Pişi|1 adet|180|3.5|23|8
Mıhlama|1 porsiyon|480|17|17|38
Serpme kahvaltı (kişi başı)|1 kişilik|950|35|85|52
Kahvaltı tabağı|1 porsiyon|650|27|52|37
#Ekmek
Ekmek|1 dilim|70|2.3|13|0.8
Beyaz ekmek (çeyrek)|1 çeyrek (60 g)|160|5|32|1
Beyaz ekmek (yarım)|yarım (120 g)|320|10|64|2
Tam buğday ekmeği|1 dilim|65|3|11.5|1
Çavdar ekmeği|1 dilim|65|2.2|12|0.8
Kepek ekmeği|1 dilim|62|2.6|11.5|0.8
Tahıllı ekmek|1 dilim|70|3.2|12|1.1
Siyez ekmeği|1 dilim|65|2.8|12|0.7
Ekşi mayalı ekmek|1 dilim (40 g)|100|3.6|20|0.6
Mısır ekmeği|1 dilim (50 g)|130|3|24|2.5
Köy ekmeği|1 dilim (40 g)|100|3.3|20.5|0.6
Tost ekmeği|1 dilim|70|2.3|12.8|1
Bazlama|1 adet (150 g)|390|12|78|3
Yufka ekmeği|1 adet|150|4.5|31|0.8
Lavaş|1 adet|170|5|34|1.5
Tam buğday lavaş|1 adet|160|5.5|29|2.5
Tortilla|1 adet|180|4.8|30|4.5
Pide ekmeği|1 dilim (60 g)|165|5|33|1.2
Ramazan pidesi|çeyrek|250|8|50|1.8
Hamburger ekmeği|1 adet|150|5|27|2.3
Bagel|1 adet|260|10|51|1.6
Baget|60 g|165|5.5|34|0.8
Grissini|5 adet (25 g)|103|3|17|2.4
Etimek|2 dilim|74|2.4|14.5|0.7
Pirinç patlağı|2 adet|70|1.4|14.8|0.5
Mısır patlağı|2 adet|70|1.4|15|0.4
Kruton|20 g|85|2|13|2.8
#Hamur işi
Simit|1 adet|320|10|58|6
Kaşarlı simit|1 adet|440|18|59|15
Açma|1 adet|340|7|44|15
Poğaça|1 adet|270|6|32|13
Peynirli poğaça|1 adet|290|8|31|15
Patatesli poğaça|1 adet|280|5.5|36|12.5
Zeytinli poğaça|1 adet|290|5.5|33|15
Çatal|1 adet|290|5|32|16
Boyoz|1 adet|260|4.5|27|15
Kruvasan|1 adet|270|5|30|14
Çikolatalı kruvasan|1 adet|340|6|38|18
Su böreği|1 dilim|300|10|30|15
Kol böreği (ıspanaklı)|1 porsiyon|380|9|42|19
Kol böreği (peynirli)|1 porsiyon|410|13|41|21
Kol böreği (kıymalı)|1 porsiyon|430|15|41|23
Küt böreği|1 porsiyon|420|8|48|21
Sigara böreği|3 adet|280|9|24|16.5
Paçanga böreği|1 adet|260|11|18|16
Talaş böreği|1 adet|380|11|32|23
Çiğ börek|1 adet|330|11|30|18.5
Tepsi böreği|1 dilim|290|9|30|15
Gül böreği|1 adet|260|7|29|13
Milföy böreği|1 adet|230|5|20|14.5
Patatesli gözleme|1 adet|400|9|62|13
Peynirli gözleme|1 adet|430|16|52|17
Kıymalı gözleme|1 adet|470|20|52|20
Ispanaklı gözleme|1 adet|380|11|54|13
Kaşarlı gözleme|1 adet|480|19|52|22
Kete|1 adet|350|7|46|15
Tahinli çörek|1 adet|420|8|56|18
Paskalya çöreği|1 dilim|190|4.5|32|5
Kuru pasta (tuzlu)|3 adet|190|3.5|19|11
#Çorba
Mercimek çorbası|1 kase|170|9|26|4
Ezogelin çorbası|1 kase|165|7|27|3.5
Tarhana çorbası|1 kase|150|6|24|3.5
Yayla çorbası|1 kase|150|6|18|6
Domates çorbası|1 kase|140|4|17|6.5
Kaşarlı domates çorbası|1 kase|190|7.5|17|10.5
Tavuk suyu çorba|1 kase|120|10|11|4
Şehriye çorbası|1 kase|110|3.5|18|2.8
Mantar çorbası|1 kase|170|5|14|10.5
Kremalı mantar çorbası|1 kase|230|5.5|15|16.5
Brokoli çorbası|1 kase|140|5|13|7.5
Kelle paça|1 kase|220|24|5|11.5
İşkembe çorbası|1 kase|180|18|7|8.5
Beyran|1 kase|380|30|22|19
Düğün çorbası|1 kase|210|16|11|11.5
Balık çorbası|1 kase|170|17|10|7
Kabak çorbası|1 kase|120|3|16|5
Sebze çorbası|1 kase|100|3|15|3
Havuç çorbası|1 kase|120|2.5|17|4.8
Yüksük çorbası|1 kase|230|11|27|9
Analı kızlı|1 porsiyon|430|20|46|18
Lebeniye|1 kase|220|12|20|10.5
Un çorbası|1 kase|130|3|17|5.5
Toyga çorbası|1 kase|170|7|22|6
Ramen|1 kase|480|22|60|17
Hazır çorba|1 kupa|60|1.3|11|1.2
Hazır noodle|1 paket (75 g)|345|7|48|14
#Et
Izgara köfte|1 porsiyon|360|28|8|24
Kasap köfte|1 porsiyon|380|28|10|25
İnegöl köfte|1 porsiyon|400|29|7|28
Akçaabat köfte|1 porsiyon|390|30|9|26
Tekirdağ köfte|1 porsiyon|380|27|11|25
Kuru köfte|5 adet|330|20|14|21
Kadınbudu köfte|2 adet|340|18|17|22
İzmir köfte|1 porsiyon|430|24|27|25
Terbiyeli köfte|1 porsiyon|330|20|20|18.5
Misket köfte|1 porsiyon|310|22|11|20
İçli köfte (kızarmış)|1 adet|240|8|22|13.5
İçli köfte (haşlama)|1 adet|166|7|20|6.5
Biftek|100 g|250|27|0|15
Antrikot|100 g|270|25|0|18.5
Bonfile|100 g|205|28|0|9.5
Pirzola|100 g|290|25|0|21
Kuzu pirzola|3 adet|380|30|0|28.5
Kuzu but|100 g|230|26|0|13.5
Kuzu tandır|1 porsiyon|470|38|2|34
Kuzu şiş|1 porsiyon|390|36|2|26
Dana şiş|1 porsiyon|360|38|2|22
Çöp şiş|1 porsiyon|370|34|2|25
Dana rosto|100 g|210|29|2|9.5
Et sote|1 porsiyon|350|30|9|21.5
Kavurma tabağı|1 porsiyon (150 g)|490|39|0|37
Et haşlama|1 porsiyon|390|33|20|19.5
Tas kebabı|1 porsiyon|400|31|19|22
Orman kebabı|1 porsiyon|380|28|21|20.5
Hünkar beğendi|1 porsiyon|520|30|20|36
Ali nazik|1 porsiyon|510|28|16|37
Kıyma (az yağlı)|100 g|215|26|0|12
Kıyma (orta yağlı)|100 g|270|25|0|18.5
Dana ciğer|100 g|175|27|5|4.8
Arnavut ciğeri|1 porsiyon|330|26|16|18
Edirne ciğeri|1 porsiyon|380|29|18|21
Böbrek|100 g|158|27|0|4.7
Kokoreç|100 g|305|18|3|24.5
Söğüş dil|100 g|280|19|0|22
Dana kaburga|1 porsiyon|560|38|3|44
Bacon|3 dilim|135|10|0.3|10.4
#Tavuk
Tavuk göğsü|100 g|165|31|0|3.6
Tavuk göğsü (çiğ tartım)|100 g|110|23|0|1.6
Tavuk but|100 g|210|26|0|11
Tavuk pirzola|1 porsiyon|330|36|1|20
Tavuk baget|2 adet|290|30|0|18.5
Tavuk kanat|6 adet|430|38|2|30
Tavuk şiş|1 porsiyon|320|42|4|15
Tavuk ızgara|1 porsiyon (150 g)|250|45|1|7
Tavuk sote|1 porsiyon|290|33|9|13.5
Kremalı mantarlı tavuk|1 porsiyon|430|36|9|28
Köri soslu tavuk|1 porsiyon|420|35|12|26
Tavuk haşlama|1 porsiyon|280|33|14|10
Fırın tavuk|1 porsiyon|340|36|3|20.5
Tavuk şinitzel|1 porsiyon|430|34|26|21
Tavuk nugget|6 adet|260|14|17|15
Tavuk burger köftesi|1 adet|230|15|14|13
Çıtır tavuk|3 parça|380|28|22|20
Tavuk külbastı|1 porsiyon|260|40|1|10.5
Tavuk fajita|1 porsiyon|520|37|45|21
Tavuklu güveç|1 porsiyon|340|31|18|16
Çerkez tavuğu|1 porsiyon|380|22|13|27
Piliç çevirme|yarım|560|58|0|36
Hindi göğsü|100 g|135|30|0|1
Hindi kıyma|100 g|200|27|0|10
Ördek|100 g|335|19|0|28.5
#Balık
Somon|100 g|208|20|0|13
Füme somon|50 g|90|11|0|5
Ton balığı|1 kutu|130|26|0|2.5
Ton balığı (yağlı)|1 kutu (süzülmüş)|190|25|0|10
Levrek|1 adet (250 g)|290|45|0|11.5
Çipura|1 adet (250 g)|300|44|0|13
Hamsi tava|1 porsiyon|380|28|14|23
Hamsi (fırın)|1 porsiyon|260|32|1|14
Palamut|100 g|190|25|0|10
Uskumru|100 g|240|24|0|16
Sardalya|100 g|208|25|0|11.5
İstavrit tava|1 porsiyon|360|29|13|21.5
Mezgit tava|1 porsiyon|310|30|15|14
Alabalık|1 adet (200 g)|300|42|0|14
Lüfer|100 g|160|26|0|5.5
Barbun tava|1 porsiyon|330|29|12|18
Karides|100 g|99|24|0.2|0.3
Karides güveç|1 porsiyon|280|25|8|16.5
Kalamar tava|1 porsiyon|340|20|24|18
Ahtapot ızgara|100 g|164|30|4.4|2.1
Midye dolma|5 adet|190|7|25|7
Midye tava|1 porsiyon|360|15|32|19
Balık ekmek|1 adet|480|28|52|17
Suşi|8 parça|350|12|58|7
Surimi (yengeç çubuğu)|100 g|95|8|15|0.5
Havyar|1 yemek kaşığı|42|4|0.6|2.9
#Kebap ve döner
Adana kebap|1 porsiyon|520|32|10|39
Urfa kebap|1 porsiyon|510|32|10|38
Beyti|1 porsiyon|830|42|58|48
İskender|1 porsiyon|850|45|58|48
Tavuk iskender|1 porsiyon|720|44|58|34
Patlıcan kebabı|1 porsiyon|560|29|20|40
Domatesli kebap|1 porsiyon|520|30|17|37
Yoğurtlu kebap|1 porsiyon|640|37|38|37
Cağ kebabı|1 şiş|230|19|2|16
Et döner (tabak)|1 porsiyon (100 g)|290|24|3|20
Tavuk döner (tabak)|1 porsiyon (100 g)|210|25|3|10.5
Pilav üstü et döner|1 porsiyon|600|33|54|28
Pilav üstü tavuk döner|1 porsiyon|530|35|54|19
Tavuk döner dürüm|1 adet|560|32|58|22
Et döner dürüm|1 adet|650|34|56|32
Tavuk döner ekmek arası|yarım|520|32|66|14
Et döner ekmek arası|yarım|620|33|65|25
Adana dürüm|1 adet|600|30|45|33
Urfa dürüm|1 adet|590|30|45|32
Tavuk şiş dürüm|1 adet|460|36|45|15
Ciğer dürüm|1 adet|480|32|48|18
Tantuni dürüm|1 adet|500|28|45|23
Tavuk tantuni dürüm|1 adet|400|28|44|12.5
Yoğurtlu tantuni|1 porsiyon|680|37|56|34
Kokoreç (çeyrek ekmek)|1 adet|330|15|33|15.5
Kokoreç (yarım ekmek)|1 adet|640|29|66|29
Çiğ köfte|125 g|226|6|40|4.5
Çiğ köfte dürüm|1 adet|380|9|72|7
Çiğ köfte dürüm (mega)|1 adet|520|13|98|9.5
Falafel|5 adet|290|11|28|15
Falafel dürüm|1 adet|520|16|68|20
Köfte ekmek|yarım|620|32|66|25
Sucuk ekmek|yarım|650|26|64|32
#Pide ve pizza
Lahmacun|1 adet|270|12|34|9
Fındık lahmacun|3 adet|290|13|37|10
Kıymalı pide|1 adet|720|32|88|26
Kaşarlı pide|1 adet|760|34|86|31
Kuşbaşılı pide|1 adet|740|40|86|26
Sucuklu pide|1 adet|850|36|86|40
Karışık pide|1 adet|820|40|88|34
Yumurtalı pide|1 adet|680|28|86|25
Bafra pidesi|1 adet|780|34|90|31
Peynirli pide|1 adet|700|30|86|26
Pizza|1 dilim|285|12|36|10
Margarita pizza|1 dilim|250|11|32|8.5
Sucuklu pizza|1 dilim|310|13|33|14
Karışık pizza|1 dilim|300|13|34|12.5
Ton balıklı pizza|1 dilim|280|15|33|9.5
Tavuklu pizza|1 dilim|285|15|34|9.5
Orta boy pizza (bütün)|8 dilim|2200|95|270|82
Dondurulmuş pizza|1 adet|830|34|98|33
Calzone|1 adet|780|34|90|31
#Fast food
Hamburger|1 adet|540|27|44|28
Cheeseburger|1 adet|600|31|45|33
Double cheeseburger|1 adet|850|52|46|50
Smash burger|1 adet|680|36|44|39
Tavuk burger|1 adet|500|25|48|23
Vegan burger|1 adet|480|20|50|22
Islak hamburger|1 adet|260|9|30|11.5
Big Mac|1 adet|525|26|43|27
Double Big Mac|1 adet|697|41|44|40
McChicken|1 adet|442|18|42|22
McDonald's hamburger|1 adet|250|13|30|8.5
McDonald's cheeseburger|1 adet|300|15|31|12.5
Chicken McNuggets|6 adet|260|16|16|15
Whopper|1 adet|660|28|49|40
Whopper Jr.|1 adet|330|15|29|18
Chicken Royale|1 adet|620|25|54|34
Big King|1 adet|540|28|35|32
Steakhouse burger|1 adet|850|42|52|52
KFC tavuk parça|1 adet|250|20|9|15
KFC kanat|3 adet|230|15|8|15
Zinger burger|1 adet|480|26|46|21
Popeyes tavuk burger|1 adet|700|28|50|42
Tavuk strips|3 adet|330|27|20|16
Patates kızartması|1 porsiyon|365|4|48|17
Patates kızartması (küçük)|80 g|230|2.7|30|11
Patates kızartması (büyük)|150 g|440|5|57|21
Elma dilim patates|1 porsiyon|290|4|40|12.5
Soğan halkası|6 adet|250|3|29|13.5
Mozzarella stick|4 adet|330|14|26|19
Hot dog|1 adet|320|12|28|18
Tost|1 adet|330|15|34|15
Kaşarlı tost|1 adet|350|16|33|17
Sucuklu tost|1 adet|390|17|33|21
Karışık tost|1 adet|420|20|34|23
Ayvalık tostu|1 adet|680|27|68|33
Bazlama tost|1 adet|560|23|66|22
Kumru|1 adet|620|26|60|31
Tavuklu sandviç|1 adet|390|26|42|13
Ton balıklı sandviç|1 adet|380|24|40|13.5
Peynirli sandviç|1 adet|360|15|41|15
Hindi fümeli sandviç|1 adet|330|21|40|9.5
Kulüp sandviç|1 adet|590|34|48|29
Soğuk sandviç (hazır)|1 paket|340|14|38|14.5
Subway hindi (15 cm)|1 adet|280|18|46|3.5
Subway köfte (15 cm)|1 adet|480|21|56|19
Tavuklu wrap|1 adet|450|28|44|18
Tavuklu quesadilla|1 porsiyon|560|34|42|28
Taco|2 adet|360|18|30|19
Burrito|1 adet|650|32|74|25
Nachos (peynirli)|1 porsiyon|560|13|58|31
Kumpir (tereyağlı kaşarlı)|1 adet|560|17|75|22
Kumpir (karışık)|1 adet|850|23|98|41
#Pilav ve makarna
Pirinç pilavı|1 porsiyon|260|4.5|50|5
Haşlanmış pirinç|100 g|130|2.7|28|0.3
Pirinç (çiğ tartım)|100 g|360|7|79|0.7
Basmati pilavı|1 porsiyon|240|5|50|2.5
Esmer pirinç|100 g pişmiş|123|2.7|25.6|1
Şehriyeli pilav|1 porsiyon|290|5|52|7
Nohutlu pilav|1 porsiyon|330|8.5|58|7
Tavuklu pilav|1 porsiyon|420|24|54|12
Nohutlu tavuklu pilav|1 porsiyon|480|28|60|14
İç pilav|1 porsiyon|350|7|53|12.5
Etli pilav (kuzu)|1 porsiyon|560|27|56|25
Özbek pilavı|1 porsiyon|540|24|58|23.5
Hamsili pilav|1 porsiyon|430|20|50|16.5
Bulgur pilavı|1 porsiyon|220|6|40|5
Haşlanmış bulgur|100 g|83|3|18.6|0.2
Sebzeli bulgur pilavı|1 porsiyon|230|6.5|41|5
Firik pilavı|1 porsiyon|260|9|43|6
Kuskus|1 porsiyon|260|8|46|5
Kinoa|100 g pişmiş|120|4.4|21.3|1.9
Karabuğday|100 g pişmiş|92|3.4|19.9|0.6
Makarna|1 porsiyon|310|11|62|2
Haşlanmış makarna|100 g|158|5.8|31|0.9
Makarna (çiğ tartım)|100 g|360|12.5|72|1.5
Tam buğday makarna|1 porsiyon|290|12|57|2.2
Domates soslu makarna|1 porsiyon|380|12|66|7
Peynirli makarna|1 porsiyon|430|17|63|12
Kıymalı makarna|1 porsiyon|490|24|62|16
Yoğurtlu makarna|1 porsiyon|400|15|65|9
Bolonez spagetti|1 porsiyon|520|27|64|17
Fettuccine alfredo|1 porsiyon|720|28|66|38
Carbonara|1 porsiyon|680|27|66|34
Penne arabiata|1 porsiyon|420|13|68|10.5
Pesto soslu makarna|1 porsiyon|560|16|64|27
Ton balıklı makarna|1 porsiyon|470|29|62|11
Mac and cheese|1 porsiyon|510|20|55|23
Lazanya|1 porsiyon|520|28|42|27
Ravioli|1 porsiyon|430|17|56|15
Gnocchi|1 porsiyon|380|8|66|9
Fırın makarna|1 dilim|380|15|44|16
Erişte|1 porsiyon|340|11|58|7
Cevizli erişte|1 porsiyon|450|14|60|17.5
Mantı|1 porsiyon|480|20|58|18
Kayseri mantısı|1 porsiyon|450|20|56|16
Hazır mantı (çiğ)|100 g|290|11|50|4.8
Su böreği (kıymalı)|1 dilim|330|13|31|17
Risotto|1 porsiyon|420|10|58|16
Paella|1 porsiyon|480|26|60|14.5
Sebzeli noodle|1 porsiyon|390|11|62|11
Tavuklu noodle|1 porsiyon|480|28|60|14
Pad thai|1 porsiyon|560|23|72|20
Kızarmış pilav (Çin usulü)|1 porsiyon|430|12|62|15
#Baklagil
Kuru fasulye|1 porsiyon|290|15|40|8
Etli kuru fasulye|1 porsiyon|380|24|38|15
Pastırmalı kuru fasulye|1 porsiyon|370|22|38|14
Nohut yemeği|1 porsiyon|310|14|42|10
Etli nohut|1 porsiyon|400|24|41|15.5
Haşlanmış nohut|100 g|164|8.9|27.4|2.6
Yeşil mercimek yemeği|1 porsiyon|250|14|36|6
Haşlanmış mercimek|100 g|116|9|20|0.4
Kırmızı mercimek (çiğ)|50 g|175|12|30|0.8
Barbunya|1 porsiyon|250|12|34|8
Barbunya pilaki|1 porsiyon|260|12|35|8.5
Piyaz|1 porsiyon|260|11|30|11
Antalya piyazı|1 porsiyon|390|15|33|22
Meksika fasulyesi|100 g|105|7|17|0.6
Haşlanmış fasulye|100 g|127|8.7|22.8|0.5
Börülce|1 porsiyon|190|9|26|6
Taze börülce salatası|1 porsiyon|130|4|12|7.5
Mercimek köftesi|5 adet|230|8|36|6
Bezelye|100 g|81|5.4|14.5|0.4
Etli bezelye|1 porsiyon|290|20|22|14
İç bakla (fava)|1 porsiyon|210|9|24|9
Humus|50 g|120|4|8|8
Edamame|100 g|121|12|9|5
Soya kıyması (kuru)|50 g|165|25|15|0.6
Tofu|100 g|120|13|3|7
#Sebze yemeği
Karnıyarık|1 porsiyon|340|13|16|26
İmam bayıldı|1 porsiyon|250|3|16|20
Musakka|1 porsiyon|350|16|17|25
Patlıcan kızartma|1 porsiyon|240|2.5|14|20
Karışık kızartma|1 porsiyon|330|4.5|28|23
Türlü|1 porsiyon|180|4|20|10
Etli türlü|1 porsiyon|300|19|19|17
Dolma|5 adet|250|5|32|12
Etli biber dolması|2 adet|300|14|28|15
Zeytinyağlı biber dolması|2 adet|260|4|38|10.5
Yaprak sarma (zeytinyağlı)|5 adet|190|3|26|8.5
Yaprak sarma (etli)|5 adet|220|9|20|11.5
Lahana sarması|5 adet|230|9|24|11
Kabak dolması|2 adet|250|12|22|13
Kabak yemeği|1 porsiyon|130|3|13|7.5
Kabak mücver|3 adet|230|8|19|14
Taze fasulye|1 porsiyon|150|3.5|14|9
Etli taze fasulye|1 porsiyon|260|17|14|15.5
Ispanak yemeği|1 porsiyon|150|6|13|8.5
Kıymalı ıspanak|1 porsiyon|240|15|13|14.5
Pırasa|1 porsiyon|160|3|20|8
Zeytinyağlı enginar|1 porsiyon|180|4|20|9.5
Bamya|1 porsiyon|130|3.5|13|7
Etli bamya|1 porsiyon|250|17|13|14.5
Karnabahar yemeği|1 porsiyon|160|5|13|10
Karnabahar kızartma|1 porsiyon|280|7|22|18.5
Fırında karnabahar|1 porsiyon|140|5|11|8.5
Kereviz|1 porsiyon|160|3|18|9
Kapuska|1 porsiyon|190|9|14|11
Brokoli (haşlama)|150 g|52|3.6|10.5|0.6
Patates yemeği|1 porsiyon|230|5|34|8.5
Etli patates|1 porsiyon|360|22|32|16.5
Patates haşlama|150 g|130|3|30|0.2
Fırın patates|1 adet (200 g)|186|5|42|0.3
Patates püresi|1 porsiyon|210|4|32|7.5
Patates oturtma|1 porsiyon|360|16|32|19
Patates salatası|1 porsiyon|220|4|32|8.5
Tatlı patates (fırın)|150 g|135|3|31|0.2
Mantar sote|1 porsiyon|130|5|8|9
Kaşarlı mantar|1 porsiyon|210|13|6|15.5
Közlenmiş biber|1 porsiyon|50|1.5|10|0.4
Közlenmiş patlıcan|1 porsiyon|50|1.5|11|0.3
Haşlanmış mısır|1 adet|140|5|29|2
Bardakta mısır|1 bardak|210|5|32|7.5
Sebze ızgara|1 porsiyon|120|3|13|6.5
#Salata ve meze
Mevsim salata|1 kase|70|2|8|4
Çoban salata|1 kase|95|2|9|6
Yeşil salata|1 kase|60|1.5|5|4
Gavurdağı salatası|1 kase|220|4.5|12|17.5
Roka salatası|1 kase|110|4|5|8.5
Sezar salata|1 porsiyon|360|12|17|27
Tavuklu sezar salata|1 porsiyon|470|37|18|28
Ton balıklı salata|1 porsiyon|280|27|10|14.5
Izgara tavuklu salata|1 porsiyon|310|36|11|13.5
Hellimli salata|1 porsiyon|330|18|11|24
Akdeniz salatası|1 porsiyon|230|7|11|18
Kısır|1 porsiyon|270|6|40|9.5
Makarna salatası|1 porsiyon|360|8|38|19.5
Rus salatası|100 g|220|2.5|11|18.5
Kinoa salatası|1 porsiyon|290|8|37|12
Poke bowl (somonlu)|1 kase|560|30|64|20
Cacık|1 kase|90|5|7|5
Haydari|50 g|90|4|3|7
Acılı ezme|50 g|55|1|6|3
Babagannuş|100 g|130|2.5|9|9.5
Köpoğlu|100 g|150|3|9|11.5
Atom meze|100 g|150|5|6|12
Şakşuka|1 porsiyon|190|3|15|13.5
Havuç tarator|100 g|140|3.5|9|10
Patlıcan salatası|100 g|110|1.5|8|8
Yoğurtlu semizotu|1 porsiyon|110|5|8|6.5
Zeytinyağlı deniz börülcesi|100 g|80|1.5|5|6
Turşu|100 g|18|0.7|3.5|0.2
Kornişon turşu|5 adet|12|0.5|2.3|0.1
Guacamole|50 g|80|1|4|7.3
Lahana salatası (coleslaw)|100 g|150|1|13|10.5
#Sebze
Domates|1 adet|22|1.1|4.8|0.2
Çeri domates|10 adet|30|1.5|6.6|0.3
Salatalık|1 adet|16|0.7|3.6|0.1
Marul|100 g|15|1.4|2.9|0.2
Roka|1 demet (50 g)|13|1.3|1.8|0.3
Maydanoz|1 demet (50 g)|18|1.5|3.2|0.4
Ispanak (çiğ)|100 g|23|2.9|3.6|0.4
Semizotu|100 g|20|2|3.4|0.4
Havuç|1 adet|25|0.6|5.8|0.1
Yeşil biber|2 adet|20|0.9|4.6|0.2
Kapya biber|1 adet|37|1.2|7|0.4
Kuru soğan|1 adet|44|1.2|10.3|0.1
Taze soğan|3 adet|15|0.8|3.3|0.1
Sarımsak|3 diş|13|0.6|3|0
Kabak|100 g|17|1.2|3.1|0.3
Patlıcan|100 g|25|1|5.9|0.2
Brokoli|100 g|34|2.8|6.6|0.4
Karnabahar|100 g|25|1.9|5|0.3
Lahana|100 g|25|1.3|5.8|0.1
Kırmızı lahana|100 g|31|1.4|7.4|0.2
Kereviz sapı|100 g|14|0.7|3|0.2
Mantar|100 g|22|3.1|3.3|0.3
Kuşkonmaz|100 g|20|2.2|3.9|0.1
Pancar|100 g|43|1.6|9.6|0.2
Turp|100 g|16|0.7|3.4|0.1
Enginar kalbi|100 g|47|3.3|10.5|0.2
Bal kabağı|100 g|26|1|6.5|0.1
Konserve mısır|100 g|86|3|17|1.2
Közlenmiş kestane|5 adet (50 g)|120|1.6|26|1.1
#Meyve
Muz|1 adet|105|1.3|27|0.4
Elma|1 adet|95|0.5|25|0.3
Yeşil elma|1 adet|90|0.7|22|0.3
Armut|1 adet|101|0.6|27|0.2
Portakal|1 adet|62|1.2|15|0.2
Mandalina|1 adet|47|0.7|12|0.3
Greyfurt|yarım|52|0.9|13|0.2
Limon|1 adet|17|0.6|5.4|0.2
Çilek|150 g|48|1|11.5|0.5
Karpuz|1 dilim|85|1.7|21|0.4
Kavun|1 dilim (200 g)|68|1.7|16|0.4
Üzüm|100 g|69|0.7|18|0.2
Kiraz|100 g|63|1.1|16|0.2
Vişne|100 g|50|1|12.2|0.3
Kayısı|3 adet|50|1.5|11.7|0.4
Şeftali|1 adet|59|1.4|14|0.4
Nektarin|1 adet|62|1.5|15|0.5
Erik|2 adet|61|0.9|15|0.4
Yeşil erik (can eriği)|10 adet|55|0.8|13|0.3
İncir|2 adet|74|0.8|19|0.3
Nar|1 kase (150 g)|125|2.5|28|1.8
Kivi|1 adet|42|0.8|10|0.4
Ananas|2 dilim (150 g)|75|0.8|19.7|0.2
Mango|yarım|100|1.4|25|0.6
Avokado|yarım|160|2|8.5|15
Yaban mersini|100 g|57|0.7|14.5|0.3
Ahududu|100 g|52|1.2|12|0.7
Böğürtlen|100 g|43|1.4|9.6|0.5
Dut|100 g|43|1.4|9.8|0.4
Ayva|1 adet|52|0.4|14|0.1
Trabzon hurması|1 adet|118|1|31|0.3
Yenidünya|5 adet|40|0.4|10.5|0.2
Papaya|150 g|65|0.7|16|0.4
Ejder meyvesi|150 g|90|1.8|20|0.6
Çarkıfelek|2 adet|35|0.8|8.4|0.3
Meyve salatası|1 kase|120|1.4|29|0.5
Hurma|3 adet|66|0.6|18|0
Medjool hurma|2 adet|133|0.9|36|0.1
#Kuruyemiş
Badem|30 g|174|6.4|6.5|15
Ceviz|30 g|196|4.6|4|19.5
Fındık|30 g|188|4.5|5|18
Antep fıstığı|30 g|168|6|8.3|13.6
Kaju|30 g|166|5.5|9|13
Yer fıstığı|30 g|176|7.5|6|14.8
Soslu yer fıstığı|30 g|155|4.5|14|9
Karışık kuruyemiş|30 g|175|5.5|7.5|14.5
Leblebi|30 g|110|6|17|1.8
Çikolatalı leblebi|30 g|135|3.5|19|5
Ay çekirdeği|30 g|175|6.2|6|15.4
Kabak çekirdeği|30 g|168|9|3.2|14.7
Siyah çekirdek (1 avuç kabuklu)|40 g|125|4.5|4|11
Kuru üzüm|30 g|90|0.9|24|0.1
Kuru kayısı|5 adet (40 g)|96|1.4|25|0.2
Kuru incir|2 adet (40 g)|100|1.3|25.5|0.4
Gün kurusu|40 g|96|1.4|25|0.2
Kuru erik|5 adet (40 g)|96|0.9|25.5|0.2
Kuru dut|30 g|100|3|21|0.6
Yaban mersini kurusu|30 g|95|0.2|24|0.3
Cevizli sucuk|1 dilim (40 g)|160|2.5|24|6
Pestil|30 g|95|0.8|22.5|0.3
Hindistan cevizi (taze)|30 g|106|1|4.5|10
Mısır çerezi|30 g|140|2.2|20|5.5
Makadamya|30 g|215|2.4|4.1|22.7
Pikan cevizi|30 g|207|2.8|4.2|21.6
#Süt ürünü
Süt|200 ml|122|6.4|9.6|6.6
Yarım yağlı süt|200 ml|94|6.6|9.6|3.2
Yağsız süt|200 ml|68|6.8|9.8|0.2
Laktozsuz süt|200 ml|94|6.4|9.6|3.2
Badem sütü (şekersiz)|200 ml|28|1|0.6|2.4
Yulaf sütü|200 ml|94|1.8|14|3.2
Soya sütü|200 ml|80|6.6|5|3.6
Hindistan cevizi sütü (içecek)|200 ml|42|0.3|5.5|2
Çikolatalı süt|200 ml|150|6.2|21|4.4
Çilekli süt|200 ml|130|5.8|19|3.4
Muzlu süt|1 bardak|190|7.5|28|5.5
Yoğurt|200 g|122|7|9.4|6.6
Yarım yağlı yoğurt|200 g|100|8|11|3
Light yoğurt|200 g|80|8.5|11|0.4
Süzme yoğurt|150 g|145|13|6|7.5
Yunan yoğurdu (yağsız)|150 g|88|15|5.4|0.6
Kaymaklı yoğurt|200 g|150|7|9|9.5
Manda yoğurdu|150 g|155|7|7|11
Meyveli yoğurt|1 kase (125 g)|115|4|18|3
Activia (sade)|1 kase (100 g)|65|4|5|3.2
Probiyotik yoğurt içeceği|1 şişe (100 ml)|70|2.8|12|1.2
Ayran|200 ml|75|4|5.5|4
Ayran (yayık)|300 ml|125|6|8.5|7
Kefir|200 ml|110|6.5|9|5
Meyveli kefir|250 ml|160|7|23|4.5
Krema|1 yemek kaşığı|50|0.3|0.5|5.3
Kahve kreması|1 adet|20|0.3|0.4|1.9
Muhallebi (hazır puding)|1 kase (120 g)|140|3.5|22|4
#Sporcu
Whey protein|1 ölçek|120|24|3|1.5
Whey izole|1 ölçek|110|26|1|0.4
Kazein|1 ölçek|115|24|3.5|0.8
Vegan protein tozu|1 ölçek|115|21|4|1.7
Sütlü protein shake|1 bardak|245|31|13|7.5
Gainer|1 porsiyon (100 g)|380|20|71|2
Protein bar|1 adet|210|20|20|7
Protein bar (küçük)|1 adet (35 g)|130|10|12|5
Yulaf barı|1 adet (40 g)|165|3.5|25|5.5
Meyve barı|1 adet (30 g)|105|1.5|20|2
Protein süt (kakaolu)|500 ml|245|26|31|1
Protein süt (pro+)|500 ml|330|52|26|1.5
Protein puding|1 kase (200 g)|155|20|15|1.6
Protein yoğurt|1 kase (200 g)|130|20|10|1
Protein cips|1 paket (40 g)|155|15|15|4
Kreatin|5 g|0|0|0|0
BCAA|1 ölçek|15|3.5|0|0
Pre-workout|1 ölçek|15|0.5|3|0
Enerji jeli|1 adet|100|0|25|0
Glutamin|5 g|20|5|0|0
Sporcu içeceği|500 ml|125|0|31|0
#Çikolata ve gofret
Bitter çikolata|20 g|115|1.6|9|8
Bitter çikolata (%85)|20 g|120|2|4.5|10
Sütlü çikolata|30 g|160|2.3|18|9
Beyaz çikolata|30 g|162|1.8|17.8|9.6
Antep fıstıklı çikolata|30 g|167|2.8|15.5|10.3
Fındıklı çikolata|30 g|167|2.6|15.5|10.4
Kare çikolata (sütlü)|1 paket (60 g)|320|4.6|35|18
Ülker Çikolatalı Gofret|1 adet (36 g)|195|2.3|21|11.2
Dido|1 adet (35 g)|187|2.4|20|10.8
Albeni|1 adet (40 g)|200|2.1|25|10
Metro|1 adet (36 g)|159|1.7|25|5.8
Metro büyük boy|1 adet (50 g)|222|2.3|35|8
Eti Canga|1 adet (45 g)|239|5.4|20|15
Eti Karam|1 adet (35 g)|188|2|20|11
Tadelle|1 adet (30 g)|163|2.6|15.5|10
Çokonat|1 adet (33 g)|178|2.6|18|10.6
Hobby|1 adet (25 g)|117|1.5|15.5|5.4
Caramio|1 adet (32 g)|158|1.7|20|7.9
Eti Cici Bebe|5 adet|75|1.4|13|2
Hoşbeş|1 paket (40 g)|205|1.8|26|10.5
Snickers|1 adet (50 g)|242|4.3|30|11.3
Mars|1 adet (51 g)|228|2.2|35|8.5
Twix|1 paket (50 g)|248|2.2|32|12
Bounty|1 paket (57 g)|278|2.1|33.5|14.6
KitKat|1 paket (41.5 g)|215|2.8|26|11
Milky Way|1 adet (21.5 g)|96|0.8|15.5|3.4
Milka|30 g|160|2|17.5|8.9
Toblerone|30 g|161|1.7|18|8.9
Ferrero Rocher|1 adet|75|1|5.6|5.3
Raffaello|1 adet|63|0.7|3.9|4.8
Kinder Bueno|1 paket (43 g)|246|3.7|21.3|16
Kinder Sürpriz|1 adet|113|1.7|10.5|7
Kinder çikolata|2 parmak (25 g)|142|2.2|13.4|8.8
Kinder Joy|1 adet|108|1.4|10.6|6.6
M&M's fıstıklı|1 paket (45 g)|230|4.3|26.5|11.5
Bonibon|1 paket (24 g)|113|1.2|17|4.4
Maltesers|1 paket (37 g)|186|2.8|23|9
Lindt Lindor|1 adet|75|0.6|5.4|5.8
After Eight|2 adet|67|0.4|11.7|2.1
Çikolatalı draje|30 g|150|2.2|18|7.5
#Bisküvi ve kek
Bisküvi|4 adet|180|2.5|26|7
Pötibör|4 adet (28 g)|122|2.2|21|3.2
Yulaflı bisküvi (Burçak)|4 adet (32 g)|147|2.6|21|5.6
Biskrem|1 paket (40 g)|199|2.6|25|9.8
Çokoprens|1 adet (30 g)|153|1.7|18.5|7.8
Hanımeller|3 adet (30 g)|146|1.8|19.5|6.9
Halley|1 adet (30 g)|132|1.7|20|5.1
Eti Cin|1 adet (25 g)|108|0.9|18.5|3.2
Eti Puf|2 adet|72|0.6|13|2
Tutku|1 paket (40 g)|206|2.4|25|11
Negro|4 adet (40 g)|190|2|27|8
Oreo|4 adet (44 g)|210|2.2|30|8.7
İkram|4 adet (36 g)|180|2|23|8.7
Probis|1 paket (28 g)|130|2.3|18|5.3
Petit Beurre çikolatalı|3 adet (39 g)|195|2.5|25|9.3
Dankek|1 dilim (40 g)|165|2|21|8
Popkek|1 adet (45 g)|194|2.5|25|9.2
Eti Browni Intense|1 adet (50 g)|228|2.3|26.5|12
Browni Gold|1 adet (40 g)|180|2|21|9.7
Topkek|1 adet (40 g)|167|2|21|8.3
Luppo|1 adet (30 g)|135|1.5|17|6.7
Olala sufle|1 adet (70 g)|290|3.5|34|15.5
Kremalı rulo kek|1 dilim (50 g)|195|2.5|26|9
Damla çikolatalı kurabiye|1 adet (30 g)|148|1.7|19|7.3
Un kurabiyesi|2 adet|210|2.5|22|12.5
Elmalı kurabiye|1 adet|180|2.3|25|8
Yulaflı kurabiye|1 adet|120|2|17|5
Acıbadem kurabiyesi|1 adet|130|2.6|18|5.5
Muffin (çikolatalı)|1 adet|400|6|51|19.5
Kakaolu kek|1 dilim|260|4.5|35|11.5
Limonlu kek|1 dilim|240|4|34|10
Havuçlu kek|1 dilim|280|4.5|36|13.5
Islak kek|1 dilim|310|4.5|43|14
Muzlu ekmek|1 dilim|200|3.5|31|7.5
Donut|1 adet|270|4|31|14.5
Çikolatalı donut|1 adet|330|4.5|38|18
Makaron|2 adet|150|2.5|18|7.5
Kraker (tuzlu)|1 paket (40 g)|185|3.8|26|7.3
Çubuk kraker|1 paket (40 g)|160|4|28|3.5
Crax baharatlı|1 paket (80 g)|330|6.8|57|10.6
Balık kraker|1 paket (40 g)|180|4|27|6.2
Susamlı çubuk|40 g|180|5|25|6.8
#Cips ve atıştırmalık
Cips|50 g|268|3.3|26|17
Lay's Klasik|50 g|274|3|25.7|17.3
Ruffles|50 g|270|3.2|26.5|17
Doritos|50 g|248|3.5|29|13
Cheetos|50 g|260|3|29|14.5
Pringles|50 g|268|2.5|27|16.5
Çerezza|50 g|245|3.5|32|11.5
Mısır cipsi|50 g|250|3.5|30|13
Tortilla cipsi|50 g|240|3.5|31|11.5
Fırınlanmış cips|50 g|215|3|35|6.5
Sebze cipsi|30 g|145|1.5|15|8.8
Pancar cipsi|30 g|140|2|16|7.5
Muz cipsi|30 g|155|0.7|17.5|10
Patlamış mısır|30 g|140|3|18|7
Patlamış mısır (yağsız)|30 g|115|3.7|23|1.3
Sinema mısırı (orta)|1 kova|600|9|68|33
Karamelli mısır|30 g|130|1.1|24|3.8
Pop corn (mikrodalga)|1 paket (100 g)|500|9|52|28
Kurutulmuş et (jerky)|30 g|85|13|4|1.8
Deniz yosunu cipsi|1 paket (5 g)|28|1.5|1.2|2
Tuzlu fıstık|1 paket (40 g)|240|10|7|20
Yulaf patlağı|2 adet|72|2|14|0.8
Jelibon|50 g|172|3.3|38.5|0.1
Haribo|50 g|172|3.4|38.5|0.1
Ekşi şeker|30 g|110|0.2|26.5|0.3
Şeker (akide)|3 adet|60|0|15|0
Lolipop|1 adet|45|0|11.3|0
Marshmallow|4 adet (28 g)|90|0.5|22.8|0
Yumuşak şeker (Olips, Mentos)|3 adet|30|0|7.5|0.1
Sakız (şekersiz)|2 adet|5|0|2|0
Sakız (şekerli)|1 adet|10|0|2.5|0
#Tatlı
Baklava|1 dilim|245|4|28|14
Fıstıklı baklava|1 dilim|260|5|27|15
Soğuk baklava|1 dilim|250|4.5|28|13.5
Cevizli ev baklavası|1 dilim|230|3.5|27|12.5
Şöbiyet|1 adet|260|4.5|28|14.5
Fıstık sarma|1 dilim|210|5|17|13.5
Bülbül yuvası|1 adet|230|3.5|27|12
Tulumba|3 adet|270|2.5|39|11.5
Lokma|5 adet|300|3|45|12
Halka tatlısı|1 adet|320|3|47|13.5
Kadayıf|1 porsiyon|390|6|52|18
Ekmek kadayıfı (kaymaklı)|1 porsiyon|450|6|72|16
Künefe|1 porsiyon|560|13|62|30
Katmer|1 porsiyon|620|12|58|38
Şekerpare|2 adet|320|4|49|12.5
Revani|1 dilim|290|4.5|46|10
Kemalpaşa|3 adet|270|5|46|7.5
İrmik helvası|1 porsiyon|360|5|46|17.5
Un helvası|1 porsiyon|380|4.5|46|20
Dondurmalı irmik helvası|1 porsiyon|430|6.5|56|20.5
Sütlaç|1 kase|260|7|46|6
Fırın sütlaç|1 kase|280|8|47|7
Kazandibi|1 porsiyon|240|6|40|6.5
Tavuk göğsü tatlısı|1 porsiyon|230|7|38|5.8
Muhallebi|1 kase|210|6|34|5.8
Supangle|1 kase|280|6|41|10.5
Keşkül|1 kase|260|7|36|10
Güllaç|1 porsiyon|250|7|43|6
Aşure|1 kase|280|5.5|58|3.5
Zerde|1 kase|210|1.5|50|0.5
Magnolia|1 kase|370|6|46|18.5
Puding (çikolatalı)|1 kase|190|5|30|5.5
Trileçe|1 dilim|320|8|42|13.5
Profiterol|1 porsiyon|390|7|40|22.5
Ekler|1 adet|220|4|22|13
Tiramisu|1 dilim|370|6|38|21
Cheesecake|1 dilim|400|7|35|26
San Sebastian|1 dilim|440|8|30|32
Sufle|1 adet|420|7|45|24
Brownie|1 dilim|320|4|41|16.5
Çikolatalı pasta|1 dilim|400|5|48|21.5
Meyveli pasta|1 dilim|310|4|40|15
Doğum günü pastası|1 dilim|380|4.5|50|18.5
Mozaik pasta|1 dilim|330|4|42|17
Elmalı turta|1 dilim|320|3|45|15
Lokum|3 adet|110|0.2|27|0.1
Fıstıklı lokum|3 adet|135|1.5|26|3
Cezerye|2 dilim|150|2|26|4.5
Pişmaniye|30 g|135|1.5|19|6
Kabak tatlısı|1 porsiyon|270|2|56|5.5
Ayva tatlısı|1 porsiyon|290|1.5|60|6
İncir tatlısı|1 porsiyon|290|4.5|52|8
Panna cotta|1 kase|330|4|28|23
Krem brule|1 kase|340|5|28|23.5
Cup dubai çikolatası|1 porsiyon|560|9|52|36
Dubai çikolatası|1 dilim (50 g)|280|4.5|24|18.5
#Dondurma
Dondurma|2 top|270|4.5|32|14
Maraş dondurması|2 top|230|5|33|9
Külahta dondurma|1 top|160|3|22|7
Light dondurma|2 top|170|5|26|5
Sorbe|2 top|140|0.4|35|0.1
Donuk yoğurt|1 kase|190|6|36|2.5
Magnum Classic|1 adet (100 ml)|308|3.6|28|20
Magnum Badem|1 adet (100 ml)|324|4.8|28|21.5
Magnum White|1 adet (100 ml)|300|3.5|29|19
Magnum Mini|1 adet (55 ml)|170|2|16|11
Cornetto|1 adet (120 ml)|270|3.5|34|13.5
Max|1 adet|95|1.2|14|3.8
Twister|1 adet|95|0.5|19|1.8
Buz parmak|1 adet|60|0|15|0
Nogger|1 adet|260|3.5|26|15.5
Dondurmalı sandviç|1 adet|200|3.5|30|7.5
McFlurry Oreo|1 adet|340|8|53|11
Sundae|1 adet|300|6|50|8.5
#Sıcak içecek
Çay (şekersiz)|1 bardak|2|0|0.4|0
Çay (1 şekerli)|1 bardak|14|0|3.4|0
Çay (2 şekerli)|1 bardak|26|0|6.4|0
Yeşil çay|1 bardak|2|0|0.2|0
Bitki çayı|1 bardak|2|0|0.4|0
Ihlamur|1 bardak|2|0|0.4|0
Ballı ıhlamur|1 bardak|45|0|11.5|0
Elma çayı (toz)|1 bardak|55|0|13.5|0
Sütlü çay|1 bardak|55|1.8|7.5|2
Türk kahvesi|1 fincan|7|0.3|1|0.2
Türk kahvesi (orta)|1 fincan|22|0.3|5|0.2
Türk kahvesi (şekerli)|1 fincan|38|0.3|9|0.2
Sütlü Türk kahvesi|1 fincan|50|2.5|4|2.6
Dibek kahvesi|1 fincan|35|0.8|5.5|1.1
Menengiç kahvesi (sütlü)|1 fincan|95|3.5|8|5.5
Filtre kahve|1 kupa|3|0.3|0|0
Sütlü filtre kahve|1 kupa|25|1.5|2|1.3
Espresso|1 shot|3|0.2|0.5|0
Americano|1 kupa|10|0.6|1.6|0
Latte|330 ml|180|10|15|9
Latte (yağsız sütlü)|330 ml|110|11|16|0.3
Vanilyalı latte|330 ml|240|9|34|7.5
Karamelli latte|330 ml|245|9|35|7.5
Pumpkin spice latte|350 ml|380|12|51|14
Cappuccino|240 ml|110|6|9|5.7
Flat white|240 ml|130|7.5|10.5|6.5
Cortado|120 ml|55|3|4.5|2.8
Macchiato|1 shot|13|0.8|1.1|0.6
Caramel macchiato|350 ml|250|10|34|7
Mocha|350 ml|330|11|42|14
White chocolate mocha|350 ml|400|13|53|15.5
Matcha latte|350 ml|220|10|29|7
Chai latte|350 ml|230|7|42|4
Nescafe 2'si 1 arada|1 paket (10 g)|47|0.3|6.7|2.1
Nescafe 3'ü 1 arada|1 paket (17.5 g)|77|0.4|13.5|2.4
Granül kahve (sade)|1 kupa|4|0.2|0.7|0
Sıcak çikolata|250 ml|240|8|33|8.8
Sahlep|1 bardak|180|6|30|4.5
Sıcak süt|1 bardak|122|6.4|9.6|6.6
Ballı süt|1 bardak|185|6.4|26.5|6.6
#Soğuk içecek
Su|1 bardak|0|0|0|0
Maden suyu|200 ml|0|0|0|0
Meyveli soda|200 ml|68|0|17|0
Kola|330 ml|139|0|35|0
Kola (şekersiz)|330 ml|1|0|0|0
Kola (büyük boy)|500 ml|210|0|53|0
Fanta|330 ml|125|0|31|0
Fanta (şekersiz)|330 ml|3|0|0.5|0
Sprite|330 ml|125|0|31|0
Sprite (şekersiz)|330 ml|3|0|0|0
Pepsi|330 ml|139|0|35|0
Pepsi Max|330 ml|1|0|0|0
Yedigün|330 ml|130|0|32|0
Schweppes|250 ml|95|0|23.5|0
Uludağ Gazoz|250 ml|88|0|21.5|0
Gazoz|250 ml|95|0|23.5|0
Limonata|300 ml|135|0.3|34|0
Lipton Ice Tea|330 ml|63|0|15|0
Lipton Ice Tea (şekersiz)|330 ml|3|0|0.3|0
Fuse Tea|330 ml|63|0|15|0
Cold brew|350 ml|5|0.3|0.7|0
Iced americano|350 ml|10|0.6|1.6|0
Iced latte|350 ml|130|7.5|11|6.5
Iced caramel macchiato|350 ml|250|9|35|7
Iced mocha|350 ml|320|9|40|13
Iced white chocolate mocha|350 ml|380|10|52|14.5
Frappe (karamelli)|350 ml|370|4|55|15
Frappe (kahveli)|350 ml|230|3|46|3
Hazır soğuk kahve|250 ml|155|6|22|4.5
Enerji içeceği|250 ml|112|0|28|0
Red Bull|250 ml|112|0|27.5|0
Red Bull (şekersiz)|250 ml|8|0|1|0
Monster|500 ml|235|0|58|0
Monster Ultra (şekersiz)|500 ml|12|0|4|0
Portakal suyu|200 ml|90|1.4|21|0.4
Taze sıkma portakal suyu|250 ml|112|1.7|26|0.5
Taze sıkma nar suyu|250 ml|135|0.4|33|0.7
Elma suyu|200 ml|92|0.2|22.6|0.3
Vişne suyu (nektar)|200 ml|100|0.4|24.5|0
Şeftali suyu (nektar)|200 ml|98|0.6|23.5|0
Karışık meyve suyu (nektar)|200 ml|96|0.4|23.5|0
Kayısı suyu (nektar)|200 ml|100|0.6|24|0
Domates suyu|200 ml|34|1.6|7.4|0.2
Havuç suyu|200 ml|80|1.9|18.6|0.3
Ananas suyu|200 ml|106|0.7|25.7|0.2
Yeşil smoothie|300 ml|150|3|34|1
Muzlu çilekli smoothie|300 ml|210|5|44|2.5
Milkshake (çikolatalı)|350 ml|430|11|63|15
Milkshake (çilekli)|350 ml|410|10|62|13.5
Şalgam suyu|300 ml|24|1|4.5|0
Turşu suyu|200 ml|10|0.3|2|0
Boza|1 bardak (250 ml)|230|3|54|0.5
Şerbet|200 ml|110|0|27.5|0
Kompost|1 kase|130|0.5|32|0.1
Hoşaf|1 kase|150|1|37|0.1
Hindistan cevizi suyu|250 ml|48|1.8|9.3|0.5
Kombucha|330 ml|50|0|12|0
Bubble tea|500 ml|350|3|72|5.5
#Alkollü içecek
Bira|330 ml|142|1.6|11.7|0
Bira (50'lik)|500 ml|215|2.4|17.7|0
Light bira|330 ml|96|0.8|5.4|0
Alkolsüz bira|330 ml|80|0.8|17|0
Kırmızı şarap|150 ml|125|0.1|3.8|0
Beyaz şarap|150 ml|121|0.1|3.8|0
Rakı|1 duble (80 ml)|205|0|0|0
Viski|1 tek (40 ml)|89|0|0|0
Votka|1 tek (40 ml)|89|0|0|0
Cin|1 tek (40 ml)|89|0|0|0
Cin tonik|1 bardak|170|0|15|0
Mojito|1 bardak|170|0.2|20|0
Tekila|1 shot (40 ml)|89|0|0|0
Likör|1 kadeh (40 ml)|130|0|14|0
#Sos ve yağ
Zeytinyağı|1 yemek kaşığı|120|0|0|13.5
Ayçiçek yağı|1 yemek kaşığı|120|0|0|13.5
Hindistan cevizi yağı|1 yemek kaşığı|117|0|0|13.5
Margarin|1 tatlı kaşığı|36|0|0|4
Ketçap|1 yemek kaşığı|17|0.2|4.2|0
Mayonez|1 yemek kaşığı|100|0.2|0.3|11
Light mayonez|1 yemek kaşığı|40|0.1|1.5|3.7
Hardal|1 tatlı kaşığı|4|0.2|0.3|0.2
Acı sos|1 tatlı kaşığı|1|0|0.1|0
Barbekü sos|1 yemek kaşığı|29|0.1|7|0.1
Ranch sos|1 yemek kaşığı|65|0.2|1|6.7
Sarımsaklı mayonez|1 yemek kaşığı|80|0.2|1.5|8.2
Sezar sos|1 yemek kaşığı|78|0.4|0.5|8.5
Soya sosu|1 yemek kaşığı|9|1.3|0.8|0.1
Tatlı ekşi sos|1 yemek kaşığı|30|0|7.3|0
Tatlı acı sos|1 yemek kaşığı|35|0.1|8.5|0
Nar ekşisi|1 yemek kaşığı|45|0.1|11|0
Pesto sos|1 yemek kaşığı|80|1|1|8
Domates sosu|100 g|50|1.5|8|1.4
Beşamel sos|100 g|130|4|10|8.3
Domates salçası|1 yemek kaşığı|14|0.7|3|0.1
Biber salçası|1 yemek kaşığı|16|0.6|3|0.2
Sirke|1 yemek kaşığı|3|0|0.1|0
Toz şeker|1 tatlı kaşığı|16|0|4|0
Küp şeker|1 adet|12|0|3|0
Akçaağaç şurubu|1 yemek kaşığı|52|0|13.4|0
Çikolata sosu|1 yemek kaşığı|55|0.5|12|0.6
Kakao|1 yemek kaşığı|12|1|3|0.7
Un|1 yemek kaşığı|28|0.8|6|0.1
Susam|1 yemek kaşığı|52|1.6|2.1|4.5`
let g = ''
export const FOODS: Food[] = raw.split('\n').flatMap(l => { if (l[0] === '#') { g = l.slice(1); return [] } const [n, u, k, p, c, f] = l.split('|'); return [{ n, u, k: +k, p: +p, c: +c, f: +f, g }] })
export const GROUPS = [...new Set(FOODS.map(f => f.g!))]
export const MEALS = ['Kahvaltı', 'Öğle', 'Akşam', 'Ara öğün']
export const fold = (s: string) => s.toLocaleLowerCase('tr').replace(/[ıİ]/g, 'i').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
/** Every typed word must start some word of the name (or its group), so "tavuk dürüm" finds "Tavuk döner dürüm". */
const words = (s: string) => fold(s).split(/[^a-z0-9%]+/).filter(Boolean)
const keys = new WeakMap<Food, string[]>()
const keyOf = (f: Food) => { let k = keys.get(f); if (!k) keys.set(f, k = words(f.n + ' ' + (f.g ?? ''))); return k }
export const hit = (f: Food, q: string) => { const k = keyOf(f), t = fold(q.trim()); return !t || fold(f.n).includes(t) || words(q).every(w => k.some(x => x.startsWith(w))) }
/** 0 is the name itself, 1 starts with the words, 2 has them as whole words, 3 the rest. */
export const rank = (f: Food, q: string) => { const t = fold(q.trim()), n = fold(f.n); return !t || n === t ? 0 : n.startsWith(t) && !/[a-z0-9]/.test(n[t.length]) ? 1 : ` ${n} `.includes(` ${t} `) ? 2 : n.startsWith(t) ? 3 : 4 }
