// A1.1 · Модуль 1–2 (L1–L6) ба Модуль 3-ийн эхний хоёр бүлэг (L7–L8).
// Агуулга нь A1 түвшний сэдэв, дүрмийн дарааллаар бичигдсэн. Асуулт нэмэхдээ жагсаалтын төгсгөлд нэмнэ.
import { A, F, M, O, P, build } from './kit';
import type { Lesson } from './types';

export const L01: Lesson = {
  id: 'L01', num: 1, book: 'A1.1', module: 1,
  title: 'Ich heiße Miriam.', topic: 'Мэндлэх, танилцах, хаанаас ирсэн',
  grammar: ['heißen, kommen, sein, lernen (ганц тоо)', 'W-асуулт: Wie? Woher? Wo?', 'aus + улс'],
  tip: `<p><b>Мэндлэх:</b> Hallo! / Guten Morgen! / Guten Tag! / Guten Abend! · <b>Салах:</b> Tschüss! / Auf Wiedersehen! / Gute Nacht!</p>
<div class="tbl"><table><tr><th></th><th>heißen</th><th>kommen</th><th>sein</th></tr>
<tr><td>ich</td><td>heiße</td><td>komme</td><td><b>bin</b></td></tr>
<tr><td>du</td><td><b>heißt</b></td><td>kommst</td><td><b>bist</b></td></tr>
<tr><td>er / sie</td><td>heißt</td><td>kommt</td><td><b>ist</b></td></tr>
<tr><td>Sie (эелдэг)</td><td>heißen</td><td>kommen</td><td>sind</td></tr></table></div>
<p><b>W-асуулт:</b> асуух үг → үйл үг → өгүүлэгдэхүүн. <i>Wie heißt du? Woher kommst du? Wo wohnst du?</i></p>
<p><b>Хариулт:</b> Ich heiße … · Ich komme <b>aus</b> der Mongolei / aus Deutschland / aus der Schweiz / aus den USA.</p>
<p><b>Сайн уу асуух:</b> Wie geht's? – Gut, danke. Und dir? (du) · Wie geht es Ihnen? – Danke, gut. Und Ihnen? (Sie)</p>`,
  items: build('L01', [
    F('Wie ___ du? – Ich heiße Bold. (heißen)', ['heißt'], 'du heißt (-ß + t).'),
    F('Ich ___ aus der Mongolei. (kommen)', ['komme'], 'ich → -e.'),
    F('Woher ___ du? (kommen)', ['kommst'], 'du → -st.'),
    F('Ich ___ Saraa. (sein)', ['bin'], 'sein: ich bin, du bist, er ist.'),
    F('___ du Anna? (sein)', ['Bist'], 'du bist.'),
    F('Er ___ Tom. (sein)', ['ist'], 'er ist.'),
    F('Sie ___ Frau Müller, oder? (sein, эелдэг)', ['sind'], 'Sie (эелдэг) → sind.'),
    F('Wie ___ Sie? (heißen, эелдэг)', ['heißen'], 'Sie → heißen.'),
    F('Ich ___ Deutsch. (lernen)', ['lerne'], 'ich lerne.'),
    F('Lernst du auch Deutsch? – Ja, ich ___ auch Deutsch. (lernen)', ['lerne'], 'ich lerne.'),
    M('Wie geht\'s? – Gut, danke. Und ___?', ['du', 'dir', 'dich', 'dein'], 1, '"Und dir?" — du-гийн Dativ.'),
    M('Wie geht es Ihnen? – Danke, gut. Und ___?', ['Sie', 'Ihnen', 'dir', 'ihr'], 1, 'Эелдэг: Und Ihnen?'),
    M('___ kommst du? – Aus Korea.', ['Wie', 'Wo', 'Woher', 'Was'], 2, 'Woher = хаанаас.'),
    M('___ heißen Sie? – Müller.', ['Wie', 'Wo', 'Woher', 'Wer'], 0, 'Нэр асуухад Wie.'),
    M('___ wohnst du? – In Ulaanbaatar.', ['Woher', 'Wo', 'Wie', 'Was'], 1, 'Wo = хаана.'),
    M('Ich komme ___ Japan.', ['aus', 'in', 'von', 'nach'], 0, 'Хаанаас ирсэн → aus.'),
    M('Ich komme aus ___ Mongolei.', ['–', 'der', 'die', 'dem'], 1, 'die Mongolei → aus der Mongolei.'),
    M('Ich komme aus ___ Schweiz.', ['–', 'die', 'der', 'den'], 2, 'die Schweiz → aus der Schweiz.'),
    M('Ich komme aus ___ USA.', ['der', 'den', 'die', '–'], 1, 'die USA (олон тоо) → aus den USA.'),
    M('Оройн 21 цагт уулзахад:', ['Guten Morgen!', 'Guten Abend!', 'Gute Nacht!', 'Guten Tag!'], 1, 'Guten Abend — орой мэндлэх. Gute Nacht — унтахын өмнө салах.'),
    M('Салах үед (найздаа):', ['Hallo!', 'Tschüss!', 'Guten Tag!', 'Wie geht\'s?'], 1, 'Tschüss! (найз), Auf Wiedersehen! (албан).'),
    O('woher|kommst|du', ['woher kommst du'], '?', 'W-асуулт: асуух үг → үйл үг → өгүүлэгдэхүүн.'),
    O('ich|komme|aus|der Mongolei', ['ich komme aus der mongolei', 'aus der mongolei komme ich'], '.', 'Үйл үг 2-р байранд.'),
    O('wie|heißen|Sie', ['wie heißen sie'], '?'),
    P([['Guten Morgen!', 'Өглөөний мэнд!'], ['Auf Wiedersehen!', 'Баяртай! (албан)'], ['Wie geht\'s?', 'Сайн уу? Ямар байна?'], ['Danke, gut.', 'Баярлалаа, сайн.'], ['Tschüss!', 'Баяртай! (найз)']]),
    P([['Deutschland', 'Герман'], ['Österreich', 'Австри'], ['die Schweiz', 'Швейцарь'], ['die Mongolei', 'Монгол'], ['China', 'Хятад']]),
  ]),
};

export const L02: Lesson = {
  id: 'L02', num: 2, book: 'A1.1', module: 1,
  title: 'Was macht ihr beruflich?', topic: 'Мэргэжил, гэр бүлийн байдал, тоо 1–100',
  grammar: ['Үйл үгийн хувилал (ганц ба олон тоо)', 'nicht-ээр үгүйсгэх', 'als, bei, in · -in төгсгөл'],
  tip: `<div class="tbl"><table><tr><th></th><th>wohnen</th><th>arbeiten</th><th>haben</th><th>sein</th></tr>
<tr><td>ich</td><td>wohne</td><td>arbeite</td><td>habe</td><td>bin</td></tr>
<tr><td>du</td><td>wohnst</td><td>arbeit<b>e</b>st</td><td><b>hast</b></td><td>bist</td></tr>
<tr><td>er/sie/es</td><td>wohnt</td><td>arbeit<b>e</b>t</td><td><b>hat</b></td><td>ist</td></tr>
<tr><td>wir</td><td>wohn<b>en</b></td><td>arbeiten</td><td>haben</td><td>sind</td></tr>
<tr><td>ihr</td><td>wohn<b>t</b></td><td>arbeit<b>e</b>t</td><td>hab<b>t</b></td><td>seid</td></tr>
<tr><td>sie/Sie</td><td>wohnen</td><td>arbeiten</td><td>haben</td><td>sind</td></tr></table></div>
<p><b>Мэргэжил:</b> Ich arbeite <b>als</b> Lehrer <b>bei</b> Siemens <b>in</b> Berlin. · Эмэгтэй хэлбэр: der Lehrer → die Lehrer<b>in</b>, der Arzt → die Ärzt<b>in</b>.</p>
<p><b>nicht:</b> Ich bin <b>nicht</b> verheiratet. Ich wohne <b>nicht</b> in Berlin.</p>
<p><b>Тоо:</b> 21 = einundzwanzig · 35 = fünfunddreißig · 99 = neunundneunzig (нэгж + und + арав).</p>`,
  items: build('L02', [
    F('Wir ___ in Darkhan. (wohnen)', ['wohnen'], 'wir → -en.'),
    F('Ihr ___ in Berlin, oder? (wohnen)', ['wohnt'], 'ihr → -t.'),
    F('Er ___ als Arzt. (arbeiten)', ['arbeitet'], 'arbeiten: -t-ээр төгссөн үндэс → er arbeitet.'),
    F('Du ___ bei BMW. (arbeiten)', ['arbeitest'], 'du arbeitest.'),
    F('___ du Kinder? (haben)', ['Hast'], 'du hast.'),
    F('Sie (тэр эм) ___ zwei Kinder. (haben)', ['hat'], 'er/sie hat.'),
    F('___ ihr Kinder? (haben)', ['Habt'], 'ihr habt.'),
    F('Wir ___ Studenten. (sein)', ['sind'], 'wir sind.'),
    F('___ ihr verheiratet? (sein)', ['Seid'], 'ihr seid.'),
    F('Sie (тэд) ___ in Wien. (leben)', ['leben'], 'sie (олон) → leben.'),
    M('Was ___ ihr beruflich?', ['macht', 'machen', 'machst', 'mache'], 0, 'ihr macht.'),
    M('Ich arbeite ___ Ingenieur.', ['als', 'bei', 'in', 'aus'], 0, 'Мэргэжил → als.'),
    M('Ich arbeite ___ Siemens.', ['als', 'bei', 'in', 'aus'], 1, 'Компани → bei.'),
    M('Ich arbeite ___ Berlin.', ['als', 'bei', 'in', 'aus'], 2, 'Хот → in.'),
    M('Ich bin ___ verheiratet. Ich bin ledig.', ['kein', 'nicht', 'nein', 'keine'], 1, 'Тэмдэг нэрийг nicht-ээр үгүйсгэнэ.'),
    M('der Lehrer → die ___', ['Lehrerin', 'Lehrerinnen', 'Lehrin', 'Lehrere'], 0, 'Эмэгтэй хэлбэр: -in.'),
    M('der Arzt → die ___', ['Arztin', 'Ärztin', 'Ärzte', 'Arztinne'], 1, 'Arzt → Ärztin (умлаут).'),
    M('der Verkäufer → die ___', ['Verkäuferin', 'Verkauferin', 'Verkäuferinnen', 'Verkäufe'], 0, '-in.'),
    M('35 = ?', ['dreißigfünf', 'fünfunddreißig', 'fünfdreißig', 'dreiundfünfzig'], 1, 'нэгж + und + арав.'),
    M('67 = ?', ['siebenundsechzig', 'sechsundsiebzig', 'sechzigsieben', 'siebzigsechs'], 0, 'sieben + und + sechzig.'),
    M('"ledig" = ?', ['гэрлээгүй', 'гэрлэсэн', 'салсан', 'бэлэвсэн'], 0, 'ledig / Single.'),
    O('ich|arbeite|als Lehrerin|in Erdenet', ['ich arbeite als lehrerin in erdenet', 'in erdenet arbeite ich als lehrerin'], '.'),
    O('was|macht|ihr|beruflich', ['was macht ihr beruflich'], '?'),
    P([['verheiratet', 'гэрлэсэн'], ['geschieden', 'салсан'], ['ledig', 'гэрлээгүй'], ['der Beruf', 'мэргэжил'], ['das Kind', 'хүүхэд']]),
    P([['der Student / die Studentin', 'оюутан'], ['der Ingenieur', 'инженер'], ['der Kellner', 'зөөгч'], ['der Arzt', 'эмч'], ['der Programmierer', 'программист']]),
    A('Beruf', 'der', 'die Berufe', 'мэргэжил'), A('Kind', 'das', 'die Kinder', 'хүүхэд'), A('Firma', 'die', 'die Firmen', 'компани'),
  ]),
};

export const L03: Lesson = {
  id: 'L03', num: 3, book: 'A1.1', module: 1,
  title: 'Das ist meine Schwester.', topic: 'Гэр бүл, хэлний мэдлэг',
  grammar: ['mein / dein', 'ja – nein – doch', 'sprechen', 'Annas Bruder (нэр + s)'],
  tip: `<div class="tbl"><table><tr><th></th><th class="der">der Bruder</th><th class="das">das Kind</th><th class="die">die Schwester</th><th class="pl">Pl. Eltern</th></tr>
<tr><td>ich</td><td>mein</td><td>mein</td><td>mein<b>e</b></td><td>mein<b>e</b></td></tr>
<tr><td>du</td><td>dein</td><td>dein</td><td>dein<b>e</b></td><td>dein<b>e</b></td></tr></table></div>
<p><b>ja / nein / doch:</b> Kommst du aus China? – <b>Ja</b>. / <b>Nein</b>. · Kommst du <b>nicht</b> aus China? – <b>Doch</b>! (тийм ээ, ирсэн) / Nein.</p>
<p><b>sprechen:</b> ich spreche, du <b>sprichst</b>, er <b>spricht</b>, wir sprechen, ihr sprecht.</p>
<p><b>Хэний?</b> Annas Bruder = Аннагийн ах · Pauls Mutter = Паулын ээж.</p>`,
  items: build('L03', [
    M('Das ist ___ Bruder.', ['mein', 'meine', 'meinen', 'meiner'], 0, 'der Bruder → mein.'),
    M('Das ist ___ Schwester.', ['mein', 'meine', 'meinen', 'meines'], 1, 'die Schwester → meine.'),
    M('Das sind ___ Eltern.', ['mein', 'meine', 'meinen', 'meins'], 1, 'Олон тоо → meine.'),
    M('Ist das ___ Kind?', ['dein', 'deine', 'deinen', 'deiner'], 0, 'das Kind → dein.'),
    M('Ist das ___ Mutter?', ['dein', 'deine', 'deinen', 'deins'], 1, 'die Mutter → deine.'),
    M('Sprichst du nicht Englisch? – ___, ich spreche Englisch.', ['Ja', 'Nein', 'Doch', 'Nicht'], 2, 'Үгүйсгэсэн асуултад "тийм" → Doch.'),
    M('Sprichst du Englisch? – ___, ein bisschen.', ['Ja', 'Doch', 'Nicht', 'Kein'], 0, 'Энгийн асуулт → Ja.'),
    M('Bist du nicht verheiratet? – ___, ich bin ledig.', ['Doch', 'Nein', 'Ja', 'Nicht'], 1, 'Үгүй гэдгийг баталж байна → Nein.'),
    F('Welche Sprachen ___ du? (sprechen)', ['sprichst'], 'e → i: du sprichst.'),
    F('Er ___ Mongolisch und Russisch. (sprechen)', ['spricht'], 'er spricht.'),
    F('Wir ___ ein bisschen Deutsch. (sprechen)', ['sprechen'], 'wir sprechen.'),
    F('Das ist ___ Vater. (Anna → Аннагийн)', ['Annas'], 'Нэр + s, апостроф хэрэггүй.'),
    M('Die Mutter von meiner Mutter ist meine ___.', ['Tante', 'Oma', 'Schwester', 'Tochter'], 1, 'die Oma / die Großmutter.'),
    M('Der Bruder von meinem Vater ist mein ___.', ['Onkel', 'Opa', 'Cousin', 'Sohn'], 0, 'der Onkel.'),
    M('Mongolisch, ___ und ein bisschen Deutsch.', ['Englisch', 'Engeisch', 'English', 'Englich'], 0, 'Бичлэг: Englisch.'),
    O('das|ist|meine|Schwester', ['das ist meine schwester'], '.'),
    O('sprichst|du|Deutsch', ['sprichst du deutsch'], '?', 'Ja/Nein асуулт: үйл үг эхэнд.'),
    A('Bruder', 'der', 'die Brüder', 'ах, дүү (эр)'), A('Schwester', 'die', 'die Schwestern', 'эгч, дүү (эм)'), A('Mutter', 'die', 'die Mütter', 'ээж'),
    A('Vater', 'der', 'die Väter', 'аав'), A('Sohn', 'der', 'die Söhne', 'хүү'), A('Tochter', 'die', 'die Töchter', 'охин'),
    A('Familie', 'die', 'die Familien', 'гэр бүл'), A('Sprache', 'die', 'die Sprachen', 'хэл'), A('Onkel', 'der', 'die Onkel', 'авга/нагац ах'),
    P([['die Eltern', 'эцэг эх'], ['die Geschwister', 'ах эгч дүүс'], ['die Großeltern', 'өвөө эмээ'], ['der Enkel', 'ач, зээ'], ['die Tante', 'авга/нагац эгч']]),
  ]),
};

export const L04: Lesson = {
  id: 'L04', num: 4, book: 'A1.1', module: 2,
  title: 'Das Bild ist so schön.', topic: 'Тавилга, үнэ, тоо 100–1 000 000',
  grammar: ['der / das / die', 'er / es / sie', 'Тэмдэг нэр: schön, teuer …', 'Тоо 100+'],
  tip: `<p><b>Тодорхой артикл:</b> <span class="der">der</span> Tisch · <span class="das">das</span> Sofa · <span class="die">die</span> Lampe · <span class="pl">die</span> Stühle (олон тоо)</p>
<p><b>Төлөөний үг:</b> der → <b>er</b> · das → <b>es</b> · die → <b>sie</b> · Pl. → <b>sie</b>. <i>Der Tisch ist schön. – Ja, <b>er</b> ist schön.</i></p>
<p><b>Үнэ:</b> Was kostet der Stuhl? – <b>Er</b> kostet 49 Euro. · Was kosten die Stühle? – <b>Sie</b> kosten 90 Euro.</p>
<p><b>Тоо:</b> 100 = (ein)hundert · 245 = zweihundertfünfundvierzig · 1 000 = (ein)tausend · 1 000 000 = eine Million</p>
<p><b>Үнэлэх:</b> schön ↔ hässlich · teuer ↔ billig · groß ↔ klein · modern ↔ alt · praktisch · bequem</p>`,
  items: build('L04', [
    M('Der Tisch ist neu. ___ kostet 200 Euro.', ['Er', 'Es', 'Sie', 'Ihr'], 0, 'der → er.'),
    M('Das Sofa ist teuer. ___ kostet 900 Euro.', ['Er', 'Es', 'Sie', 'Das'], 1, 'das → es.'),
    M('Die Lampe ist schön. ___ ist modern.', ['Er', 'Es', 'Sie', 'Der'], 2, 'die → sie.'),
    M('Die Stühle sind billig. ___ kosten 20 Euro.', ['Er', 'Es', 'Sie', 'Die'], 2, 'Олон тоо → sie.'),
    M('Was ___ die Stühle?', ['kostet', 'kosten', 'kostest', 'koste'], 1, 'Олон тоо → kosten.'),
    M('Was ___ der Schrank?', ['kostet', 'kosten', 'kostest', 'kostt'], 0, 'Ганц тоо → kostet.'),
    M('teuer ↔ ?', ['groß', 'billig', 'schön', 'neu'], 1, 'teuer ↔ billig.'),
    M('schön ↔ ?', ['hässlich', 'klein', 'alt', 'bequem'], 0, 'schön ↔ hässlich.'),
    M('245 = ?', ['zweihundertfünfundvierzig', 'zweihundertvierundfünfzig', 'zweihundertfünfvierzig', 'zweihundertvierzigfünf'], 0, 'hundert + нэгж + und + арав.'),
    M('1 500 = ?', ['eintausendfünfzig', 'tausendfünfhundert', 'fünfzehnhundertzehn', 'tausendfünf'], 1, '(ein)tausend + fünfhundert.'),
    M('1 000 000 = ?', ['eine Million', 'ein Milliarde', 'tausend tausend', 'hunderttausend'], 0, 'eine Million.'),
    F('Wie ___ du das Sofa? – Ich finde es schön. (finden)', ['findest'], 'du findest (-d + e + st).'),
    F('Der Stuhl? ___ ist bequem. (er/es/sie)', ['Er'], 'der Stuhl → er.'),
    F('Das Bett? ___ ist zu groß. (er/es/sie)', ['Es'], 'das Bett → es.'),
    A('Tisch', 'der', 'die Tische', 'ширээ'), A('Stuhl', 'der', 'die Stühle', 'сандал'), A('Sofa', 'das', 'die Sofas', 'буйдан'),
    A('Lampe', 'die', 'die Lampen', 'гэрэл'), A('Bett', 'das', 'die Betten', 'ор'), A('Schrank', 'der', 'die Schränke', 'шүүгээ'),
    A('Regal', 'das', 'die Regale', 'тавиур'), A('Bild', 'das', 'die Bilder', 'зураг'), A('Teppich', 'der', 'die Teppiche', 'хивс'),
    A('Kühlschrank', 'der', 'die Kühlschränke', 'хөргөгч'), A('Uhr', 'die', 'die Uhren', 'цаг'), A('Sessel', 'der', 'die Sessel', 'зөөлөн сандал'),
    O('was|kostet|der Tisch', ['was kostet der tisch'], '?'),
    P([['bequem', 'тухтай'], ['praktisch', 'хэрэгтэй, тохиромжтой'], ['teuer', 'үнэтэй'], ['billig', 'хямд'], ['hässlich', 'муухай']]),
  ]),
};

export const L05: Lesson = {
  id: 'L05', num: 5, book: 'A1.1', module: 2,
  title: 'Ist das ein Tisch?', topic: 'Эд зүйл, өнгө, материал',
  grammar: ['ein / eine', 'kein / keine', 'aus + материал', 'sehen'],
  tip: `<div class="tbl"><table><tr><th></th><th class="der">der</th><th class="das">das</th><th class="die">die</th><th class="pl">Pl.</th></tr>
<tr><td>тодорхой бус</td><td>ein</td><td>ein</td><td>ein<b>e</b></td><td>–</td></tr>
<tr><td>үгүйсгэл</td><td>kein</td><td>kein</td><td>kein<b>e</b></td><td>kein<b>e</b></td></tr></table></div>
<p><i>Ist das ein Handy? – Nein, das ist <b>kein</b> Handy. Das ist ein Tablet.</i></p>
<p><b>kein vs nicht:</b> нэр үг (ein-тэй) → <b>kein</b>; тэмдэг нэр, үйл үг → <b>nicht</b>.</p>
<p><b>Материал:</b> Die Tasche ist <b>aus</b> Leder / Holz / Metall / Glas / Papier / Plastik.</p>
<p><b>sehen:</b> ich sehe, du <b>siehst</b>, er <b>sieht</b>. · <b>Өнгө:</b> rot, blau, grün, gelb, schwarz, weiß, grau, braun.</p>
<p><b>Ойлгохгүй бол:</b> Wie bitte? · Noch einmal, bitte. · Wie heißt das auf Deutsch? · Wie schreibt man das?</p>`,
  items: build('L05', [
    M('Ist das ___ Tisch?', ['ein', 'eine', 'einen', 'einer'], 0, 'der Tisch → ein.'),
    M('Das ist ___ Lampe.', ['ein', 'eine', 'einen', 'einem'], 1, 'die → eine.'),
    M('Nein, das ist ___ Handy.', ['kein', 'keine', 'nicht', 'keinen'], 0, 'das Handy → kein.'),
    M('Das ist ___ Uhr. Das ist ein Kompass.', ['kein', 'keine', 'nicht', 'nein'], 1, 'die Uhr → keine.'),
    M('Das sind ___ Stühle.', ['kein', 'keine', 'nicht', 'keinen'], 1, 'Олон тоо → keine.'),
    M('Das Bild ist ___ schön.', ['kein', 'keine', 'nicht', 'nein'], 2, 'Тэмдэг нэр → nicht.'),
    M('Ist das ein Buch? – Nein, das ist ___ Buch.', ['nicht', 'kein', 'keine', 'ein'], 1, 'Нэр үг → kein.'),
    M('Die Tasche ist ___ Leder.', ['aus', 'von', 'mit', 'in'], 0, 'Материал → aus.'),
    F('___ du das Bild? (sehen)', ['Siehst'], 'e → ie: du siehst.'),
    F('Er ___ fern. (sehen)', ['sieht'], 'er sieht.'),
    M('Wie heißt das ___ Deutsch?', ['in', 'auf', 'mit', 'aus'], 1, 'auf Deutsch.'),
    M('Ойлгоогүй үед:', ['Wie bitte?', 'Wie geht\'s?', 'Bitte schön!', 'Danke!'], 0, 'Wie bitte? = Юу гэнээ?'),
    M('Der Himmel ist ___.', ['blau', 'rot', 'braun', 'gelb'], 0, 'blau = цэнхэр.'),
    M('Schnee ist ___.', ['schwarz', 'weiß', 'grün', 'grau'], 1, 'weiß = цагаан.'),
    F('Ist das ___ Kuli? – Ja, das ist ein Kuli. (ein)', ['ein'], 'der Kuli → ein.'),
    O('das|ist|kein|Tablet', ['das ist kein tablet'], '.'),
    A('Handy', 'das', 'die Handys', 'гар утас'), A('Tasche', 'die', 'die Taschen', 'цүнх'), A('Buch', 'das', 'die Bücher', 'ном'),
    A('Kuli', 'der', 'die Kulis', 'үзэг'), A('Brille', 'die', 'die Brillen', 'нүдний шил'), A('Schlüssel', 'der', 'die Schlüssel', 'түлхүүр'),
    A('Flasche', 'die', 'die Flaschen', 'сав, лонх'), A('Ball', 'der', 'die Bälle', 'бөмбөг'), A('Feuerzeug', 'das', 'die Feuerzeuge', 'асаагуур'),
    P([['rot', 'улаан'], ['grün', 'ногоон'], ['gelb', 'шар'], ['schwarz', 'хар'], ['grau', 'саарал']]),
    P([['das Holz', 'мод (материал)'], ['das Glas', 'шил'], ['das Papier', 'цаас'], ['das Leder', 'арьс'], ['das Metall', 'төмөр']]),
  ]),
};

export const L06: Lesson = {
  id: 'L06', num: 6, book: 'A1.1', module: 2,
  title: 'Wir haben einen Termin.', topic: 'Оффис, техник, утсаар ярих',
  grammar: ['Олон тоо', 'Akkusativ: den / einen / keinen'],
  tip: `<p><b>Akkusativ</b> (юуг? хэнийг?) — зөвхөн <span class="der">der</span>-үг өөрчлөгдөнө:</p>
<div class="tbl"><table><tr><th></th><th class="der">der</th><th class="das">das</th><th class="die">die</th><th class="pl">Pl.</th></tr>
<tr><td>Nominativ</td><td>der / ein / kein</td><td>das / ein / kein</td><td>die / eine / keine</td><td>die / – / keine</td></tr>
<tr><td><b>Akkusativ</b></td><td><b>den / einen / keinen</b></td><td>das / ein / kein</td><td>die / eine / keine</td><td>die / – / keine</td></tr></table></div>
<p>Akkusativ авдаг үйл үг: haben, brauchen, suchen, kaufen, finden, nehmen, sehen, möchten… · <b>sein</b> → Nominativ хэвээр: <i>Das ist ein Drucker.</i></p>
<p><b>Олон тоо:</b> -e (Tische), ¨-e (Stühle), -n/-en (Lampen, Zeitungen), -er/¨-er (Bilder, Bücher), -s (Handys, Laptops), өөрчлөгдөхгүй (Computer, Drucker).</p>`,
  items: build('L06', [
    M('Ich brauche ___ Drucker.', ['ein', 'einen', 'eine', 'einem'], 1, 'der Drucker → Akk. einen.'),
    M('Wir haben ___ Termin.', ['ein', 'einen', 'eine', 'der'], 1, 'der Termin → einen.'),
    M('Ich suche ___ Kalender.', ['der', 'den', 'dem', 'des'], 1, 'der → den.'),
    M('Hast du ___ Kuli? – Nein, ich habe ___ Kuli.', ['einen … keinen', 'ein … kein', 'eine … keine', 'einen … kein'], 0, 'der Kuli → einen / keinen.'),
    M('Das ist ___ Computer.', ['ein', 'einen', 'eine', 'einem'], 0, 'sein → Nominativ: ein.'),
    M('Ich kaufe ___ Laptop.', ['den', 'der', 'das', 'die'], 0, 'der Laptop → den.'),
    M('Ich habe ___ Zeit.', ['kein', 'keinen', 'keine', 'nicht'], 2, 'die Zeit → keine.'),
    M('Wir brauchen ___ Handy.', ['ein', 'einen', 'eine', 'einer'], 0, 'das → ein (өөрчлөгдөхгүй).'),
    F('Ich habe ___ Bruder. (ein)', ['einen'], 'der Bruder → einen.'),
    F('Wir haben ___ Termin. (kein)', ['keinen'], 'der Termin → keinen.'),
    F('die Nachricht → die ___', ['Nachrichten'], '-icht → -en.'),
    F('der Laptop → die ___', ['Laptops'], 'Англи гаралтай → -s.'),
    F('der Computer → die ___', ['Computer'], '-er → өөрчлөгдөхгүй.'),
    F('das Buch → die ___', ['Bücher'], '¨-er.'),
    F('die Lampe → die ___', ['Lampen'], '-e → -n.'),
    F('der Tisch → die ___', ['Tische'], '-e.'),
    F('das Handy → die ___', ['Handys'], '-s.'),
    F('die Zeitung → die ___', ['Zeitungen'], '-ung → -en.'),
    O('ich|brauche|einen|neuen Drucker', ['ich brauche einen neuen drucker'], '.'),
    A('Drucker', 'der', 'die Drucker', 'принтер'), A('Termin', 'der', 'die Termine', 'уулзалт, цаг'), A('Kalender', 'der', 'die Kalender', 'календарь'),
    A('Laptop', 'der', 'die Laptops', 'зөөврийн компьютер'), A('Nachricht', 'die', 'die Nachrichten', 'мессеж'), A('Passwort', 'das', 'die Passwörter', 'нууц үг'),
    A('E-Mail', 'die', 'die E-Mails', 'и-мэйл'), A('Büro', 'das', 'die Büros', 'оффис'), A('Bildschirm', 'der', 'die Bildschirme', 'дэлгэц'),
    P([['Einen Moment, bitte.', 'Түр хүлээнэ үү.'], ['Wer ist am Apparat?', 'Хэн ярьж байна?'], ['Auf Wiederhören!', 'Баяртай! (утсаар)'], ['leider', 'харамсалтай нь'], ['Was kann ich für Sie tun?', 'Би танд юугаар туслах вэ?']]),
  ]),
};

export const L07: Lesson = {
  id: 'L07', num: 7, book: 'A1.1', module: 3,
  title: 'Sie können super tanzen!', topic: 'Хобби, магтаал, чадвар',
  grammar: ['können + Satzklammer', 'lesen, treffen, fahren, schlafen', 'Давтамж: immer … nie'],
  tip: `<p><b>können:</b> ich <b>kann</b>, du <b>kannst</b>, er <b>kann</b>, wir können, ihr könnt, sie können.</p>
<p><b>Satzklammer:</b> модаль үйл үг 2-р байранд, үндсэн үйл үг <b>төгсгөлд</b> (инфинитив): <i>Ich <b>kann</b> gut <b>schwimmen</b>. <b>Kannst</b> du Gitarre <b>spielen</b>?</i></p>
<div class="tbl"><table><tr><th></th><th>lesen</th><th>treffen</th><th>fahren</th><th>schlafen</th></tr>
<tr><td>du</td><td><b>liest</b></td><td><b>triffst</b></td><td><b>fährst</b></td><td><b>schläfst</b></td></tr>
<tr><td>er/sie</td><td><b>liest</b></td><td><b>trifft</b></td><td><b>fährt</b></td><td><b>schläft</b></td></tr></table></div>
<p><b>Давтамж:</b> immer → oft → manchmal → selten → nie · <b>Магтаал:</b> Das ist super! / Toll! – Danke schön!</p>`,
  items: build('L07', [
    F('Ich ___ gut schwimmen. (können)', ['kann'], 'ich kann.'),
    F('___ du Gitarre spielen? (können)', ['Kannst'], 'du kannst.'),
    F('Er ___ super tanzen. (können)', ['kann'], 'er kann (төгсгөлгүй).'),
    F('___ ihr Ski fahren? (können)', ['Könnt'], 'ihr könnt.'),
    F('Was ___ du gern? (lesen)', ['liest'], 'e → ie: du liest.'),
    F('Er ___ am Wochenende Freunde. (treffen)', ['trifft'], 'treffen: er trifft.'),
    F('Du ___ gern Fahrrad. (fahren)', ['fährst'], 'a → ä: du fährst.'),
    F('Sie (тэр эм) ___ lange. (schlafen)', ['schläft'], 'a → ä: sie schläft.'),
    M('Ich kann gut ___.', ['kochen', 'koche', 'kochst', 'kocht'], 0, 'Модаль үйл үгийн дараа инфинитив.'),
    M('Kannst du Klavier ___?', ['spielst', 'spielen', 'spielt', 'gespielt'], 1, 'инфинитив төгсгөлд.'),
    M('"nie" = ?', ['хэзээ ч үгүй', 'үргэлж', 'заримдаа', 'ихэвчлэн'], 0, 'nie.'),
    M('Давтамжийн зөв дараалал:', ['immer – oft – manchmal – nie', 'oft – immer – nie – manchmal', 'nie – immer – oft – manchmal', 'manchmal – oft – immer – nie'], 0, 'immer > oft > manchmal > selten > nie.'),
    M('Das ist ja toll! – ___', ['Danke schön!', 'Bitte?', 'Tschüss!', 'Wie bitte?'], 0, 'Магтаалд → Danke!'),
    O('ich|kann|gut|schwimmen', ['ich kann gut schwimmen', 'gut kann ich schwimmen'], '.', 'kann 2-р байранд, schwimmen төгсгөлд.'),
    O('kannst|du|Gitarre|spielen', ['kannst du gitarre spielen'], '?'),
    O('am Wochenende|kann|ich|lange|schlafen', ['am wochenende kann ich lange schlafen', 'ich kann am wochenende lange schlafen'], '.'),
    P([['schwimmen', 'усанд сэлэх'], ['tanzen', 'бүжиглэх'], ['singen', 'дуулах'], ['malen', 'зурах'], ['joggen', 'гүйх']]),
    P([['immer', 'үргэлж'], ['oft', 'олонтаа'], ['manchmal', 'заримдаа'], ['selten', 'ховор'], ['nie', 'хэзээ ч']]),
    A('Hobby', 'das', 'die Hobbys', 'хобби'), A('Fahrrad', 'das', 'die Fahrräder', 'дугуй'), A('Gitarre', 'die', 'die Gitarren', 'гитар'),
    A('Freizeit', 'die', '–', 'чөлөөт цаг'), A('Spiel', 'das', 'die Spiele', 'тоглоом'), A('Musik', 'die', '–', 'хөгжим'),
  ]),
};

export const L08: Lesson = {
  id: 'L08', num: 8, book: 'A1.1', module: 3,
  title: 'Ich habe leider keine Zeit.', topic: 'Долоо хоногийн өдөр, цаг, уулзалт товлох',
  grammar: ['Үйл үг 2-р байранд', 'am / um', 'wissen', 'Цаг хэлэх'],
  tip: `<p><b>Үйл үг үргэлж 2-р байранд:</b> <i>Am Montag <b>habe</b> ich leider keine Zeit.</i> (<s>Am Montag ich habe</s>)</p>
<p><b>am</b> + өдөр / өдрийн хэсэг: am Montag, am Abend, am Wochenende · ! <b>in der</b> Nacht · <b>um</b> + цаг: um 8 Uhr, um halb neun</p>
<p><b>Өдрийн хэсэг:</b> der Morgen → der Vormittag → der Mittag → der Nachmittag → der Abend → die Nacht</p>
<p><b>Цаг (ярианы):</b> 8:15 Viertel nach acht · 8:30 <b>halb neun</b> (! дараагийн цаг) · 8:45 Viertel vor neun · 8:50 zehn vor neun</p>
<p><b>Асуух:</b> Wie spät ist es? / <b>Wie viel</b> Uhr ist es? · Wann? = хэзээ? · <b>wissen:</b> ich weiß, du weißt, er weiß</p>`,
  items: build('L08', [
    O('am Montag|habe|ich|leider|keine Zeit', ['am montag habe ich leider keine zeit', 'ich habe am montag leider keine zeit', 'leider habe ich am montag keine zeit'], '.', 'habe 2-р байранд.'),
    O('am Abend|gehe|ich|ins Kino', ['am abend gehe ich ins kino', 'ich gehe am abend ins kino'], '.'),
    M('Wir treffen uns ___ Samstag.', ['am', 'um', 'im', 'in'], 0, 'Өдөр → am.'),
    M('Der Film beginnt ___ 20 Uhr.', ['am', 'um', 'im', 'in'], 1, 'Цаг → um.'),
    M('___ Nacht schlafe ich.', ['Am', 'In der', 'Um', 'Im'], 1, '! in der Nacht.'),
    M('___ Uhr ist es? – Es ist halb vier.', ['Was', 'Wann', 'Wie viel', 'Wo'], 2, 'Wie viel Uhr ist es? / Wie spät ist es?'),
    M('___ beginnt der Kurs? – Um neun.', ['Wann', 'Wie viel', 'Was', 'Wie spät'], 0, 'Wann = хэзээ.'),
    M('9:30 = ?', ['halb neun', 'halb zehn', 'halb vor zehn', 'neun halb'], 1, 'halb + ДАРААГИЙН цаг.'),
    M('7:45 = ?', ['Viertel nach sieben', 'Viertel vor acht', 'Viertel vor sieben', 'halb acht'], 1, '8 цаг болоход 15 минут дутуу.'),
    M('Өдрийн зөв дараалал:', ['Morgen – Mittag – Vormittag', 'Morgen – Vormittag – Mittag', 'Vormittag – Morgen – Mittag', 'Mittag – Morgen – Vormittag'], 1, 'Morgen → Vormittag → Mittag → Nachmittag → Abend → Nacht.'),
    F('Ich ___ das nicht. (wissen)', ['weiß'], 'ich weiß.'),
    F('___ du, wo Tom ist? (wissen)', ['Weißt'], 'du weißt.'),
    F('16:30 = halb ___ (inoffiziell)', ['fünf'], '16:30 = halb fünf.'),
    F('Am Dienstag ___ ich keine Zeit. (haben)', ['habe'], 'Am Dienstag habe ich …'),
    M('Hast du am Freitag Zeit? – ___ Ich habe leider einen Termin.', ['Ja, gern!', 'Tut mir leid.', 'Gute Idee!', 'Super!'], 1, 'Татгалзах: Tut mir leid.'),
    M('Hast du Lust auf Kino? – ___', ['Ja, gute Idee!', 'Ja, ich habe.', 'Doch, Kino.', 'Nein, ich weiß.'], 0, 'Зөвшөөрөх: Gute Idee! / Gern!'),
    P([['der Montag', 'Даваа'], ['der Mittwoch', 'Лхагва'], ['der Donnerstag', 'Пүрэв'], ['der Samstag', 'Бямба'], ['der Sonntag', 'Ням']]),
    P([['der Morgen', 'өглөө'], ['der Vormittag', 'үдээс өмнө'], ['der Mittag', 'үд'], ['der Nachmittag', 'үдээс хойш'], ['die Nacht', 'шөнө']]),
    A('Woche', 'die', 'die Wochen', 'долоо хоног'), A('Wochenende', 'das', 'die Wochenenden', 'амралтын өдөр'), A('Uhr', 'die', 'die Uhren', 'цаг'),
    A('Zeit', 'die', '–', 'хугацаа, завь'), A('Konzert', 'das', 'die Konzerte', 'концерт'), A('Kino', 'das', 'die Kinos', 'кино театр'),
  ]),
};
