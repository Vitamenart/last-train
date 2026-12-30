// ЗВУК: всё синтезируется прямо в браузере, без звуковых файлов.
// Как подключить: README.md рядом. Громкость слоёв собрана в MIX, мелодии в TRACKS.

// ---------- настройки ----------
export const MIX = { rumble:.55, roll:.26, click:.5, chuff:.3, whistle:.3, bell:.13, steam:.13,
  rain:.3, thunder:1, salute:.21, wind:.5, howl:.16, leaves:.2, sea:.38, wade:.5, falls:.42, stream:.2, crickets:.12, blizzard:.34, birds:.25, dust:.22, beasts:.34, place:.2, dread:.12 };
const RAIL = 25, BEAT = [0,.10,.28,.38];     // круг стука в метрах и места четырёх ударов в нём, дальше тишина до конца круга

// Мелодии. Аккорд: 'бас|ноты', '/' делит такт пополам. Мелодия: 'шаг нота', в такте 16 шагов.
export const TRACKS = [
 { name:'Огни в окнах', bpm:72, lead:'keys', mood:'day', kick:'x......x..x.....', snare:'....x.......x...',
   A:['Bb2|D4 F4 A4 C5','A2|G3 C#4 F4 A4','D2|F3 C4 E4 A4','C2|Eb4 G4 Bb4 D5 / F2|Eb4 G4 A4 D5'],
   B:['G2|F3 Bb3 D4 A4','C2|Bb3 E4 A4 D5','F2|E4 G4 A4 C5','D2|F3 A3 C4 E4'],
   a:['2 D5,5 F5,8 A5,14 G5','0 F5,4 E5,8 C#5','0 E5,4 D5,7 A4','8 C5,11 D5,14 Eb5', '2 D5,5 F5,8 C6,12 A5','0 G5,4 F5,8 C#5','0 D5,10 A4,12 C5','0 D5'],
   b:['0 D5,3 F5,6 G5,10 A5','0 A5,6 G5,8 E5','2 G5,6 E5,8 C5','4 A4,6 C5,8 D5,12 F5'] },
 { name:'Чай в купе', bpm:78, lead:'guitar', mood:'day', kick:'x.....x...x.....', snare:'....x.......x..x',
   A:['Ab2|C4 Eb4 G4 Bb4','G2|F3 Bb3 D4 G4','F2|Ab3 C4 Eb4 G4','Bb2|Ab3 D4 G4 C5'],
   B:['C2|Bb3 D4 Eb4 G4','F2|Ab3 C4 Eb4 G4','Ab2|C4 Eb4 G4 Bb4','G2|F3 B3 Eb4 G4'],
   a:['0 Eb5,3 D5,4 C5,10 G4','0 Bb4,6 D5,8 F5','0 Eb5,6 C5,8 Bb4,11 G4','2 C5,6 D5,10 G4', '0 Eb5,3 D5,4 C5,10 Eb5','0 G5,6 F5,8 D5','0 C5,4 Eb5,8 G5,14 F5','0 D5,6 C5'],
   b:['4 G4,6 Bb4,8 C5','0 Eb5,8 C5,10 Bb4','0 C5,3 Eb5,6 G5,12 F5','0 Eb5,4 D5,8 B4'] },
 { name:'Ночной вагон', bpm:66, lead:'keys', mood:'night', kick:'x.........x.....', snare:'............x...', soft:1,
   A:['G2|B3 D4 F#4 A4','F#2|A3 C#4 E4 A4','B2|A3 C#4 D4 F#4','E2|G3 B3 D4 F#4 / A2|G3 C#4 F#4 B4'],
   B:['E2|G3 B3 D4 F#4','A2|G3 C#4 E4 B4','D2|F#3 A3 C#4 E4','B2|A3 C#4 D4 F#4'],
   a:['4 D5,8 F#5','0 E5,8 C#5','0 D5,6 B4,8 F#4','4 B4,8 D5,12 C#5', '4 D5,8 A5','0 F#5,6 E5','0 D5,8 C#5,12 B4','0 A4'],
   b:['0 B4,6 D5,10 F#5','0 E5','2 C#5,6 A4,10 F#4','0 B4,8 D5'] },
 { name:'Степь и скалы', bpm:70, lead:'guitar', mood:'east', kick:'x......x..x.....', snare:'....x.......x...',
   A:['A2|C4 E4 G4 B4','F2|A3 C4 E4 G4','C2|B3 D4 E4 G4','G2|B3 D4 E4 A4'],
   B:['D2|F3 C4 E4 A4','E2|G3 B3 D4 G4','F2|A3 C4 E4 G4','G2|A3 B3 D4 G4'],
   a:['0 E5,2 G5,4 A5,12 G5','0 E5,6 D5,8 C5','0 D5,2 E5,4 G5,12 E5','0 D5,8 A4', '0 A4,2 C5,4 D5,6 E5,12 G5','0 A5,8 G5','0 E5,4 D5,8 C5','0 A4'],
   b:['4 A4,8 C5,12 D5','0 E5,8 G5','0 A5,6 G5,8 E5','0 D5'] },
 // --- вторая десятка (29.12.2026). steps: шагов в такте (12 это три четверти), comp: как играет сопровождение, swing8: джазовая раскачка восьмых,
 // drums: {инструмент:[рисунок по шагам, громкость]}, form: свои части вместо FORM
 { name:'Вальс на вокзале', bpm:122, steps:12, lead:'reed', mood:'day', comp:'waltz', swing:0,
   drums:{rim:['....x...x...',.07],brush:['x...........',.05]},
   A:['D2|F3 A3 D4','G2|G3 Bb3 D4','C2|G3 Bb3 E4','F2|F3 A3 C4','Bb2|F3 Bb3 D4','G2|G3 Bb3 D4','A2|G3 A3 C#4','D2|F3 A3 D4'],
   B:['F2|A3 C4 F4','C2|G3 Bb3 E4','D2|F3 A3 D4','A2|G3 C#4 E4','Bb2|F3 Bb3 D4','F2|F3 A3 C4','A2|G3 C#4 E4','D2|F3 A3 D4'],
   a:['0 A4,4 D5,8 F5','0 G5,6 F5,8 D5','0 E5,4 C5,8 Bb4','0 A4,4 C5,8 F5','0 F5,4 D5,8 Bb4','0 D5,6 C5,8 Bb4','0 A4,4 C#5,8 E5','0 D5'],
   b:['0 A5,6 G5,8 F5','0 G5,6 F5,8 E5','0 F5,4 E5,8 D5','0 E5,8 C#5','0 D5,4 F5,8 Bb5','0 A5,4 F5,8 C5','0 E5,4 G5,8 C#5','0 D5'] },
 { name:'Дорога на восток', bpm:94, lead:'lute', mood:'east', comp:'drone', swing:.05,
   drums:{doum:['x.....x.x.......',.34],tek:['..x.x.......x.x.',.15],shaker:['x.x.x.x.x.x.x.x.',.03]},
   A:['A2|E3 A3 E4','A2|E3 A3 E4','G2|D3 G3 D4','A2|E3 A3 E4'], B:['F2|F3 A3 C4','G2|G3 B3 D4','E2|E3 B3 E4','A2|E3 A3 E4'],
   a:['0 A4,2 C5,3 D5,4 E5,8 E5,10 D5,12 C5,14 D5','0 E5,4 G5,6 E5,8 D5,10 C5,12 A4','0 G4,2 A4,3 B4,4 D5,8 D5,10 B4,12 A4,14 G4','0 A4,6 E4,8 A4','0 A4,2 C5,3 D5,4 E5,8 A5,12 G5','0 E5,3 D5,4 E5,6 G5,8 E5,12 C5','0 D5,2 B4,4 G4,8 B4,12 D5','0 A4,4 C5,6 B4,8 A4'],
   b:['0 A5,4 G5,6 F5,8 C5,12 F5','0 D5,4 B4,6 D5,8 G5','0 E5,2 F5,4 E5,6 D5,8 B4','0 C5,2 B4,4 A4'] },
 { name:'Сигнал из тумана', bpm:58, lead:'glow', mood:'night', comp:'arp', arp:'vibes', swing:0,
   A:['F2|A3 C4 E4 G4','A2|G3 B3 C4 E4','D2|F3 A3 C4 E4','E2|G3 B3 D4 A4'], B:['C2|G3 B3 D4 E4','G2|F#3 B3 D4 A4','F2|A3 C4 E4 G4','E2|G3 B3 D4 E4'],
   a:['0 E5','0 B4,8 E5','0 A4,8 C5','0 B4,8 D5','0 G5,8 E5','0 E5,8 G5','0 C5,6 D5,8 A4','0 E5'], b:['0 G5,12 E5','0 D5,8 B4','0 C5,8 A4','0 B4'] },
 { name:'Босса у окна', bpm:66, lead:'flute', mood:'day', comp:'bossa', pluck:'guitar', swing:0,
   drums:{rim:['x..x..x...x..x..',.10],shaker:['x.xxx.xxx.xxx.xx',.035],kick:['x..x....x..x....',.16]},
   A:['D2|F3 A3 C4 E4','G2|F3 A3 B3 E4','C2|E3 G3 B3 D4','A2|G3 C#4 E4 A4'], B:['F2|A3 C4 E4 G4','F2|G#3 C4 D4 G4','E2|G3 B3 D4 E4','A2|G3 C#4 E4 A4'],
   a:['0 E5,3 F5,6 E5,10 C5','0 B4,6 A4,10 B4','0 D5,3 E5,6 G5,10 E5','0 C#5,6 B4,10 G4','0 A4,3 C5,6 E5,10 G5','0 E5,6 D5,10 B4','0 G4,6 B4,10 D5','0 C#5,8 E5'],
   b:['0 G5,6 E5,10 C5','0 D5,6 C5,10 G5','0 E5,6 D5,10 B4','0 C#5,6 E5,10 G5'] },
 { name:'Полночный экспресс', bpm:98, lead:'glow', mood:'night', comp:'pulse', arp:'keys', swing:0, duck:1,
   drums:{kick:['x...x...x...x...',.40],snare:['....x.......x...',.17],hat:['..x...x...x...x.',.07]},
   A:['A2|A3 C4 E4','F2|F3 A3 C4','C2|G3 C4 E4','G2|G3 B3 D4'], B:['F2|A3 C4 F4','G2|B3 D4 G4','E2|G3 B3 E4','A2|A3 C4 E4'],
   a:['0 E5,6 D5,8 C5,14 B4','0 A4,8 C5','0 G4,6 C5,8 E5','0 D5,6 B4,8 G4','0 E5,6 G5,8 A5','0 F5,8 C5','0 E5,8 D5,12 C5','0 D5'], b:['0 A5,8 G5,12 F5','0 G5,8 D5','0 E5,6 G5,8 B5','0 A5'] },
 { name:'Джаз в тендере', bpm:112, lead:'vibes', mood:'day', comp:'walk', swing8:1, swing:0,
   drums:{hat:['x...x.x.x...x.x.',.06],brush:['....x.......x...',.10],kick:['x...............',.12]},
   A:['F2|G#3 C4 Eb4 G4','Bb2|G#3 C4 D4 G4','Eb2|G3 Bb3 D4 F4','C2|Bb3 E4 G4'], B:['G#2|G3 C4 Eb4 G4','D2|G#3 C4 F4','G2|F3 B3 D4','C2|Bb3 Eb4 G4'],
   a:['0 C5,2 Eb5,4 G5,10 F5','0 D5,6 C5,8 Bb4','2 G4,4 Bb4,6 D5,8 F5,14 Eb5','0 E5,4 C#5,6 Bb4,8 G4','0 G#4,2 C5,4 Eb5,8 G5,12 Eb5','0 G5,6 F5,8 D5','0 Bb4,4 G4','4 C5,6 C#5,8 E5'],
   b:['0 Eb5,6 C5,8 Bb4','0 C5,4 F5,6 G#5,8 F5','0 D5,6 B4,8 G4','0 Eb5,4 D5,6 C5,8 G4'] },
 { name:'Снег за стеклом', bpm:84, steps:12, lead:'box', mood:'cold', comp:'arp', arp:'vibes', swing:0,
   A:['G2|B3 D4 G4','F#2|A3 D4 F#4','E2|G3 B3 E4','C2|G3 C4 E4','G2|B3 D4 G4','D2|A3 D4 F#4','C2|G3 C4 E4','D2|A3 C4 F#4'], B:['E2|G3 B3 E4','B2|F#3 B3 D4','C2|G3 C4 E4','G2|B3 D4 G4','A2|E3 A3 C4','D2|F#3 A3 C4','G2|B3 D4 G4','D2|A3 C4 F#4'],
   a:['0 D6,6 B5','0 A5,6 F#5','0 G5,4 A5,6 B5','0 G5,6 E5','0 D5,4 G5,6 B5','0 A5,8 D6','0 C6,4 B5,6 G5','0 A5'], b:['0 E6,6 D6,8 B5','0 D6,6 B5','0 C6,4 B5,6 G5','0 B5,6 D5','0 C6,6 A5','0 F#5,4 A5,6 C6','0 B5,6 G5','0 A5,6 F#5'] },
 { name:'Блюз кочегара', bpm:96, lead:'guitar', mood:'day', comp:'boogie', swing8:1, swing:0, form:[['A',12,1,0],['A',12,1,1],['B',12,1,1],['A',12,1,1]],
   drums:{kick:['x.......x.......',.34],snare:['....x.......x...',.15],hat:['x...x.x.x...x.x.',.05]},
   A:['E2|G#3 D4 E4','A2|G3 C#4 E4','E2|G#3 D4 E4','E2|G#3 D4 E4','A2|G3 C#4 E4','A2|G3 C#4 E4','E2|G#3 D4 E4','E2|G#3 D4 E4','B2|A3 D#4 F#4','A2|G3 C#4 E4','E2|G#3 D4 E4','B2|A3 D#4 F#4'],
   a:['0 E4,2 G4,4 G#4,6 B4,8 D5,10 B4','4 C#5,6 A4,8 G4','0 E5,6 D5,8 B4,10 G#4','','0 G4,2 A4,4 C#5,6 E5,8 G5,10 E5','0 C#5,6 A4','0 B4,2 D5,4 E5,8 D5,10 B4','0 G#4,2 E4','0 B4,4 D#5,6 F#5,8 A5','0 G5,4 E5,6 C#5,8 A4','0 G4,2 G#4,4 B4,6 E5','4 F#4,6 A4,8 B4'],
   b:['0 B4,2 D5,4 E5,8 G5,10 E5','0 E5,6 C#5,8 A4','4 B4,6 D5,8 E5','','0 A4,4 C#5,6 E5,8 G5','4 E5,6 C#5,8 A4','0 G#4,4 B4,6 D5,8 E5','','0 F#5,6 D#5,8 B4','0 E5,6 C#5,8 G4','0 G#4,4 B4,8 E4','8 B4'] },
 { name:'Выше облаков', bpm:56, lead:'flute', mood:'east', comp:'drone', soft:1, swing:0,
   A:['D2|A3 D4 E4','B2|F#3 B3 D4','G2|G3 B3 D4','A2|E3 A3 D4'], B:['G2|G3 B3 D4','D2|F#3 A3 D4','E2|G3 B3 D4','A2|E3 A3 D4'],
   a:['0 D5,4 E5,6 F#5,8 A5','0 B5,6 A5,8 F#5','0 E5,6 D5,8 B4','0 A4','0 F#5,6 A5,8 B5','0 D6,8 B5','0 A5,4 B5,6 A5,8 E5','0 E5'], b:['0 B5,6 D6,8 B5','0 A5,8 F#5','0 E5,4 F#5,6 E5,8 B4','0 D5,8 E5'] },
 { name:'Танго на стрелке', bpm:112, lead:'reed', mood:'day', comp:'tango', swing:0,
   drums:{rim:['x.....x.x...x...',.09],brush:['............x...',.10],kick:['x.......x.......',.16]},
   A:['A2|E3 A3 C4','A2|E3 A3 C4','E2|E3 G#3 D4','E2|E3 G#3 D4','D2|F3 A3 D4','A2|E3 A3 C4','E2|E3 G#3 D4','A2|E3 A3 C4'],
   B:['A2|E3 A3 C#4','F#2|E3 A3 C#4','B2|F#3 B3 D4','E2|E3 G#3 D4','A2|E3 A3 C#4','B2|F#3 B3 D4','E2|E3 G#3 D4','A2|E3 A3 C4'],
   a:['0 E5,3 E5,4 E5,6 F5,8 E5,12 C5','0 A4,6 B4,8 C5','0 D5,3 D5,4 D5,6 E5,8 D5,12 B4','0 G#4,6 A4,8 B4','0 A4,4 D5,6 F5,8 A5','0 E5,6 C5,8 A4','0 B4,3 C5,4 D5,8 G#4','0 A4'],
   b:['0 C#5,6 D5,8 E5','0 A5,8 E5','0 D5,6 E5,8 F#5','0 E5,6 D5,8 B4','0 C#5,4 E5,8 A5','0 F#5,6 E5,8 D5','0 B4,4 D5,8 G#4','0 A4'] } ];
for(const T of TRACKS) T.B||=T.A; // у блюза обе части на одних аккордах
// части пьесы: [аккорды, такты, барабаны, мелодия]
// ГОЛОСА МЕСТ. song: утренние птицы; amb: [звук, раз в сколько секунд, когда, громкость], когда: d день, e вечер, n ночь, a всегда; fly: кто кричит в пролетающей стае
// bed: постоянный фон места: frogs лягушки, hop кузнечики, dune гул песков
const P=(song,amb,fly,bed={})=>({song,amb,fly,bed});
export const PLACES = {
 'Нидерланды':P(['lark','finch','robin'],[['creak',38,'a',.7],['frog',30,'e',.6]],'curlew',{frogs:.6}),
 'Рур':P(['robin','tit'],[['metal',26,'a',.9],['crow',50,'d',.6],['drip',30,'a',.5]],'swift'),
 'Альпы':P(['finch','cuckoo','robin'],[['cowbell',24,'d',.8],['owl',34,'n',.8],['wolf',130,'n',1]],'swift'),
 'Альпийский перевал':P(['finch'],[['cowbell',46,'d',.4],['wolf',110,'n',1],['rocks',55,'a',.7]],'swift'),
 'Германия':P(['robin','finch','cuckoo','tit'],[['knock',44,'d',.6],['owl',30,'n',.9],['creak',60,'a',.4],['wolf',130,'n',1]],'curlew',{hop:.35}),
 'Польша':P(['cuckoo','robin','finch','tit'],[['knock',46,'d',.7],['stag',60,'e',.8],['owl',28,'n',.9],['wolf',130,'n',1]],'plover'),
 'Трансильвания':P([],[],'bat'),
 'Болота Полесья':P(['cuckoo','robin'],[['bittern',26,'e',.9],['bittern',44,'n',.8],['frog',16,'a',.6],['owl',46,'n',.7],['wolf',130,'n',1]],'plover',{frogs:1}),
 'Поля Беларуси':P(['lark','lark','finch'],[['crow',48,'d',.5],['corncrake',26,'e',.6],['corncrake',34,'n',.5]],'plover',{hop:.7}),
 'Москва':P(['tit'],[['metal',30,'a',.8],['crow',26,'d',.8],['glass',44,'a',.5]],'swift'),
 'Русская равнина':P(['lark','finch','cuckoo'],[['knock',55,'d',.6],['corncrake',36,'n',.5],['owl',44,'n',.7],['wolf',130,'n',1]],'plover',{hop:.8}),
 'Казань и Волга':P(['robin','lark'],[['frog',30,'e',.6],['crow',55,'d',.5],['creak',50,'a',.5]],'curlew',{hop:.4,frogs:.5}),
 'Тайга Предуралья':P(['tit','cuckoo','finch'],[['knock',34,'d',.9],['wolf',110,'n',1],['owl',34,'n',.9],['creak',46,'a',.5]],'curlew'),
 'Екатеринбург':P(['tit'],[['metal',24,'a',.9],['crow',34,'d',.8],['glass',50,'a',.5]],'swift'),
 'Снежный край':P([],[['ice',40,'a',.7],['wolf',100,'n',1],['raven',60,'d',.6],['glass',60,'a',.4]],'swift'),
 'Западная Сибирь':P(['tit'],[['ice',34,'a',.8],['wolf',110,'n',1],['knock',50,'d',.6],['raven',48,'d',.7]],'swift'),
 'Озёрный край':P(['cuckoo','robin'],[['loon',30,'e',.9],['loon',42,'n',.9],['frog',30,'e',.6],['wolf',130,'n',1]],'curlew',{frogs:.7}),
 'Астана':P(['lark'],[['glass',28,'a',.7],['metal',38,'a',.6]],'swift',{hop:.5}),
 'Казахстан':P(['lark','lark'],[['wolf',110,'n',1]],'plover',{hop:1}),
 'Озеро Балхаш':P(['lark'],[['creak',34,'a',.7],['metal',46,'a',.5]],'gull',{hop:.4,frogs:.4}),
 'Чарынский каньон':P(['chough'],[['rocks',30,'a',.9],['owl',50,'n',.6]],'swift'),
 'Предгорья Алматы':P(['cuckoo','lark','robin'],[],'swift',{hop:.8}),
 'Тянь-Шань':P(['finch','cuckoo'],[['rocks',44,'a',.8],['wolf',110,'n',1]],'swift'),
 'Турфан':P(['finch'],[['chime',60,'a',.4],['creak',50,'a',.5]],'swift',{hop:.9}),
 'Китай, пустыня':P([],[['rocks',44,'a',.7],['raven',60,'d',.5],['wolf',90,'n',.5]],'swift',{dune:.4}),
 'Дюны Дуньхуана':P([],[['chime',40,'a',.6]],'',{dune:1}),
 'Солёные озёра Цинхая':P([],[['ice',36,'a',.7],['curlew',70,'d',.6]],'curlew'),
 'Бамбуковый лес':P(['robin','cuckoo','finch'],[['clack',13,'a',1],['drip',26,'a',.6],['chime',60,'a',.4],['frog',26,'e',.6]],'plover',{frogs:.4,hop:.3}),
 'Тибет':P(['chough'],[['chime',20,'a',1],['horn',55,'e',.8],['horn',80,'d',.5]],'swift'),
 'Гималаи':P([],[['ice',40,'a',.8],['rocks',38,'a',.9],['chime',50,'a',.6]],'swift') };
/* новые края звучат как похожие на них старые */ for(const [n,o] of [['Пекин', 'Астана'], ['Долина Ганга', 'Бамбуковый лес'], ['Раджастхан', 'Турфан'], ['Пенджаб', 'Поля Беларуси'], ['Хайберский проход', 'Чарынский каньон'], ['Гиндукуш', 'Гималаи'], ['Герат', 'Турфан'], ['Пустыня Лут', 'Дюны Дуньхуана'], ['Иранское нагорье', 'Предгорья Алматы'], ['Озеро Ван', 'Озеро Балхаш'], ['Керала', 'Бамбуковый лес'], ['Ганг', 'Бамбуковый лес'], ['Чайные холмы', 'Бамбуковый лес'], ['Бенгальский залив', 'Озеро Балхаш'], ['Долина Инда', 'Поля Беларуси'], ['Шри-Ланка', 'Бамбуковый лес'], ['Индийский океан', 'Озеро Балхаш'], ['Петра', 'Чарынский каньон'], ['Египет', 'Турфан'], ['Греция', 'Озеро Балхаш'], ['Каппадокия', 'Турфан'], ['Стамбул', 'Озеро Балхаш'], ['Долина роз', 'Альпы'], ['Сербия', 'Германия'], ['Венеция', 'Озеро Балхаш'], ['Италия', 'Предгорья Алматы'], ['Тирренский берег', 'Предгорья Алматы'], ['Этна', 'Турфан'], ['Прованс', 'Поля Беларуси'], ['Париж', 'Рур'], ['Бельгия', 'Нидерланды'], ['Голландия', 'Нидерланды']]) PLACES[n]=PLACES[o];
const FORM = [['A',4,0,0],['A',8,1,1],['A',8,1,1],['B',8,1,1],['A',8,1,1],['A',4,0,0],['B',8,1,1],['A',8,1,1],['A',4,0,0]];

// ---------- инструменты синтеза: считают звук в массив ----------
const TAU=Math.PI*2, clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a), pick=l=>l[Math.random()*l.length|0];
let SR=44100; const arr=s=>new Float32Array(Math.ceil(s*SR)), white=()=>Math.random()*2-1;
function biquad(type,f,q=.7){ const w=TAU*Math.min(f,SR*.45)/SR, c=Math.cos(w), al=Math.sin(w)/(2*q), a0=1+al; let b0,b1,b2; if(type==='lp'){ b1=(1-c)/a0; b0=b2=b1/2; } else if(type==='hp'){ b1=-(1+c)/a0; b0=b2=-b1/2; } else { b0=al/a0; b1=0; b2=-b0; }
  const a1=-2*c/a0, a2=(1-al)/a0; let x1=0,x2=0,y1=0,y2=0; return x=>{ const y=b0*x+b1*x1+b2*x2-a1*y1-a2*y2; x2=x1; x1=x; y2=y1; y1=y; return y; }; }
const peak=(a,p=.9)=>{ let m=1e-9; for(const v of a) m=Math.max(m,Math.abs(v)); const k=p/m; for(let i=0;i<a.length;i++) a[i]*=k; return a; };
const rms=(a,p=.2)=>{ let m=0; for(const v of a) m+=v*v; const k=p/Math.sqrt(m/a.length); for(let i=0;i<a.length;i++) a[i]*=k; return a; };
const map=(d,fn)=>{ const a=arr(d); for(let i=0;i<a.length;i++) a[i]=fn(i/SR,i); return a; };
// шум без шва: конец перетекает в начало
function loopNoise(d,color){ const n=d*SR|0, x=SR>>1, a=new Float32Array(n+x); let b0=0,b1=0,b2=0,b=0; for(let i=0;i<a.length;i++){ const w=white(); if(color==='brown') a[i]=b=(b+.02*w)/1.02; else { b0=.99765*b0+w*.099; b1=.963*b1+w*.2965; b2=.57*b2+w*1.0527; a[i]=b0+b1+b2+w*.1848; } }
  const o=a.slice(0,n); for(let i=0;i<x;i++){ const t=i/x*Math.PI/2; o[i]=a[i]*Math.sin(t)+a[n+i]*Math.cos(t); } return rms(o); }
// россыпь коротких звуков по кольцу
const scatter=(d,count,grain)=>{ const a=arr(d), n=a.length; for(let k=0;k<count;k++){ const at=Math.random()*n|0, g=grain(); for(let i=0;i<g.length;i++) a[(at+i)%n]+=g[i]; } return a; };
// свист и голоса: отрезки [начало, длина, частота от, частота до, громкость, глубина дрожи, частота дрожи]
function sing(d,segs,harm=[1,.1],noise=0,am=0){ const a=arr(d); for(const [t,l,f0,f1,v=1,fm=0,fr=0] of segs){ let p=Math.random()*6; const s=t*SR|0, n=l*SR|0; for(let i=0;i<n&&s+i<a.length;i++){ const q=i/n, f=f0*Math.pow(f1/f0,q)*(1+fm*Math.sin(TAU*fr*i/SR)); p+=TAU*f/SR; let y=0; for(let h=0;h<harm.length;h++) y+=harm[h]*Math.sin(p*(h+1)); const e=Math.min(1,i/(.012*SR),(n-i)/(.03*SR))*(1-.45*q); a[s+i]+=(y*(1+noise*white())*(1-am*(.5+.5*Math.sin(TAU*68*i/SR))))*e*v; } } return a; }
const modes=(d,list,hit,lp)=>{ const f=biquad('lp',lp); return map(d,(t)=>{ let y=0; for(const [fr,a,k] of list) y+=a*Math.sin(TAU*fr*t)*Math.exp(-t*k); return f(y+hit*white()*Math.exp(-t*160))*Math.min(1,t/.0015); }); };

const env=(t,d,a,r)=>Math.max(0,Math.min(1,t/a,(d-t)/r));
// голос зверя: f(t) высота, A и B резонансы [частота, острота, сила], mix(t) переход между ними, e(t) громкость, шум дыхания, хрипота
function throat(d,f,A,B,mix,e,breath=.1,rough=0){ const mk=l=>l.map(([q,w,v])=>[biquad('bp',q,w),v]), a=mk(A), b=mk(B); let p=0, k=1; return peak(map(d,t=>{ p+=f(t)/SR; if(p>=1){ p-=1; k=1-rough*Math.random(); } const g=(p<.55?Math.sin(p/.55*Math.PI)**2:0)*k, x=g-.27+breath*white()*(.35+g); let u=0, v=0; for(const [q,w] of a) u+=q(x)*w; for(const [q,w] of b) v+=q(x)*w; const m=clamp(mix(t)); return (u*(1-m)+v*m)*e(t); })); }
const BANK={
  // поезд
  click:()=>{ const k=rnd(.94,1.06); return peak(modes(.3,[[74*k,1.1,24],[212*k,.5,34],[405*k,.34,46],[930*k,.13,70],[1610*k,.06,90]],.45,1700)); },
  chuff:()=>{ const b1=biquad('bp',rnd(300,380),.8), b2=biquad('bp',rnd(900,1200),.7), lo=biquad('lp',130); return peak(map(.42,t=>{ const e=Math.min(1,t/.018)*Math.exp(-t*10.5), w=white(); return (b1(w)*1.3+b2(w)*.45+lo(w)*2)*e; })); },
  // ровная середина гудка по кругу: все частоты и дрожь укладываются в 2 с целое число раз, шум сшит внахлёст, поэтому стыка не слышно
  whistleHold:()=>{ const D=2, F=[349,440,523.5,659.5], n=biquad('bp',1500,.6), N=D*SR, x=SR>>2, ns=new Float32Array(N+x), a=arr(D), ph=F.map(()=>0); for(let i=0;i<N+x;i++) ns[i]=n(white()); for(let i=0;i<N;i++){ const t=i/SR, k=Math.min(1,i/x); let y=(ns[i]*Math.sqrt(k)+(i<x?ns[N+i]*Math.sqrt(1-k):0))*.5; F.forEach((f,j)=>{ const p=TAU*f*t-.0035*f/5.5*Math.cos(TAU*5.5*t); y+=(Math.sin(p)+.28*Math.sin(2*p)+.1*Math.sin(3*p))*[.8,.7,.8,.5][j]; }); a[i]=y; } return peak(a); },
  whistle:(d=1.5)=>{ const F=[349.2,440,523.3,659.3], ph=F.map(()=>0), n=biquad('bp',1500,.6); return peak(map(d+.5,t=>{ const e=Math.min(1,t/.09)*(t>d?Math.max(0,1-(t-d)/.5)**2:1), bend=1-.05*Math.exp(-t*9)-(t>d?(t-d)*.09:0), vib=1+.0035*Math.sin(TAU*5.3*t); let y=n(white())*.5; F.forEach((f,i)=>{ ph[i]+=TAU*f*bend*vib/SR; y+=(Math.sin(ph[i])+.28*Math.sin(2*ph[i])+.1*Math.sin(3*ph[i]))*[.8,.7,.8,.5][i]; }); return y*e; })); },
  // стая срывается с места: много быстрых взмахов вразнобой
  snowhit:()=>{ const l=biquad('lp',900,.6), h=biquad('lp',2600,.5); return peak(map(1.5,t=>l(white())*Math.exp(-t*7)*Math.min(1,t/.012)*2.2+h(white())*Math.exp(-t*2.6)*Math.min(1,t/.08)*.5)); }, // поезд пробивает занос: глухой удар и шорох снега
  flutter:()=>{ const D=3.2, B=Array.from({length:14},()=>[rnd(0,.7),rnd(10,15),rnd(0,1),rnd(.5,1)]), h=biquad('bp',1100,.5), l=biquad('lp',3200); return peak(map(D,t=>{ let e=0; for(const [t0,f,p,a] of B){ const q=t-t0; if(q<0) continue; const k=(q*f+p)%1; e+=a*(k<.3?Math.sin(k/.3*Math.PI):0)*Math.exp(-q*1.5)*Math.min(1,q/.03); } return l(h(white()))*e; })); },
  moan:()=>{ let p=0; const A=rnd(260,360), D=4.2, bp=biquad('bp',A*2,2.2); return peak(map(D,t=>{ const q=t/D, f=A*(1+.22*Math.sin(Math.PI*q)-.18*q)*(1+.018*Math.sin(TAU*5*t)); p+=TAU*f/SR; return (Math.sin(p)*.6+bp(white())*.7)*Math.sin(Math.PI*q)**1.4; })); },
  hiss:()=>{ const h=biquad('hp',1800), l=biquad('lp',6500); return peak(map(3.2,t=>l(h(white()))*Math.min(1,t/.08)*Math.exp(-t*1.3))); },
  bell:()=>peak(map(1.1,t=>[[880,1,4],[1318,.5,6],[1790,.35,8],[2640,.16,13]].reduce((y,[f,a,k])=>y+a*Math.sin(TAU*f*t)*Math.exp(-t*k),0)*Math.min(1,t/.003))),
  // гром: удар и раскаты из многих отражений
  near:()=>thunder(1), far:()=>thunder(0),
  // салют вдали: глухой хлопок и его отзвук от домов, без резкого начала; отдельно мягкий треск искр
  salvo:()=>{ const l=biquad('lp',rnd(230,330)), m=biquad('lp',rnd(620,820)), f0=rnd(82,104), E=[[0,1,9]]; let t=rnd(.16,.26); while(t<1.9){ E.push([t,rnd(.12,.34)*Math.exp(-t*1.1),rnd(4,7)]); t+=rnd(.14,.36); } let p=0; return peak(map(2.8,t=>{ p+=TAU*(40+(f0-40)*Math.exp(-t*11))/SR; let e=0; for(const [h,v,k] of E) if(t>h) e+=v*Math.min(1,(t-h)/.012)*Math.exp(-(t-h)*k); const w=white(); return (Math.sin(p)*.9*Math.min(1,t/.008)*Math.exp(-t*8)+(l(w)*2.6+m(w)*.5)*e)*Math.min(1,(2.8-t)/.5); })); },
  sparks:()=>{ const h=biquad('hp',900), l=biquad('lp',3200), a=arr(2); for(let i=0;i<110;i++){ const t=.05+1.7*Math.random()**.8, j=t*SR|0, v=rnd(.2,1)*Math.sin(Math.PI*Math.min(1,t/1.8))**.6; for(let q=0;q<SR*.006&&j+q<a.length;q++) a[j+q]+=white()*v*Math.exp(-q/SR*700); } return peak(a.map(v=>l(h(v)))); },
  // птицы
  tit:()=>{ const s=[], f=rnd(3900,4500); for(let i=0;i<4+rnd(3)|0;i++) s.push([i*.3,.1,f*1.02,f,.8],[i*.3+.13,.13,f*.76,f*.74,1]); return peak(sing(2.4,s)); },
  finch:()=>{ const s=[]; let t=0,f=4700; for(let i=0;i<10;i++){ s.push([t,.075,f*1.12,f*.88,.4+i*.05]); t+=.15-i*.007; f*=.955; } s.push([t,.09,2700,3300,1],[t+.1,.16,4700,2900,1]); return peak(sing(1.8,s)); },
  robin:()=>{ const s=[]; let t=0; for(let i=0;i<9+rnd(6)|0;i++){ const f=rnd(2500,5200), l=rnd(.05,.2); Math.random()<.3?s.push([t,l+.1,f,f*rnd(.9,1.1),.7,.07,rnd(24,38)]):s.push([t,l,f,f*rnd(.72,1.35),rnd(.5,1)]); t+=l+rnd(.02,.12); } return peak(sing(3.2,s)); },
  cuckoo:()=>{ const s=[]; for(let i=0;i<3+rnd(2)|0;i++) s.push([i*1.25,.2,668,655,1],[i*1.25+.42,.32,528,520,.9]); return peak(sing(5.4,s,[1,.06])); },
  lark:()=>{ const s=[]; let t=0; while(t<4.4){ const f=rnd(3000,5400), n=2+rnd(5)|0, l=rnd(.04,.09); for(let i=0;i<n;i++){ s.push([t,l,f,f*rnd(.8,1.2),rnd(.4,.9)]); t+=l*1.25; } } return peak(sing(5,s)); },
  // чайка. Голос носовой: много гармоник, а громче всего те, что попали в резонанс клюва, он открывается и закрывается: «кьяу». Три вида крика: протяжный зов с быстрой серией, пара «киий-яу», низкое «га-га-га»
  gull:()=>{ const s=[], K=rnd(.94,1.08), kind=Math.random(); let t=.02; const add=(l,f0,f1,f2,v,o=1)=>{ s.push([t,l,f0*K,f1*K,f2*K,v,o]); t+=l; };
    if(kind<.5){ for(let i=0,n=1+rnd(2)|0;i<n;i++){ add(rnd(.5,.72),640,1180,880,.85); t+=.09; } for(let i=0,n=4+rnd(4)|0;i<n;i++){ add(.2+.012*i,820-i*12,1290-i*28,860-i*14,1-i*.085); t+=.075+i*.008; } }
    else if(kind<.82) for(let i=0,n=2+rnd(2)|0;i<n;i++){ add(rnd(.38,.5),760,1340,720,1-i*.12,1.15); t+=rnd(.12,.24); }
    else for(let i=0,n=3+rnd(3)|0;i<n;i++){ add(.095,470,620,480,.8-i*.05,.75); t+=.075; }
    const a=arr(t+.25), B=(f,c,w)=>Math.exp(-(((f-c)/w)**2)); for(const [t0,l,f0,f1,f2,v,o] of s){ const s0=t0*SR|0, n=l*SR|0, wob=rnd(5,8); let p=Math.random(), r=0; for(let i=0;i<n;i++){ const q=i/n, u=i/SR, up=Math.min(1,q/.22), dn=Math.max(0,(q-.42)/.58), f=(f0+(f1-f0)*Math.sin(up*Math.PI/2)-(f1-f2)*dn*dn*(3-2*dn))*(1+.006*Math.sin(TAU*wob*u)); p+=f/SR; r+=(white()-r)*.02; const op=Math.sin(Math.PI*Math.min(1,q*1.25)**.8), F=(1350+1450*op)*o; let y=0; for(let h=1;h<=9;h++){ const g=h*f; if(g>8500) break; y+=Math.sin(TAU*p*h)*(.10/h+B(g,F,620)+.42*B(g,F*1.9,900)+.22*B(g,1050,420)); }
      const e=Math.min(1,u/.022)*Math.min(1,(l-u)/(.10*Math.min(1,l*3)))*(1-.35*q); a[s0+i]+=(y*(1+2.2*r)+white()*.05*op)*e*v; } }
    const lp=biquad('lp',5200), D=.071*SR|0, O=a.map(lp); for(let i=D;i<a.length;i++) O[i]+=O[i-D]*.10; /* лёгкий отзвук над водой */ return peak(O); },
  crow:()=>{ const s=[]; for(let i=0;i<2+rnd(2)|0;i++) s.push([i*.55,.34,rnd(500,540),430,1,.02,40]); const f=biquad('bp',1250,.6); return peak(sing(2.1,s,[.6,.8,1,.8,.6,.4,.3],.7,.5).map(f)); },
  owl:()=>peak(sing(3.4,[[0,.4,372,362,.8],[.95,.18,362,366,.6,.01,9],[1.22,.18,366,370,.7,.01,9],[1.5,1.1,376,350,1,.012,7]],[1,.12,.04],.04)),
  // голоса зверей: связки (толчки воздуха) и рот (резонансы), который открывается и закрывается
  cow:()=>{ const D=rnd(1.6,2.4), A=rnd(98,122); return throat(D,t=>A*(1+.32*Math.sin(Math.PI*Math.min(1,t/D*1.15))**.8)*(1+.01*Math.sin(TAU*5*t)),[[230,4,1],[600,5,.12]],[[330,3,1],[620,4,.75],[1900,5,.12]],t=>clamp((t-.22)/.35)*(1-clamp((t-D+.45)/.4)),t=>env(t,D,.12,.45),.1,.1); },
  sheep:()=>{ const D=rnd(.7,1.1), A=rnd(300,390); return throat(D,t=>A*(1-.12*t/D)*(1+.05*Math.sin(TAU*7.5*t)),[[700,4,1],[1500,5,.8],[2700,5,.5]],[[820,4,1],[1750,5,.9],[2800,5,.5]],t=>t/D,t=>env(t,D,.05,.2)*(1-.45*(.5+.5*Math.sin(TAU*7.5*t))),.22,.15); },
  goat:()=>{ const D=rnd(.5,.9), A=rnd(420,520); return throat(D,t=>A*(1-.18*t/D)*(1+.05*Math.sin(TAU*11*t)),[[850,4,1],[1900,5,.9],[3000,5,.5]],[[950,4,1],[2100,5,.8],[3100,5,.4]],t=>t/D,t=>env(t,D,.03,.15)*(1-.6*(.5+.5*Math.sin(TAU*11*t))),.25,.15); },
  // ржание: короткий подъём, долгий спуск с крупной дрожью, в конце низкое фырканье толчками. Верх приглушён, чтобы не визжало
  horse:()=>{ const D=rnd(1.55,1.95), A=rnd(.9,1.08), w0=rnd(9.5,11), P=[[0,430],[.16,820],[.42,900],[.75,760],[1.2,540],[D,360]], w=t=>TAU*(w0-1.5*t)*t, deep=t=>clamp((t-.22)/.45), lp=biquad('lp',2300), lp2=biquad('lp',3000), nose=biquad('bp',650,.8);
    const f=t=>{ let i=0; while(i<P.length-2&&t>P[i+1][0]) i++; const [x,y]=P[i], [x2,y2]=P[i+1], q=clamp((t-x)/(x2-x)); return A*lerp(y,y2,q*q*(3-2*q)); };
    const cry=throat(D+.7,t=>f(t)*(1+.075*deep(t)*Math.sin(w(t))+.01*Math.sin(TAU*31*t)),[[620,1.6,1],[1250,2.2,.55],[2300,3,.16]],[[480,1.6,1],[1000,2.2,.5],[1900,3,.12]],t=>t/D,t=>env(t,D,.13,.6)*(1-.38*deep(t)*(.5-.5*Math.sin(w(t)+.5))),.16,.12);
    const low=throat(D+.7,t=>A*lerp(150,95,clamp((t-D+.45)/1)),[[300,2,1],[780,2.5,.45]],[[260,2,1],[640,2.5,.35]],t=>(t-D+.4)/.9,t=>{ const q=t-D+.45; return q<0||q>1.1?0:Math.sin(Math.PI*q/1.1)**.8*(.5+.5*Math.sin(TAU*(13-2*q)*q))**1.6; },.3,.35);
    for(let i=0;i<cry.length;i++){ const t=i/SR, q=t-D+.1; cry[i]=lp2(lp(cry[i]+low[i]*.5+(q>0?nose(white())*.5*Math.exp(-q*6)*Math.min(1,q/.05):0))); } return peak(cry); },
  stag:()=>{ const D=2.6, A=rnd(105,135); return throat(D,t=>A*(1+.6*Math.sin(Math.PI*t/D)),[[380,4,1],[900,4,.5]],[[520,3,1],[1100,4,.7],[2300,5,.2]],t=>t/D*2,t=>env(t,D,.2,.7),.4,.4); },
  camel:()=>{ const D=rnd(1.4,2.1), A=rnd(120,150); return throat(D,t=>A*(1+.25*Math.sin(TAU*.7*t)),[[420,4,1],[1000,4,.6]],[[560,3,1],[1250,4,.6]],t=>.5+.5*Math.sin(TAU*1.3*t),t=>env(t,D,.1,.4),.35,.5); },
  yak:()=>{ const D=.75, A=rnd(68,84); return throat(D,t=>A*(1-.2*t/D),[[210,3,1],[480,4,.5]],[[260,3,1],[560,4,.4]],t=>t/D,t=>env(t,D,.05,.35),.3,.5); },
  boar:()=>{ const a=arr(1.5), n=2+rnd(3)|0; for(let k=0;k<n;k++){ const l=rnd(.14,.26), g=throat(l,t=>rnd(78,88),[[350,3,1],[1100,4,.6]],[[450,3,1],[1300,4,.5]],t=>t/l,t=>env(t,l,.02,.08),.7,.7), o=k*.38*SR|0; for(let i=0;i<g.length&&o+i<a.length;i++) a[o+i]+=g[i]; } return peak(a); },
  bear:()=>{ const D=1.5, A=rnd(58,72); return throat(D,t=>A*(1+.3*Math.sin(Math.PI*t/D)),[[260,3,1],[640,4,.6]],[[380,3,1],[850,4,.6]],t=>t/D,t=>env(t,D,.2,.6),.6,.7); },
  fox:()=>{ const s=[]; for(let i=0;i<3;i++) s.push([i*.42,.16,rnd(900,1000),620,1,.03,60]); const f=biquad('bp',1300,.7); return peak(sing(1.5,s,[1,.7,.5,.3],.5,.3).map(f)); },
  wolf:()=>{ const a=arr(6.5), one=(at,A,D,v)=>{ let p=0; const l=biquad('lp',1500); for(let i=0;i<D*SR&&(at*SR|0)+i<a.length;i++){ const t=i/SR, q=t/D, f=A*(.72+.38*Math.sin(Math.min(1,q*3)*Math.PI/2)-.20*Math.max(0,q-.6)/.4)*(1+.006*Math.sin(TAU*4.5*t)); p+=TAU*f/SR; a[(at*SR|0)+i]+=l(Math.sin(p)+.35*Math.sin(2*p)+.12*Math.sin(3*p)+.05*white())*env(t,D,.35,1)*v; } }; one(0,rnd(400,470),rnd(3.2,4.4),1); if(Math.random()<.6) one(rnd(1.2,2),rnd(470,560),3.6,.55); return peak(a); },
  // болото и озеро
  frog:()=>{ const n=5+rnd(6)|0, f=rnd(850,1500), a=arr(3); for(let k=0;k<n;k++){ const o=k*.27*SR|0, l=.15; for(let i=0;i<l*SR&&o+i<a.length;i++){ const t=i/SR; a[o+i]+=(Math.sin(TAU*f*t)+.5*Math.sin(TAU*f*1.93*t))*Math.max(0,Math.sin(TAU*46*t))**2*env(t,l,.02,.05); } } return peak(a); },
  bittern:()=>{ const a=arr(5.4); for(let k=0;k<3;k++){ const o=k*1.7*SR|0; let p=0; for(let i=0;i<.75*SR;i++){ const t=i/SR; p+=TAU*(138+26*Math.exp(-t*5))/SR; a[o+i]+=(Math.sin(p)+.25*Math.sin(2*p))*env(t,.75,.1,.4); } } return peak(a); },
  corncrake:()=>{ const f=biquad('bp',3300,.8); return peak(map(2.7,t=>{ const q=t%.9, k=q<.17||(q>.27&&q<.46)?1:0; return f(white())*k*Math.max(0,Math.sin(TAU*78*t))**3; })); },
  loon:()=>peak(sing(4.4,[[0,.5,520,540,.7],[.5,1.1,780,760,1],[1.6,.6,760,540,.7],[2.5,.4,540,560,.35],[2.9,1,790,740,.5]],[1,.12,.03],.02)),
  // стаи
  // стаи в полёте: мягкие свисты без хрипа. Стрижи щебечут, кроншнеп выводит «курли», ржанка свистит на два тона
  swift:()=>{ const s=[], n=5+rnd(5)|0; let t=0; for(let i=0;i<n;i++){ const f=rnd(2700,3500), l=rnd(.05,.1); s.push([t,l,f*.94,f*rnd(1.02,1.16),rnd(.25,.8)]); t+=l+rnd(.04,.17); } return peak(sing(2.2,s,[1,.04])); },
  curlew:()=>{ const s=[], n=1+rnd(2)|0, f=rnd(.94,1.06); for(let i=0;i<n;i++){ const t=i*1.15; s.push([t,.34,980*f,1180*f,.6,.006,7],[t+.36,.5,1240*f,1820*f,1,.012,10]); } return peak(sing(2.6,s,[1,.07,.02])); },
  plover:()=>{ const f=rnd(.9,1.08), s=[[0,.24,1500*f,1430*f,.7],[.27,.55,1880*f,1600*f,1,.006,6]]; if(Math.random()<.5) s.push([1.2,.2,1500*f,1450*f,.4],[1.42,.45,1880*f,1640*f,.55,.006,6]); return peak(sing(2.2,s,[1,.06])); },
  // шлепок волны о насыпь и колёса
  lap:()=>{ const D=1.5, l=biquad('lp',rnd(700,1100)), h=biquad('bp',rnd(1500,2300),.6), at=rnd(.12,.25); return peak(map(D,t=>{ const e=t<at?(t/at)**2:Math.exp(-(t-at)*4.2), w=white(); return (l(w)*1.6+h(w)*.5*(t<at?t/at:Math.exp(-(t-at)*7)))*e*env(t,D,.02,.2); })); },
  goose:()=>{ const s=[], n=2+rnd(4)|0; let t=0; for(let i=0;i<n;i++){ const f=rnd(390,470); s.push([t,.1,f,f*1.35,.8],[t+.09,.17,f*1.42,f*1.2,1]); t+=rnd(.3,.55); } const f=biquad('bp',1150,.7); return peak(sing(2.9,s,[.7,1,.8,.6,.4,.25],.25).map(f)); },
  crane:()=>{ const s=[], n=1+rnd(3)|0; for(let i=0;i<n;i++){ const f=rnd(760,900); s.push([i*.85,.62,f*.86,f,1,.05,27]); } const l=biquad('lp',3000); return peak(sing(2.7,s,[1,.65,.4,.2],.08,.2).map(l)); },
  chough:()=>{ const s=[]; for(let i=0;i<1+rnd(3)|0;i++) s.push([i*.5,.3,rnd(2500,2900),1500,1,.012,60]); return peak(sing(1.8,s,[1,.5,.25],.12)); },
  raven:()=>{ const a=arr(2.4), n=2+rnd(2)|0; for(let k=0;k<n;k++){ const l=.42, A=rnd(170,205), g=throat(l,t=>A*(1-.12*t/l),[[900,3,1],[1500,4,.8]],[[1050,3,1],[1400,4,.7]],t=>t/l,t=>env(t,l,.03,.12),.5,.6), o=k*.72*SR|0; for(let i=0;i<g.length&&o+i<a.length;i++) a[o+i]+=g[i]; } return peak(a); },
  bat:()=>{ const s=[]; let t=0; for(let i=0;i<6+rnd(6)|0;i++){ s.push([t,.022,rnd(8200,9500),5600,rnd(.4,1)]); t+=rnd(.05,.13); } return peak(sing(1.6,s)); },
  knock:()=>{ const n=12+rnd(8)|0, f=biquad('bp',rnd(850,1200),3), a=arr(1.3); for(let k=0;k<n;k++){ const o=(k*.052+k*k*.0002)*SR|0; for(let i=0;i<.03*SR&&o+i<a.length;i++) a[o+i]+=white()*Math.exp(-i/SR*260)*Math.sin(Math.PI*(k+1)/(n+1)); } return peak(a.map(f)); },
  // предметы: колокольцы, дерево, железо, камни, лёд, ветер в стекле
  cowbell:()=>{ const a=arr(3.6), f=rnd(480,640), n=3+rnd(4)|0; let t=0; for(let k=0;k<n;k++){ const v=rnd(.4,1), o=t*SR|0; for(let i=0;i<.8*SR&&o+i<a.length;i++){ const q=i/SR; a[o+i]+=v*(Math.sin(TAU*f*q)*Math.exp(-q*8)+.6*Math.sin(TAU*f*1.51*q)*Math.exp(-q*11)+.35*Math.sin(TAU*f*2.67*q)*Math.exp(-q*17)); } t+=rnd(.22,.75); } return peak(a); },
  chime:()=>{ const a=arr(6), N=[1046.5,1174.7,1318.5,1568,1760,2093]; let t=0; for(let k=0;k<5+rnd(5);k++){ const f=pick(N)*rnd(.997,1.003), v=rnd(.3,1), o=t*SR|0; for(let i=0;i<2.4*SR&&o+i<a.length;i++){ const q=i/SR; a[o+i]+=v*(Math.sin(TAU*f*q)+.3*Math.sin(TAU*f*2.76*q)*Math.exp(-q*6))*Math.exp(-q*2.4)*Math.min(1,q/.004); } t+=rnd(.12,.8); } return peak(a); },
  clack:()=>{ const a=arr(2.6), n=3+rnd(5)|0; let t=0; for(let k=0;k<n;k++){ const o=t*SR|0, f=rnd(420,900), v=rnd(.3,1); for(let i=0;i<.22*SR&&o+i<a.length;i++){ const q=i/SR; a[o+i]+=v*(Math.sin(TAU*f*q)*Math.exp(-q*38)+.5*Math.sin(TAU*f*2.4*q)*Math.exp(-q*60)); } t+=rnd(.08,.6); } return peak(a); },
  creak:()=>{ const D=rnd(1.1,2), b1=biquad('bp',rnd(520,760),7), b2=biquad('bp',rnd(1300,1900),8); let p=0; const A=rnd(28,48); return peak(map(D,t=>{ p+=A*(1+1.6*Math.sin(Math.PI*t/D)**2+.25*Math.sin(TAU*1.9*t))/SR; let x=0; if(p>=1){ p-=1; x=rnd(.7,1.3); } return (b1(x)+b2(x)*.6)*env(t,D,.15,.4); })); },
  metal:()=>{ const D=4.5, A=rnd(82,128), R=[1,1.47,2.09,2.56,3.9].map(k=>[k*rnd(.98,1.02),rnd(6.3),rnd(.3,1)]); return peak(map(D,t=>{ const w=1+.06*Math.sin(TAU*.31*t)+.03*Math.sin(TAU*1.1*t); let y=0; for(const [k,p,v] of R) y+=v/k*Math.sin(TAU*A*k*t*1+p+3*w*k); return y*env(t,D,.9,2.2)*(1+.4*Math.sin(TAU*7*t*(1-t/14))); })); },
  drip:()=>{ const a=arr(2.4); for(let k=0;k<3;k++){ const o=(k*.8+rnd(.2))*SR|0, l=biquad('bp',rnd(500,800),4); for(let i=0;i<.12*SR&&o+i<a.length;i++) a[o+i]+=l(i<60?white():0)*Math.exp(-i/SR*30); } return peak(a); },
  glass:()=>{ const D=5, f=rnd(300,420), a=biquad('bp',f,24), b=biquad('bp',f*1.5,28); return peak(map(D,t=>{ const x=white(); return (a(x)+b(x)*.6)*env(t,D,1.6,2.2)*(1+.3*Math.sin(TAU*.9*t)); })); },
  rocks:()=>{ const a=arr(3.4); let t=0; for(let k=0;k<9+rnd(8);k++){ const o=t*SR|0, f=biquad('bp',rnd(350,1300),2.4), v=Math.exp(-t*.9)*rnd(.3,1); for(let i=0;i<.09*SR&&o+i<a.length;i++) a[o+i]+=f(white())*v*Math.exp(-i/SR*55); t+=rnd(.05,.34); } return peak(a); },
  ice:()=>{ const D=1.6, l=biquad('lp',2600); let p=0; return peak(map(D,t=>{ p+=TAU*(140+2300*Math.exp(-t*13))/SR; return l(Math.sin(p)*Math.exp(-t*4.2)+white()*.5*Math.exp(-t*90)); })); },
  horn:()=>{ const D=6; return throat(D,t=>58*(1+.012*Math.sin(TAU*.4*t)-.12*Math.exp(-t*3)),[[120,2,1],[240,4,.6]],[[180,2,1],[360,3,.6],[700,4,.2]],t=>Math.sin(Math.PI*t/D),t=>env(t,D,.8,1.6),.05,.02); },
  // замок Дракулы: далёкий колокол, шёпот, орган из пустого зала
  toll:()=>peak(map(7,t=>[[98,1,.42],[196,.6,.7],[233,.55,.8],[294,.4,1.1],[392,.35,1.5],[523,.18,2.4]].reduce((y,[f,a,k])=>y+a*Math.sin(TAU*f*t)*Math.exp(-t*k),0)*Math.min(1,t/.005,(7-t)/1.5))),
  whisper:()=>{ const D=3.4, a=biquad('bp',1500,3), b=biquad('bp',2700,4), c=biquad('bp',3900,3), S=Array.from({length:9},(_,i)=>[i*.34+rnd(.12),rnd(.1,.28),rnd(),rnd(.4,1)]); return peak(map(D,t=>{ const w=white(), x=a(w), y=b(w), z=c(w); let o=0; for(const [at,l,k,v] of S){ const q=t-at; if(q>0&&q<l) o+=v*Math.sin(Math.PI*q/l)*(k<.4?x:k<.75?y:z); } return o; })); },
  organ:()=>{ const D=9, C=pick([[36,48,51,54],[36,48,51,56],[38,50,53,56]]).map(m=>440*2**((m-69)/12)); const l=biquad('lp',900); return peak(map(D,t=>{ let y=0; for(const f of C) y+=Math.sin(TAU*f*t)+.5*Math.sin(TAU*f*2.003*t)+.25*Math.sin(TAU*f*3*t); return l(y)*env(t,D,1.4,3)*(1+.12*Math.sin(TAU*5.2*t)); })); },
  // инструменты
  keys:m=>{ const f=440*2**((m-69)/12), I=1.25*clamp(1.5-(m-48)/40,.35,1.4); return map(3.4,t=>{ const w=TAU*f*t, e=Math.min(1,t/.005)*Math.exp(-t*(.75+f/900))*Math.min(1,(3.4-t)/.3); return (Math.sin(w+I*Math.exp(-t*3.2)*Math.sin(w))*.8+Math.sin(w*1.0018)*.2+.035*Math.sin(w*7.01)*Math.exp(-t*16))*e*.5; }); },
  guitar:m=>{ const f=440*2**((m-69)/12), N=SR/f-.5, L=N|0, fr=N-L, buf=new Float32Array(L+1), lp=biquad('lp',2300); for(let i=0;i<=L;i++) buf[i]=lp(white()); for(let i=L;i>L*.2;i--) buf[i]-=buf[i-(L*.2|0)]*.8; const k=Math.exp(-1/(f*1.15)), body=biquad('bp',210,1.1); let p=0,z=0,ap=0,x1=0; const c=(1-fr)/(1+fr);
    return peak(map(2.6,t=>{ const x=buf[p], y=(x+z)*.5*k; z=x; ap=c*(y-ap)+x1; x1=y; buf[p]=ap; p=(p+1)%L; return (x+body(x)*.9)*Math.min(1,t/.002,(2.6-t)/.3); }),.55); },
  // вибрафон: чистый звон и медленное покачивание громкости
  vibes:m=>{ const f=440*2**((m-69)/12); return map(3,t=>(Math.sin(TAU*f*t)*Math.exp(-t*1.5)+.22*Math.sin(TAU*f*4*t)*Math.exp(-t*5)+.05*Math.sin(TAU*f*9.9*t)*Math.exp(-t*22))*(.82+.18*Math.sin(TAU*5.2*t))*Math.min(1,t/.003,(3-t)/.3)*.5); },
  // флейта: почти чистый тон, дыхание, дрожь появляется не сразу
  flute:m=>{ const f=440*2**((m-69)/12), n=biquad('bp',Math.min(f*2,5000),1.6), D=4.4; let p=0; return map(D,t=>{ p+=TAU*f*(1+.0045*clamp((t-.25)/.4)*Math.sin(TAU*5.1*t)-.012*Math.exp(-t*30))/SR; return (Math.sin(p)+.20*Math.sin(2*p)+.07*Math.sin(3*p)+n(white())*(.16+.5*Math.exp(-t*22)))*Math.min(1,t/.055,(D-t)/.3)*(.92+.08*Math.sin(TAU*5.1*t))*.42; }); },
  // язычки аккордеона: два чуть расстроенных голоса
  reed:m=>{ const f=440*2**((m-69)/12), l=biquad('lp',2600,.6), D=3.4, H=[1,.55,.62,.30,.26,.14,.10].filter((_,h)=>f*(h+1)<8000); return map(D,t=>{ let y=0; for(let h=0;h<H.length;h++){ const w=TAU*f*(h+1)*t; y+=H[h]*(Math.sin(w)+.8*Math.sin(w*1.0045+h)); } return l(y)*Math.min(1,t/.035,(D-t)/.3)*(1-.12*Math.min(1,t))*.17; }); },
  // музыкальная шкатулка
  box:m=>{ const f=440*2**((m-69)/12); return map(2.2,t=>(Math.sin(TAU*f*t)*Math.exp(-t*2.6)+.28*Math.sin(TAU*f*3.01*t)*Math.exp(-t*7)+.12*Math.sin(TAU*f*5.4*t)*Math.exp(-t*16))*Math.min(1,t/.002,(2.2-t)/.3)*.42); },
  // дутар: сухая звонкая струна, щипок ближе к концу
  lute:m=>{ const f=440*2**((m-69)/12), N=SR/f-.5, L=N|0, fr=N-L, buf=new Float32Array(L+1), lp=biquad('lp',4200); for(let i=0;i<=L;i++) buf[i]=lp(white()); for(let i=L;i>L*.11;i--) buf[i]-=buf[i-(L*.11|0)]*.9; const k=Math.exp(-1/(f*.42)), body=biquad('bp',480,1.4), c=(1-fr)/(1+fr); let p=0,z=0,ap=0,x1=0; return peak(map(1.5,t=>{ const x=buf[p], y=(x*.62+z*.38)*k; z=x; ap=c*(y-ap)+x1; x1=y; buf[p]=ap; p=(p+1)%L; return (x+body(x)*1.1)*Math.min(1,t/.0015,(1.5-t)/.2); }),.5); },
  // мягкий синтезатор: приглушённая пила с медленной дрожью
  glow:m=>{ const f=440*2**((m-69)/12), D=4.6, l=biquad('lp',Math.min(1500,f*3.2),.7); return map(D,t=>{ let y=0; for(let h=1;h<=8&&f*h<7000;h++) y+=(Math.sin(TAU*f*h*t)+Math.sin(TAU*f*1.004*h*t+h))/h; return l(y)*Math.min(1,t/.07,(D-t)/.4)*(.9+.1*Math.sin(TAU*4.6*t))*.19; }); },
  bass:m=>{ const f=440*2**((m-69)/12); return map(1.7,t=>{ const w=TAU*f*t; return Math.tanh((Math.sin(w)+.32*Math.sin(2*w)*Math.exp(-t*3)+.12*Math.sin(3*w)*Math.exp(-t*7))*1.3)*Math.min(1,t/.009,(1.7-t)/.25)*Math.exp(-t*1.1)*.7; }); },
  pad:m=>{ const f=440*2**((m-69)/12); return map(5.5,t=>[-.004,0,.0045].reduce((y,d,i)=>{ const w=TAU*f*(1+d)*t+i*2; return y+Math.sin(w)+.22*Math.sin(2*w)+.08*Math.sin(3*w); },0)*Math.min(1,t/1.3,(5.5-t)/1.8)*.16); },
  kick:()=>{ let p=0; const f=biquad('lp',900); return peak(map(.36,t=>{ p+=TAU*(47+75*Math.exp(-t*34))/SR; return f(Math.tanh(Math.sin(p)*1.7)*Math.exp(-t*11)+white()*.25*Math.exp(-t*220)); })); },
  snare:()=>{ const b=biquad('bp',1900,.5), l=biquad('lp',5200); return peak(map(.3,t=>l(b(white())*1.3*Math.exp(-t*19)+.5*Math.sin(TAU*186*t)*Math.exp(-t*27)))); },
  rim:()=>peak(modes(.12,[[480,.7,55],[1720,.6,75]],.2,3600)),
  shaker:()=>{ const h=biquad('hp',4200), l=biquad('lp',8500); return peak(map(.11,t=>l(h(white()))*Math.min(1,t/.02)*Math.exp(-t*42))); },
  brush:()=>{ const b=biquad('bp',3200,.4), l=biquad('lp',7000); return peak(map(.34,t=>l(b(white()))*Math.min(1,t/.012)*(Math.exp(-t*26)+.35*Math.exp(-t*8))*Math.min(1,(.34-t)/.05))); },
  doum:()=>{ let p=0; const n=biquad('lp',600); return peak(map(.6,t=>{ p+=TAU*(82+34*Math.exp(-t*26))/SR; return (Math.sin(p)*Math.exp(-t*7)+n(white())*.5*Math.exp(-t*70))*Math.min(1,t/.003,(.6-t)/.08); })); },
  tek:()=>{ const b=biquad('bp',2300,1.2); return peak(map(.16,t=>(b(white())*1.4*Math.exp(-t*48)+.5*Math.sin(TAU*390*t)*Math.exp(-t*40))*Math.min(1,t/.0015))); },
  // радио: шорох и свист, пока ручка ищет станцию
  tune:()=>{ const D=1.05, b=biquad('bp',1700,.7); let p=0; const f0=rnd(500,900), f1=rnd(1500,2600); return peak(map(D,t=>{ const q=t/D; p+=TAU*(f0+(f1-f0)*Math.abs(Math.sin(q*4.2+f0)))/SR; return (b(white())*(.7+.3*Math.sin(TAU*9*t))+.16*Math.sin(p)*Math.sin(Math.PI*q)**2)*Math.min(1,t/.03,(D-t)/.35); })); },
  hat:()=>{ const h=biquad('hp',6200), l=biquad('lp',9500); return peak(map(.09,t=>l(h(white()))*Math.exp(-t*62))); } };
function thunder(near){ const d=near?8:9, a=arr(d), low=biquad('lp',near?120:80), mid=biquad('lp',near?520:210), hits=[]; let t=.02; while(t<d-3){ hits.push([t,rnd(.25,1)*Math.exp(-t*(near?.42:.25))*(hits.length?1:1.4)*(near?1:Math.min(1,.25+t*.6)),rnd(1.5,4)]); t+=rnd(.05,.55); }
  let b=0; for(let i=0;i<a.length;i++){ const s=i/SR; let e=0; for(const [h,v,k] of hits) if(s>h&&s-h<3) e+=v*Math.min(1,(s-h)/(near?.025:.12))*Math.exp(-(s-h)*k); const w=white(); b=(b+.06*w)/1.06; a[i]=(low(b)*3.2+mid(b)*1.1)*e; if(d-s<1) a[i]*=d-s; } const body=peak(Float32Array.from(a,v=>Math.tanh(v*1.6/ .5))); if(!near) return body;
  const c=strike(); for(let i=0;i<body.length;i++) body[i]=body[i]*.42*Math.min(1,.15+i/SR*1.2)+(c[i]||0)*.95; return peak(body,.95); }
// удар молнии рядом. Настоящий треск это не шипение, а череда коротких хлопков воздуха: давление мгновенно подскакивает и падает.
// Сначала сухой разрыв из частых мелких хлопков, через мгновение главный удар, под ним низкий толчок, который слышно грудью
function strike(){ const a=arr(2.2), pop=(t,T,v)=>{ const n=Math.max(3,T*SR|0), o=t*SR|0; for(let i=0;i<n&&o+i<a.length;i++) a[o+i]+=v*(1-2*i/n); }, T0=.055;
  for(let t=.004;t<T0;t+=rnd(.002,.009)) pop(t,rnd(.0004,.0013),rnd(.35,.8)*(.45+t/T0)); // разрыв перед ударом
  pop(T0,.0085,1.5); pop(T0+.011,.013,-1.1); pop(T0+.03,.010,.8); for(let t=T0+.045;t<.85;t+=rnd(.006,.022)*(1+t*3.5)) pop(t,rnd(.0008,.0045),(Math.random()<.5?-1:1)*rnd(.3,1.1)*Math.exp(-t*4.6)); for(const t of [.17,.33,.52]) pop(t+rnd(-.03,.03),rnd(.007,.012),rnd(.4,.6)*Math.exp(-t*2.2)); // отдельные хлопки от дальних изломов
  const air=biquad('lp',8200,.6), snap=biquad('hp',1100,.6), lp=biquad('lp',170), dc=biquad('hp',28); let p=0; const e1=.019*SR|0, e2=.043*SR|0, b=Float32Array.from(a); for(let i=0;i<a.length;i++){ const s=i/SR-T0; let v=air(b[i]+(i>e1?b[i-e1]*.28:0)-(i>e2?b[i-e2]*.2:0)); v+=snap(v)*1.7; if(s>0){ p+=TAU*(34+46*Math.exp(-s*9))/SR; v+=(Math.sin(p)*.6+lp(white())*.9)*Math.min(1,s/.004)*Math.exp(-s*6.5); } a[i]=Math.tanh(dc(v)*1.25)*Math.min(1,(a.length-i)/(.2*SR)); } return peak(a,.95); }

// звери, птицы и предметы считаются на низкой частоте: им хватает, а работы в 2-4 раза меньше
const LOW=new Set(['cow','stag','yak','bear','camel','wolf','toll','organ','horn','metal','bittern','owl','glass','cuckoo','loon','boar']); const KEYED=/^(keys|guitar|bass|pad|vibes|flute|reed|box|lute|glow):(\d+)$/;
function make(k){ const r=SR, n=k.match(KEYED); SR=LOW.has(k)?11025:n&&(n[1]==='keys'||n[1]==='guitar'||n[1]==='lute')?44100:22050; try{ return [n?BANK[n[1]](+n[2]):BANK[k](),SR]; } finally{ SR=r; } }
// и считает их помощник в отдельном потоке, чтобы картинка не дёргалась; если браузер его не пускает, считаем здесь
const HELP=typeof document==='undefined'&&typeof WorkerGlobalScope!=='undefined'; if(HELP) self.onmessage=e=>{ const [a,r]=make(e.data); self.postMessage([e.data,a,r],[a.buffer]); };
let helper=null, asked=new Map(); function hire(){ if(helper!==null||HELP) return; helper=false; try{ const w=new Worker(new URL('./sound.js',import.meta.url),{type:'module'}); w.onmessage=e=>{ helper=w; const [k,a,r]=e.data, q=asked.get(k)?.shift(); q?.(a,r); }; w.onerror=()=>{ helper=false; w.terminate(); for(const l of asked.values()) for(const q of l.splice(0)) q(null); }; w.postMessage('bat'); }catch{} }
const NOTE={C:0,D:2,E:4,F:5,G:7,A:9,B:11}, midi=s=>NOTE[s[0]]+(s[1]==='#'?1:s[1]==='b'?-1:0)+(+s.at(-1)+1)*12;
const chordsOf=bar=>bar.split('/').map(c=>{ const [b,n]=c.trim().split('|'); return { bass:midi(b), notes:n.split(' ').map(midi) }; }), melody=bar=>bar?bar.split(',').map(q=>{ const [s,n]=q.trim().split(' '); return [+s,midi(n)]; }):[];

// ---------- движок ----------
export function createSound(opt={}){
  let ctx=opt.ctx||null, ready=false, booting=null, muted=false, tick=-1;
  const BASE={music:.5,train:.8,world:.9}, vol={ master:.9, ...BASE }, BUS={}, L={}, cache=new Map(), cur={};
  const buf=(kind,arg='',vars=1)=>{ const id=kind+arg+'#'+(vars>1?Math.random()*vars|0:0); let b=cache.get(id); if(!b){ const a=BANK[kind](arg===''?undefined:arg); b=ctx.createBuffer(1,a.length,SR); b.copyToChannel(a,0); cache.set(id,b); } return b; };
  const gain=(v,to)=>{ const g=ctx.createGain(); g.gain.value=v; if(to) g.connect(to); return g; }, filt=(type,f,q,to)=>{ const b=ctx.createBiquadFilter(); b.type=type; b.frequency.value=f; b.Q.value=q; if(to) b.connect(to); return b; };
  const pan=(v,to)=>{ if(!ctx.createStereoPanner) return to; const p=ctx.createStereoPanner(); p.pan.value=clamp(v,-1,1); p.connect(to); return p; };
  // один короткий звук: bus, t время, g громкость, p сторона, r скорость, lp приглушение, rev доля эха
  function play(b,{bus,t=ctx.currentTime,g=1,p=0,r=1,lp=0,rev=0,off=0}){ const s=ctx.createBufferSource(), v=ctx.createGain(), all=[s,v]; s.buffer=b; s.playbackRate.value=r; v.gain.value=g; let q=s; if(lp){ const f=filt('lowpass',lp,.5); q.connect(f); q=f; all.push(f); } q.connect(v); const o=pan(p,bus); v.connect(o); if(o!==bus) all.push(o); if(rev){ const e=gain(rev,BUS.echo); v.connect(e); all.push(e); }
    t=Math.max(t,ctx.currentTime); s.start(t); if(off){ v.gain.setValueAtTime(g,t+off); v.gain.setTargetAtTime(0,t+off,.07); s.stop(t+off+.5); } s.onended=()=>all.forEach(n=>n.disconnect()); return s; }
  function loop(b,to,rate=1){ const s=ctx.createBufferSource(); s.buffer=b; s.loop=true; s.playbackRate.value=rate; s.connect(to); s.start(0,opt.ctx?0:Math.random()*b.duration); return s; }
  const stereo=(a,b,rate=SR)=>{ const q=ctx.createBuffer(2,a.length,rate); q.copyToChannel(a,0); q.copyToChannel(b||a,1); return q; };
  const set=(param,v,tc=.25)=>param.setTargetAtTime(v,ctx.currentTime,tc);
  const impulse=(d,lp,pre=0)=>{ const mk=()=>{ const f=biquad('lp',lp); return map(d,t=>t<pre?0:f(white())*Math.exp(-t*6.2/d)); }; const one=()=>{ const a=mk(); return rms(a,1/Math.sqrt(a.length)); }; return stereo(one(),one(),ctx.sampleRate); }; // эхо принимает только частоту самого устройства: на Mac это обычно 48000, а не 44100, иначе ошибка и тишина

  async function build(){
    const rest=()=>opt.ctx?null:new Promise(r=>setTimeout(r));
    const lim=ctx.createDynamicsCompressor(); lim.threshold.value=-9; lim.ratio.value=8; lim.knee.value=8; lim.attack.value=.004; lim.release.value=.22; BUS.lim=lim; route();
    BUS.out=gain(0,lim); BUS.an=ctx.createAnalyser(); BUS.an.fftSize=2048; BUS.an.smoothingTimeConstant=.8; lim.connect(BUS.an);
    BUS.train=gain(vol.train,BUS.out); BUS.world=gain(vol.world,BUS.out); BUS.air=filt('lowpass',18000,.4,BUS.world); BUS.mood=gain(1,BUS.out); BUS.music=gain(vol.music,BUS.mood);
    const echo=ctx.createConvolver(); echo.normalize=false; BUS.echo=gain(1,echo); echo.connect(gain(.9,BUS.world)); echo.buffer=impulse(3,2600,.02); BUS.tun=gain(0,BUS.echo); BUS.train.connect(BUS.tun); await rest();
    // музыка: мягкий верх, лёгкое плавание плёнки, комната
    const warm=filt('lowpass',4200,.5,BUS.music), wow=ctx.createDelay(.1); wow.delayTime.value=.012; wow.connect(warm); for(const [f,d] of [[.55,.0011],[5.7,.00006]]){ const o=ctx.createOscillator(); o.frequency.value=f; o.connect(gain(d,wow.delayTime)); o.start(); }
    const room=ctx.createConvolver(); room.normalize=false; room.buffer=impulse(1.9,2400); room.connect(warm); BUS.warm=warm; BUS.duck=gain(1,wow); BUS.room=gain(.55,room); BUS.duck.connect(BUS.room); BUS.drum=filt('lowpass',6500,.4,BUS.music); BUS.dust=gain(0,BUS.music); await rest();
    const pinkA=loopNoise(7,'pink'), pink=stereo(pinkA,loopNoise(7,'pink')); await rest(); const brown=stereo(loopNoise(8,'brown'),loopNoise(8,'brown')); await rest();
    const layer=(k,b,chain,bus,rate)=>{ const g=gain(0,bus); let to=g; const f=chain.map(([t,fr,q])=>to=filt(t,fr,q,to)); L[k]={g:g.gain,f:f.at(-1)?.frequency,q:f.at(-1)?.Q}; loop(b,to,rate); };
    layer('rumble',brown,[['lowpass',150,.6]],BUS.train); layer('roll',pink,[['bandpass',420,.7]],BUS.train,.9); layer('hollow',brown,[['bandpass',105,2.2]],BUS.train,1.13); layer('steam',pink,[['highpass',2400,.5],['lowpass',7000,.5]],BUS.train,1.07);
    layer('wind',pink,[['bandpass',420,.9]],BUS.air,.83); layer('howl',pink,[['bandpass',520,3.2]],BUS.air,.71); layer('viuga',pink,[['bandpass',760,13]],BUS.air,.79); layer('viuga2',pink,[['bandpass',430,9]],BUS.air,.66); layer('leaves',pink,[['bandpass',3600,.6]],BUS.air,.94); layer('sand',pink,[['bandpass',5200,.7]],BUS.air,1.2);
    layer('wade',pink,[['bandpass',620,.45]],BUS.air,.86); layer('falls',pink,[['lowpass',1500,.4]],BUS.air,.93); layer('falls2',brown,[['lowpass',240,.5]],BUS.air,1.06); layer('wade2',pink,[['bandpass',1900,.5]],BUS.air,.73); layer('sea1',pink,[['lowpass',700,.4]],BUS.air,.77); layer('sea2',pink,[['lowpass',700,.4]],BUS.air,.61); layer('downpour',pink,[['lowpass',900,.4]],BUS.air,.88); await rest();
    // дождь: ровный мягкий шелест и негромкий шорох капель по крыше и листьям. Тонов нет нигде: стоит каплям зазвенеть, и слышно воду в стакане
    const drops=()=>{ const d=7.5, x=SR>>1, n=d*SR|0, A=biquad('hp',350), B=biquad('lp',3200,.5), C=biquad('bp',5200,.4), big=new Float32Array(n+x); for(let i=0;i<big.length;i++){ const w=A(white()); big[i]=B(w)*1.1+C(w)*.75; } const a=big.slice(0,n); for(let i=0;i<x;i++){ const k=i/x; a[i]=big[i]*Math.sqrt(k)+big[n+i]*Math.sqrt(1-k); } rms(a,.125);
      const g=scatter(d,1500,()=>{ const f=biquad('bp',rnd(900,3800),.5), v=.04+rnd()**3*.22, k=rnd(260,700); return map(.016,t=>f(white())*v*Math.min(1,t/.0012)*Math.exp(-t*k)); }); for(let i=0;i<n;i++) a[i]+=g[i]; return rms(a,.13); }; const r1=drops(); await rest(); layer('rain',stereo(r1,drops()),[['lowpass',7000,.4]],BUS.air); await rest();
    // ручей: шум трёх высот, каждый дышит сам по себе, и совсем редкие тихие бульки. Из одних бульков выходило похоже на кипяток
    const brook=()=>{ const d=8, B=[[420,.8,1],[1050,.7,.8],[2500,.6,.42]].map(([f,q,v])=>{ const a=biquad('bp',f,q), W=[1,2,3,5,9,14,23].map(n=>[TAU*n/d,rnd(6.3),rnd(.06,.16)]); return t=>a(white())*v*(1+W.reduce((s,[w,p,g])=>s+g*Math.sin(w*t+p),0)); }), a=map(d,t=>B[0](t)+B[1](t)+B[2](t)), g=scatter(d,26,()=>{ const f=rnd(300,620), v=rnd(.02,.07), l=rnd(.05,.11); return map(l,t=>v*Math.sin(TAU*f*(1+t*1.5)*t)*Math.sin(Math.PI*t/l)); }); const n=SR*.05|0; for(let i=0;i<n;i++) a[a.length-n+i]=a[a.length-n+i]*(1-i/n)+a[n-i]*(i/n); rms(a,.12); for(let i=0;i<g.length;i++) a[i]+=g[i]; return a; }; layer('stream',stereo(brook(),brook()),[['lowpass',3400,.4]],BUS.air);
    const cr=()=>rms(scatter(6,17,()=>{ const f=rnd(3900,4700); return map(.62,t=>Math.sin(TAU*f*t)*Math.max(0,Math.sin(TAU*27*t))**2*Math.sin(Math.PI*t/.62)); }),.12); layer('crickets',stereo(cr(),cr()),[['highpass',2500,.5]],BUS.air); await rest();
    // пластинка: треск и тихий шорох
    const ck=()=>{ const f=biquad('bp',2600,.5), a=scatter(9,70,()=>{ const v=rnd()**3*.9; return map(.004,t=>v*white()*Math.exp(-t*1400)); }); return a.map(v=>f(v+white()*.0035)); }; loop(stereo(ck(),ck()),BUS.dust);
    for(const k of ['click','chuff']) for(let i=0;i<9;i++) buf(k,'',5); ready=true; set(BUS.out.gain,muted?0:vol.master,.6);
    // фоны мест достраиваются уже после запуска, по одному
    await rest(); const fr=()=>rms(scatter(7,16,()=>{ const f=rnd(700,1700), n=2+rnd(4)|0; return map(n*.24,t=>{ const q=t%.24; return q<.14?Math.sin(TAU*f*t)*Math.max(0,Math.sin(TAU*44*q))**2*Math.sin(Math.PI*q/.14):0; }); }),.1); layer('frogs',stereo(fr(),fr()),[['lowpass',2600,.5]],BUS.air); await rest();
    const hp=()=>{ const f=biquad('bp',5600,1.4); return rms(scatter(6,8,()=>{ const D=rnd(.7,1.6), r=rnd(15,21); return map(D,t=>f(white())*Math.max(0,Math.sin(TAU*r*t))**3*Math.sin(Math.PI*t/D)); }),.09); }; layer('hop',stereo(hp(),hp()),[['lowpass',7500,.4]],BUS.air); await rest();
    const hum=(d,F)=>map(d,t=>F.reduce((y,[n,v,m])=>y+v*Math.sin(TAU*n/d*t)*(1+.6*Math.sin(TAU*m/d*t+n)),0)); layer('dune',stereo(rms(hum(8,[[632,1,2],[704,.7,3],[776,.4,1],[1264,.2,2]]),.16),rms(hum(8,[[640,1,1],[696,.7,2],[784,.4,3],[1272,.2,1]]),.16)),[['lowpass',420,.5]],BUS.air); await rest();
    // тревожный гул: близкие ноты бьются друг о друга, сверху тритон
    layer('dread',stereo(rms(hum(9,[[495,1,1],[522,.8,2],[700,.55,3],[990,.25,2],[1481,.12,4]]),.16),rms(hum(9,[[495,1,2],[517,.8,1],[705,.55,2],[985,.25,3],[1490,.12,1]]),.16)),[['lowpass',520,.6]],BUS.air);
  }

  // куда идёт звук: 'direct' сразу в колонки, 'element' через обычный проигрыватель страницы (если приложение глушит первый путь)
  let way='direct', el=null, tap=null;
  function route(){ const l=BUS.lim; if(!l) return; for(const d of [ctx.destination,tap]) if(d) try{ l.disconnect(d); }catch{} if(way==='element'&&!opt.ctx){ tap??=ctx.createMediaStreamDestination(); l.connect(tap); el??=new Audio(); el.srcObject=tap.stream; return el.play(); } el?.pause(); l.connect(ctx.destination); }
  // три громкие ноты, минуя весь остальной звук; возвращает строку с данными для проверки
  async function test(kind){ const F=[523.25,659.25,783.99], N=arr(1.5).map((_,i)=>{ const t=i/SR, k=Math.min(2,t/.4|0), q=t-k*.4; return .6*Math.sin(TAU*F[k]*q)*Math.min(1,q/.01)*Math.exp(-q*3.2); }); way=kind; api.start(); const wait=s=>new Promise(r=>setTimeout(r,s*1000));
    if(kind==='direct'){ const c=new (window.AudioContext||window.webkitAudioContext)(); c.resume(); const b=c.createBuffer(1,N.length,SR), s=c.createBufferSource(); b.copyToChannel(N,0); s.buffer=b; s.connect(c.destination); s.start(); route(); await wait(1.7); const t=`${c.state}, ${c.currentTime.toFixed(1)} с, ${c.sampleRate} Гц, выходов ${c.destination.maxChannelCount}`; c.close(); return t; }
    const v=new DataView(new ArrayBuffer(44+N.length*2)), w=(o,s)=>[...s].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0))); w(0,'RIFF'); v.setUint32(4,36+N.length*2,true); w(8,'WAVEfmt '); for(const [o,x] of [[16,16],[24,SR],[28,SR*2],[40,N.length*2]]) v.setUint32(o,x,true); for(const [o,x] of [[20,1],[22,1],[32,2],[34,16]]) v.setUint16(o,x,true); w(36,'data'); N.forEach((x,i)=>v.setInt16(44+i*2,x*32767,true));
    const url=URL.createObjectURL(new Blob([v],{type:'audio/wav'})), a=new Audio(url), both=[a.play(),route()]; try{ await Promise.all(both); await wait(1.7); return `проигрыватель, ${a.currentTime.toFixed(1)} с, громкость ${a.volume}${a.muted?', заглушен':''}`; } finally{ URL.revokeObjectURL(url); } }

  // ---------- поезд ----------
  let beat=0, dist=0, ahead=0, bellT=0, stood=true, wasTun=false, warned=0, blow=null;
  function trainTick(s,now){ const v=s.v, k=clamp(v/14), fast=clamp((v-14)/46), near=clamp(1.25-(s.cam??70)/210,.45,1.1);
    set(L.rumble.g,MIX.rumble*near*(.55*k+.5*fast)*(s.tunnel?1.5:1)); set(L.rumble.f,110+90*k+130*fast); set(L.roll.g,MIX.roll*near*(.45*k**1.5+.6*fast)); set(L.roll.f,300+260*k+520*fast); set(L.hollow.g,s.bridge?1.1*k*near:0,.12); set(L.steam.g,MIX.steam*near*(v<1?.42:.12)); set(BUS.tun.gain,s.tunnel?.8:.05,.2);
    // стук по стыкам: чух-чух, чух-чух, пауза около секунды, и снова. beat считает круги, BEAT это место каждого удара в круге.
    // Быстрее поезд, чаще круги, но не в прямой пропорции: иначе на полном ходу удары слились бы в дробь
    const end=now+.13; if(ahead<now||ahead>end+.2) ahead=now; const dt=end-ahead; if(dt<=0) return; const rate=v/(RAIL*Math.max(1,v/24)**.6), b2=beat+rate*dt;
    if(v>.4) for(const [i,p] of BEAT.entries()){ const n=Math.floor(b2-p); if(n>Math.floor(beat-p)){ const t=ahead+(n+p-beat)/rate, g=near*(.5+.5*k)*(1-.3*fast)*[1,.72,.88,.62][i]*rnd(.93,1.05), low=s.bridge?.86:1; play(buf('click','',5),{bus:BUS.train,t,g:MIX.click*.78*g*(s.bridge?1.15:1),r:rnd(.97,1.03)*(i%2?1.07:1)*low,p:.12-i*.08}); play(buf('chuff','',5),{bus:BUS.train,t,g:MIX.chuff*.9*g,p:.12-i*.08,r:rnd(.96,1.04)*(i%2?1.14:1)*low}); } }
    // ровное пыхтение самого паровоза остаётся, но тихо и глухо, под стуком колёс
    const d2=dist+v*dt; for(let n=Math.floor(dist/2.64)+1;n*2.64<=d2&&v>.2;n++) play(buf('chuff','',5),{bus:BUS.train,t:ahead+(n*2.64-dist)/v,g:MIX.chuff*.35*near*(v<9?1.3:Math.max(.4,1-(v-9)/22))*[1,.72,.86,.68][n&3],p:.3,r:rnd(.86,.94),lp:620}); dist=d2; if(dist>1e5) dist-=2.64*36000;
    beat=b2; ahead=end; if(beat>1e5) beat-=1e5;
    // пар при остановке. Сам поезд не гудит никогда: гудок только по нажатию игрока
    if(v<.3&&!stood){ stood=true; play(buf('hiss'),{bus:BUS.train,g:.3*near,p:.3,rev:.15}); } else if(v>1) stood=false;
    const x=s.crossing;
    if(s.bell&&now>bellT-.1){ if(bellT<now-1) bellT=now; const g=clamp(1-Math.abs(x??60)/150); play(buf('bell'),{bus:BUS.air,t:bellT,g:MIX.bell*(.25+g),p:clamp((x??0)/90,-.8,.8),r:x>0?1.02:.98,rev:.15}); bellT+=.46; }
  }
  const snowhit=(g=1)=>{ if(ready) play(buf('snowhit','',3),{bus:BUS.air,g:.42*g,p:rnd(-.1,.1),r:rnd(.8,1.1),rev:.1}); };
  const flutter=(g=1)=>{ if(ready) play(buf('flutter','',3),{bus:BUS.air,g:.13*g,p:rnd(-.3,.3),lp:2600,rev:.12}); }, moan=(g=1)=>{ if(ready) play(buf('moan','',3),{bus:BUS.air,g:.10*g,p:rnd(-.8,.8),r:rnd(.85,1.15),rev:.8}); };
  // кабина: щелчки рычагов, лязг дверцы топки, выпуск пара
  const clank=k=>{ if(!ready) return; const [r,g]={lever:[1.7,.22],brake:[1.15,.34],door:[.8,.5],switch:[2.6,.13]}[k], t=ctx.currentTime+.01; play(buf('click','',5),{bus:BUS.train,t,g,r:r*rnd(.95,1.05),rev:.08}); if(k!=='switch') play(buf('click','',5),{bus:BUS.train,t:t+(k==='door'?.42:.11),g:g*.6,r:r*1.25,rev:.08}); }, steam=()=>{ if(ready) play(buf('hiss'),{bus:BUS.train,g:.34,p:.2,rev:.15}); };
  // гудок звучит, пока его держат: on да/нет. Начало чуть ниже тоном, как у настоящего свистка, в конце пар спадает. Короче .16 с не бывает
  function honk(on){ if(!ready) return; const now=ctx.currentTime; if(on&&!blow){ const s=ctx.createBufferSource(), v=gain(0), f=filt('lowpass',3400,.5), p=pan(.35,BUS.train), e=gain(.5,BUS.echo); s.buffer=buf('whistleHold'); s.loop=true; s.connect(f); f.connect(v); v.connect(p); v.connect(e);
      s.playbackRate.setValueAtTime(.95,now); s.playbackRate.setTargetAtTime(1,now,.11); v.gain.setValueAtTime(0,now); v.gain.linearRampToValueAtTime(MIX.whistle,now+.09); s.start(now); s.onended=()=>{ for(const n of [s,f,v,e]) n.disconnect(); if(p!==BUS.train) p.disconnect(); }; blow={s,v,t:now}; }
    else if(!on&&blow){ const {s,v,t}=blow, e=Math.max(now,t+.16); blow=null; v.gain.setTargetAtTime(0,e,.10); s.playbackRate.setTargetAtTime(.95,e,.2); s.stop(e+.9); } }

  // ---------- природа ----------
  const next={}; let gust=0, gustTo=.5, gt=0, st0=null;
  const GROUP=['Нидерланды','Германия','Русская равнина','Западная Сибирь','Казахстан','Китай, пустыня','Гималаи']; // если место не названо
  // голос выбирается из шести вариантов, но не из двух последних, и каждый раз чуть другой высоты: без одинаковых повторов
  const LOUD={ cuckoo:.55, owl:.6, lark:.42, crow:.5, chough:.4, bat:.25, knock:.6, swift:.16, curlew:.24, plover:.24, gull:.27 }, last={};
  function fresh(k,then){ const l=last[k]??=[]; let n; do n=Math.random()*6|0; while(l.includes(n)); l.push(n); if(l.length>2) l.shift(); const id=k+'~'+n, b=cache.get(id); if(b) return then(b); const use=(a,r)=>{ if(!a) [a,r]=make(k); const q=ctx.createBuffer(1,a.length,r); q.copyToChannel(a,0); cache.set(id,q); then(q); }; if(helper&&!opt.ctx){ (asked.get(k)||asked.set(k,[]).get(k)).push(use); helper.postMessage(k); } else use(); }
  function voice(k,g=1,p=rnd(-.85,.85),far=rnd(.35,1)){ if(!ready||!BANK[k]) return; fresh(k,b=>play(b,{bus:BUS.air,g:MIX.birds*(LOUD[k]||.62)*g*(1.15-far*.6),p,r:rnd(.93,1.08),lp:9000-far*4500,rev:.12+far*.3})); }
  // зверь у путей: k вид, near близость 0..1, p сторона
  const SAY={ cow:'cow', sheep:'sheep', goat:'goat', horse:'horse', deer:'stag', elk:'stag', camel:'camel', yak:'yak', panda:'sheep', boar:'boar', bear:'bear', fox:'fox', wolf:'wolf' };
  function beast(k,near=1,p=0){ const v=SAY[k]; if(!ready||!v) return; fresh(v,b=>play(b,{bus:BUS.air,g:MIX.beasts*(k==='horse'?.42:1)*(.12+.88*near*near),p:p*.8,r:rnd(.92,1.08)*(k==='elk'?.82:1),lp:1800+6500*near,rev:.1+.3*(1-near)})); }
  let bout=0, singing=false; const bells=(k,g,o={})=>fresh(k,b=>play(b,{bus:BUS.air,g:MIX.place*g,p:rnd(-.8,.8),r:rnd(.94,1.06),lp:rnd(2600,6000),rev:rnd(.25,.6),...o}));
  function worldTick(s,now){ const w={r:0,s:0,f:0,d:0,g:.4,m:0,l:0,x:0,u:0,v:0,...s.wx}, out=s.tunnel?0:1, b=s.biome|0, night=s.night||0, k=s.world??1;
    set(BUS.air.frequency,s.tunnel?260:s.inside?1100:lerp(18000,7000,clamp(w.s*.6+w.f*.3+w.x*.45)),.18); set(BUS.world.gain,vol.world*(s.tunnel?.45:s.inside?.7:1),.18);
    if(now>gt){ gt=now+rnd(1.5,4.5); gustTo=rnd(.25,1); } gust+=(gustTo-gust)*.035; const g=clamp(w.g/3.2,0,1.15), move=clamp((s.v||0)/60)*.18, high=b===6?.12:0, wv=(g**1.25*(.45+.75*gust)+.09+move+high);
    set(L.wind.g,MIX.wind*k*wv*(1+w.u*.7),.4); set(L.wind.f,260+420*gust*(.4+g)+s.v*3,.5); set(L.howl.g,MIX.howl*k*(clamp(w.m+w.d*.35)*(.35+gust)+high*gust*.9+clamp((g-.55)*.6)*gust+w.u*(.45+.6*gust)),.5); set(L.howl.f,430+130*gust,1.4);
    const wood=[.35,1,.8,.25,.05,0,.15][b]; set(L.leaves.g,MIX.leaves*k*(wood*(.12+g*.8*gust)+w.l*.35*(.4+gust))*(1-w.s*.7),.4); set(L.sand.g,MIX.dust*k*w.d*(.4+gust*.7),.4);
    set(L.rain.g,MIX.rain*k*w.r**.8,.35); set(L.downpour.g,MIX.rain*k*.45*w.r**2*(1+w.v*1.6+w.u*.8),.35);
    const wave=(T,o)=>{ const q=((now/T+o)%1+1)%1; return q<.35?(q/.35)**2:((1-q)/.65)**1.6; }, sea=s.sea||0; for(const [n,T,o] of [['sea1',8.3,0],['sea2',11.7,.45]]){ const e=wave(T,o); set(L[n].g,MIX.sea*k*sea*(.12+.7*e),.18); set(L[n].f,380+1900*e,.18); }
    // поезд идёт по воде: волна от носа шумит накатами, о насыпь шлёпают волны
    { const q=clamp(s.falls||0)**1.6*out*k; set(L.falls.g,MIX.falls*q,.5); set(L.falls.f,700+1500*q,.5); set(L.falls2.g,MIX.falls*.9*q,.5); }
    { const q=clamp(s.wade||0)*out*k, a=.5+.5*Math.sin(now*2.1+1.6*Math.sin(now*.7)), c=.5+.5*Math.sin(now*1.3+2*Math.sin(now*.43)); set(L.wade.g,MIX.wade*q*(.35+.65*a*a),.12); set(L.wade.f,480+420*a,.15); set(L.wade2.g,MIX.wade*.42*q*(.15+.85*c*c),.12); if(q>.12&&now>(next.lap||0)){ next.lap=now+rnd(.7,2)/(.5+.5*q); bells('lap',.9*q,{lp:rnd(1800,3400),rev:.1,p:rnd(-.7,.7)}); } }
    set(L.stream.g,MIX.stream*k*(s.water||0),.4); const cold=clamp(s.cold||0), warm=[.8,1,.85,0,1,.5,.25][b]*(1-clamp(cold*2.2)); set(L.crickets.g,MIX.crickets*k*warm*Math.max(night,.5*clamp(((s.hour??0)-18.5)/1.5)*clamp(23-(s.hour??0)))*(1-clamp(w.r*2))*(1-w.s)*(1-.85*clamp(s.haunt||0)),1);
    // зимой завывает вьюга: два тона плавно ползут вверх и вниз вслед за порывами, в метель сильнее
    const vy=clamp((cold-.2)/.6)*(.3+.5*clamp(w.s+w.m)+.35*g), a1=.5+.5*Math.sin(now*.43+1.7*Math.sin(now*.17)), a2=.5+.5*Math.sin(now*.31+2+1.4*Math.sin(now*.23)); set(L.viuga.g,MIX.blizzard*k*vy*(.15+.85*a1*a1),.5); set(L.viuga.f,560+520*a1+180*gust,.6); set(L.viuga2.g,MIX.blizzard*k*vy*(.2+.8*a2*a2),.6); set(L.viuga2.f,300+260*a2,.7);
    const quiet=out*(1-clamp(w.r*1.15,0,.95))*(1-clamp(w.d+w.m))*(1-w.s*.5)*(1-clamp((w.g-1.4)/2.4,0,.7))*k; const call=(n,every,q)=>{ const t=next[n]??(next[n]=now+rnd(.2,1)*every*.5); if(now<t) return; next[n]=now+every*rnd(.5,1.5); if(q>.04&&Math.random()<q*1.4) voice(n,.35+.65*q); };
const place=PLACES[s.place]||PLACES[GROUP[b]], h=s.hour??(night>.5?0:7), haunt=clamp(s.haunt||0), step=(a,z,x)=>{ x=clamp((x-a)/(z-a)); return x*x*(3-2*x); };
    // утренний хор: только на рассвете и утром, порциями: попели и надолго замолчали
    const dawn=step(4.3,5.6,h)*(1-step(8.6,10,h))*(1-haunt); if(now>bout){ singing=!singing; bout=now+(singing?rnd(9,20):rnd(16,45)); } if(singing) for(const n of new Set(place.song)) call(n,9,quiet*dawn);
    // звуки места
    const eve=step(17.5,19,h)*(1-step(22,23.5,h)), when={ d:(1-night)*(1-dawn*.5), e:eve, n:night, a:1 }; place.amb.forEach(([k,every,w2,v],i)=>{ const id=k+w2, t=next[id]??(next[id]=now+rnd(.2,1)*every*.6); if(now<t) return; next[id]=now+every*rnd(.6,1.6); const q=out*k_(k)*(1-haunt)*(k==='wolf'&&night<.7?0:when[w2]); if(q>.15) LOUD[k]||k==='wolf'||k==='raven'?voice(k,v*q*(k==='wolf'?1.1:1),undefined,rnd(.6,1)):bells(k,v*q); });
    function k_(n){ return /owl|crow|raven|knock|frog|loon|bittern|corncrake|stag|wolf/.test(n)?quiet:k*(1-clamp(w.r*.5+w.s*.3)); }
    const bed=place.bed, warmDay=1-clamp(w.s*2+w.r*1.4); if(L.frogs) set(L.frogs.g,.5*MIX.place*k*out*(bed.frogs||0)*Math.max(eve,night*.8)*warmDay*(1-haunt),1); if(L.hop) set(L.hop.g,.42*MIX.place*k*out*(bed.hop||0)*(1-night)*step(8,11,h)*warmDay*(1-clamp(w.g/3)*.6),1); if(L.dune) set(L.dune.g,MIX.place*k*out*(bed.dune||0)*(.25+.75*gust)*(.4+g),1);
    // город-призрак и замок: музыка почти стихает, остаются гул, шёпот, колокол, волки и вороны, у самого замка орган
    set(BUS.mood.gain,1-.88*step(.2,.8,haunt),1.2); if(L.dread) set(L.dread.g,MIX.dread*k*haunt*(.7+.3*gust),1.2);
    if(haunt>.35){ const evil=(n,every,fn)=>{ const t=next['!'+n]??(next['!'+n]=now+rnd(.15,.6)*every); if(now<t) return; next['!'+n]=now+every*rnd(.6,1.4); fn(haunt*out*k); }; evil('toll',24,q=>bells('toll',.9*q,{r:1,lp:1500,rev:.8})); evil('whisper',17,q=>bells('whisper',.6*q,{lp:5000,rev:.7})); if(night>.7) evil('wolf',45,q=>voice('wolf',1.1*q,undefined,.9)); /* волки только ночью */ evil('raven',21,q=>voice('raven',.9*q)); evil('creak',19,q=>bells('creak',.9*q)); if((s.castle||0)>.1) evil('organ',15,q=>bells('organ',.8*q*s.castle,{r:1,p:rnd(-.3,.3),lp:1100,rev:.9})); }
    call('gull',20,quiet*sea*(1-night*.7)); }
  function lightning(far=Math.random()){ if(!ready) return; const t=ctx.currentTime+.06+far*2.2; play(buf(far<.45?'near':'far','',3),{bus:BUS.air,t,g:MIX.thunder*(far<.45?1.15:lerp(1.5,.8,far)),p:rnd(-.6,.6),r:far<.45?rnd(.94,1.05):rnd(.82,1.08),lp:lerp(12000,900,Math.min(1,far*1.25)),rev:.12}); }

  // салют над дальним городом: звук приходит позже вспышки, те, что за спиной, тише
  let salT=0; function salute({side=0,front=1,k=1,spark=false}={}){ if(!ready) return; const t=ctx.currentTime+rnd(.9,1.5); if(t<salT+.38||front<0&&Math.random()<.5) return; salT=t; const q=MIX.salute*k*rnd(.55,1)*(front>.2?1:.55), p=clamp(side,-1,1)*.7;
    fresh('salvo',b=>play(b,{bus:BUS.air,t,g:q,p,r:rnd(.86,1.14),lp:rnd(520,900),rev:.35})); if(spark) fresh('sparks',b=>play(b,{bus:BUS.air,t:t+rnd(.7,1),g:q*.16,p,r:rnd(.9,1.1),lp:2600,rev:.4})); }

  // ---------- музыка ----------
  const M={ on:true, track:-1, t:0, bar:0, step:0, sec:0, inSec:0, gap:0, want:null, live:[], past:[], dial:false };
  const HELD=new Set(['flute','reed','glow']); // тянут звук, пока не придёт следующая нота
  const LEADG={keys:.27,guitar:.34,vibes:.30,flute:.24,reed:.25,box:.27,lute:.48,glow:.20};
  function choose(s){ if(M.dial&&M.track>=0) return (M.track+1)%TRACKS.length; /* станцию выбрал игрок: дальше по порядку */ const mood=(s.night||0)>.6?'night':(s.cold||0)>.5?'cold':s.biome>=4?'east':'day', fit=TRACKS.map((t,i)=>i).filter(i=>TRACKS[i].mood===mood||(mood!=='night'&&TRACKS[i].mood==='day')), pool=fit.filter(i=>!M.past.includes(i)); return pick(pool.length?pool:fit.filter(i=>i!==M.track)); }
  const partOf=(T,p)=>[T[p],T[p.toLowerCase()]];
  // все ноты пьесы считает заранее помощник в отдельном потоке, а ноты прошлой пьесы выбрасываются, чтобы не копились в памяти
  function notesOf(T){ const N=new Set(), add=(k,m)=>N.add(k+':'+m); for(const p of ['A','B']) for(const bar of T[p]) for(const c of chordsOf(bar)){ for(const m of c.notes){ add('keys',m); if(T.pluck) add(T.pluck,m); if(T.arp){ add(T.arp,m); add(T.arp,m+12); } if(!T.drums) add('pad',m); if(T.comp==='drone') add('lute',m); if(T.comp==='waltz'||T.comp==='tango') add('reed',m); } for(const d of [0,7,12]) add('bass',c.bass+d); } for(const p of ['a','b']) for(const bar of T[p]) for(const [,m] of melody(bar)) add(T.lead,m); return N; }
  const keep=(id,[a,r])=>{ const b=ctx.createBuffer(1,a.length,r); b.copyToChannel(a,0); cache.set(id,b); return b; };
  function warmUp(T){ const N=notesOf(T); for(const id of cache.keys()){ const n=id.match(/^([a-z]+)(\d+)#0$/); if(n&&KEYED.test(n[1]+':'+n[2])&&!N.has(n[1]+':'+n[2])) cache.delete(id); } if(!helper||opt.ctx) return; for(const k of N){ const id=k.replace(':','')+'#0'; if(cache.has(id)||asked.get(k)?.length) continue; (asked.get(k)||asked.set(k,[]).get(k)).push((a,r)=>{ if(a&&!cache.has(id)) keep(id,[a,r]); }); helper.postMessage(k); } }
  function startTrack(i,now){ M.track=i; M.past.push(i); if(M.past.length>5) M.past.shift(); warmUp(TRACKS[i]); M.t=now+(opt.ctx?.25:1.1); M.step=M.sec=M.inSec=0; M.gap=0; M.live=[]; set(BUS.dust.gain,.32,1); }
  const hit=(k,o)=>{ const id=k+o.m+'#0', n=play(o.m===undefined?buf(k,'',3):cache.get(id)||keep(id,make(k+':'+o.m)),o); M.live.push(n); if(M.live.length>90) M.live.splice(0,40); };
  function musicTick(s,now){ if(M.want!==null){ for(const n of M.live) try{ n.stop(now+.05); }catch{} startTrack(M.want,now); M.want=null; } if(!M.on) return; if(M.track<0||(M.gap&&now>M.gap)) startTrack(choose(s),now); if(M.gap) return; if(M.t<now-.5) M.t=now+.05;
    while(M.t<now+.35){ const T=TRACKS[M.track], form=T.form||FORM, len=T.steps||16, six=60/T.bpm/4, [part,bars,dr,mel]=form[M.sec], q=M.step, t=M.t+(T.swing8?(q%4===2?six*.62:0):q%2?six*(T.swing??.17):0), hum=()=>rnd(.012), bar=M.inSec, last=M.sec===form.length-1&&bar===bars-1, [ch0,ml]=partOf(T,part), chs=chordsOf(ch0[bar%ch0.length]), ch=chs[q>=8&&chs[1]?1:0], open=q===0||(q===8&&chs[1]);
      const D2=BUS.duck, bass=(m,g,l)=>hit('bass',{m,bus:D2,t:t+hum(),g,off:six*l}), chord=(k,g,cut,gap=.014)=>ch.notes.forEach((m,i)=>hit(k,{m,bus:D2,t:t+i*gap+hum(),g:g*rnd(.85,1),p:-.22+i*.12,off:cut})), strum=(g,cut)=>chord('keys',g,cut);
      if(!T.comp){
        if(open){ strum(T.soft?.2:.23,chs[1]?six*7.6:six*15); bass(ch.bass,.42,5.5); if(T.soft||!dr) for(const m of ch.notes.slice(0,3)) hit('pad',{m,bus:D2,t,g:.12}); }
        else if(dr&&q===10&&!chs[1]){ strum(.12,six*4); bass(ch.bass+(bar%2?7:0),.32,3.4); } else if(dr&&q===7&&bar%2) bass(ch.bass+12,.2,1.6);
      } else if(T.comp==='waltz'){ if(q===0) bass(ch.bass+(bar%2?7:0),.40,3.4); else if(q===4||q===8){ strum(.12,six*2.2); chord('reed',.05,six*1.8,0); } }
      else if(T.comp==='tango'){ if(q===0||q===8) bass(ch.bass,.42,2.2); else if(q===6||q===12) bass(ch.bass+7,.28,1.6); if(q%4===0){ strum(q?.12:.17,six*1.7); chord('reed',q?.045:.07,six*1.4,0); } }
      else if(T.comp==='drone'){ if(q===0){ bass(ch.bass,.36,T.soft?14:7); if(T.soft){ strum(.13,six*15); for(const m of ch.notes) hit('pad',{m,bus:D2,t,g:.15}); } } else if(q===8&&!T.soft) bass(ch.bass,.24,4); if(T.soft?(q===6||q===10)&&bar%2:q===0||q===6||q===12) chord('lute',T.soft?.05:.10,six*6,.028); }
      else if(T.comp==='arp'){ if(q===0){ bass(ch.bass,.30,len*.8); for(const m of ch.notes.slice(0,3)) hit('pad',{m,bus:D2,t,g:.13}); } if(q%2===0){ const n=ch.notes, L=n.length, o=[...n.keys(),...Array.from({length:L-2},(_,i)=>L-2-i)], i=(q/2)%o.length; hit(T.arp,{m:n[o[i]]+(dr&&q>=len/2&&i===L-1?12:0),bus:D2,t:t+hum(),g:.12*rnd(.75,1)*(q?1:1.25),p:-.35+.7*(o[i]/L)}); } }
      else if(T.comp==='bossa'){ if(q===0||q===8) bass(ch.bass+(q?7:0),.38,5); else if(q===6||q===14) bass(ch.bass+(q===6?7:0),.24,1.8); if([0,3,6,10,13].includes(q)) chord('guitar',q?.13:.16,six*2.6,.008); }
      else if(T.comp==='pulse'){ if(q%2===0) bass(ch.bass+(q%8===6?12:0),q%4?.22:.32,1.5); if(q===0) for(const m of ch.notes) hit('pad',{m,bus:D2,t,g:.13}); if(dr) hit('keys',{m:ch.notes[[0,1,2,1][q%4]]+(q%8>3?12:0),bus:D2,t:t+hum()*.4,g:.075*rnd(.7,1),p:q%2?.4:-.4,off:six*1.6}); }
      else if(T.comp==='walk'){ if(q%4===0){ const nx=chordsOf(ch0[(bar+1)%ch0.length])[0].bass, up=m=>ch.bass+((m-ch.bass)%12+12)%12, k=q/4; bass(k===0?ch.bass:k===1?up(ch.notes[0]):k===2?ch.bass+(ch.notes.some(m=>(m-ch.bass-7)%12===0)?7:12):nx+(nx>ch.bass?-1:1),k?.34:.40,3.4); } if(q===(bar%2?2:6)||(q===12&&bar%4===3)) strum(.12,six*1.6); }
      else if(T.comp==='boogie'){ if(q%4===0) bass(ch.bass+[0,4,7,9][q/4],q?.34:.42,3); else if(q%4===2) bass(ch.bass+[0,4,7,9][q>>2],.20,1.2); if(q===6||q===14) strum(.12,six*1.4); }
      const ns=mel?melody(ml[bar%ml.length]):[]; ns.forEach(([at,m],i)=>{ if(at!==q||!(M.sec<2||q===0||T.comp||Math.random()<.9)) return; const l=(ns[i+1]?.[0]??len+(T.comp?0:2))-at; hit(T.lead,{m,bus:D2,t:t+hum(),g:LEADG[T.lead]*rnd(.82,1),p:.14,off:HELD.has(T.lead)?Math.min(4,six*l*.94):0}); if(M.sec===6&&Math.random()<.35&&!HELD.has(T.lead)&&T.lead!=='box') hit(T.lead,{m:m+12,bus:D2,t:t+six*2,g:.08,p:-.35}); });
      const duck=()=>{ D2.gain.setTargetAtTime(.74,Math.max(now,t),.012); D2.gain.setTargetAtTime(1,Math.max(now,t)+.09,.12); };
      if(dr&&T.drums){ for(const k in T.drums){ const [pat,g]=T.drums[k]; if(pat[q]!=='x'||(bar===bars-1&&q>len*.7&&k==='kick')) continue; hit(k,{bus:BUS.drum,t:t+hum()*.5,g:g*rnd(.8,1),p:k==='kick'||k==='doum'?0:k==='tek'?-.2:.2}); if(k==='kick'&&T.duck) duck(); } }
      else if(dr&&T.kick){ const D=BUS.drum, fill=bar===bars-1; if(T.kick[q]==='x'&&!(fill&&q>8)){ hit('kick',{bus:D,t:t+hum()*.4,g:.42}); duck(); }
        if(T.snare[q]==='x') hit(T.soft?'rim':'snare',{bus:D,t:t+.012+hum(),g:(q===15?.07:T.soft?.13:.2),rev:0,p:.06}); if(q%2===0&&!(T.soft&&q%4===0)&&Math.random()<.93) hit('hat',{bus:D,t:t+hum(),g:(q%4===2?.075:.045)*rnd(.7,1),p:.25}); else if(q%2&&Math.random()<.09) hit('hat',{bus:D,t,g:.025,p:.25}); }
      M.t+=six; if(++M.step>=len){ M.step=0; if(last){ M.gap=now+(M.dial?3:rnd(12,22)); set(BUS.dust.gain,0,2); return; } if(++M.inSec>=bars){ M.inSec=0; M.sec++; } } } }
  // РАДИО В КАБИНЕ: d=1 следующая станция, d=-1 прошлая, 'power' включить или выключить
  function radio(d){ const last=M.want??(M.track>=0?M.track:M.last??-1); if(d==='power'&&M.on){ M.last=last; M.want=null; M.dial=false; api.setMusic(false); if(ready) play(buf('click','',5),{bus:BUS.train,g:.12,r:2.4}); return; } const n=TRACKS.length; M.want=d==='power'?Math.max(0,last):((last<0?(d>0?-1:0):last)+d+n)%n; M.dial=true; M.on=true; if(!ready) return; set(BUS.music.gain,vol.music,.1); play(buf('tune','',3),{bus:BUS.train,g:.085,lp:4200}); }

  // ---------- наружу ----------
  const api={ BUS, tracks:TRACKS.map(t=>t.name), get ready(){ return ready; }, get track(){ return M.on&&M.track>=0&&!M.gap?TRACKS[M.track].name:''; }, get analyser(){ return BUS.an; }, get muted(){ return muted; }, get context(){ return ctx; }, get helper(){ return !!helper; },
    start(){ if(!ctx) ctx=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'playback'}); if(!opt.ctx&&ctx.state!=='running') ctx.resume(); if(!opt.ctx) hire(); return booting??=build(); },
    update(s,dt){ if(!ready) return; const now=ctx.currentTime; if(now-tick<.045&&now>=tick) return; tick=now; s={v:0,biome:0,...s}; trainTick(s,now); worldTick(s,now); musicTick(s,now); },
    test, lightning, salute, clank, steam, honk, moan, snowhit, flutter, voice, beast, flock:p=>PLACES[p]?.fly??'swift', radio, get radioOn(){ return M.on; }, get station(){ return M.want??(M.track>=0?M.track:M.last??0); }, get beatNow(){ return M.on&&M.track>=0&&!M.gap?M.step:-1; }, get dialed(){ return M.on&&M.dial; }, /* выбор мелодии: номер, дальше по кругу; -1: снова сама, по месту и времени */ pickTrack(i){ if(i<0){ M.dial=false; M.want=null; M.on=true; if(ready) set(BUS.music.gain,vol.music,.1); } else { M.want=i-1; radio(1); } }, playTrack(i){ M.want=i; M.on=true; if(ready) set(BUS.music.gain,vol.music,.1); },
    setMusic(v){ if(typeof v==='boolean'){ M.on=v; if(ready) set(BUS.music.gain,v?vol.music:0,.25); if(!v){ M.track=-1; M.gap=0; } } else api.setVolume('music',v); },
    setMuted(v){ muted=!!v; if(ready) set(BUS.out.gain,muted?0:vol.master,.08); },
    setVolume(k,v){ if(typeof k==='number'){ v=k; k='master'; } vol[k]=clamp(+v||0)*(BASE[k]?BASE[k]*2:1); /* у слоёв .5 это обычная громкость, 1 вдвое громче */ if(!ready) return; if(k==='master') set(BUS.out.gain,muted?0:vol.master,.05); else if(k==='music') set(BUS.music.gain,M.on?vol.music:0,.05); else set(BUS[k].gain,vol[k],.05); } };
  if(!opt.ctx&&typeof document!=='undefined') document.addEventListener('visibilitychange',()=>{ if(ctx&&booting) document.hidden?ctx.suspend():ctx.resume(); });
  return api;
}
