// A1.2 · Модуль 5–6 (L16–L24). Асуулт нэмэхдээ жагсаалтын төгсгөлд нэмнэ.
import { A, F, M, O, P, build } from './kit';
import type { Lesson } from './types';

export const L16: Lesson = {
  id: 'L16', num: 16, book: 'A1.2', module: 6,
  title: 'Wir haben hier ein Problem.', topic: 'Тоног төхөөрөмж, тусламж, уулзалт товлох',
  grammar: ['in / vor / nach + Dativ (хугацаа)', 'Тусламж санал болгох, гуйх', 'Цаг товлох / цуцлах / хойшлуулах'],
  tip: `<p><b>Хэзээ?</b> + Dativ: <b>in</b> einer Stunde (нэг цагийн дараа) · <b>vor</b> dem Termin (өмнө) · <b>nach</b> dem Unterricht (дараа)</p>
<div class="tbl"><table><tr><th></th><th class="der">der Termin</th><th class="das">das Essen</th><th class="die">die Pause</th><th class="pl">Pl.</th></tr>
<tr><td>Dativ</td><td>dem / einem</td><td>dem / einem</td><td>der / einer</td><td>den …n (in zwei Tage<b>n</b>)</td></tr></table></div>
<p><b>Тусламж санал болгох:</b> Kann ich Ihnen helfen? · Was ist los? · <b>Гуйх:</b> Können Sie mir bitte helfen? · Ich habe eine Bitte.</p>
<p><b>Цаг:</b> einen Termin <b>aus|machen</b> (товлох) · <b>ab|sagen</b> (цуцлах) · <b>verschieben</b> (хойшлуулах) · <b>vor|schlagen</b> (санал болгох)</p>
<p><i>Der Kühlschrank funktioniert nicht. Ich rufe einen Handwerker an.</i></p>`,
  items: build('L16', [
    M('Der Handwerker kommt ___ einer Stunde.', ['in', 'vor', 'nach', 'um'], 0, 'in + хугацаа = …-ийн дараа (ирээдүйд).'),
    M('___ dem Unterricht trinke ich einen Kaffee. (өмнө)', ['Vor', 'Nach', 'In', 'Seit'], 0, 'vor = өмнө.'),
    M('___ der Arbeit gehe ich nach Hause. (дараа)', ['Vor', 'Nach', 'In', 'Am'], 1, 'nach = дараа.'),
    M('Vor ___ Termin bin ich nervös.', ['der', 'dem', 'den', 'das'], 1, 'der Termin → dem.'),
    M('Nach ___ Pause machen wir weiter.', ['die', 'der', 'dem', 'den'], 1, 'die Pause → der.'),
    M('In zwei ___ habe ich Urlaub.', ['Woche', 'Wochen', 'Wochens', 'Woch'], 1, 'Олон тоо Dativ → Wochen.'),
    M('Die Heizung ___ nicht.', ['funktioniert', 'repariert', 'bietet an', 'sagt ab'], 0, 'funktionieren = ажиллах.'),
    M('Ich kann leider nicht kommen. Ich ___ den Termin ___.', ['sage … ab', 'mache … aus', 'schlage … vor', 'rufe … an'], 0, 'absagen = цуцлах.'),
    M('Können wir einen Termin ___?', ['ausmachen', 'machen aus', 'ausgemacht', 'ausmacht'], 0, 'Модаль → инфинитив нийлмэл: ausmachen.'),
    M('Ich schaffe es nicht pünktlich. Können wir den Termin ___?', ['verschieben', 'funktionieren', 'reparieren', 'anbieten'], 0, 'verschieben = хойшлуулах.'),
    M('Was ist ___? Kann ich Ihnen helfen?', ['los', 'da', 'hier', 'weg'], 0, 'Was ist los? = Юу болов?'),
    M('Kann ich ___ helfen? (Sie)', ['Sie', 'Ihnen', 'dir', 'Ihr'], 1, 'helfen + Dativ: Ihnen.'),
    F('Der Mechaniker ___ das Auto. (reparieren)', ['repariert'], 'er repariert.'),
    F('Ich ___ Ihnen einen neuen Termin ___. (vor|schlagen)', ['schlage', 'vor'], 'салдаг: schlage … vor.'),
    F('Er ___ mir seine Hilfe ___. (an|bieten)', ['bietet', 'an'], 'er bietet … an.'),
    O('der Aufzug|funktioniert|leider|nicht', ['der aufzug funktioniert leider nicht', 'leider funktioniert der aufzug nicht'], '.'),
    O('können|Sie|mir|bitte|helfen', ['können sie mir bitte helfen'], '?'),
    A('Kühlschrank', 'der', 'die Kühlschränke', 'хөргөгч'), A('Heizung', 'die', 'die Heizungen', 'халаалт'), A('Dusche', 'die', 'die Duschen', 'шүршүүр'),
    A('Fernseher', 'der', 'die Fernseher', 'телевиз'), A('Herd', 'der', 'die Herde', 'зуух'), A('Waschmaschine', 'die', 'die Waschmaschinen', 'угаалгын машин'),
    A('Aufzug', 'der', 'die Aufzüge', 'лифт'), A('Licht', 'das', '–', 'гэрэл'), A('Steckdose', 'die', 'die Steckdosen', 'залгуур'),
    A('Handwerker', 'der', 'die Handwerker', 'засварчин'), A('Reparatur', 'die', 'die Reparaturen', 'засвар'),
    P([['pünktlich', 'цагтаа'], ['kaputt', 'эвдэрсэн'], ['die Bitte', 'хүсэлт'], ['nervös', 'сандарсан'], ['selbst', 'өөрөө']]),
  ]),
};

export const L17: Lesson = {
  id: 'L17', num: 17, book: 'A1.2', module: 6,
  title: 'Ich will … werden.', topic: 'Төлөвлөгөө, хүсэл мөрөөдөл',
  grammar: ['wollen', 'werden', 'mit / ohne'],
  tip: `<div class="tbl"><table><tr><th></th><th>wollen</th><th>werden</th></tr>
<tr><td>ich</td><td><b>will</b></td><td>werde</td></tr><tr><td>du</td><td><b>willst</b></td><td><b>wirst</b></td></tr>
<tr><td>er/sie</td><td><b>will</b></td><td><b>wird</b></td></tr><tr><td>wir</td><td>wollen</td><td>werden</td></tr>
<tr><td>ihr</td><td>wollt</td><td>werdet</td></tr><tr><td>sie/Sie</td><td>wollen</td><td>werden</td></tr></table></div>
<p><b>wollen</b> + инфинитив төгсгөлд: <i>Ich <b>will</b> Ärztin <b>werden</b>. Wir <b>wollen</b> nach Berlin <b>fahren</b>.</i></p>
<p><b>werden</b> = болох: <i>Er <b>wird</b> Lehrer. Es <b>wird</b> kalt.</i></p>
<p><b>mit</b> + Dativ (хамт): mit meinem Freund, mit der Familie · <b>ohne</b> + Akkusativ (-гүй): ohne meinen Bruder, ohne Auto</p>
<p><b>Чухал:</b> Das ist mir (sehr) wichtig. / Das ist mir nicht so wichtig.</p>`,
  items: build('L17', [
    F('Ich ___ Ingenieur werden. (wollen)', ['will'], 'ich will.'),
    F('Was ___ du werden? (wollen)', ['willst'], 'du willst.'),
    F('Sie (тэр эм) ___ in Deutschland studieren. (wollen)', ['will'], 'er/sie will.'),
    F('___ ihr heute Abend kochen? (wollen)', ['Wollt'], 'ihr wollt.'),
    F('Mein Bruder ___ Arzt. (werden)', ['wird'], 'er wird.'),
    F('Was ___ du nach dem Studium? (werden)', ['wirst'], 'du wirst.'),
    F('Wir ___ Eltern! (werden)', ['werden'], 'wir werden.'),
    M('Ich will viel ___.', ['reisen', 'reise', 'reist', 'gereist'], 0, 'wollen + инфинитив төгсгөлд.'),
    M('Ich fahre ___ meinem Freund nach Darkhan.', ['mit', 'ohne', 'für', 'aus'], 0, 'mit = хамт.'),
    M('Ich trinke Kaffee ___ Zucker.', ['ohne', 'mit dem', 'von', 'aus'], 0, 'ohne = -гүй.'),
    M('Ich gehe mit ___ Familie spazieren.', ['die', 'der', 'den', 'dem'], 1, 'mit + Dativ: die → der.'),
    M('Ich fahre mit ___ Bus.', ['der', 'den', 'dem', 'das'], 2, 'mit + Dativ: der → dem.'),
    M('Wir machen Urlaub ohne ___ Hund.', ['der', 'den', 'dem', 'des'], 1, 'ohne + Akkusativ: der → den.'),
    M('Gesundheit ist mir sehr ___.', ['wichtig', 'wichtiger', 'wichtigen', 'wichtige'], 0, 'Das ist mir wichtig.'),
    O('ich|will|Lehrerin|werden', ['ich will lehrerin werden'], '.', 'will 2-р байранд, werden төгсгөлд.'),
    O('nächstes Jahr|wollen|wir|nach Österreich|reisen', ['nächstes jahr wollen wir nach österreich reisen', 'wir wollen nächstes jahr nach österreich reisen'], '.'),
    P([['der Wunsch', 'хүсэл'], ['der Plan', 'төлөвлөгөө'], ['der Traum', 'мөрөөдөл'], ['das Ziel', 'зорилго'], ['wichtig', 'чухал']]),
    A('Wunsch', 'der', 'die Wünsche', 'хүсэл'), A('Traum', 'der', 'die Träume', 'мөрөөдөл'), A('Studium', 'das', 'die Studien', 'их сургуулийн сургалт'),
    A('Ausbildung', 'die', 'die Ausbildungen', 'мэргэжлийн сургалт'), A('Führerschein', 'der', 'die Führerscheine', 'жолооны үнэмлэх'), A('Ziel', 'das', 'die Ziele', 'зорилго'),
  ]),
};

export const L18: Lesson = {
  id: 'L18', num: 18, book: 'A1.2', module: 6,
  title: 'Ich soll diese Übung machen.', topic: 'Бие махбод, эрүүл мэнд, зөвлөгөө',
  grammar: ['sollen', 'Imperativ (Sie)', 'Өвдөлт тайлбарлах'],
  tip: `<p><b>sollen:</b> ich <b>soll</b>, du <b>sollst</b>, er <b>soll</b>, wir sollen, ihr sollt, sie sollen. Өөр хүний зөвлөгөө / даалгавар: <i>Der Arzt sagt, ich <b>soll</b> viel Wasser <b>trinken</b>.</i></p>
<p><b>Imperativ (Sie):</b> үйл үг + Sie: <i><b>Trinken Sie</b> viel Wasser! <b>Gehen Sie</b> spazieren! <b>Nehmen Sie</b> die Tabletten!</i> · sein → <b>Seien Sie</b> vorsichtig!</p>
<p><b>Өвдөлт:</b> Ich habe <b>Kopfschmerzen</b> / Bauchschmerzen / Rückenschmerzen. · Mein Kopf <b>tut weh</b>. · Meine Füße <b>tun weh</b>.</p>
<p><b>Зөвлөгөө асуух:</b> Was soll ich tun? · Gute Besserung! (Эдгэрээрэй!)</p>`,
  items: build('L18', [
    F('Der Arzt sagt, ich ___ viel schlafen. (sollen)', ['soll'], 'ich soll.'),
    F('Was ___ ich tun? (sollen)', ['soll'], 'ich soll.'),
    F('Du ___ nicht so viel Kaffee trinken. (sollen)', ['sollst'], 'du sollst.'),
    F('Er ___ jeden Tag spazieren gehen. (sollen)', ['soll'], 'er soll.'),
    M('___ Sie viel Wasser!', ['Trinken', 'Trinkt', 'Trink', 'Getrunken'], 0, 'Imperativ Sie: Trinken Sie …'),
    M('___ Sie die Tabletten dreimal am Tag!', ['Nimmt', 'Nehmen', 'Nimm', 'Nehmt'], 1, 'Nehmen Sie …'),
    M('___ Sie bitte pünktlich!', ['Sind', 'Seien', 'Sein', 'Seid'], 1, 'sein → Seien Sie!'),
    M('Mein Kopf ___ weh.', ['tut', 'tun', 'hat', 'ist'], 0, 'Ганц тоо → tut weh.'),
    M('Meine Füße ___ weh.', ['tut', 'tun', 'haben', 'sind'], 1, 'Олон тоо → tun weh.'),
    M('Ich habe ___.', ['Kopfschmerzen', 'Kopfschmerz weh', 'Kopf weh', 'Kopfweht'], 0, 'Ich habe Kopfschmerzen.'),
    M('Өвчтэй хүнд:', ['Gute Besserung!', 'Guten Appetit!', 'Gute Reise!', 'Viel Glück!'], 0, 'Gute Besserung! = Эдгэрээрэй!'),
    M('Mit den ___ sehe ich.', ['Ohren', 'Augen', 'Händen', 'Beinen'], 1, 'das Auge → die Augen.'),
    M('Mit den ___ höre ich.', ['Ohren', 'Augen', 'Füßen', 'Nasen'], 0, 'das Ohr → die Ohren.'),
    O('gehen Sie|jeden Tag|spazieren', ['gehen sie jeden tag spazieren'], '!', 'Imperativ: үйл үг эхэнд.'),
    O('ich|soll|viel Obst|essen', ['ich soll viel obst essen'], '.'),
    A('Kopf', 'der', 'die Köpfe', 'толгой'), A('Bauch', 'der', 'die Bäuche', 'гэдэс'), A('Rücken', 'der', 'die Rücken', 'нуруу'),
    A('Hand', 'die', 'die Hände', 'гар'), A('Fuß', 'der', 'die Füße', 'хөл (тавхай)'), A('Bein', 'das', 'die Beine', 'хөл'),
    A('Auge', 'das', 'die Augen', 'нүд'), A('Ohr', 'das', 'die Ohren', 'чих'), A('Nase', 'die', 'die Nasen', 'хамар'),
    A('Arm', 'der', 'die Arme', 'гар (бугуйнаас дээш)'), A('Zahn', 'der', 'die Zähne', 'шүд'), A('Tablette', 'die', 'die Tabletten', 'эм (шахмал)'),
    P([['der Arzt', 'эмч'], ['das Fieber', 'халуурал'], ['der Husten', 'ханиалга'], ['krank', 'өвчтэй'], ['gesund', 'эрүүл']]),
  ]),
};

export const L19: Lesson = {
  id: 'L19', num: 19, book: 'A1.2', module: 7,
  title: 'Jetzt sei doch nicht gleich sauer!', topic: 'Гэрийн ажил, гуйлт, шүүмж',
  grammar: ['Imperativ (du, ihr)', 'Akkusativ төлөөний үг: mich, dich, ihn …'],
  tip: `<div class="tbl"><table><tr><th>Инфинитив</th><th>du</th><th>ihr</th><th>Sie</th></tr>
<tr><td>machen</td><td>Mach!</td><td>Macht!</td><td>Machen Sie!</td></tr>
<tr><td>aufräumen</td><td>Räum … auf!</td><td>Räumt … auf!</td><td>Räumen Sie … auf!</td></tr>
<tr><td>nehmen</td><td><b>Nimm</b>!</td><td>Nehmt!</td><td>Nehmen Sie!</td></tr>
<tr><td>sein</td><td><b>Sei</b>!</td><td><b>Seid</b>!</td><td>Seien Sie!</td></tr></table></div>
<p>du-хэлбэр = du-ийн хэлбэрээс <b>-st</b>-ийг хасна: du nimmst → <b>Nimm</b>! (a→ä өөрчлөгдөхгүй: du fährst → <b>Fahr</b>!)</p>
<div class="tbl"><table><tr><th>Nom.</th><td>ich</td><td>du</td><td>er</td><td>es</td><td>sie</td><td>wir</td><td>ihr</td><td>sie/Sie</td></tr>
<tr><th>Akk.</th><td><b>mich</b></td><td><b>dich</b></td><td><b>ihn</b></td><td>es</td><td>sie</td><td><b>uns</b></td><td><b>euch</b></td><td>sie/Sie</td></tr></table></div>
<p><i>Der Müll? Bring <b>ihn</b> bitte runter! · Ruf <b>mich</b> an!</i></p>`,
  items: build('L19', [
    F('___ bitte das Fenster auf! (machen, du)', ['Mach'], 'du machst → Mach!'),
    F('___ bitte dein Zimmer auf! (räumen, du)', ['Räum'], 'du räumst … auf → Räum … auf!'),
    F('___ doch nicht so laut! (sein, du)', ['Sei'], 'sein → Sei!'),
    F('___ bitte leise! (sein, ihr)', ['Seid'], 'ihr → Seid!'),
    F('___ den Schirm mit! (nehmen, du)', ['Nimm'], 'du nimmst → Nimm!'),
    F('Kinder, ___ eure Zimmer auf! (räumen, ihr)', ['räumt'], 'ihr räumt → Räumt … auf!'),
    F('___ langsam! (fahren, du)', ['Fahr'], 'du fährst → Fahr! (умлаут алга).'),
    M('Wo ist der Müll? – Bring ___ bitte runter!', ['ihn', 'er', 'ihm', 'sie'], 0, 'der Müll → Akk. ihn.'),
    M('Die Wäsche? Ich wasche ___ morgen.', ['ihn', 'sie', 'ihr', 'es'], 1, 'die Wäsche → sie.'),
    M('Das Geschirr? Spül ___ bitte!', ['es', 'ihn', 'sie', 'ihm'], 0, 'das Geschirr → es.'),
    M('Ruf ___ bitte an! (ich)', ['mich', 'mir', 'ich', 'mein'], 0, 'ich → mich.'),
    M('Ich liebe ___! (du)', ['dich', 'dir', 'du', 'dein'], 0, 'du → dich.'),
    M('Wir besuchen ___ am Sonntag. (ihr)', ['euch', 'ihr', 'uns', 'ihnen'], 0, 'ihr → euch.'),
    M('Kannst du ___ abholen? (wir)', ['uns', 'wir', 'euch', 'unser'], 0, 'wir → uns.'),
    M('Jetzt sei doch nicht gleich ___! (уурлах)', ['sauer', 'süß', 'lecker', 'müde'], 0, 'sauer sein = уурлах.'),
    O('bring|bitte|den Müll|runter', ['bring bitte den müll runter', 'bring den müll bitte runter'], '!', 'Imperativ du: үйл үг эхэнд, du хэрэггүй.'),
    P([['staubsaugen', 'тоос сорох'], ['spülen', 'аяга таваг угаах'], ['putzen', 'цэвэрлэх'], ['die Wäsche waschen', 'хувцас угаах'], ['den Müll rausbringen', 'хог гаргах']]),
    A('Müll', 'der', '–', 'хог'), A('Geschirr', 'das', '–', 'аяга таваг'), A('Wäsche', 'die', '–', 'угаах хувцас'),
    A('Staubsauger', 'der', 'die Staubsauger', 'тоос сорогч'), A('Haushalt', 'der', 'die Haushalte', 'гэрийн ажил'), A('Mitbewohner', 'der', 'die Mitbewohner', 'хамт амьдрагч'),
  ]),
};

export const L20: Lesson = {
  id: 'L20', num: 20, book: 'A1.2', module: 7,
  title: 'Das Team sieht sehr sympathisch aus!', topic: 'Гадаад төрх, зан чанар',
  grammar: ['Perfekt: be-, ver-, er-, ge- угтвартай ба -ieren (ge- байхгүй)', 'un- угтвар'],
  tip: `<p><b>ge- нэмэхгүй үйл үгс:</b> be-, ver-, er-, ent-, ge- угтвартай ба -ieren:</p>
<p>besuchen → hat <b>besucht</b> · bezahlen → hat <b>bezahlt</b> · verstehen → hat <b>verstanden</b> · vergessen → hat <b>vergessen</b> · erzählen → hat <b>erzählt</b> · gefallen → hat <b>gefallen</b> · telefonieren → hat <b>telefoniert</b></p>
<p><b>Гадаад төрх:</b> Er ist groß / klein / schlank. · Sie hat lange / kurze / blonde / dunkle Haare. · Er trägt eine Brille. · Er sieht sympathisch <b>aus</b> (aus|sehen).</p>
<p><b>un-</b> = эсрэг: freundlich → <b>un</b>freundlich · sympathisch → <b>un</b>sympathisch · pünktlich → <b>un</b>pünktlich · ordentlich → <b>un</b>ordentlich</p>`,
  items: build('L20', [
    M('Gestern habe ich meine Oma ___.', ['gebesucht', 'besucht', 'besuchen', 'besuchte'], 1, 'be- → ge- байхгүй.'),
    M('Ich habe dich nicht ___.', ['geverstanden', 'verstanden', 'verstehen', 'versteht'], 1, 'ver- → verstanden.'),
    M('Er hat die Rechnung ___.', ['bezahlt', 'gebezahlt', 'bezahlen', 'gezahlt'], 0, 'be- → bezahlt.'),
    M('Der Film hat mir gut ___.', ['gefallen', 'gegefallen', 'gefällt', 'gefielt'], 0, 'gefallen → hat gefallen.'),
    M('Sie hat mir viel ___.', ['erzählt', 'geerzählt', 'erzählen', 'erzahlt'], 0, 'er- → erzählt.'),
    M('Ich habe meinen Schlüssel ___.', ['vergessen', 'gevergessen', 'vergesst', 'vergaß'], 0, 'vergessen → vergessen.'),
    M('Wir haben lange ___.', ['telefoniert', 'getelefoniert', 'telefonieren', 'telefonierten'], 0, '-ieren → ge- байхгүй.'),
    M('freundlich ↔ ?', ['unfreundlich', 'nichtfreundlich', 'kein freundlich', 'freundlos'], 0, 'un- = эсрэг утга.'),
    M('pünktlich ↔ ?', ['unpünktlich', 'spät', 'pünktlos', 'nichtpünktlich'], 0, 'unpünktlich.'),
    M('Das Team ___ sehr sympathisch ___.', ['sieht … aus', 'aussieht … –', 'sieht … an', 'seht … aus'], 0, 'aus|sehen: sieht … aus.'),
    M('Sie hat lange, blonde ___.', ['Haare', 'Haar', 'Haaren', 'Haars'], 0, 'die Haare (олон тоо).'),
    M('Er ___ eine Brille.', ['trägt', 'tragt', 'hat an', 'sieht'], 0, 'tragen: er trägt.'),
    F('Ich habe die Hausaufgabe ___. (vergessen)', ['vergessen'], 'ver- → vergessen.'),
    F('Wir haben das Museum ___. (besuchen)', ['besucht'], 'besucht.'),
    F('Er ___ müde ___. (aus|sehen)', ['sieht', 'aus'], 'er sieht … aus.'),
    O('die neue Kollegin|sieht|sehr nett|aus', ['die neue kollegin sieht sehr nett aus'], '.'),
    P([['groß', 'өндөр'], ['schlank', 'туранхай'], ['lustig', 'хөгжилтэй'], ['ernst', 'нухацтай'], ['hilfsbereit', 'туслах дуртай']]),
    P([['freundlich', 'найрсаг'], ['ruhig', 'тайван'], ['ordentlich', 'цэгцтэй'], ['sympathisch', 'дотно, таатай'], ['ehrlich', 'шударга']]),
    A('Kollege', 'der', 'die Kollegen', 'хамт ажилладаг (эр)'), A('Kollegin', 'die', 'die Kolleginnen', 'хамт ажилладаг (эм)'), A('Team', 'das', 'die Teams', 'баг'),
    A('Haar', 'das', 'die Haare', 'үс'), A('Bart', 'der', 'die Bärte', 'сахал'), A('Chef', 'der', 'die Chefs', 'дарга'),
  ]),
};

export const L21: Lesson = {
  id: 'L21', num: 21, book: 'A1.2', module: 7,
  title: 'Darf man das?', topic: 'Дүрэм журам, замын хөдөлгөөн, байгаль орчин',
  grammar: ['müssen', 'dürfen', 'man'],
  tip: `<div class="tbl"><table><tr><th></th><th>müssen</th><th>dürfen</th></tr>
<tr><td>ich</td><td><b>muss</b></td><td><b>darf</b></td></tr><tr><td>du</td><td><b>musst</b></td><td><b>darfst</b></td></tr>
<tr><td>er / sie / <b>man</b></td><td><b>muss</b></td><td><b>darf</b></td></tr><tr><td>wir</td><td>müssen</td><td>dürfen</td></tr>
<tr><td>ihr</td><td>müsst</td><td>dürft</td></tr><tr><td>sie/Sie</td><td>müssen</td><td>dürfen</td></tr></table></div>
<p><b>müssen</b> = заавал · <b>dürfen</b> = зөвшөөрөгдсөн · <b>nicht dürfen</b> = хориотой · <b>nicht müssen</b> = заавал биш</p>
<p><i>Hier <b>darf</b> man nicht rauchen. Man <b>muss</b> den Müll trennen. Bei Rot <b>muss</b> man warten.</i></p>
<p><b>Санал:</b> Ich finde, … / Ich glaube, … · Das stimmt! / Da hast du recht. · Das finde ich nicht.</p>`,
  items: build('L21', [
    F('Hier ___ man nicht rauchen. (dürfen)', ['darf'], 'man darf.'),
    F('Ich ___ heute arbeiten. (müssen)', ['muss'], 'ich muss.'),
    F('___ du morgen früh aufstehen? (müssen)', ['Musst'], 'du musst.'),
    F('Ihr ___ hier nicht parken. (dürfen)', ['dürft'], 'ihr dürft.'),
    F('Kinder ___ nicht allein über die Straße gehen. (dürfen)', ['dürfen'], 'sie dürfen.'),
    F('Man ___ den Müll trennen. (müssen)', ['muss'], 'man muss.'),
    M('Bei Rot ___ man warten.', ['muss', 'darf', 'kann', 'will'], 0, 'Заавал → muss.'),
    M('Im Museum ___ man nicht fotografieren.', ['muss', 'darf', 'soll', 'will'], 1, 'Хориотой → darf nicht.'),
    M('Morgen ist Sonntag. Ich ___ nicht arbeiten. (заавал биш)', ['muss', 'darf', 'kann', 'soll'], 0, 'nicht müssen = заавал биш.'),
    M('Darf ich hier sitzen? – Ja, natürlich, das ___ Sie.', ['dürfen', 'müssen', 'darfst', 'muss'], 0, 'Sie dürfen.'),
    M('Man muss den Ausweis ___.', ['zeigen', 'zeigt', 'gezeigt', 'zeigst'], 0, 'Модаль + инфинитив.'),
    M('Ich finde, Rauchen ist ungesund. – ___', ['Da hast du recht!', 'Gute Besserung!', 'Guten Appetit!', 'Bis bald!'], 0, 'Санал нийлэх: Da hast du recht.'),
    O('hier|darf|man|nicht|parken', ['hier darf man nicht parken', 'man darf hier nicht parken'], '.'),
    O('wir|müssen|den Müll|trennen', ['wir müssen den müll trennen'], '.'),
    P([['das Verbot', 'хориг'], ['die Regel', 'дүрэм'], ['erlaubt', 'зөвшөөрөгдсөн'], ['verboten', 'хориотой'], ['die Strafe', 'торгууль']]),
    A('Regel', 'die', 'die Regeln', 'дүрэм'), A('Ampel', 'die', 'die Ampeln', 'гэрлэн дохио'), A('Verkehr', 'der', '–', 'замын хөдөлгөөн'),
    A('Umwelt', 'die', '–', 'байгаль орчин'), A('Schild', 'das', 'die Schilder', 'тэмдэг'), A('Ausweis', 'der', 'die Ausweise', 'үнэмлэх'),
  ]),
};

export const L22: Lesson = {
  id: 'L22', num: 22, book: 'A1.2', module: 8,
  title: 'Mehr, mehr, mehr?', topic: 'Хувцас, харьцуулах',
  grammar: ['Харьцуулах зэрэг: -er … als, am -sten', 'welch-?', 'dieser / der hier'],
  tip: `<div class="tbl"><table><tr><th></th><th>харьцуулах</th><th>хамгийн</th></tr>
<tr><td>billig</td><td>billig<b>er</b></td><td>am billig<b>sten</b></td></tr>
<tr><td>schön</td><td>schön<b>er</b></td><td>am schön<b>sten</b></td></tr>
<tr><td>alt / groß / jung</td><td><b>ä</b>lter / gr<b>ö</b>ßer / j<b>ü</b>nger</td><td>am <b>ä</b>ltesten / am gr<b>ö</b>ßten / am j<b>ü</b>ngsten</td></tr>
<tr><td><b>gut</b></td><td><b>besser</b></td><td><b>am besten</b></td></tr>
<tr><td><b>gern</b></td><td><b>lieber</b></td><td><b>am liebsten</b></td></tr>
<tr><td><b>viel</b></td><td><b>mehr</b></td><td><b>am meisten</b></td></tr></table></div>
<p>Харьцуулах: <b>als</b> (-аас): <i>Die Jacke ist teurer <b>als</b> der Pullover.</i> · Тэнцүү: <b>so … wie</b>: <i>so groß wie ich</i></p>
<p><b>welch-?</b> Welch<b>er</b> Rock? Welch<b>es</b> Hemd? Welch<b>e</b> Hose? · <b>dies-</b>: dieser Rock, dieses Hemd, diese Hose</p>`,
  items: build('L22', [
    F('Die Jacke ist ___ als der Mantel. (billig)', ['billiger'], 'billig → billiger.'),
    F('Mein Bruder ist ___ als ich. (alt)', ['älter'], 'alt → älter.'),
    F('Berlin ist ___ als Bonn. (groß)', ['größer'], 'groß → größer.'),
    F('Tee trinke ich ___ als Kaffee. (gern)', ['lieber'], 'gern → lieber.'),
    F('Dein Deutsch ist ___ als mein Deutsch. (gut)', ['besser'], 'gut → besser.'),
    F('Ich esse am ___ Pizza. (gern)', ['liebsten'], 'am liebsten.'),
    F('Wer kann am ___ singen? (gut)', ['besten'], 'am besten.'),
    M('Die Hose ist teurer ___ das Hemd.', ['als', 'wie', 'wenn', 'dann'], 0, 'Харьцуулах → als.'),
    M('Ich bin so groß ___ mein Vater.', ['als', 'wie', 'so', 'dass'], 1, 'so … wie = адилхан.'),
    M('___ Rock gefällt dir? – Der rote.', ['Welcher', 'Welches', 'Welche', 'Welchen'], 0, 'der Rock → welcher.'),
    M('___ Hemd nimmst du?', ['Welcher', 'Welches', 'Welche', 'Welchem'], 1, 'das Hemd → welches.'),
    M('___ Hose ist am billigsten?', ['Welcher', 'Welches', 'Welche', 'Welchen'], 2, 'die Hose → welche.'),
    M('___ Schuhe sind schön!', ['Dieser', 'Dieses', 'Diese', 'Diesen'], 2, 'Олон тоо → diese.'),
    M('viel → mehr → ?', ['am meisten', 'am mehrsten', 'am vielsten', 'am mehr'], 0, 'am meisten.'),
    M('Was? Das kostet 300 Euro? ___', ['Das gibt\'s doch nicht!', 'Gute Besserung!', 'Bis morgen!', 'Na klar!'], 0, 'Гайхах: Das gibt\'s doch nicht!'),
    O('der Pullover|ist|wärmer|als|die Jacke', ['der pullover ist wärmer als die jacke'], '.'),
    A('Jacke', 'die', 'die Jacken', 'хүрэм'), A('Hose', 'die', 'die Hosen', 'өмд'), A('Hemd', 'das', 'die Hemden', 'цамц'),
    A('Rock', 'der', 'die Röcke', 'юбка'), A('Kleid', 'das', 'die Kleider', 'даашинз'), A('Schuh', 'der', 'die Schuhe', 'гутал'),
    A('Mantel', 'der', 'die Mäntel', 'пальто'), A('Pullover', 'der', 'die Pullover', 'ноосон цамц'), A('Mütze', 'die', 'die Mützen', 'малгай'),
    P([['gut', 'besser'], ['gern', 'lieber'], ['viel', 'mehr'], ['hoch', 'höher'], ['teuer', 'teurer']], 'Харьцуулах зэрэг'),
  ]),
};

export const L23: Lesson = {
  id: 'L23', num: 23, book: 'A1.2', module: 8,
  title: 'Es regnet. Na und?', topic: 'Цаг агаар, шалтгаан хэлэх',
  grammar: ['denn (учир нь)', 'Wechselpräpositionen: Wo? + Dativ / Wohin? + Akkusativ', '-los'],
  tip: `<p><b>Цаг агаар:</b> Es regnet. Es schneit. Die Sonne scheint. Es ist windig / bewölkt / neblig. Es ist kalt / warm / heiß. Es sind 25 Grad.</p>
<p><b>denn</b> + энгийн дараалал (үйл үг 2-р байр хэвээр): <i>Ich bleibe zu Hause, <b>denn</b> es <b>regnet</b>.</i></p>
<div class="tbl"><table><tr><th></th><th>Wo? (хаана) → Dativ</th><th>Wohin? (хаашаа) → Akkusativ</th></tr>
<tr><td class="der">der See</td><td>Ich bin <b>am</b> See.</td><td>Ich fahre <b>an den</b> See.</td></tr>
<tr><td class="das">das Kino</td><td>Ich bin <b>im</b> Kino.</td><td>Ich gehe <b>ins</b> Kino.</td></tr>
<tr><td class="die">die Stadt</td><td>Ich bin <b>in der</b> Stadt.</td><td>Ich gehe <b>in die</b> Stadt.</td></tr>
<tr><td class="der">der Berg</td><td>Ich bin <b>auf dem</b> Berg.</td><td>Ich steige <b>auf den</b> Berg.</td></tr></table></div>
<p><b>-los</b> = -гүй: arbeitslos, wolkenlos, kostenlos, sprachlos · <b>Аялалд:</b> Gute Reise!</p>`,
  items: build('L23', [
    M('Ich bleibe zu Hause, ___ es regnet.', ['denn', 'und', 'aber', 'oder'], 0, 'denn = учир нь.'),
    O('ich|gehe|nicht spazieren|denn|es|ist|kalt', ['ich gehe nicht spazieren denn es ist kalt'], '.', 'denn-ийн дараа энгийн дараалал: es ist.'),
    M('Wir fahren am Sonntag ___ See.', ['an den', 'am', 'an dem', 'in den'], 0, 'Wohin? → Akkusativ: an den See.'),
    M('Wir sind ___ See und baden.', ['an den', 'am', 'in den', 'auf den'], 1, 'Wo? → Dativ: am See.'),
    M('Ich gehe heute ___ Kino.', ['im', 'ins', 'in dem', 'in der'], 1, 'Wohin? → ins (in das).'),
    M('Ich bin gerade ___ Kino.', ['im', 'ins', 'in das', 'in den'], 0, 'Wo? → im (in dem).'),
    M('Wohin gehst du? – ___ Stadt.', ['In die', 'In der', 'Im', 'Ins'], 0, 'Wohin? die → in die.'),
    M('Wo bist du? – ___ Stadt.', ['In die', 'In der', 'Im', 'Ins'], 1, 'Wo? die → in der.'),
    M('Wir steigen ___ Berg.', ['auf den', 'auf dem', 'am', 'in den'], 0, 'Wohin? → auf den.'),
    M('Oben ___ Berg ist es kalt.', ['auf den', 'auf dem', 'auf der', 'an den'], 1, 'Wo? → auf dem.'),
    M('Der Himmel hat keine Wolken. Er ist ___.', ['wolkenlos', 'unwolkig', 'wolkig', 'bewölkt'], 0, '-los = -гүй.'),
    M('Er hat keine Arbeit. Er ist ___.', ['arbeitslos', 'unarbeit', 'arbeitlich', 'kostenlos'], 0, 'arbeitslos.'),
    M('Es ist 35 Grad. Es ist sehr ___.', ['heiß', 'kalt', 'neblig', 'kühl'], 0, 'heiß = маш халуун.'),
    M('Аялалд гарах хүнд:', ['Gute Reise!', 'Gute Besserung!', 'Guten Appetit!', 'Herzlichen Glückwunsch!'], 0, 'Gute Reise!'),
    F('Es ___ . Nimm einen Regenschirm! (regnen)', ['regnet'], 'Es regnet.'),
    F('Im Winter ___ es oft. (schneien)', ['schneit'], 'Es schneit.'),
    P([['Es regnet.', 'Бороо орж байна.'], ['Es schneit.', 'Цас орж байна.'], ['Die Sonne scheint.', 'Нар гийгүүлж байна.'], ['Es ist windig.', 'Салхитай.'], ['Es ist bewölkt.', 'Үүлэрхэг.']]),
    A('Wetter', 'das', '–', 'цаг агаар'), A('Regen', 'der', '–', 'бороо'), A('Schnee', 'der', '–', 'цас'),
    A('Sonne', 'die', '–', 'нар'), A('Wind', 'der', 'die Winde', 'салхи'), A('Wolke', 'die', 'die Wolken', 'үүл'),
    A('Grad', 'das', 'die Grad', 'градус'), A('Regenschirm', 'der', 'die Regenschirme', 'шүхэр'), A('Gewitter', 'das', 'die Gewitter', 'аянга цахилгаан'),
  ]),
};

export const L24: Lesson = {
  id: 'L24', num: 24, book: 'A1.2', module: 8,
  title: 'Der erste Oktober war mein Glückstag!', topic: 'Баяр ёслол, огноо, хүсэл',
  grammar: ['Дэс тоо, огноо', 'würde + инфинитив', 'Баяр хүргэх'],
  tip: `<p><b>Дэс тоо:</b> 1. erste · 2. zweite · 3. <b>dritte</b> · 4. vierte · 7. <b>siebte</b> · 20. zwanzig<b>ste</b> · 31. einunddreißig<b>ste</b> (1–19: -te, 20+: -ste)</p>
<p><b>Огноо:</b> Heute ist <b>der</b> erste Mai. (Nominativ, -e) · Ich habe <b>am</b> erst<b>en</b> Mai Geburtstag. (am …-en) · Der Wievielte ist heute? / Welches Datum ist heute?</p>
<p><b>würde</b> + инфинитив (мөрөөдөл, эелдэг хүсэл): ich <b>würde</b>, du <b>würdest</b>, er <b>würde</b>, wir würden, ihr würdet, sie würden. <i>Ich <b>würde</b> gern nach Japan <b>reisen</b>.</i></p>
<p><b>Баяр хүргэх:</b> Herzlichen Glückwunsch (zum Geburtstag)! · Alles Gute! · Frohe Weihnachten! · Frohes neues Jahr! · Viel Glück!</p>`,
  items: build('L24', [
    M('Heute ist der ___ Mai. (1.)', ['erste', 'ersten', 'einste', 'eins'], 0, 'der + -e: der erste.'),
    M('Ich habe am ___ Juli Geburtstag. (3.)', ['dritte', 'dritten', 'dreiten', 'drei'], 1, 'am + -en: am dritten.'),
    M('Am ___ Dezember ist Weihnachten. (25.)', ['fünfundzwanzigste', 'fünfundzwanzigsten', 'fünfundzwanzigten', 'fünfundzwanzig'], 1, '20+ → -sten (am …).'),
    M('7. = ?', ['siebente', 'siebte', 'siebenste', 'siebtste'], 1, 'siebte.'),
    M('___ ist heute? – Der zehnte Oktober.', ['Der Wievielte', 'Wie viel', 'Wann', 'Welcher Tag'], 0, 'Der Wievielte ist heute?'),
    F('Ich ___ gern nach Japan reisen. (würde)', ['würde'], 'ich würde.'),
    F('Was ___ du mit einer Million machen? (würde)', ['würdest'], 'du würdest.'),
    F('Wir ___ gern ein Haus kaufen. (würde)', ['würden'], 'wir würden.'),
    F('Er ___ gern Pilot werden. (würde)', ['würde'], 'er würde.'),
    M('Ich würde gern am Meer ___.', ['wohnen', 'wohne', 'gewohnt', 'wohnst'], 0, 'würde + инфинитив төгсгөлд.'),
    M('Төрсөн өдрөөр:', ['Herzlichen Glückwunsch!', 'Gute Besserung!', 'Gute Reise!', 'Guten Appetit!'], 0, 'Herzlichen Glückwunsch zum Geburtstag!'),
    M('31. Dezember = ?', ['Silvester', 'Ostern', 'Weihnachten', 'Neujahr'], 0, 'Silvester.'),
    M('Шинэ жилээр:', ['Frohes neues Jahr!', 'Frohe Ostern!', 'Gute Nacht!', 'Viel Spaß beim Lernen!'], 0, 'Frohes neues Jahr!'),
    F('Heute ist der ___ März. (2.)', ['zweite'], 'der zweite.'),
    F('Am ___ Januar habe ich Geburtstag. (20.)', ['zwanzigsten'], 'am zwanzigsten.'),
    O('ich|würde|gern|in Berlin|studieren', ['ich würde gern in berlin studieren'], '.', 'würde 2-р байранд, инфинитив төгсгөлд.'),
    P([['1.', 'erste'], ['3.', 'dritte'], ['7.', 'siebte'], ['20.', 'zwanzigste'], ['31.', 'einunddreißigste']], 'Дэс тоо'),
    A('Feier', 'die', 'die Feiern', 'баяр, үдэшлэг'), A('Glückwunsch', 'der', 'die Glückwünsche', 'баяр хүргэлт'), A('Datum', 'das', 'die Daten', 'огноо'),
    A('Hochzeit', 'die', 'die Hochzeiten', 'хурим'), A('Party', 'die', 'die Partys', 'үдэшлэг'), A('Einladung', 'die', 'die Einladungen', 'урилга'),
  ]),
};
