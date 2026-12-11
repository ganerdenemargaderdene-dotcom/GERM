-- Германы тухай эхний 20 асуулт. Админ самбараас нэмж, засаж, устгаж болно.
-- schema.sql-ийн дараа нэг удаа ажиллуулна.
insert into public.trivia (question, options, answer, explanation, created_by)
select q, o, a, e, null from (values
 ('Германы нийслэл аль хот вэ?', array['München','Berlin','Hamburg','Frankfurt'], 1, 'Berlin 1990 оноос хойш нэгдсэн Германы нийслэл.'),
 ('Германы төрийн далбаа ямар өнгөтэй вэ (дээрээс доош)?', array['Хар – улаан – алт','Улаан – цагаан – улаан','Цэнхэр – цагаан – улаан','Хар – цагаан – улаан'], 0, 'Schwarz-Rot-Gold.'),
 ('Германд хэдэн муж (Bundesland) байдаг вэ?', array['12','14','16','18'], 2, '16 Bundesländer. Berlin, Hamburg, Bremen нь хот-муж.'),
 ('Германы хамгийн урт гол аль нь вэ?', array['Elbe','Donau','Rhein','Main'], 2, 'Rhein Германы нутгаар ~865 км урсдаг.'),
 ('Oktoberfest аль хотод болдог вэ?', array['Köln','München','Berlin','Stuttgart'], 1, 'München, 1810 оноос хойш.'),
 ('Германы мөнгөн тэмдэгт юу вэ?', array['Mark','Euro','Franken','Krone'], 1, '2002 оноос Euro (өмнө нь D-Mark).'),
 ('Berliner Mauer (Берлиний хана) хэдэн онд нурсан бэ?', array['1961','1989','1990','1945'], 1, '1989 оны 11-р сарын 9-нд.'),
 ('Германы нэгдлийн өдөр (Tag der Deutschen Einheit) хэзээ вэ?', array['1. Mai','3. Oktober','9. November','25. Dezember'], 1, '3. Oktober 1990.'),
 ('Германы хамгийн өндөр уул аль нь вэ?', array['Brocken','Zugspitze','Feldberg','Watzmann'], 1, 'Zugspitze, 2962 м.'),
 ('Aspirin, BMW, Adidas — эдгээр нь аль улсын брэнд вэ?', array['Австри','Швейцарь','Герман','Нидерланд'], 2, 'Бүгд Германых.'),
 ('Германд хамгийн их хүн амтай хот аль нь вэ?', array['Hamburg','München','Berlin','Köln'], 2, 'Berlin ~3.8 сая хүнтэй.'),
 ('„Brandenburger Tor“ аль хотод байдаг вэ?', array['Brandenburg','Potsdam','Berlin','Dresden'], 2, 'Berlin хотын бэлгэ тэмдэг.'),
 ('Германы хурдны зам юу гэж нэрлэгддэг вэ?', array['Autobahn','Landstraße','Bundesweg','Schnellweg'], 0, 'Autobahn — зарим хэсэгт хурдны хязгаар байдаггүй.'),
 ('Германд Зул сарын бэлгийг ихэвчлэн хэзээ нээдэг вэ?', array['24. Dezember (Heiligabend)','25. Dezember','31. Dezember','6. Januar'], 0, 'Heiligabend — 24-ний орой.'),
 ('Хөгжмийн зохиолч Ludwig van Beethoven хаана төрсөн бэ?', array['Wien','Bonn','Leipzig','Salzburg'], 1, 'Bonn, 1770 он.'),
 ('Германы хөлбөмбөгийн шигшээ баг дэлхийн аваргад хэдэн удаа түрүүлсэн бэ?', array['2','3','4','5'], 2, '1954, 1974, 1990, 2014.'),
 ('„Guten Appetit!“ гэж хэзээ хэлдэг вэ?', array['Унтахын өмнө','Хоол идэхийн өмнө','Салах үед','Төрсөн өдрөөр'], 1, 'Хоолны өмнө: Сайхан хооллоорой!'),
 ('Германд хог ангилахад шар сав (Gelbe Tonne) юунд зориулагдсан бэ?', array['Цаас','Шил','Хуванцар сав баглаа','Хүнсний хог'], 2, 'Verpackungen: хуванцар, лааз.'),
 ('Германы хамгийн том арал аль нь вэ?', array['Sylt','Rügen','Usedom','Helgoland'], 1, 'Rügen, Балтийн тэнгист.'),
 ('Германы канцлер (Bundeskanzler) ямар албан тушаал вэ?', array['Төрийн тэргүүн','Засгийн газрын тэргүүн','Парламентын дарга','Хотын дарга'], 1, 'Төрийн тэргүүн нь Bundespräsident, засгийн газрын тэргүүн нь Bundeskanzler.')
) as v(q, o, a, e)
where not exists (select 1 from public.trivia);
