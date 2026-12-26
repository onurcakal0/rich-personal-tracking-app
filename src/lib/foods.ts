export type Food = { n: string; u: string; k: number; p: number; c: number; f: number; custom?: boolean }
/** Yaklaşık değerler; bir porsiyon için kcal, protein, karbonhidrat, yağ. */
const raw = `Haşlanmış yumurta|1 adet|78|6.3|0.6|5.3
Menemen|1 porsiyon|230|12|9|16
Sucuklu yumurta|1 porsiyon|390|22|2|33
Omlet|2 yumurta|190|13|1.5|15
Beyaz peynir|30 g|80|5|0.8|6.5
Kaşar peyniri|30 g|105|7.5|0.5|8.2
Lor peyniri|100 g|98|11|3.4|4.3
Zeytin|5 adet|35|0.2|1|3.5
Simit|1 adet|320|10|58|6
Poğaça|1 adet|270|6|32|13
Su böreği|1 dilim|300|10|30|15
Ekmek|1 dilim|70|2.3|13|0.8
Tam buğday ekmeği|1 dilim|65|3|11.5|1
Lavaş|1 adet|170|5|34|1.5
Bal|1 yemek kaşığı|64|0|17|0
Reçel|1 yemek kaşığı|50|0|13|0
Fıstık ezmesi|1 yemek kaşığı|95|4|3|8
Tereyağı|1 tatlı kaşığı|36|0|0|4
Yulaf|50 g|190|6.5|33|3.5
Granola|50 g|230|5|32|9
Süt|200 ml|122|6.4|9.6|6.6
Yoğurt|200 g|122|7|9.4|6.6
Süzme yoğurt|150 g|145|13|6|7.5
Ayran|200 ml|75|4|5.5|4
Kefir|200 ml|110|6.5|9|5
Tavuk göğsü|100 g|165|31|0|3.6
Tavuk but|100 g|210|26|0|11
Tavuk şiş|1 porsiyon|320|42|4|15
Izgara köfte|1 porsiyon|360|28|8|24
Adana kebap|1 porsiyon|520|32|10|39
Tavuk döner dürüm|1 adet|560|32|58|22
Et döner dürüm|1 adet|650|34|56|32
İskender|1 porsiyon|850|45|58|48
Lahmacun|1 adet|270|12|34|9
Kıymalı pide|1 adet|720|32|88|26
Biftek|100 g|250|27|0|15
Kıyma (az yağlı)|100 g|215|26|0|12
Somon|100 g|208|20|0|13
Ton balığı|1 kutu|130|26|0|2.5
Hamsi tava|1 porsiyon|380|28|14|23
Hindi füme|50 g|52|9|1|1.3
Pirinç pilavı|1 porsiyon|260|4.5|50|5
Bulgur pilavı|1 porsiyon|220|6|40|5
Makarna|1 porsiyon|310|11|62|2
Mantı|1 porsiyon|480|20|58|18
Mercimek çorbası|1 kase|170|9|26|4
Ezogelin çorbası|1 kase|165|7|27|3.5
Tarhana çorbası|1 kase|150|6|24|3.5
Kuru fasulye|1 porsiyon|290|15|40|8
Nohut yemeği|1 porsiyon|310|14|42|10
Barbunya|1 porsiyon|250|12|34|8
Karnıyarık|1 porsiyon|340|13|16|26
Dolma|5 adet|250|5|32|12
Çiğ köfte dürüm|1 adet|380|9|72|7
Patates haşlama|150 g|130|3|30|0.2
Patates kızartması|1 porsiyon|365|4|48|17
Mevsim salata|1 kase|70|2|8|4
Çoban salata|1 kase|95|2|9|6
Cacık|1 kase|90|5|7|5
Zeytinyağı|1 yemek kaşığı|120|0|0|13.5
Muz|1 adet|105|1.3|27|0.4
Elma|1 adet|95|0.5|25|0.3
Portakal|1 adet|62|1.2|15|0.2
Çilek|150 g|48|1|11.5|0.5
Karpuz|1 dilim|85|1.7|21|0.4
Üzüm|100 g|69|0.7|18|0.2
Avokado|yarım|160|2|8.5|15
Hurma|3 adet|66|0.6|18|0
Badem|30 g|174|6.4|6.5|15
Ceviz|30 g|196|4.6|4|19.5
Fındık|30 g|188|4.5|5|18
Kuru üzüm|30 g|90|0.9|24|0.1
Whey protein|1 ölçek|120|24|3|1.5
Protein bar|1 adet|210|20|20|7
Hamburger|1 adet|540|27|44|28
Pizza|1 dilim|285|12|36|10
Tost|1 adet|330|15|34|15
Tavuklu sandviç|1 adet|390|26|42|13
Baklava|1 dilim|245|4|28|14
Sütlaç|1 kase|260|7|46|6
Künefe|1 porsiyon|560|13|62|30
Dondurma|2 top|270|4.5|32|14
Bitter çikolata|20 g|115|1.6|9|8
Sütlü çikolata|30 g|160|2.3|18|9
Bisküvi|4 adet|180|2.5|26|7
Cips|50 g|268|3.3|26|17
Patlamış mısır|30 g|140|3|18|7
Çay (şekersiz)|1 bardak|2|0|0.4|0
Türk kahvesi|1 fincan|7|0.3|1|0.2
Filtre kahve|1 kupa|3|0.3|0|0
Latte|330 ml|180|10|15|9
Kola|330 ml|139|0|35|0
Kola (şekersiz)|330 ml|1|0|0|0
Portakal suyu|200 ml|90|1.4|21|0.4
Enerji içeceği|250 ml|112|0|28|0
Humus|50 g|120|4|8|8`
export const FOODS: Food[] = raw.split('\n').map(l => { const [n, u, k, p, c, f] = l.split('|'); return { n, u, k: +k, p: +p, c: +c, f: +f } })
export const MEALS = ['Kahvaltı', 'Öğle', 'Akşam', 'Ara öğün']
export const fold = (s: string) => s.toLocaleLowerCase('tr').replace(/[ıİ]/g, 'i').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
