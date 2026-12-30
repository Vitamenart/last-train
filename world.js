// МИР: маршрут, биомы, рельеф. Числа здесь можно менять, чтобы настраивать биомы.
export const W = 27000;             // длина одного биома (втрое длиннее, чем было сначала)
export const T = { spruce:0, spruceSnow:1, oak:2, birch:3, pine:4, bare:5, bush:6, dry:7, grass:8, tulip:9, rock:10, rockSnow:11, poplar:12, reed:13, dead:14, shrubSnow:15, poppy:17, fire:18, apple:19, larch:20, willow:21, salt:22, bamboo:23, sun:24, birchG:25, birchSnow:26, wheat:27, corn:28, palm:29, cypress:30, olive:31, lavender:32, rose:33, tea:34 };

// trees / small: [рисунок, вес, мин. высота, макс. высота]
// hill: горы на горизонте (0 ровная линия), mounts и mA: сколько гор у путей и их рост, far: город на горизонте,
// land: как часты завод, дальняя деревня и дальний город, bag: что встречается по пути
export const BIOMES = [
 { name:'Нидерланды', snd:0, fauna:['cow', 'sheep', 'hare'], note:'Каналы, мельницы и тюльпаны', base:.35, amp:1.1, ridge:0, mesa:0, polder:1, water:-.75, snow:0,
   a:'#6a9a50', b:'#86ae58', c:'#4f8650', rock:'#6d6a5c', dens:.13, trees:[[T.poplar,3,8,12],[T.oak,2,5,8]],
   udens:.55, small:[[T.grass,3,.8,1.5],[T.reed,3,1.3,2.4],[T.bush,1,1.2,2]], homes:2, kind:'nl', 
   hill:0, mounts:0, mA:1, far:0.7, land:[0.45, 0.9, 0.5], bag:{road:3,fork:2,loop:1,river:2},
   weather:['rain','fog','drizzle','rain','mist','clouds','overcast','farrain','rainbow','clear','murk'] },
 { name:'Рур', snd:1, fauna:['deer','fox','hare','boar'], note:'Заводы, трубы и ржавые краны', base:0.9, amp:4.2, ridge:0, mesa:0, polder:0, water:-2.4, snow:0, works:1,
   a:'#6d7f4e', b:'#86905a', c:'#566d4c', rock:'#6a6260', dens:0.22, trees:[[T.birch,4,6,10],[T.oak,2,5,8],[T.dead,1,5,8],[T.poplar,1,8,11]],
   udens:0.55, small:[[T.grass,3,.7,1.4],[T.dry,3,.7,1.5],[T.bush,1.4,1,2.2],[T.rock,.6,.8,2]], homes:1, kind:'fach',
   hill:0.1, mounts:0, mA:1, far:1, land:[1, 0.6, 1], bag:{road:4,fork:4,loop:2,river:2},
   weather:['overcast','drizzle','rain','clouds','fog','farrain','broken','storm','deluge'] },
 { name:'Альпы', snd:1, fauna:['cow','goat','deer','fox'], note:'Луга, шале и дорога, которая петляет между гор', base:1.6, amp:7, ridge:92, mesa:0, polder:0, water:-1.6, snow:.1, bend:34,
   a:'#5f9e4c', b:'#7fb858', c:'#4a8650', rock:'#7c7f8a', dens:.42, trees:[[T.spruce,8,8,14],[T.larch,2,8,12],[T.birch,.8,6,9]],
   udens:.75, small:[[T.grass,5,.7,1.4],[T.bush,.8,1,2],[T.rock,1,.8,2.6],[T.poppy,.6,.6,1]], homes:1.3, kind:'chalet',
   hill:1.2, mounts:3, mA:.8, far:0, land:[.1,.9,0], bag:{road:2,loop:1,river:3,gorge:3,tunnel:1},
   weather:['clear','broken','clouds','rainbow','rain','mist','storm','clear'] },
 { name:'Альпийский перевал', snd:6, fauna:['goat','wolf','deer'], note:'Снег, виадуки и крутые повороты', base:2.4, amp:8, ridge:122, mesa:0, polder:0, water:-9, snow:.55, bend:38,
   a:'#8a9a86', b:'#a9b4a4', c:'#6d8274', rock:'#6c7084', dens:.3, trees:[[T.spruceSnow,6,7,13],[T.spruce,3,7,12],[T.larch,1,7,11]],
   udens:.3, small:[[T.rock,2,.8,3],[T.rockSnow,2,.8,2.8],[T.grass,2,.5,1.1],[T.shrubSnow,1,.8,1.6]], homes:.5, kind:'chalet',
   hill:1.4, mounts:2, mA:.8, far:0, land:[0,.4,0], bag:{road:1,loop:1,gorge:5,tunnel:2},
   weather:['clear','snow','sunsnow','mist','broken','blizzard','clouds','clear'] },
 { name:'Германия', snd:1, fauna:['deer','hare','boar','cow','fox'], note:'Фахверковые дома, замок и старый Берлин', base:.8, amp:3.6, ridge:0, mesa:0, polder:0, water:-2.4, snow:0,
   a:'#5f9450', b:'#84aa58', c:'#4a7f4c', rock:'#77705f', dens:.36, trees:[[T.oak,5,6,10],[T.spruce,2,8,13],[T.birch,1,7,11],[T.poplar,.8,8,12]],
   udens:.55, small:[[T.grass,4,.8,1.5],[T.bush,2,1.2,2.4],[T.dry,.6,.8,1.4]], homes:1.7, kind:'fach', 
   hill:0.16, mounts:0, mA:1, far:0.7, land:[0.7, 1, 0.6], bag:{road:3,fork:2,loop:1,river:2},
   weather:['clouds','broken','drizzle','overcast','clear','rain','mist','storm','rainbow','deluge'] },
 { name:'Польша', snd:1, fauna:['deer', 'bear', 'boar', 'fox', 'deer'], note:'Старый смешанный лес', base:.9, amp:4, ridge:5, mesa:0, polder:0, water:-2.4, snow:0,
   a:'#558a4c', b:'#6f9e54', c:'#44784c', rock:'#77705f', dens:.95, trees:[[T.spruce,5,7,13],[T.oak,4,6,10],[T.pine,2,9,14],[T.dead,.3,5,8]],
   udens:.6, small:[[T.bush,3,1.2,2.6],[T.grass,3,.7,1.4],[T.rock,.6,.8,2]], homes:.8, kind:'log', 
   hill:0.06, mounts:0, mA:1, far:0.8, land:[0.6, 0.8, 0.5], bag:{road:2,fork:2,loop:1,river:3},
   weather:['fog','clouds','rain','broken','storm','mist','clear','mackerel','hurricane'] },
 { name:'Болота Полесья', mid:1, snd:1, fauna:['elk','boar','fox'], note:'Туман, топь и сухие стволы', base:-.2, amp:2.6, ridge:0, mesa:0, polder:0, water:-.85, snow:0,
   a:'#5f7d4a', b:'#7c8a4c', c:'#4a6a4e', rock:'#6a6656', dens:.26, trees:[[T.dead,3,5,8],[T.birchG,2,6,9],[T.spruce,1,6,10],[T.willow,2.4,5,8]],
   udens:.85, small:[[T.reed,5,1.3,2.6],[T.grass,2,.8,1.5],[T.bush,.7,1,2]], homes:.35, kind:'log', 
   hill:0, mounts:0, mA:1, far:0, land:[0.15, 0.35, 0], bag:{road:2,fork:1,loop:1,river:4},
   weather:['fog','mist','drizzle','fog','overcast','rain','clear','broken','murk'] },
 { name:'Поля Беларуси', snd:1, fauna:['deer','elk','hare','cow','boar'], note:'Рожь, васильки и деревянные хутора', base:0.7, amp:3, ridge:0, mesa:0, polder:0, water:-2.4, snow:0,
   a:'#a8a552', b:'#c2b45c', c:'#7f9850', rock:'#77705f', dens:0.16, trees:[[T.birchG,3,6,10],[T.birch,1.5,6,10],[T.oak,3,6,10],[T.spruce,1.4,7,12],[T.poplar,1,8,11]],
   udens:0.8, small:[[T.grass,6,.9,1.6],[T.dry,3,.9,1.6],[T.bush,.6,1,2]], homes:1.5, kind:'log',
   hill:0, mounts:0, mA:1, far:0.4, land:[0.4, 1, 0.3], bag:{road:3,fork:1,loop:1,river:2},
   weather:['clouds','clear','rain','broken','rainbow','farrain','mist','storm','mackerel'] },
 { name:'Москва', town:'block', snd:2, fauna:['hare','fox','elk'], note:'Кремль, высотки и пустые кварталы', base:.7, amp:2.4, ridge:0, mesa:0, polder:0, water:-2.4, snow:.06,
   a:'#7f8f58', b:'#979c62', c:'#677f54', rock:'#77726c', dens:.26, trees:[[T.birchG,6,7,11],[T.birch,1.5,7,11],[T.poplar,1,8,12],[T.oak,1.4,6,9],[T.spruce,1,7,11]],
   udens:.5, small:[[T.grass,4,.7,1.4],[T.bush,1.6,1,2.2],[T.dry,2,.7,1.5]], homes:1.2, kind:'izba', 
   hill:0, mounts:0, mA:1, far:1, land:[0.6, 0.5, 1], bag:{road:4,fork:3,loop:2,river:1},
   weather:['overcast','drizzle','clouds','sunsnow','snow','broken','clear','leaves'] },
 { name:'Русская равнина', snd:2, fauna:['elk', 'deer', 'horse', 'fox', 'hare'], note:'Берёзы и золотая осень', base:.7, amp:3.4, ridge:0, mesa:0, polder:0, water:-2.4, snow:0,
   a:'#b0934e', b:'#c6a75a', c:'#8c9450', rock:'#8a7a62', dens:.5, trees:[[T.birch,6,7,12],[T.birchG,4,7,12],[T.spruce,1.5,7,12],[T.oak,.6,6,9]],
   udens:.6, small:[[T.grass,4,.8,1.5],[T.bush,1,1.2,2.2],[T.dry,2,.8,1.6]], homes:1.8, kind:'izba', 
   hill:0, mounts:0, mA:1, far:0.5, land:[0.5, 1, 0.4], bag:{road:3,fork:1,loop:2,river:3},
   weather:['leaves','clear','rain','mackerel','leaves','broken','clouds','storm','mist','hurricane'] },
 { name:'Казань и Волга', snd:2, fauna:['horse','hare','fox','deer'], note:'Белый кремль над широкой рекой', base:0.6, amp:3.8, ridge:0, mesa:0, polder:0, water:-2, snow:0,
   a:'#7d9a50', b:'#98ac5c', c:'#5f8450', rock:'#a08a70', dens:0.28, trees:[[T.birchG,5,6,10],[T.birch,1.4,6,10],[T.oak,3,6,10],[T.poplar,2,8,12],[T.willow,1.4,5,8]],
   udens:0.6, small:[[T.grass,4,.8,1.5],[T.bush,1.4,1,2.2],[T.reed,1,1.2,2]], homes:1.6, kind:'izba',
   hill:0.05, mounts:0, mA:1, far:0.9, land:[0.6, 0.9, 0.7], bag:{road:2,fork:2,loop:1,river:5},
   weather:['clear','clouds','broken','rainbow','rain','mist','storm','mackerel','murk'] },
 { name:'Тайга Предуралья', mid:1, snd:2, fauna:['bear','elk','wolf','fox'], note:'Кедры, поздний иван-чай и первый снег', base:1, amp:5.5, ridge:10, mesa:0, polder:0, water:-2, snow:.6,
   a:'#4d7a58', b:'#6f8f5e', c:'#3f665a', rock:'#5f6072', dens:.95, bloom:T.fire, trees:[[T.spruce,5,9,14],[T.pine,3,9,14],[T.birchG,3.5,8,13],[T.larch,2,8,13],[T.spruceSnow,2.4,8,12]],
   udens:.7, small:[[T.grass,2,.8,1.4],[T.fire,.5,1,2],[T.bush,1,1,2],[T.shrubSnow,1,1,2],[T.rock,.5,.8,2],[T.rockSnow,.4,.8,2]], homes:.5, kind:'log', 
   hill:0.4, mounts:1, mA:0.55, far:0.35, land:[0.45, 0.5, 0.2], bag:{road:2,fork:1,loop:1,river:2,gorge:1},
   weather:['clouds','snow','fog','sunsnow','overcast','clear','storm','broken'] },
 { name:'Екатеринбург', snd:3, fauna:['elk', 'bear', 'wolf', 'deer'], note:'Зимний Урал, большая станция', base:1, amp:5, ridge:16, mesa:0, polder:0, water:-2.4, snow:1,
   a:'#c9d3ea', b:'#dfe6f5', c:'#a9b6d8', rock:'#5d5f7c', dens:.72, trees:[[T.spruceSnow,6,7,13],[T.birchSnow,5,7,12],[T.bare,.8,6,9],[T.pine,.6,9,13]],
   udens:.25, small:[[T.shrubSnow,2,1,2],[T.rockSnow,1,.8,2]], homes:1.6, kind:'izba', 
   hill:0.4, mounts:2, mA:0.6, far:1, land:[1, 0.8, 1], bag:{road:2,fork:2,loop:1,river:1,gorge:1,tunnel:1},
   weather:['snow','clear','blizzard','sunsnow','snow','overcast','fog','broken'] },
 { name:'Снежный край', drift:1, snd:3, fauna:['fox','hare','wolf','elk'], note:'Дымные заводы Челябинска, а дальше сугробы выше человека', base:1.2, amp:3.6, ridge:5, mesa:0, polder:0, water:-3.6, snow:1,
   a:'#bccbe6', b:'#cfdcf0', c:'#a9bbdc', rock:'#666a86', dens:.17, trees:[[T.spruceSnow,5,6,12],[T.birchSnow,3.5,6,11],[T.bare,.8,5,8]],
   udens:.10, small:[[T.shrubSnow,2,.9,1.7],[T.rockSnow,.5,.8,1.6]], homes:1.5, kind:'izba',
   hill:.25, mounts:0, mA:1, far:0, land:[.12,.4,.3], bag:{road:1,river:1},
   weather:['sunsnow','clear','snow','clear','blizzard','overcast','broken'] },
 { name:'Западная Сибирь', snd:3, fauna:['elk','bear','wolf','fox'], note:'Замёрзшие болота без конца и края', base:0.1, amp:2.2, ridge:0, mesa:0, polder:0, water:-0.8, snow:0.8,
   a:'#aab7c8', b:'#c6d0de', c:'#8a9b9a', rock:'#5f6072', dens:0.4, trees:[[T.birchSnow,6,6,11],[T.spruceSnow,3,6,11],[T.dead,1.4,5,8],[T.bare,1,5,8],[T.larch,1,8,12]],
   udens:0.5, small:[[T.shrubSnow,3,.9,2],[T.reed,3,1.2,2.2],[T.dry,2,.7,1.4]], homes:0.4, kind:'log',
   hill:0, mounts:0, mA:1, far:0.15, land:[0.6, 0.3, 0.2], bag:{road:1,fork:1,loop:2,river:4},
   weather:['snow','fog','blizzard','overcast','sunsnow','clear','mist'] },
 { name:'Озёрный край', mid:1, snd:2, fauna:['deer','horse','hare'], note:'Синие озёра и гранитные скалы', base:.4, amp:8.5, ridge:14, mesa:0, polder:0, water:-.9, snow:0,
   a:'#6a9660', b:'#8aa968', c:'#4f8262', rock:'#8d7f86', dens:.3, trees:[[T.pine,5,8,13],[T.birchG,5,6,10],[T.birch,1,6,10],[T.larch,1,7,11]],
   udens:.55, small:[[T.grass,3,.7,1.4],[T.rock,1.6,.9,2.8],[T.reed,1.4,1,2],[T.bush,.7,1,2]], homes:.8, kind:'izba', 
   hill:0.35, mounts:1, mA:0.6, far:0.5, land:[0.25, 0.7, 0.3], bag:{road:2,fork:1,loop:1,river:3,gorge:1},
   weather:['clear','clouds','storm','rainbow','mist','mackerel','rain','broken','hurricane'] },
 { name:'Астана', snd:4, fauna:['horse','hare','fox'], note:'Стеклянные башни посреди степи', base:0.7, amp:2.6, ridge:0, mesa:0, polder:0, water:-3, snow:0, town:'glass',
   a:'#9c9f5e', b:'#b2b068', c:'#7f925a', rock:'#8a7d6c', dens:0.05, trees:[[T.poplar,3,6,10],[T.birch,1,5,8]],
   udens:0.6, small:[[T.grass,5,.7,1.3],[T.dry,2,.7,1.4],[T.bush,.6,1,2]], homes:0.8, kind:'yurt',
   hill:0, mounts:0, mA:1, far:1, land:[0.4, 0.4, 1], bag:{road:4,fork:3,loop:2,river:1},
   weather:['clear','broken','clouds','dust','storm','mackerel','sunsnow'] },
 { name:'Казахстан', snd:4, fauna:['horse', 'camel', 'sheep'], note:'Степь до горизонта', base:.8, amp:4.5, ridge:0, mesa:0, polder:0, water:-9, snow:0,
   a:'#a89a5e', b:'#beac6c', c:'#87905a', rock:'#93806a', dens:.012, trees:[[T.poplar,1,6,9],[T.dead,1,4,6]],
   udens:.75, small:[[T.grass,5,.7,1.4],[T.dry,3,.7,1.5],[T.rock,.5,.6,1.6]], homes:.9, kind:'yurt', 
   hill:0, mounts:0, mA:1, far:0.6, land:[0.5, 0.5, 0.5], bag:{road:3,fork:2,loop:1,gorge:1},
   weather:['clear','heat','clouds','broken','storm','clear','mackerel','farrain'] },
 { name:'Озеро Балхаш', snd:4, fauna:['camel','horse','fox'], note:'Бирюзовая вода и пустые причалы', base:0.1, amp:3.4, ridge:0, mesa:0, polder:0, water:-0.9, snow:0,
   a:'#b5a368', b:'#c9b67a', c:'#969860', rock:'#9a8672', dens:0.02, trees:[[T.poplar,1,5,8],[T.dead,1,3,6],[T.willow,1,4,6]],
   udens:0.55, small:[[T.reed,4,1.2,2.4],[T.dry,4,.7,1.5],[T.grass,2,.7,1.3]], homes:0.6, kind:'yurt',
   hill:0, mounts:0, mA:1, far:0.4, land:[0.6, 0.4, 0.4], bag:{road:2,fork:1,loop:1,river:1},
   weather:['clear','mackerel','heat','broken','clouds','storm','dust','farrain','hurricane'] },
 { name:'Чарынский каньон', bend:14, snd:4, fauna:['goat','horse','fox'], note:'Красные стены и каменные башни', base:1.4, amp:5, ridge:0, mesa:44, polder:0, water:-9, snow:0,
   a:'#b98a58', b:'#cc9f68', c:'#9c7a50', rock:'#b4684a', dens:0.03, trees:[[T.poplar,1,5,8],[T.dead,1,3,6]],
   udens:0.35, small:[[T.dry,4,.7,1.6],[T.rock,2,.8,2.6],[T.grass,1,.6,1.2]], homes:0.2, kind:'yurt',
   hill:0.35, mounts:0, mA:1, far:0, land:[0.1, 0.2, 0.1], bag:{road:1,fork:1,gorge:5,tunnel:1},
   weather:['clear','heat','broken','clouds','dust','farrain'] },
 { name:'Предгорья Алматы', mid:1, snd:4, fauna:['horse','sheep','goat'], note:'Маковые холмы и дикие яблони', base:1.6, amp:9, ridge:34, mesa:0, polder:0, water:-9, snow:0,
   a:'#74a04e', b:'#93b45a', c:'#588a50', rock:'#857a72', dens:.16, bloom:T.poppy, trees:[[T.apple,5,5,7],[T.poplar,1.4,8,11],[T.spruce,.8,7,11]],
   udens:.95, small:[[T.poppy,5,.7,1.2],[T.grass,3,.7,1.4],[T.bush,.4,1,2]], homes:.7, kind:'yurt', 
   hill:1, mounts:4, mA:1.15, far:0.7, land:[0.35, 0.8, 0.7], bag:{road:3,fork:1,loop:1,river:2,gorge:1},
   weather:['clear','clouds','rainbow','rain','storm','broken','farrain','mist','deluge'] },
 { name:'Тянь-Шань', bend:24, snd:6, fauna:['horse','goat','sheep','wolf'], note:'Еловые склоны и белые вершины', base:2, amp:8, ridge:88, mesa:0, polder:0, water:-9, snow:0.2,
   a:'#6c9452', b:'#86a85c', c:'#4f7c52', rock:'#74707c', dens:0.42, trees:[[T.spruce,8,8,14],[T.larch,1,8,12],[T.apple,.5,4,6]],
   udens:0.6, small:[[T.grass,4,.7,1.4],[T.poppy,1,.7,1.1],[T.rock,1.4,.8,2.8],[T.bush,.7,1,2]], homes:0.6, kind:'yurt',
   hill:1.3, mounts:2, mA:0.8, far:0, land:[0.1, 0.5, 0.1], bag:{road:1,fork:1,river:2,gorge:3,tunnel:1},
   weather:['clear','clouds','broken','rain','mist','snow','rainbow','storm','deluge'] },
 { name:'Турфан', snd:5, fauna:['camel','goat','sheep'], note:'Пламенеющие горы и виноградники', base:0.9, amp:3, ridge:26, mesa:0, polder:0, water:-9, snow:0,
   a:'#cf8a52', b:'#dd9f63', c:'#b97048', rock:'#b84a32', dens:0.05, trees:[[T.poplar,5,6,10],[T.apple,1,4,5],[T.dead,1,3,5]],
   udens:0.45, small:[[T.bush,4,.8,1.5],[T.dry,4,.7,1.4],[T.rock,1,.6,1.8]], homes:1.2, kind:'clay',
   hill:0.6, mounts:4, mA:0.7, far:0.3, land:[0.3, 1, 0.3], bag:{road:3,fork:1,loop:1,gorge:1},
   weather:['heat','clear','heat','dust','clear','broken','mackerel'] },
 { name:'Китай, пустыня', snd:5, fauna:['camel', 'goat'], note:'Красные скалы и дюны', base:1.2, amp:5, ridge:6, mesa:30, polder:0, water:-9, snow:0,
   a:'#d59a5c', b:'#e2b071', c:'#c07d4d', rock:'#b0573b', dens:.012, trees:[[T.dead,1,3,6]],
   udens:.22, small:[[T.dry,4,.7,1.6],[T.rock,2,.8,2.6]], homes:.45, kind:'tower', 
   hill:0.7, mounts:3, mA:1, far:0.5, land:[0.4, 0.5, 0.6], bag:{road:2,fork:1,loop:1,gorge:3,tunnel:1},
   weather:['clear','dust','clear','heat','mackerel','broken','dust'] },
 { name:'Дюны Дуньхуана', snd:5, fauna:['camel','camel','fox'], note:'Поющие пески, старая пагода и полосатые горы', base:1, amp:2, ridge:0, mesa:0, polder:0, water:-9, snow:0, dune:24,
   a:'#e0b070', b:'#ecc283', c:'#cf9a5e', rock:'#b88256', dens:0.004, trees:[[T.poplar,1,5,8],[T.dead,2,3,5]],
   udens:0.07, small:[[T.dry,5,.7,1.4]], homes:0.35, kind:'clay',
   hill:0.3, mounts:0, mA:1, far:0.2, land:[0.1, 0.5, 0.2], bag:{road:1,loop:1},
   weather:['clear','heat','dust','clear','mackerel','broken'] },
 { name:'Пекин', snd:5, fauna:['deer','hare','goat'], note:'Красные ворота, хутуны и Великая стена', base:1.2, amp:4.5, ridge:22, mesa:0, polder:0, water:-1.8, snow:0, town:1,
   a:'#7f9a56', b:'#a0a862', c:'#5f844e', rock:'#8a8074', dens:.3, trees:[[T.pine,3,8,11],[T.willow,2,5,8],[T.poplar,2,7,11],[T.birchG,1,6,9]],
   udens:.6, small:[[T.grass,5,.7,1.3],[T.bush,1.4,1,2],[T.rock,.5,.7,2]], homes:1.6, kind:'hutong',
   hill:.7, mounts:2, mA:.9, far:1, land:[.4,.9,1], bag:{road:4,fork:3,river:2,loop:2,tunnel:1},
   weather:['clear','broken','mist','clouds','drizzle','mackerel','overcast','sunsnow'] },
 { name:'Бамбуковый лес', mid:1, bend:14, snd:1, fauna:['panda','deer','goat'], note:'Зелёные стебли, туман и каменные столбы', base:1.6, amp:7, ridge:30, mesa:0, polder:0, water:-1.6, snow:0,
   a:'#5f8f4c', b:'#7aa556', c:'#4a7a4c', rock:'#6f7a72', dens:.9, trees:[[T.bamboo,9,8,13],[T.willow,.5,5,8],[T.oak,.5,6,9]],
   udens:.7, small:[[T.grass,4,.7,1.4],[T.bush,1.4,1,2],[T.reed,.7,1,2],[T.rock,.6,.8,2.2]], homes:.5, kind:'clay',
   hill:.9, mounts:3, mA:.9, far:0, land:[0, .6, 0], bag:{road:1,river:4,gorge:1,loop:1},
   weather:['mist','drizzle','clouds','clear','rain','fog','rainbow','broken'] },
 { name:'Солёные озёра Цинхая', mid:1, snd:5, fauna:['camel','goat','yak'], note:'Белая соль, в которой лежит небо', base:-1.15, amp:1.6, ridge:9, mesa:0, polder:0, water:-.8, snow:0,
   a:'#e6dcd8', b:'#f2ece6', c:'#cfc3cc', rock:'#a08a8c', dens:.008, trees:[[T.dead,1,3,5]],
   udens:.05, small:[[T.salt,5,.5,1.4],[T.dry,1.4,.6,1.2]], homes:.25, kind:'yurt', 
   hill:0.9, mounts:1, mA:1, far:0.35, land:[0.25, 0.2, 0.2], bag:{road:2,fork:1,loop:2},
   weather:['clear','clouds','broken','mackerel','farrain','clear'] },
 { name:'Тибет', snd:6, fauna:['yak','goat','sheep','wolf'], note:'Белые дома, флажки и дворец на холме', base:2, amp:8, ridge:46, mesa:0, polder:0, water:-1.2, snow:0.12,
   a:'#94905c', b:'#a8a068', c:'#7a8258', rock:'#80685c', dens:0.02, trees:[[T.poplar,1,5,8],[T.dead,1,3,5]],
   udens:0.45, small:[[T.grass,5,.5,1],[T.rock,2,.7,2.4],[T.dry,2,.5,1.1]], homes:1, kind:'tibet',
   hill:1.2, mounts:3, mA:0.9, far:0, land:[0.05, 0.8, 0.1], bag:{road:2,fork:1,loop:1,river:2,gorge:2,tunnel:1},
   weather:['clear','broken','clouds','sunsnow','clear','farrain','snow','mackerel'] },
 { name:'Гималаи', bend:24, snd:6, fauna:['yak', 'goat', 'bear'], note:'Самые высокие горы мира', base:2.5, amp:7, ridge:105, mesa:0, polder:0, water:-9, snow:.45,
   a:'#7e8a6a', b:'#9a9a7c', c:'#66745f', rock:'#6d6680', dens:.13, trees:[[T.spruce,3,6,10],[T.spruceSnow,3,6,11]],
   udens:.17, small:[[T.rock,3,.6,3],[T.rockSnow,1.5,.8,2.6],[T.grass,2,.6,1.1]], homes:.5, kind:'stupa', 
   hill:1.3, mounts:0, mA:1, far:0, land:[0, 0.35, 0], bag:{road:1,loop:1,gorge:4,tunnel:1},
   weather:['clear','snow','sunsnow','mist','broken','clouds','blizzard','mackerel'] },
 { name:'Ганг', snd:2, fauna:['cow','goat','deer'], note:'Лестницы Варанаси и огни на воде', base:0.5, amp:1.8, ridge:0, mesa:0, polder:0, water:-0.9, snow:0, town:0,
   a:'#6f9a48', b:'#94b052', c:'#4f8444', rock:'#8a7a62', dens:0.24, trees:[[T.palm,4,7,11],[T.oak,3,5,9],[T.willow,1,5,8]],
   udens:0.7, small:[[T.grass,5,.7,1.4],[T.bush,1.4,1,2],[T.reed,1,1,2]], homes:1.8, kind:'bazaar',
   hill:0.1, mounts:0, mA:1, far:.2, land:[.35,1,1], bag:{road:4,river:4,fork:2,loop:1},
   weather:['clear','mist','broken','clouds','rain','deluge','rainbow','murk'] },
 { name:'Бенгальский залив', snd:0, fauna:['hare'], note:'Белый песок, пальмы и рыбацкие лодки', base:1.4, amp:2.4, ridge:0, mesa:0, polder:0, water:-0.95, snow:0,
   a:'#e6d29c', b:'#efe0b4', c:'#8fae60', rock:'#b9a888', dens:0.34, trees:[[T.palm,1,7,13]],
   udens:0.3, small:[[T.bush,2,.8,1.8],[T.grass,2,.7,1.4],[T.rock,.5,.6,1.6]], homes:.7, kind:'kerala',
   hill:0, mounts:0, mA:1, far:0, land:[0,0,0], bag:{loop:1},
   weather:['clear','broken','clear','mackerel','clouds','rainbow','farrain','clear'] },
 { name:'Чайные холмы', bend:20, snd:1, fauna:['cow','deer','goat'], note:'Чайные холмы в тумане и старый арочный мост', base:2.2, amp:12, ridge:34, mesa:0, polder:0, water:-5, snow:0,
   a:'#4d9640', b:'#74b34c', c:'#3a7a44', rock:'#7f7668', dens:0.34, trees:[[T.oak,4,7,12],[T.palm,2,7,12],[T.cypress,1,7,11],[T.willow,1,5,8]],
   udens:0.8, small:[[T.grass,4,.8,1.6],[T.bush,3,1,2.2],[T.rock,.6,.7,2.2]], homes:1, kind:'kerala',
   hill:1.3, mounts:4, mA:.75, far:0, land:[0,.7,0], bag:{road:2,river:2,gorge:2,tunnel:2,loop:1},
   weather:['mist','clear','clouds','broken','rain','mist','rainbow','farrain'] },
 { name:'Керала', snd:2, fauna:['cow','goat','cow'], note:'Пальмы, каналы и лодки-дома', base:0.5, amp:1.7, ridge:0, mesa:0, polder:0, water:-0.35, snow:0,
   a:'#4f9a44', b:'#7dbb4c', c:'#388044', rock:'#75705f', dens:0.5, trees:[[T.palm,8,7,13],[T.oak,1,6,10],[T.willow,1,5,8]],
   udens:0.85, small:[[T.grass,4,.8,1.7],[T.bush,2,1,2.2],[T.reed,1.4,1.2,2.3]], homes:1.5, kind:'kerala',
   hill:0.7, mounts:0, mA:1, far:0, land:[0,.9,.1], bag:{road:3,river:4,loop:1},
   weather:['clear','clouds','rain','rainbow','mist','broken','clear','deluge'] },
 { name:'Раджастхан', snd:5, fauna:['camel','goat','camel'], note:'Песчаные крепости и караваны', base:1.4, amp:5, ridge:8, mesa:0, polder:0, water:-4, snow:0, dune:0.35,
   a:'#d9ae74', b:'#e6c088', c:'#b59a62', rock:'#b9845c', dens:0.05, trees:[[T.palm,2,6,10],[T.dead,1,3,5],[T.oak,1,4,6]],
   udens:0.35, small:[[T.dry,2,.7,1.4],[T.bush,1.4,1,2],[T.rock,1,.7,2.4],[T.grass,2,.6,1]], homes:1.3, kind:'haveli',
   hill:0.3, mounts:1, mA:0.6, far:0, land:[0,.7,.2], bag:{road:3,loop:2,gorge:1},
   weather:['clear','clear','dust','broken','mackerel','storm'] },
 { name:'Долина Ганга', snd:2, fauna:['cow','goat','deer'], note:'Рис, пальмы и мраморный Тадж-Махал', base:0.5, amp:1.8, ridge:0, mesa:0, polder:0, water:-0.9, snow:0, town:1,
   a:'#6f9a48', b:'#94b052', c:'#4f8444', rock:'#8a7a62', dens:0.24, trees:[[T.palm,4,7,11],[T.oak,3,5,9],[T.willow,1,5,8]],
   udens:0.7, small:[[T.grass,5,.7,1.4],[T.bush,1.4,1,2],[T.reed,1,1,2]], homes:1.8, kind:'bazaar',
   hill:0.1, mounts:0, mA:1, far:1, land:[.35,1,1], bag:{road:4,river:4,fork:2,loop:1},
   weather:['clear','mist','broken','clouds','rain','deluge','rainbow','murk'] },
 { name:'Долина Инда', snd:2, fauna:['cow','horse','hare'], note:'Пшеница, каналы и Золотой храм', base:0.5, amp:1.5, ridge:0, mesa:0, polder:0, water:-1, snow:0,
   a:'#8fa84c', b:'#c2b45a', c:'#6f9448', rock:'#8f8068', dens:0.14, trees:[[T.poplar,3,7,11],[T.oak,2,5,8],[T.palm,1,6,10]],
   udens:0.65, small:[[T.grass,5,.7,1.4],[T.bush,1.4,1,2],[T.reed,1,1,2]], homes:1.6, kind:'bazaar',
   hill:0, mounts:0, mA:1, far:0.7, land:[.4,1,.7], bag:{road:4,river:3,fork:2,loop:1},
   weather:['clear','clouds','mist','broken','rain','rainbow','fog'] },
 { name:'Пустыня Лут', snd:5, fauna:['camel','fox','goat'], note:'Глиняные города и башни, которые ловят ветер', base:1.4, amp:6, ridge:0, mesa:24, polder:0, water:-6, snow:0, dune:0.55,
   a:'#e0b47c', b:'#eac68e', c:'#c79a68', rock:'#c58a5c', dens:0.012, trees:[[T.palm,3,6,10],[T.dead,1,3,5]],
   udens:0.12, small:[[T.dry,2,.7,1.4],[T.rock,1,.7,2.4]], homes:0.9, kind:'badgir',
   hill:0.5, mounts:2, mA:0.7, far:0, land:[0,.5,0], bag:{road:2,loop:2},
   weather:['clear','clear','dust','storm','mackerel','broken'] },
 { name:'Иранское нагорье', mid:1, snd:5, fauna:['goat','horse','sheep'], note:'Исфахан, бирюзовые купола и снежные вершины', base:1.8, amp:6, ridge:48, mesa:0, polder:0, water:-3, snow:0.04, town:1,
   a:'#b3a06a', b:'#c4ae78', c:'#8d9258', rock:'#a38872', dens:0.08, trees:[[T.poplar,3,7,11],[T.pine,2,7,10],[T.apple,1,4,6]],
   udens:0.45, small:[[T.grass,5,.7,1.4],[T.dry,2,.7,1.4],[T.bush,1.4,1,2],[T.rock,1,.7,2.4]], homes:1.2, kind:'badgir',
   hill:1.2, mounts:3, mA:1.2, far:0.8, land:[.3,.6,.8], bag:{tunnel:2,gorge:2,road:3,river:1,fork:1},
   weather:['clear','broken','clouds','mackerel','snow','farrain','mist'] },
 { name:'Озеро Ван', snd:6, fauna:['sheep','horse','goat'], note:'Синяя вода, снежные горы и старая церковь на острове', base:1.8, amp:7, ridge:52, mesa:0, polder:0, water:-1.4, snow:0.08,
   a:'#8f9e58', b:'#a8aa64', c:'#6f8a50', rock:'#8c7c74', dens:0.07, trees:[[T.poplar,3,7,11],[T.apple,2,4,6],[T.birchG,1,6,9]],
   udens:0.6, small:[[T.grass,5,.7,1.4],[T.bush,1.4,1,2],[T.rock,1,.7,2.4]], homes:1, kind:'balkan',
   hill:1.3, mounts:2, mA:1.3, far:0, land:[0,.7,.1], bag:{road:2,river:2,gorge:2,tunnel:1,loop:1},
   weather:['clear','clouds','broken','rainbow','snow','mist','mackerel'] },
 { name:'Каппадокия', snd:4, fauna:['horse','sheep','fox'], note:'Каменные грибы и воздушные шары', base:1.6, amp:6, ridge:14, mesa:16, polder:0, water:-4, snow:0,
   a:'#cdb282', b:'#dcc394', c:'#a49a62', rock:'#d2ab86', dens:0.05, trees:[[T.poplar,3,6,10],[T.apple,2,4,6],[T.olive,1,4,6]],
   udens:0.45, small:[[T.grass,5,.7,1.4],[T.dry,2,.7,1.4],[T.bush,1.4,1,2],[T.rock,1,.7,2.4]], homes:3.4, kind:'fairy',
   hill:0.5, mounts:2, mA:0.7, far:0, land:[0,.5,0], bag:{road:3,loop:1,gorge:1,tunnel:1},
   weather:['clear','mist','clear','broken','mackerel','clear','clouds'] },
 { name:'Стамбул', snd:0, fauna:['hare','sheep','fox'], note:'Босфор, минареты и чайки', base:1.2, amp:5, ridge:10, mesa:0, polder:0, water:-1.2, snow:0, town:1,
   a:'#7f9c56', b:'#9cac62', c:'#5f8650', rock:'#8f8478', dens:0.26, trees:[[T.cypress,3,7,12],[T.pine,3,7,11],[T.oak,2,5,8]],
   udens:0.6, small:[[T.grass,5,.7,1.4],[T.bush,1.4,1,2],[T.rock,1,.7,2.4]], homes:2, kind:'ottoman',
   hill:0.4, mounts:1, mA:0.6, far:1, land:[.4,.9,1], bag:{road:4,fork:2,river:2,loop:1},
   weather:['clear','clouds','rain','mist','broken','farrain','rainbow','drizzle'] },
 { name:'Долина роз', snd:1, fauna:['deer','sheep','horse'], note:'Розовые поля и монастыри Болгарии', base:1.2, amp:5, ridge:34, mesa:0, polder:0, water:-1.6, snow:0,
   a:'#719c4c', b:'#94b058', c:'#54864a', rock:'#80786c', dens:0.34, trees:[[T.oak,4,5,9],[T.birchG,2,6,9],[T.spruce,1,7,11],[T.apple,1,4,6]],
   udens:0.7, small:[[T.grass,5,.7,1.4],[T.bush,1.4,1,2],[T.rock,1,.7,2.4]], homes:1.4, kind:'balkan',
   hill:0.9, mounts:2, mA:0.9, far:0, land:[.1,.9,.2], bag:{road:3,river:2,loop:1,tunnel:1,gorge:1},
   weather:['clear','mist','broken','clouds','rain','rainbow','drizzle'] },
 { name:'Трансильвания', haunt:1, bend:18, snd:1, fauna:['wolf','deer','bear','wolf'], note:'Карпаты, город-призрак и замок в зелёном тумане', base:1.6, amp:6, ridge:44, mesa:0, polder:0, water:-2.6, snow:0,
   a:'#4f6e4a', b:'#6b7c4e', c:'#3c5a48', rock:'#5c5864', dens:.5, trees:[[T.spruce,6,7,13],[T.dead,2.4,5,9],[T.oak,.6,6,9]],
   udens:.55, small:[[T.grass,3,.7,1.4],[T.bush,1,1,2.2],[T.dry,2,.7,1.4],[T.rock,1,.8,2.4]], homes:.15, kind:'log', 
   hill:.9, mounts:2, mA:.8, far:0, land:[0,.2,0], bag:{road:2,river:2,gorge:2,tunnel:1},
   weather:['mist','overcast','fog','broken','storm','mist','drizzle','murk'] },
 { name:'Сербия', mid:1, bend:10, snd:1, fauna:['boar','deer','cow'], note:'Дунай и крепости над ущельем', base:1.4, amp:6, ridge:40, mesa:0, polder:0, water:-1.5, snow:0,
   a:'#66934a', b:'#86a852', c:'#4a7a46', rock:'#827c72', dens:0.46, trees:[[T.oak,5,6,10],[T.birchG,2,6,9],[T.spruce,1,8,12]],
   udens:0.65, small:[[T.grass,5,.7,1.4],[T.bush,1.4,1,2],[T.rock,1,.7,2.4]], homes:1.4, kind:'balkan',
   hill:0.9, mounts:2, mA:1, far:0.1, land:[.2,.9,.3], bag:{river:3,tunnel:2,road:3,gorge:1,loop:1},
   weather:['clouds','clear','rain','mist','broken','fog','farrain'] },
 { name:'Венеция', snd:0, fauna:['hare','fox','cow'], note:'Поезд едет по воде к старому городу', base:0.35, amp:0.9, ridge:0, mesa:0, polder:0, water:-0.7, snow:0,
   a:'#7a9f56', b:'#9cb060', c:'#5b8a50', rock:'#88806e', dens:0.2, trees:[[T.poplar,4,7,11],[T.willow,2,5,8],[T.pine,2,7,10]],
   udens:0.65, small:[[T.grass,5,.7,1.4],[T.reed,1,1,2],[T.bush,1.4,1,2]], homes:1.6, kind:'villa',
   hill:0.3, mounts:0, mA:1, far:0.3, land:[.2,.9,.4], bag:{road:3,river:3,fork:1,loop:1},
   weather:['clear','mist','fog','clouds','rainbow','rain','broken'] },
 { name:'Италия', bend:8, bloom:T.poppy, snd:1, fauna:['horse','sheep','deer'], note:'Холмы Тосканы, кипарисы и виноградники', base:2, amp:9, ridge:14, mesa:0, polder:0, water:-3, snow:0, town:1,
   a:'#a3a854', b:'#c2b862', c:'#74904a', rock:'#a08c70', dens:0.2, trees:[[T.cypress,6,8,13],[T.olive,3,4,6],[T.pine,2,8,11]],
   udens:0.6, small:[[T.grass,5,.7,1.4],[T.bush,1.4,1,2],[T.dry,.6,.7,1.2]], homes:1.7, kind:'villa',
   hill:0.8, mounts:1, mA:0.7, far:0.5, land:[.2,1,.6], bag:{road:4,tunnel:1,river:1,loop:1,fork:1},
   weather:['clear','clear','broken','clouds','mist','mackerel','rain'] },
 { name:'Этна', snd:4, ash:1, fauna:['goat','fox','sheep'], note:'Вулкан не спит, и на всё вокруг тихо падает чёрный пепел', base:1.8, amp:7, ridge:12, mesa:0, polder:0, water:-3.4, snow:0,
   a:'#5f5e4a', b:'#74704e', c:'#4b4d42', rock:'#3f3a40', dens:0.17, trees:[[T.pine,4,8,12],[T.olive,2,4,6],[T.dead,2,4,8],[T.cypress,1,7,11]],
   udens:0.30, small:[[T.rock,2.4,.8,3.2],[T.dry,1.2,.7,1.3],[T.bush,1.3,.9,1.7],[T.grass,1.2,.6,1.1]], homes:1.5, kind:'villa',
   hill:0.25, mounts:0, mA:0.7, far:0, land:[0,.7,.2], bag:{road:3,loop:1,fork:1,tunnel:1},
   weather:['clear','clear','broken','clear','mackerel','clouds'] },
 { name:'Тирренский берег', bend:8, bloom:T.poppy, snd:1, fauna:['horse','sheep','deer'], note:'Неаполь, Рим и Пизанская башня', base:2, amp:9, ridge:14, mesa:0, polder:0, water:-3, snow:0, town:1,
   a:'#a3a854', b:'#c2b862', c:'#74904a', rock:'#a08c70', dens:0.2, trees:[[T.cypress,6,8,13],[T.olive,3,4,6],[T.pine,2,8,11]],
   udens:0.6, small:[[T.grass,5,.7,1.4],[T.bush,1.4,1,2],[T.dry,.6,.7,1.2]], homes:1.7, kind:'villa',
   hill:0.8, mounts:1, mA:0.7, far:0.5, land:[.2,1,.6], bag:{road:4,tunnel:1,river:1,loop:1,fork:1},
   weather:['clear','clear','broken','clouds','mist','mackerel','rain'] },
 { name:'Прованс', snd:1, fauna:['sheep','horse','goat'], note:'Лавандовые поля и римский акведук', base:1.4, amp:5, ridge:18, mesa:0, polder:0, water:-2.4, snow:0,
   a:'#93a254', b:'#b4b066', c:'#6f8c4c', rock:'#a89a86', dens:0.18, trees:[[T.cypress,3,7,12],[T.olive,4,4,6],[T.pine,2,7,10]],
   udens:0.6, small:[[T.grass,5,.7,1.4],[T.bush,1.4,1,2],[T.lavender,1.6,.8,1.2],[T.rock,1,.7,2.4]], homes:1.4, kind:'villa',
   hill:0.7, mounts:1, mA:0.7, far:0, land:[0,.9,.1], bag:{road:3,river:2,loop:1,gorge:1},
   weather:['clear','clear','broken','mackerel','clouds','farrain'] },
 { name:'Париж', snd:0, fauna:['hare','deer','cow'], note:'Город огней и Эйфелева башня', base:0.8, amp:3, ridge:0, mesa:0, polder:0, water:-1.4, snow:0, town:1,
   a:'#6f9c4e', b:'#90b05a', c:'#528a4a', rock:'#857d70', dens:0.3, trees:[[T.oak,4,5,9],[T.poplar,3,8,12],[T.apple,1,4,6]],
   udens:0.65, small:[[T.grass,5,.7,1.4],[T.bush,1.4,1,2],[T.tulip,.3,.8,1]], homes:1.8, kind:'villa',
   hill:0.2, mounts:0, mA:1, far:1, land:[.5,1,1], bag:{road:4,fork:3,river:2,loop:1},
   weather:['clouds','clear','rain','drizzle','broken','rainbow','mist','overcast'] },
 { name:'Бельгия', snd:0, fauna:['cow','sheep','hare'], note:'Башни с часами, шоколад и мокрые мостовые', base:0.5, amp:1.6, ridge:0, mesa:0, polder:0, water:-0.9, snow:0, town:1,
   a:'#66994e', b:'#84ae58', c:'#4b8650', rock:'#77706a', dens:0.26, trees:[[T.poplar,3,8,12],[T.oak,3,5,9],[T.willow,1,5,8]],
   udens:0.65, small:[[T.grass,5,.7,1.4],[T.bush,1.4,1,2],[T.reed,1,1,2]], homes:2, kind:'nl',
   hill:0.1, mounts:0, mA:1, far:1, land:[.6,1,.9], bag:{road:4,river:3,fork:2,loop:1},
   weather:['rain','clouds','drizzle','overcast','clear','mist','rainbow','fog'] },
 { name:'Голландия', snd:0, fauna:['cow','sheep','hare'], note:'Ветряки, польдеры и дорога домой', base:0.35, amp:1.1, ridge:0, mesa:0, polder:1, water:-0.75, snow:0, town:1,
   a:'#6a9a50', b:'#86ae58', c:'#4f8650', rock:'#6d6a5c', dens:0.13, trees:[[T.poplar,3,8,12],[T.oak,2,5,8],[T.willow,1,5,8]],
   udens:0.6, small:[[T.grass,3,.8,1.5],[T.reed,3,1.3,2.4],[T.bush,1,1.2,2],[T.tulip,.6,.8,1]], homes:2.2, kind:'nl',
   hill:0, mounts:0, mA:1, far:0.8, land:[.5,.9,.8], bag:{road:3,fork:2,loop:1,river:2},
   weather:['clear','rain','mist','clouds','rainbow','broken','farrain'] } ];
const hex = s => [1,3,5].map(i => parseInt(s.slice(i,i+2),16)/255);
for (const b of BIOMES) for (const k of ['a','b','c','rock']) b[k] = hex(b[k]);
for (const b of BIOMES) { b.dune ||= 0; b.bend ||= 0; }

// ДЛИНА КРАЁВ. Обычный край W метров, отсюда вырезаны куски, где пейзаж повторялся: доли его длины [от, до]
const CUT={'Трансильвания':[[0,.34]],'Болота Полесья':[[0,.34]],'Тайга Предуралья':[[0,.33]],'Екатеринбург':[[.54,.78]],'Снежный край':[[.64,.98]],'Западная Сибирь':[[.22,.52]],'Озеро Балхаш':[[0,.34]],'Чарынский каньон':[[.34,1]],'Турфан':[[.64,1]],'Китай, пустыня':[[.66,1]],'Солёные озёра Цинхая':[[0,.34]],'Гималаи':[[.36,.66]],'Озёрный край':[[.26,.42],[.58,.75]],'Казахстан':[[.18,.32],[.72,.92]],'Тянь-Шань':[[.02,.35]],'Дюны Дуньхуана':[[.03,.36]],'Ганг':[[0,.3],[.7,1]],'Бенгальский залив':[[0,.3],[.7,1]],'Чайные холмы':[[.85,1]],'Долина Ганга':[[0,.16],[.74,1]],'Долина Инда':[[0,.1],[.76,1]],'Пустыня Лут':[[0,.16]],'Озеро Ван':[[0,.26]],'Каппадокия':[[0,1/3],[2/3,1]],'Италия':[[.72,1]],'Тирренский берег':[[0,.25],[.77,1]],'Этна':[[0,1/3],[2/3,1]],'Стамбул':[[0,.3]],'Сербия':[[0,.32]],'Венеция':[[0,.34]],'Париж':[[0,.34]],'Голландия':[[.66,.9]]};
const left=(i,u)=>{ let k=u; for(const [a,b] of CUT[BIOMES[i].name]||[]) k-=Math.max(0,Math.min(u,b)-a); return k; }, X0=[0]; for(let i=0;i<BIOMES.length;i++) X0.push(X0[i]+W*left(i,1));
export const TOTAL=X0[BIOMES.length];
// место в крае: доля его полной длины -> метры пути, и номер края с долей -> метры (так переводятся старые сохранения)
export const spot=(n,u)=>{ const i=typeof n==='number'?n:BIOMES.findIndex(b=>b.name===n); return X0[i]+W*(u>1?left(i,1)+u-1:left(i,u)); };
// метры пути -> номер края с дробью: 3.5 это середина четвёртого края
export const warp=x=>{ if(x<=0) return x/W; let a=0, b=BIOMES.length; if(x>=TOTAL) return b+(x-TOTAL)/W; while(b-a>1){ const m=a+b>>1; if(X0[m]<=x) a=m; else b=m; } return a+(x-X0[a])/(X0[a+1]-X0[a]); };
export const biomeI=x=>Math.max(0,Math.min(BIOMES.length-1,Math.floor(warp(x))));

export const START = 490, END = TOTAL - 70, CITY = BIOMES.findIndex(b=>b.name==='Екатеринбург'), HIGH = BIOMES.findIndex(b=>b.name==='Гималаи'), LOOP = TOTAL-1400, /* здесь круг замыкается: дальше Амстердам-Центральный */ CASTLE = spot(BIOMES.findIndex(b=>b.haunt),.62), STATION = spot(CITY,.5);

export const clamp = (v,a=0,b=1) => v<a?a:v>b?b:v;
export const lerp = (a,b,t) => a+(b-a)*t;
export const ss = (a,b,v) => { v = clamp((v-a)/(b-a)); return v*v*(3-2*v); };
export function rng(seed){ let s = (Math.imul(seed|0,2654435761)^Math.imul(SEED,40503))>>>0 || 1; return () => { s = s+0x6D2B79F5|0; let t = Math.imul(s^s>>>15,1|s); t = t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
export let SEED = 1;                // номер мира: от него зависит вся случайность
const h2 = (x,y) => { let h = Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(SEED,1274126177)|0; h = Math.imul(h^h>>>13,1274126177); return ((h^h>>>16)>>>0)/4294967296; };
export function noise(x,y){ const i=Math.floor(x), j=Math.floor(y); let f=x-i, g=y-j; f=f*f*(3-2*f); g=g*g*(3-2*g);
  return lerp(lerp(h2(i,j),h2(i+1,j),f), lerp(h2(i,j+1),h2(i+1,j+1),f), g)*2-1; }
export const fbm = (x,y,o=3) => { let s=0,a=.55; for(let i=0;i<o;i++){ s+=a*noise(x,y); x=x*2.03+17; y=y*2.03+5; a*=.5; } return s; };

// ---------- маршрут и препятствия: реки, ущелья, тоннели ----------
let PH=[0,1,2]; export let FEATURES=[], BUCKET=[];
// в горах путь петляет сильнее: bend биома это размах поворотов в метрах
const bend = x => { const q=clamp(warp(x)-.5,0,BIOMES.length-1), i=Math.min(BIOMES.length-2,Math.floor(q)), a=BIOMES[i].bend, b=BIOMES[i+1].bend; return a||b ? lerp(a,b,ss(.35,.65,q-i))*Math.sin(x*.0125+PH[1]) : 0; };
const pathZ0 = x => 60*Math.sin(x*.0031+PH[0])+20*Math.sin(x*.0085+PH[1])+8*Math.sin(x*.019+PH[2])+bend(x);
const pathD0 = x => .186*Math.cos(x*.0031+PH[0])+.17*Math.cos(x*.0085+PH[1])+.152*Math.cos(x*.019+PH[2])+bend(x+.5)-bend(x-.5);
// у городских вокзалов путь прямой: STR это прямые участки, у концов они плавно переходят в обычный путь
let STR=[]; const strAt=x=>{ for(const s of STR) if(x>s.a&&x<s.b) return s; return null; };
export const pathZ = x => { const s=strAt(x), z=pathZ0(x); return s?lerp(s.z+s.m*(x-s.x),z,ss(s.l,s.R,Math.abs(x-s.x))):z; };
export const pathD = x => strAt(x)?(pathZ(x+.5)-pathZ(x-.5)):pathD0(x);
// затопленные долины: перед водой путь спускается на 0.75 м, и рельсы идут вровень с водой
export let VALE=[], SITES=[];
// ГОРОДА с улицами. x середина (на ней переезд), L половина длины, kind дома. Сетка улиц: поперечные через STREET.X метров, каждая третья пересекает пути; продольные в A0, A0+Z, A0+2Z, A0+3Z метрах от путей
export const STREET={X:84,A0:32,Z:52,H:3.6,N:4}, CITIES=[['Нидерланды',560/W,462,'canal'],['Рур',.5,378,'block'],['Германия',.8,462,'block'],['Польша',.8,378,'block'],['Москва',.5,966,'block'],['Казань и Волга',.5,378,'block'],['Екатеринбург',.5,378,'block'],['Снежный край',.17,462,'block'],['Астана',.5,966,'glass'],['Предгорья Алматы',.5,378,'block'],['Пекин',.5,966,'hutong'],['Тибет',.5-42/W,294,'tibet'],['Долина Ганга',.5,630,'bazaar'],['Иранское нагорье',.5,630,'bazaar'],['Стамбул',.5,798,'ottoman'],['Италия',.2,462,'palazzo'],['Этна',.47,378,'palazzo'],['Париж',.5,966,'haus'],['Бельгия',.5,462,'canal'],['Голландия',1-1400/W,462,'canal']].map(([n,u,L,kind])=>({x:spot(n,u)+(n==='Екатеринбург'?126:0),L,kind,name:n}));
// место в биоме: доля его длины, а если число больше двух, то метры от центра города или от замка
export let LAKE=[];
const petraCalm=()=>0;; 
export const SMOG=spot('Снежный край',.17); // Челябинск: заводы и смог
export const placeX=(n,u)=>Math.abs(u)>2?(CITIES.find(c=>c.name===n)?.x??CASTLE)+u:spot(n,u);
// КАНАЛЫ Амстердама: A продольные (метры от путей, вместо улиц), N поперечные (номер улицы, вместо неё), E где сетка кончается, W и C половина ширины, Y уровень воды
export const CANAL={A:[84,136,188],near:32,N:[-4,2,4],E:336,W:7.5,C:5.5,Y:-1.5};
// у вокзала ещё один канал идёт рядом с путями, но только с той стороны, где нет здания
const canA=[[84,136,188],[32,84,136,188]]; export const canalA=s=>canA[s>0?1:0];
// сколько метров до кромки канала, внутри канала меньше нуля. side=true: ещё и какой это канал
export function canalD(x,z){ const u=x-CITIES[0].x, K=CANAL; if(Math.abs(u)>K.E+60) return 99; const a=Math.abs(z-pathZ(x)), out=Math.max(0,Math.abs(u)-K.E-K.C), far=Math.max(0,a-K.A[2]-K.W); let m=99; for(const A of canalA(z-pathZ(x))) m=Math.min(m,out?Math.hypot(out,Math.max(0,Math.abs(a-A)-K.W)):Math.abs(a-A)-K.W); for(const n of K.N){ const q=Math.abs(u-n*STREET.X)-K.C; m=Math.min(m,far?Math.hypot(far,Math.max(0,q)):q); } return m; }
// земля под набережной уходит вниз чуть дальше кромки: ступеньку сетки закрывают плиты
const canalBed=(x,d)=>{ const ad=Math.abs(d), u=x-CITIES[0].x, K=CANAL; if(Math.abs(u)>K.E+K.C+2) return 0; if(ad<K.A[2]+K.W+1) for(const n of K.N) if(Math.abs(u-n*STREET.X)<K.C+1) return 1; if(Math.abs(u)<=K.E+K.C) for(const A of canalA(d)) if(Math.abs(ad-A)<K.W+(A<50?1.3:A<100?2.4:3.5)) return 1; return 0; };
// ВОКЗАЛЫ городов: x середина (между двумя переездами), L половина длины, s сторона здания, w сколько метров от путей занято
export const GARES=[['ams','Нидерланды',72],['koln','Рур',74],['berlin','Германия',84],['warsaw','Польша',70],['moscow','Москва',84],['kazan','Казань и Волга',66],['ekb','Екатеринбург',66],['astana','Астана',90],['almaty','Предгорья Алматы',62],['beijing','Пекин',84],['lhasa','Тибет',62],['delhi','Долина Ганга',72],['tehran','Иранское нагорье',70],['istanbul','Стамбул',62],['milan','Италия',84],['paris','Париж',78],['antwerp','Бельгия',70]].map(([kind,n,L])=>({t:'gare',kind,name:n,x:CITIES.find(c=>c.name===n).x-126,L,s:-1,w:46,r:L+60,k:7}));
export const gareAt=(x,pad=0)=>GARES.find(g=>Math.abs(x-g.x)<g.L+pad);
export const cityAt=(x,pad=0)=>CITIES.find(c=>Math.abs(x-c.x)<c.L+pad);
// расстояние до оси ближайшей улицы города (999, если улицы рядом нет)
export function streetDist(x,z){ const c=cityAt(x); if(!c) return 999; const S=STREET, a=Math.abs(z-pathZ(x)); if(a>S.A0+S.Z*(S.N-1)+16) return 999; const u=x-c.x, n=Math.round(u/S.X), k=Math.max(0,Math.min(S.N-1,Math.round((a-S.A0)/S.Z))); return Math.min(Math.abs(a-S.A0-k*S.Z),a<S.A0&&n%3!==0?999:Math.abs(u-n*S.X)); }
export const trackY = x => { let y=ss(X0[HIGH],X0[HIGH+1],x)*34*(1-ss(X0[HIGH+1],X0[HIGH+1]+5400,x)); for(const f of VALE) if(Math.abs(x-f.x)<f.L+30) y-=.75*(1-ss(f.L-50,f.L+30,Math.abs(x-f.x))); return y; };
export function setSeed(s){ SEED=s|0; const r=rng(77); PH=[r()*6.28,r()*6.28,r()*6.28]; STR=GARES.map(g=>({x:g.x,z:pathZ0(g.x),m:(pathZ0(g.x+130)-pathZ0(g.x-130))/260,l:g.L+16,R:g.L+230,a:g.x-g.L-230,b:g.x+g.L+230})); { const x=spot('Ганг',.57); STR.push({x,z:pathZ0(x),m:clamp((pathZ0(x+130)-pathZ0(x-130))/260,-.12,.12),l:500,R:840,a:x-840,b:x+840}); } /* у Варанаси путь идёт прямо вдоль реки */ FEATURES=[]; BUCKET=[]; VALE=[]; SITES=[]; const place=f=>{ FEATURES.push(f); for(let b=Math.floor((f.x-f.r-20)/60);b<=Math.floor((f.x+f.r+20)/60);b++) (BUCKET[b]??=[]).push(f); };
  // океан с портом: D это полоса земли между путями и причалом, O половина длины берега
  const PORT=[[0,W*.62],[1,spot('Озеро Балхаш',.5)],[2,spot('Стамбул',.72)]].map(([i,x])=>({t:'port',x:x+(r()-.5)*300,s:r()<.5?-1:1,L:120+r()*30,O:620+r()*120,D:46+r()*12,r:800,k:r()*50,isl:BIOMES[i===2?0:i].hill*130+5+(i===2?30:0)})); PORT.forEach(place); // isl: высота островов
  // озёра, в которых стоит колокольня затопленной деревни
  LAKE=[['Альпы',.62],['Казань и Волга',.24]].map(([n,u])=>{ const x=spot(n,u)+(r()-.5)*200; return {t:'lake',x,s:r()<.5?-1:1,D:74,R:50,r:130,y:trackY(x)-1.5,k:r()*50}; }); for(const [n,u,s,q] of [['Екатеринбург',.24,1,.3],['Екатеринбург',.82,-1,.7],['Западная Сибирь',.17,-1,.45],['Западная Сибирь',.57,1,.6]]){ const x=spot(n,u); LAKE.push({t:'lake',ice:1,x,s,D:112,R:84,r:190,y:trackY(x)-1.7,k:q*50+r()*3}); } LAKE.forEach(place); /* последние четыре замёрзшие: лёд, трещины, вмёрзшая лодка */
  // затопленные долины: поезд едет прямо по воде между домами, из воды торчат крыши. L половина длины, w половина ширины воды, y уровень воды
  VALE=[['Польша',.5],['Русская равнина',.26],['Озёрный край',.5]].map(([n,u])=>{ const L=390+r()*60, x=spot(n,u)+(r()-.5)*200; return {t:'vale',x,L,w:150+r()*30,r:L+150,y:-.81,k:r()*50}; }); VALE.forEach(place);
  // кладбище локомотивов (yard), плотина (dam: s сторона водохранилища), каменный акведук (aqua), Китайская стена вдалеке (wall)
  SITES=[['yard','Рур',.88,150],['yard','Казахстан',.5,210],['dam','Казань и Волга',.76,120],['dam','Тянь-Шань',.4,95],['aqua','Альпы',.16,4],['aqua','Альпийский перевал',.36,4],['wall','Китай, пустыня',.55,1000],['fall','Альпы',.46,100],['fall','Альпийский перевал',.8,100],['fall','Предгорья Алматы',.3,100],['fall','Тянь-Шань',.56,100],['fall','Бамбуковый лес',.45,100],['fall','Тибет',.35,100],['span','Озёрный край',.2,560],['hiway','Германия',.7,30],['hiway','Москва',.13,30],['hall','Польша',.2,78],['avenue','Германия',.93,190],['avenue','Предгорья Алматы',.82,170],['field','Нидерланды',.24,420],['field','Нидерланды',.93,260],['field','Русская равнина',.45,330],['field','Поля Беларуси',.75,280],['flags','Тибет',.68,130],['flags','Гималаи',.3,110],['mirror','Солёные озёра Цинхая',.5,620],['viad','Альпийский перевал',.6,130],['gall','Альпы',.83,95],['cause','Озеро Балхаш',.86,400],['swan','Озёрный край',.82,230],['glow','Поля Беларуси',.3,200],['rice','Бамбуковый лес',.76,240],['candy','Дюны Дуньхуана',.8,430],['sea','Тянь-Шань',.82,330],['high','Альпийский перевал',.505,430],['wall','Пекин',.22,1000],['wall','Пекин',.8,900],['rice','Долина Ганга',.22,260],['span','Долина Ганга',.66,480],['mirror','Раджастхан',.82,420],['cause','Керала',.3,900,{ker:1}],['rice','Керала',.74,260],['cause','Керала',.52,700,{ker:1}],['field','Чайные холмы',.12,1300,{kind:4}],['fall','Чайные холмы',.24,100],['field','Чайные холмы',.37,1500,{kind:4}],['viad','Чайные холмы',.5,130,{nine:1}],['field','Чайные холмы',.63,1500,{kind:4}],['coast','Бенгальский залив',.5,3700,{trop:1}],['candy','Иранское нагорье',.2,380],['viad','Иранское нагорье',.78,130],['cause','Озеро Ван',.45,420,{van:1}],['span','Стамбул',.36,560],['field','Долина роз',.3,380,{kind:3}],['field','Долина роз',.68,300,{kind:3}],['gall','Сербия',.36,95],['cause','Венеция',.5,900,{ven:1}],['field','Италия',.34,300],['field','Прованс',.2,420,{kind:2}],['aqua','Прованс',.4,4],['field','Прованс',.55,360,{kind:2}],['field','Голландия',.3,400,{kind:0}],['field','Голландия',.62,300,{kind:0}],['hiway','Бельгия',.2,30],['cause','Ганг',.57,560,{gh:1}]].map(([t,n,u,L,o])=>({...o,t,x:spot(n,u),L,w:t==='dam'?L:4,s:r()<.5?-1:1,k:r()*50,r:t==='aqua'?40:L+130})); for(const f of SITES) if(f.t==='fall') Object.assign(f,{D:47,R:19,H:32+(f.k*7.3%1)*12,ww:7+(f.k*3.1%1)*4,y:trackY(f.x)-2}); /* водопад (fall): чаша у пути, за ней обрыв высотой H */ for(const f of SITES){ if(f.t==='span') Object.assign(f,{x:Math.round(f.x/4)*4,w:f.L,W:230,y:trackY(f.x)-7.5,isl:[[-.56,84,30],[-.2,-118,44],[.12,66,22],[.42,-74,27],[.66,120,46]]}); /* span: мост через озеро, W половина ширины воды, isl: острова [место, сдвиг, радиус] */ if(f.t==='hiway') Object.assign(f,{w:32,H:9.4}); if(f.t==='field') f.kind??=f.x>W*3?1:0; if(f.t==='mirror') Object.assign(f,{W:260,y:trackY(f.x)-.62}); if(f.t==='viad') Object.assign(f,{deep:44,y:trackY(f.x)-42.2}); if(f.t==='gall') f.y=trackY(f.x)-14; if(f.t==='cause') Object.assign(f,{W:280,y:trackY(f.x)-.95}); if(f.gh) Object.assign(f,{s:1,y:Math.min(trackY(f.x-f.L),trackY(f.x+f.L))-.95}); /* gh: Ганг у Варанаси, вода и лестницы только с одной стороны */ if(f.t==='coast') Object.assign(f,{s:-1,O:3600,D:14,y:trackY(f.x)-1.25}); if(f.t==='swan') f.y=trackY(f.x)-1.7; if(f.t==='sea') f.y=trackY(f.x)-17; if(f.t==='hall'||f.t==='viad'||f.t==='gall') f.w=f.L+6; else if(OPEN.has(f.t)) f.w=0; } const DAV=SITES.find(f=>f.t==='high'); Object.assign(DAV,{s:1,w:DAV.L+6,y:trackY(DAV.x)-79.4}); SITES.push(...GARES); SITES.forEach(place); for(const e of [-1,1]) place({t:'tunnel',x:DAV.x+e*(DAV.L+20),L:46,A:24,r:88,k:7+e,wood:false}); /* высоко над Давосом: с двух сторон тоннели, между ними узкий уступ над долиной */

  for(const [i,{mounts:n,mA}] of BIOMES.entries()) for(let q=0,len=X0[i+1]-X0[i],m=Math.round(n*2*len/9000);q<m;q++) place({t:'mount',x:X0[i]+len*(q+.2+r()*.6)/m,s:r()<.5?-1:1,L:330+r()*230,r:600,A:(70+r()*60)*mA,k:r()*50});
  for(const c of CITIES) for(let n=-Math.floor(c.L/STREET.X);n*STREET.X<=c.L;n++) if(n%3===0&&Math.abs(n*STREET.X)<c.L-4) place({t:'road',str:1,x:c.x+n*STREET.X,w:STREET.H,r:26,k:r()*50}); // переезды в городах
  let bag=[], bi=-1; for(let x=START+210;x<END-200;){ { const c=CITIES.find(c=>x+760>c.x-c.L-30&&x<c.x+c.L+30); if(c&&(x>c.x-c.L-30||x+60>c.x-c.L-30)){ x=c.x+c.L+40; continue; } } const i=biomeI(x); if(i!==bi||!bag.length){ bi=i; bag=Object.entries(BIOMES[i].bag).flatMap(([t,n])=>Array(n).fill(t)); for(let k=bag.length-1;k>0;k--){ const q=r()*(k+1)|0; [bag[k],bag[q]]=[bag[q],bag[k]]; } }
    const t=bag.pop(), f={t,k:r()*50,wood:r()<.5}; let a=30, b=30;
    if(t==='river'){ f.w=11+r()*8; f.r=f.w+18; a=b=f.r; } else if(t==='gorge'){ f.w=20+r()*20; f.deep=22+r()*14; f.r=f.w+34; a=b=f.r; } else if(t==='tunnel'){ f.L=34+r()*34; f.A=19+r()*12; f.r=f.L*1.9; a=b=f.r; }
    else if(t==='road'){ f.w=2.7; f.r=26; } else { f.t='fork'; f.loop=t==='loop'; f.dir=f.loop||r()<.6?1:-1; f.len=f.loop?230:330; f.s=r()<.5?-1:1; f.r=f.len+20; if(f.dir>0) b=f.len+20; else a=f.len+20; }
    if(BIOMES[i].haunt&&t!=='road'&&t!=='loop'){ const u=x+a-CASTLE, d=b+270; if((u+d>-3870&&u-a<-2430)||(u+d>-810&&u-a<900)) { x+=60; continue; } } // у города-призрака и замка путь открыт: без тоннелей и ущелий
    f.x=x+a; const end=f.x+b; if(CITIES.some(c=>end>c.x-c.L-30&&f.x-a<c.x+c.L+30)){ x+=60; continue; } const  sea=PORT.find(p=>end>p.x-p.O-40&&f.x-a<p.x+p.O+40), lake=LAKE.find(p=>end>p.x-p.r+35&&f.x-a<p.x+p.r-35)||VALE.find(p=>end>p.x-p.L-130&&f.x-a<p.x+p.L+130)||SITES.find(p=>p.t!=='wall'&&end>p.x-p.L-90&&f.x-a<p.x+p.L+90), ok=t==='road'||f.loop; if(f.loop) f.lost=f.k%10<3.6; if(!lake&&end<END-150&&(end<STATION-260||f.x-a>STATION+200)&&(!sea||(ok&&(t!=='road'||Math.abs(f.x-sea.x)>sea.L+60)))){ if(sea&&t==='road') f.sea=-sea.s; if(sea&&f.loop) f.s=-sea.s; place(f); }
    x=end+140+r()*200; } driftSeed(); brookSeed(); cropSeed(); for(const f of FEATURES) f.prof=null; }

const NONE=[];
// подвижные точки и числа с местом в мире: перед рисованием из их x вычитается начало координат картинки (ORG в game.js)
export const LOOSE={a:[],u:[]};
// РУЧЬИ: у каждого водопада наверху видно, откуда течёт вода. u это расстояние от обрыва вверх по ручью, v поперёк.
// Русло прокопано в земле, уровень воды вверх по течению только растёт, в конце ручей сужается и уходит в камни
const WET=new Set(['Альпы','Альпийский перевал','Трансильвания','Тайга Предуралья','Екатеринбург','Предгорья Алматы','Тянь-Шань','Бамбуковый лес','Тибет','Гималаи','Чайные холмы','Озеро Ван','Долина роз','Сербия']);
export const gorgeFalls=f=>f.t!=='gorge'||!WET.has(BIOMES[biomeI(f.x)].name)?[]:[[1,30+f.k*.2,1],[-1,-34-f.k*.24,.8],[-1,52+f.k*.3,.7]].slice(0,2+(f.k*10|0)%2).map(([side,o,q])=>({side:f.wood?side:-side,o,w:q*(3.6+f.k*.07)}));
let BRK=[], bare=false;
// ПОЛЯ пшеницы и кукурузы у путей. kind 0 пшеница, 1 кукуруза. Полосы по расстоянию от пути: растения, посередине убранная полоса с техникой, снова растения
export const CROP={A:15,C0:44,C1:64,D:112}; let CRP=[]; export let CROPS=[];
const CROPS_IN={'Рур':[0,1],'Германия':[0,1],'Польша':[0,1],'Поля Беларуси':[0,0,1],'Москва':[0],'Русская равнина':[0,0,1],'Казань и Волга':[0,1],'Озёрный край':[0],'Астана':[0],'Казахстан':[0,0,1],'Предгорья Алматы':[1,0],'Пекин':[0,1],'Долина Ганга':[0,1],'Долина Инда':[0,0,1],'Озеро Ван':[0],'Стамбул':[0,1],'Долина роз':[0,1],'Сербия':[1,0],'Венеция':[1],'Италия':[0],'Тирренский берег':[0],'Прованс':[0],'Париж':[0,0,1],'Бельгия':[1,0]};
function cropSeed(){ CRP=[]; CROPS=[]; const r=rng(4141); for(let x=START+1100;x<END-900;){ const i=biomeI(x), kinds=CROPS_IN[BIOMES[i].name]; if(!kinds){ x=X0[i+1]+300; continue; } const L=75+r()*125, c=x+L; let s=r()<.5?-1:1; const F=new Set(); for(let q=c-L-150;q<=c+L+210;q+=60) for(const f of near(q)) if(Math.abs(f.x-c)<L+(f.t==='gorge'?f.w+135:f.t==='river'?f.w+30:f.t==='road'?16:f.t==='mount'?f.L-40:f.r)) F.add(f);
    const M=[...F].filter(f=>f.t==='mount'); if([...F].some(f=>f.t!=='mount')||cityAt(c,L+70)||GARES.some(g=>Math.abs(g.x-c)<g.L+L+90)||Math.abs(c-STATION)<L+400||M.some(f=>f.s>0)&&M.some(f=>f.s<0)){ x+=35; continue; } if(M.length) s=-M[0].s;
    const f={x:c,L,s,kind:kinds[r()*kinds.length|0],k:r()*50}; CROPS.push(f); for(let b=Math.floor((c-L-60)/60);b<=Math.floor((c+L+60)/60);b++) (CRP[b]??=[]).push(f); x=c+L+(r()<.35?90:220+r()*620); } }
export const cropAt=(x,pad=0)=>CRP[Math.floor(x/60)]?.find(f=>Math.abs(x-f.x)<f.L+pad);
export const inCrop=(x,z,pad=0)=>{ const f=cropAt(x,pad); if(!f) return null; const o=(z-pathZ(x))*f.s; return o>CROP.A-pad&&o<CROP.D+pad?f:null; };
// ЛЭП вдали: опоры через каждые 90 м, участок линии кончается у воды, города и крутых гор
export const HV={X:90}; const hvM=new Map(); export const hvO=x=>{ const g=Math.floor(x/7200), q=rng(g*17+9091), a=q()*1800, l=2600+q()*2600, s=q()<.5?-1:1, o=104+q()*46, u=x-g*7200; return u>a&&u<a+l?s*o:0; };
export const pylonAt=k=>{ let p=hvM.get(k); if(p!==undefined) return p; const x=k*HV.X+20, o=hvO(x); p=null; if(o&&x>START+500&&x<END-600&&Math.abs(x-CASTLE)>5200&&!cityAt(x,90)&&!GARES.some(g=>Math.abs(g.x-x)<g.L+120)&&!SITES.some(f=>Math.abs(f.x-x)<f.L+70)&&!near(x).some(f=>(f.t==='port'&&Math.abs(f.x-x)<f.O+60&&f.s*o>0)||(f.t==='lake'&&Math.abs(f.x-x)<f.R+30))){ const z=pathZ(x)+o, y=height(x,z,true), e=Math.max(Math.abs(height(x+5,z,true)-y),Math.abs(height(x,z+5,true)-y)); if(y>waterAt(x,z,biomeAt(x,z,{}).water)+.6&&y<trackY(x)+34&&e<4) p={x,y,z,a:-Math.atan(pathD(x))}; } if(hvM.size>4000) hvM.clear(); hvM.set(k,p); return p; };
// просека под линией
export const underHv=(x,z,pad)=>{ const o=hvO(x); return o!==0&&Math.abs(z-pathZ(x)-o)<pad&&!!(pylonAt(Math.floor((x-20)/HV.X))||pylonAt(Math.floor((x-20)/HV.X)+1)); };
function brookSeed(){ hvM.clear(); BRK=[]; const add=b=>{ for(let i=Math.floor((b.x0-20)/60);i<=Math.floor((b.x1+20)/60);i++) (BRK[i]??=[]).push(b); return b; };
  for(const f of FEATURES){ for(const g of gorgeFalls(f)){ const z=pathZ(f.x)+g.o, X=bed(f,z)+g.side*(f.w+3), L=92; add({f,X,sg:g.side,o:z-pathZ(X),w:g.w,L,k:f.k+g.o,x0:g.side>0?X:X-L-6,x1:g.side>0?X+L+6:X}); }
    if(f.t==='fall'){ const o0=80, main=add({f,O:o0,w:f.ww,L:150,k:f.k,x0:f.x-24,x1:f.x+24}); for(const [a,w,k] of [[f.ww*.5+6+f.k*.1,1.7,31],[-f.ww*.5-8-f.k*.12,1.2,57]]) add({f,O:o0-4,w,L:40,a,main,k,x0:f.x-34,x1:f.x+34}); } } }
const brookMid=(b,u)=>{ const m=q=>(5*Math.sin(q*.055+b.k)-5*Math.sin(b.k)+2*Math.sin(q*.13+b.k*2)-2*Math.sin(b.k*2))*ss(2,30,q); return b.main?lerp(b.a,brookMid(b.main,Math.max(0,u-4)),ss(3,38,u)):b.O?m(u):b.o+m(u)+Math.sign(b.o)*u*.22; };
export const brookPos=(b,u,v)=>{ if(b.O) return [b.f.x+brookMid(b,u)+v,pathZ(b.f.x)+b.f.s*(b.O+u)]; const x=b.X+b.sg*u; return [x,pathZ(x)+brookMid(b,u)+v]; };
export const brookY=(b,u)=>{ const P=b.P??=(()=>{ const n=Math.ceil(b.L/3)+2, H=[]; bare=true; for(let i=0;i<n;i++) H.push(height(...brookPos(b,i*3,0),true)); bare=false; const Q=H.map((h,i)=>{ let q=0,m=0; for(let j=-2;j<=2;j++) if(H[i+j]!==undefined){ q+=H[i+j]; m++; } return q/m; }); for(let i=1;i<n;i++){ if(Q[i]<Q[i-1]-2.2&&i>7){ b.L=Math.min(b.L,(i-1)*3); } Q[i]=Math.max(Q[i],Q[i-1]+.03); } if(b.main) for(let i=0;i<n;i++) Q[i]=lerp(Q[i],brookY(b.main,Math.max(0,i*3-4))+.6,ss(18,38,i*3)); return Q.map(q=>q-.6); })(); const t=clamp(u/3,0,P.length-1.001), i=Math.floor(t); return lerp(P[i],P[i+1],t-i); };
export const brookW=(b,u)=>b.w*(b.main?1:.35+.65*(1-ss(b.L*.55,b.L,u)))*(b.main?1:1+.25*Math.sin(u*.16+b.k)*ss(6,20,u));
export const brooksIn=(x0,x1)=>{ const S=new Set(); for(let i=Math.floor(x0/60);i<=Math.floor(x1/60);i++) for(const b of BRK[i]||[]) S.add(b); return [...S]; };
const brookUV=(b,x,z)=>b.O?[(z-pathZ(b.f.x))*b.f.s-b.O,x-b.f.x]:[(x-b.X)*b.sg,z-pathZ(x)];
// ближе ли точка к ручью, чем pad метров от берега
export const brookAt=(x,z,pad=0)=>{ for(const b of BRK[Math.floor(x/60)]||NONE){ const [u,v]=brookUV(b,x,z); if(u>-4-pad&&u<b.L+pad&&Math.abs(v-brookMid(b,clamp(u,0,b.L)))<b.w*.5+pad) return b; } return null; };
export const atSide=(f,x,z)=>(z-pathZ(x))*f.s; export const near = x => BUCKET[Math.floor(x/60)]||NONE;
// ось русла: река и ущелье слегка извиваются
export const bed = (f,z) => { const o=z-pathZ(f.x); return f.x+(12*Math.sin(o*.025+f.k)-12*Math.sin(f.k))+(f.t==='gorge'?6*Math.sin(o*.06+f.k):0)*Math.min(1,Math.abs(o)/20); };
// ось автострады: вдали плавно уходит в сторону
export const hiX=(f,z)=>{ const o=z-pathZ(f.x); return f.x+f.s*o*o*.00022; };
export const mirrorAt=(x,z)=>{ const f=siteAt('mirror',x,50); return f&&Math.abs(z-pathZ(x))<f.W+90?f:null; };
export const calmAt=(x,z)=>{ const f=wildAt(x,z,40); return f&&(f.t==='cause'&&!f.oc||f.t==='swan'||f.t==='gall'||f.t==='viad'||f.t==='high'); };
export const spanAt=(x,z)=>{ const f=siteAt('span',x,60); return f&&Math.abs(z-pathZ(x))<f.W+110?f:null; };
const roadC = (f,z) => { if(f.str) return f.x; const o=z-pathZ(f.x), q=ss(8,60,Math.abs(o)); return f.x+q*(13*Math.sin(o*.021+f.k)-13*Math.sin(f.k)); };
// ПРОФИЛЬ ДОРОГИ. Уклон не круче 1:10: бугры прорезает выемка, низины проходит насыпь, а где гора поднялась выше 6.5 м над дорогой, там портал автотоннеля. d метров от путей, знак это сторона
export const ROAD={S:3, D:240, G:.1, H:6.5}; let RROW=null;
const rows=()=>{ if(RROW) return RROW; const a=[0]; let o=0; while(o<600){ o+=Math.max(1,landGap(o)); a.push(o); } const n=a.length-1; return RROW=a.filter((q,r)=>(r-n)%2===0&&q>13&&q<ROAD.D-32); };
export function roadProf(f){ if(f.prof) return f.prof; const {S,D,G,H}=ROAD, N=D/S, out=[]; for(const s of [-1,1]){ const sea=f.sea&&s===-f.sea, raw=[], P=[trackY(f.x)-.35], X=[]; for(let i=0;i<=N;i++){ const a=s*i*S; let x=roadC(f,pathZ(f.x)+a); x=roadC(f,pathZ(x)+a); const z=pathZ(x)+a; X.push(x); raw.push(i*S<6?trackY(x)-.35:Math.max(rawC(x,z,true),biomeAt(x,z,{}).water+.8)); }
    const sm=(A,w)=>A.map((_,i)=>{ let u=0,n=0; const m=Math.min(w,i,N-i); for(let k=-m;k<=m;k++){ u+=A[i+k]; n++; } return u/n; }), T=sm(raw,4); for(let i=1;i<=N;i++) P.push(i*S<9?T[i]:clamp(T[i],P[i-1]-G*S,P[i-1]+G*S)); const Y=sm(P,4), at=(A,o)=>{ const u=clamp(o/S,0,N-.001), i=u|0; return A[i]+(A[i+1]-A[i])*(u-i); };
    let E=sea?34:D, port=false; if(!sea) for(const o of rows()){ const y=at(Y,o); let ok=true; for(let q=0;q<=18&&ok;q+=3) ok=at(raw,o+q)-y>(q?H-1:H); if(ok){ E=o; port=true; break; } } out.push({E,port,y:o=>at(Y,Math.min(o,E)),x:o=>at(X,o),raw:o=>at(raw,o)}); }
  return f.prof={'-1':out[0],1:out[1]}; }
export const roadEnd=(f,d)=>f.str?1e9:roadProf(f)[d<0?-1:1].E;
export const roadX=(f,z)=>{ if(f.str) return f.x; const x=roadC(f,z), d=z-pathZ(x); return Math.abs(d)<9||Math.abs(d)<=roadEnd(f,d)+.01?x:1e7; }; // за порталом дороги на земле нет
// боковой путь: настоящая развилка уходит вдаль, разъезд возвращается обратно. Возвращает сдвиг от главного пути
export const sideTrack = (f,x) => { const u=(x-f.x)*f.dir; if(u<0||u>f.len) return null; return f.s*(f.loop ? 4.7*ss(0,48,Math.min(u,f.len-u)) : u<110 ? u*u/275 : 44+(u-110)*.8); };
export const sideSlope = (f,x) => pathD(x)+(sideTrack(f,Math.min(x+.5,f.dir>0?f.x+f.len:f.x))-sideTrack(f,Math.max(x-.5,f.dir>0?f.x:f.x-f.len)));
// расстояние до ближайшего бокового пути, со знаком
export const sideDist = (x,z) => { let m=30; for(const f of near(x)) if(f.t==='fork'){ const o=sideTrack(f,x); if(o===null) continue; const q=(z-pathZ(x)-o)/Math.hypot(1,sideSlope(f,x)); if(Math.abs(q)<Math.abs(m)) m=q; } return m; };
export const tunnelAt = (x,pad=0) => near(x).find(f=>f.t==='tunnel'&&Math.abs(x-f.x)<=f.L+pad);
export const OPEN=new Set(['avenue','field','flags','mirror','cause','swan','glow','rice','candy','sea','coast']);
// места, где рельеф особенный и дома не ставятся: сколько метров в стороны от пути
const WILD={viad:400,gall:330,cause:400,swan:440,glow:120,rice:290,candy:420,sea:600,high:600,coast:1500};
export const wildAt=(x,z,pad=0)=>{ const a=Math.abs(z-pathZ(x)); for(let i=0;i<SITES.length;i++){ const f=SITES[i]; if(Math.abs(x-f.x)<f.L+pad&&a<(f.oc?1500:WILD[f.t]||0)&&(f.t!=='coast'||(z-pathZ(x))*f.s>3)&&(!f.gh||(z-pathZ(x))*f.s>3&&a<150)) return f; } };
const QUIET=new Set([...OPEN,'gare','fall','mount','port','fork','lake','vale','wall','yard']);
export const busy = (x,pad=8) => near(x).some(f=>!QUIET.has(f.t)&&Math.abs(x-f.x)<(f.t==='tunnel'?f.L:f.t==='road'?0:f.w+14)+pad);

const NUM = ['base','amp','ridge','mesa','polder','water','snow','dens','udens','hill','far','dune','drift'];
export function biomeAt(x, z, out={}){
  const q = clamp(warp(x+26*noise(z*.02,x*.01))-.5, 0, BIOMES.length-1), i = Math.min(BIOMES.length-2, Math.floor(q));
  const t = ss(.08,.92,q-i), A = BIOMES[i], B = BIOMES[i+1];
  for (const k of NUM) out[k] = lerp(A[k]??0,B[k]??0,t);
  out.A=A; out.B=B; out.t=t; return out;
}
// горы: большие хребты с округлыми гребнями, на них отроги помельче и уступы. gap: шаг сетки земли, мельче него деталей нет, иначе выходят зубья
export const landGap = o => o<240 ? Math.min(6.5,.9+o*.04) : o*.065;
function crag(x, z, k, ad, A){
  const gap=landGap(ad), wx=noise(x*.007+k,z*.007)*24, wz=noise(z*.007+k,x*.007+7)*24; x+=wx; z+=wz; let s=0, a=.62, f=.0046, p=1;
  for(let i=0;i<4;i++){ const q=1-ss(.2,.5,f*gap); if(q<=0) break; const v=noise(x*f+k+i*19,z*f+i*7), n=Math.max(0,1-(Math.sqrt(v*v+.006)-.077)*1.75); s+=a*p*q*n*n; p=Math.min(1,.25+n); a*=.43; f*=2.15; }
  const H=A*s, st=9+3*noise(k,x*.004), y=H/st+noise(x*.02,z*.02+k)*.9, t=y-Math.floor(y); return H+st*(ss(.2,.8,t)-t)*.6*ss(.5,2,H/st)*(1-ss(150,280,ad));
}
// Китайская стена: расстояние от путей и плавное начало и конец
export const wallO=(f,x)=>150+26*Math.sin(x*.006+f.k)+9*Math.sin(x*.019), wallK=(f,x)=>1-ss(f.L-160,f.L,Math.abs(x-f.x));
// стена обрывается перед рекой, ущельем и дорогой: 0 у русла, 1 там, где она снова стоит
export const wallCut=(f,x)=>{ const z=pathZ(x)+f.s*wallO(f,x); let m=1; for(const g of near(x)) if(g.t==='river'||g.t==='gorge') m=Math.min(m,ss(g.w+9,g.w+36,Math.abs(x-bed(g,z)))); else if(g.t==='road') m=Math.min(m,ss(7,20,Math.abs(x-roadC(g,z)))); return m; };
let siB=null, siO=null; const NOS=[]; /* места разложены по видам: ищем среди пяти, а не среди всех */ export const siteAt=(t,x,pad=0)=>{ if(siO!==SITES){ siO=SITES; siB={}; for(const f of SITES) (siB[f.t]??=[]).push(f); } const L=siB[t]||NOS; for(let i=0;i<L.length;i++) if(Math.abs(x-L[i].x)<L[i].L+pad) return L[i]; };
// запасные пути кладбища локомотивов: сдвиг пути номер o в точке x
export const yardOff=(f,o,x)=>o*ss(0,30+Math.abs(o)*3,f.L-Math.abs(x-f.x));
export const tmp = {};             // биом последней точки, для которой считали высоту
// lid=true: поверхность холма над тоннелем, иначе дно тоннеля, где лежат рельсы
// СНЕЖНЫЙ КРАЙ. Намёты в поле, валы вдоль путей и заносы прямо на рельсах, которые поезд пробивает
function driftField(x,z,ad){ const u=(x*.42+z*.91)/38+noise(x*.011,z*.011)*1.1, i=Math.floor(u), f=u-i; return (f<.68?ss(0,.68,f):ss(0,1,(1-f)/.32)**1.4)*(1.6+4.6*Math.max(0,.35+noise(x*.017+i*5.1,z*.017)))*ss(9,34,ad); }
function driftBank(x,s,ad){ let k=1; for(const f of near(x)) if(f.t==='road'||f.t==='river'||f.t==='gorge') k=Math.min(k,ss(5,16,Math.abs(x-f.x)-(f.w||0))); if(k<=0) return 0; const v=Math.max(0,.42+1.5*noise(x*.019+s*31,s*7.3))+.12; return k*((s>0?2.3:4.4)*Math.min(1,v)+.35*noise(x*.13,s*3+ad*.1))*ss(2.7,6.6,ad)*(1-.8*ss(7.5,26,ad)); }
export let DRIFTS=[]; const driftSeed=()=>{ DRIFTS=[]; const i=BIOMES.findIndex(b=>b.drift), r=rng(911); for(let x=X0[i]-.02*W+r()*80;x<X0[i+1]+.02*W;){ const L=9+r()*17, c=x+L, n=Math.min(1,Math.min((c-X0[i])/W+.06,(X0[i+1]-c)/W+.06)*5); if(!busy(c,L+12)&&!near(c).some(f=>f.t==='fork'||f.t==='lake'||f.t==='road'&&Math.abs(f.x-c)<L+12)&&!cityAt(c,L+20)&&n>.1) DRIFTS.push({x:c,L,H:(1.2+r()*2.1)*n,k:r()*50}); x=c+L+(r()<.3?12+r()*20:60+r()*190); } };
export const driftsIn=(a,b)=>DRIFTS.filter(q=>q.x+q.L>a&&q.x-q.L<b);
export const driftAt=x=>DRIFTS.find(q=>Math.abs(x-q.x)<q.L);
// высота заноса над полотном: u вдоль путей, d поперёк
export const driftH=(q,x,d)=>{ const u=(x-q.x+2.2*noise(d*.3,q.k))/q.L, a=Math.abs(d); if(Math.abs(u)>=1) return 0; return Math.pow(1-u*u,.8)*(q.H*(1+.34*noise(x*.16+q.k,d*.22))+.45*ss(1,6,a))*(1-ss(4.5,11.4,a)); };
export function height(x, z, lid=false){ let h=height0(x,z,lid); if(bare) return h; const B=BRK[Math.floor(x/60)]; if(B) for(const b of B){ const [u,v]=brookUV(b,x,z); if(u<-9||u>b.L+6) continue; const c=clamp(u,0,b.L), e=Math.abs(v-brookMid(b,c)), w=brookW(b,c)*.5; if(e>w+7) continue; const y=brookY(b,c), q=(1-ss(w+.8,w+6.5,e))*ss(-9,1,u)*(1-ss(b.L-4,b.L+6,u)); h=lerp(h,u<0?Math.min(h,y-.55):y-.55,q); } return h; }
function rawC(x,z,lid){ let h=raw0(x,z,lid); if(bare) return h; { const f=cropAt(x,59); if(f){ const o=(z-pathZ(x))*f.s, q=(1-ss(f.L+4,f.L+58,Math.abs(x-f.x)))*ss(5,13,o)*(1-ss(CROP.D+4,CROP.D+62,o))*.93; if(q>0) h=lerp(h,Math.max(biomeAt(x,z,{}).water+1,trackY(x)-.5+.5*noise(x*.012,z*.012)),q); } } return h; }
function height0(x,z,lid){ let h=rawC(x,z,lid); const d=z-pathZ(x), ad=Math.abs(d); if(ad>5.5&&ad<ROAD.D+22) for(const f of near(x)) if(f.t==='road'&&!f.str){ const q=Math.abs(x-roadC(f,z)); if(q>32) continue; const p=roadProf(f)[d<0?-1:1]; if(ad>p.E+.01) continue; const y=p.y(ad), e=Math.max(0,q-f.w-.7), k=p.port||p.E<200?1:1-ss(ROAD.D-4,ROAD.D+22,ad); h=lerp(h,clamp(h,y-e*.7,y+e*1.15),k); } return h; }
function raw0(x, z, lid=false){
  const b = biomeAt(x,z,tmp), d = z-pathZ(x), ad = Math.abs(d), ty = trackY(x), F = near(x); let slot=false;
  let h = b.base + b.amp*fbm(x*.013,z*.013) + b.amp*.28*noise(x*.06,z*.06) + ty*.9;
  if (b.ridge>.1)h += crag(x,z,9,ad,b.ridge)*ss(32,150,ad);
  if (b.mesa>.1){ const m = fbm(x*.014+40,z*.014,3); h += b.mesa*(.45*ss(.08,.2,m)+.55*ss(.23,.36,m))*ss(26,62,ad)*(1-petraCalm(x,ad)); }
  if (b.dune>.1){ const u=(x*.55+z*.83)/104+noise(x*.006,z*.006)*.9, i=Math.floor(u), f=u-i; h += b.dune*(f<.72?ss(0,.78,f)*1.02:ss(0,1,(1-f)/.28))*(.45+.55*Math.abs(noise(x*.008+i*3.7,z*.008))*2)*ss(16,120,ad); } // дюны: пологий склон с ветреной стороны, крутой с другой
  if (b.polder>.01){ const c = Math.abs(((d+400)%34)-17); h -= b.polder*2.6*(1-ss(1.6,3.6,c))*ss(8,11,ad); }
  for (const f of F) if (f.t==='mount'){ const q=(1-ss(f.L*.35,f.L,Math.abs(x-f.x)))*ss(34,150,d*f.s)*F.reduce((m,g)=>g.t==='gorge'?m*ss(g.w,g.w+34,Math.abs(x-bed(g,z))):m,1); if(q>0)h+=q*(f.A*.2+crag(x,z,f.k,ad,f.A)); }
  for (const f of F) if (f.t==='tunnel'){ const dx=Math.abs(x-f.x)/f.r; if (dx<1){ h += f.A*(1-dx*dx)*(1-.75*ss(60,190,ad+30*noise(x*.02,z*.02)))*(.92+.3*noise(x*.05,z*.05)); if (Math.abs(x-f.x)<=f.L){ slot=true; h=Math.max(h,ty+10.5*(1-ss(9,24,ad))); const e=f.L-Math.abs(x-f.x), low=lerp(ty+9.6,lerp(ty-.35,h,ss(3.2,20,ad)),ss(7.5,17,ad)); h=lerp(low,Math.max(h,low),ss(2,26,e)); /* у входа склон спускается к порталу */ } } }
  if (slot) return lid||ad>3.6 ? h : ty-.35;
  { const c=cityAt(x,45); if(c){ const q=(1-ss(c.L,c.L+45,Math.abs(x-c.x)+8*noise(z*.03,3)))*(1-ss(204,330,ad+14*noise(x*.02,5))); if(q>0) h=lerp(h,Math.max(b.water+1.2,ty-.3+.25*noise(x*.03,z*.03)),q); } } // под городом ровно
  if (b.drift>.02) h += b.drift*driftField(x,z,ad); // снежный край: длинные намёты с крутым гребнем
  h = lerp(ty-.35, h, ss(3.2,20,ad));
  if (b.drift>.02 && ad<40) h += b.drift*driftBank(x,Math.sign(d)||1,ad);
  for (const f of F){ if (f.t==='tunnel'||f.t==='mount'||f.t==='fork') continue;
    if (f.t==='aqua') continue;
    if (f.t==='fall'){ const u=x-f.x, au=Math.abs(u), o=d*f.s, q=(1-ss(f.L-25,f.L+45,au+8*noise(z*.03,f.k)))*ss(3.2,16,ad)*(o>0?1:0); if(q<=0) continue;
      const line=66-17*ss(10,52,au)+6*noise(x*.05,f.k), k=clamp((o-line+4*ss(f.ww,f.ww+16,au))/lerp(8,17,ss(f.ww,f.ww+16,au))), st=Math.floor(k*3)/3, step=lerp(ss(0,1,k),st+ss(.2,1,(k-st)*3)/3,.3), side=1-.62*ss(26,f.L+20,au), ch=1-ss(f.ww*.4,f.ww*.8+1.5,Math.abs(u+3*Math.sin((o-line)*.06)*ss(0,20,o-line)));
      const top=ty+f.H*side+Math.max(0,o-line)*.10+2.2*noise(x*.05,z*.05)*ss(4,16,au)-1.1*ch, e=Math.hypot(u,(o-f.D)*1.15)+3*noise(x*.07+f.k,z*.07), low=lerp(f.y-4.5,ty-.5+1.2*noise(x*.05,z*.05),ss(f.R*.5,f.R+5,e));
      h=lerp(h,lerp(lerp(low,top,step),Math.max(h,top),ss(110,210,o)),q); continue; }
    if (f.t==='span'){ const dx=Math.abs(x-f.x)+12*noise(z*.02+f.k,7), o=ad+34*noise(x*.009+f.k,z*.009), rim=(1-ss(f.L+60,f.L+130,dx))*(1-ss(f.W+120,f.W+190,o)); if(rim<=0) continue; h=lerp(h,Math.max(h,b.water+1.3+.5*noise(x*.05,z*.05)),rim*ss(3.2,12,ad)); // озеро под длинным мостом: дно, острова, пологие берега
      let v=f.y-5+1.6*noise(x*.03,z*.03+f.k); for(const [u,q,R] of f.isl){ const e=Math.hypot(x-f.x-u*f.L,(d-q*f.s)*1.25)+R*.35*noise(x*.05+f.k,z*.05); if(e<R*1.5) v=Math.max(v,f.y-5+(7.5+R*.06)*(1-ss(R*.35,R*1.4,e))+1.2*noise(x*.09,z*.09)); }
      const m=(1-ss(f.L-35,f.L+45,dx))*(1-ss(f.W-15,f.W+75,o)); h=lerp(h,v,m); continue; }
    if (f.t==='hiway'){ const u=Math.abs(x-hiX(f,z)), q=1-ss(20,46,u+2.5*noise(z*.04,f.k)); if(q>0) h=lerp(h,lerp(ty-.35,ty+f.H-1,ss(13.5,27,ad)),q); continue; } // насыпь под автострадой, у путей разрыв под мостом
    if (f.t==='gare'){ const q=(1-ss(f.L+6,f.L+30,Math.abs(x-f.x)))*(1-ss(50,64,ad)); if(q>0) h=lerp(h,ty-.35,q); continue; }
    if (f.t==='hall'){ const q=(1-ss(f.L+6,f.L+44,Math.abs(x-f.x)))*(1-ss(27,58,ad)); if(q>0) h=lerp(h,ty-.35,q); continue; }
    if (f.kind===4&&f.t==='field') continue; if (f.t==='avenue'||f.t==='field'||f.t==='flags'){ const k=f.t==='flags'?[14,60,.75]:f.t==='field'?[150,215,.86]:[24,80,.8], q=(1-ss(f.L,f.L+60,Math.abs(x-f.x)))*(1-ss(k[0],k[1],ad))*k[2]; if(q>0) h=lerp(h,Math.max(b.water+.9,ty-.5),q); continue; } // ровное место
    if (f.t==='mirror'){ const q=(1-ss(f.L-60,f.L+70,Math.abs(x-f.x)+18*noise(z*.02,f.k)))*(1-ss(f.W,f.W+110,ad+30*noise(x*.01,f.k))); if(q>0) h=lerp(h,f.y-.28+.24*noise(x*.045,z*.045+f.k),q*ss(2.4,7,ad)); continue; } // соль под тонкой водой
    if (f.oc){ const q=1-ss(f.L-300,f.L+500,Math.abs(x-f.x)+120*noise(z*.006,f.k)); if(q>0){ const n=fbm(x*.0052+f.k,z*.0062,3), e=noise(x*.02+f.k,z*.02), sh=ss(9,70,ad+10*e), isl=ss(.10,.44,n+.05*e)*ss(16,48,ad); let v=lerp(-.55,-7.5,sh)+.5*noise(x*.05,z*.05); v=lerp(v,(f.oc===2?9:2.4)+(f.oc===2?14:2.2)*ss(.3,.7,n)+.8*e,isl); h=lerp(h,f.y+v,q*ss(2.6,5.4,ad)); } continue; }
    if (f.t==='coast'){ const o=d*f.s, q=1-ss(f.L-250,f.L+350,Math.abs(x-f.x)+90*noise(z*.007,f.k)); if(q<=0) continue; const land=Math.max(h,f.y+1+.5*noise(x*.05,z*.05)), e=o-(f.trop?24:15)-7*noise(x*.013,f.k)-3*noise(x*.047,f.k+4); if(e<-13){ h=lerp(h,land,q*ss(3.2,9,ad)); continue; }
      if(f.trop){ const n=fbm(x*.0062+f.k,z*.0074,3), far=noise(x*.02+f.k,z*.02); let v=lerp(lerp(land,f.y+.75,ss(-14,-4,e)),f.y-1.15+.35*noise(x*.05,z*.05),ss(-4,14,e+2*noise(x*.03,z*.03))); v=lerp(v,f.y-7.5,ss(52,104,e+14*far)); v=lerp(v,f.y+1.7+1.5*ss(.3,.7,n),ss(.12,.34,n)*ss(150,230,e)); h=lerp(h,v,q*ss(3.2,9,ad)); continue; } /* лагуна: белый пляж, бирюзовая отмель, дальше глубина и низкие острова с пальмами */
      const n=fbm(x*.0052+f.k,z*.0062,3), rk=noise(x*.021+f.k,3)>.28?1.7*ss(.28,.5,noise(x*.021+f.k,3))*Math.exp(-((e/5)**2)):0; let v=lerp(lerp(land,f.y+.7,ss(-13,-3,e)),f.y-7.5+.6*noise(x*.05,z*.05),ss(-3,46,e+3*noise(x*.03,z*.03)))+rk*(1+noise(x*.3,z*.3)); v=lerp(v,f.y+8+12*ss(.3,.7,n),ss(.2,.5,n)*ss(260,380,e)); h=lerp(h,v,q*ss(3.2,9,ad)); continue; } // берег моря: с одной стороны земля, с другой пляж, камни и глубина с островами вдали
    if (f.gh){ const o=d*f.s, q=(1-ss(f.L-70,f.L+90,Math.abs(x-f.x)+20*noise(z*.02,f.k)))*(1-ss(150,230,o)); if(o<=2||q<=0) continue; const v=o<58?f.y-1.1-2.6*ss(8,30,o)+.3*noise(x*.05,z*.05):f.y-3.7+ss(58,64,o)*2.2+clamp((o-65.5)/18)*8.4+.8*ss(94,100,o); h=lerp(h,v,q*ss(2.6,5.4,ad)); continue; } // река, за ней склон под каменными ступенями
    if (f.t==='cause'){ const q=(1-ss(f.L-50,f.L+70,Math.abs(x-f.x)+18*noise(z*.02,f.k)))*(1-ss(f.W,f.W+110,ad+30*noise(x*.01,f.k))); if(q>0){ let y=-.62+.8*noise(x*.03,z*.03+f.k)+.3*noise(x*.11,z*.11); if(f.ker) y=y<-.02?y*1.1-.62:y*2.4+.1; h=lerp(h,f.y+y,q*ss(2.6,5.4,ad)); } continue; } // мелководье по обе стороны каменной дамбы
    if (f.t==='swan'){ const o=d*f.s, dx=Math.abs(x-f.x)+16*noise(z*.03,f.k), rim=(1-ss(f.L+20,f.L+80,dx))*ss(2.8,8,o)*(1-ss(250,300,o)); if(rim<=0) continue; h=lerp(h,Math.max(h,f.y+.9+.5*noise(x*.05,z*.05)),rim); const q=(1-ss(f.L-50,f.L+15,dx))*ss(11,27,o+7*noise(x*.035,f.k))*(1-ss(185,235,o+22*noise(x*.012,f.k+5))); h=lerp(h,f.y-3.2+.8*noise(x*.04,z*.04),q); continue; } // тихое озеро у пути
    if (f.t==='glow'){ const q=(1-ss(f.L,f.L+60,Math.abs(x-f.x)))*(1-ss(50,130,ad))*.85; if(q>0) h=lerp(h,Math.max(b.water+.9,ty-.6+.9*noise(x*.03,z*.03)*ss(5,20,ad)),q); continue; }
    if (f.t==='rice'){ const q=(1-ss(f.L-20,f.L+60,Math.abs(x-f.x)+12*noise(z*.03,f.k)))*(1-ss(200,290,ad)); if(q<=0) continue; const o=d*f.s, a=Math.max(0,ad-8), raw=(o>0?.27*a+.0011*a*a:-.21*a)+(5.5*noise(x*.014+f.k,z*.014)+1.6*noise(x*.045,z*.045))*ss(8,46,ad), S=2.1, u=raw/S, i=Math.floor(u); h=lerp(h,ty-.4+S*(i+ss(.80,1,u-i)),q*ss(3.4,9,ad)); continue; } // рисовые террасы: ступени с плоской водой
    if (f.t==='candy'){ const q=1-ss(f.L-60,f.L+70,Math.abs(x-f.x)+20*noise(z*.02,f.k)); if(q<=0) continue; const v=noise(x*.0085+f.k,z*.0085), w=noise(x*.021+3,z*.021+f.k), g=noise(x*.06,z*.06+f.k), R=1-Math.sqrt(v*v+.004)*1.5; h=lerp(h,ty-.5+.5*noise(x*.05,z*.05)+(Math.max(0,R)**1.5*60+(1-Math.sqrt(w*w+.003)*1.6)*15+g*4)*ss(16,88,ad)*(.75+.4*noise(x*.004,f.k)),q*ss(3.2,9,ad)); continue; } // полосатые горы: круглые гребни
    if (f.t==='sea'){ const q=1-ss(f.L-40,f.L+60,Math.abs(x-f.x)); if(q<=0) continue; const low=ty-46+9*noise(x*.012,z*.012), a=ad+13*noise(x*.022+f.k,z*.022); let v=lerp(ty-.4+1.2*noise(x*.06,z*.06)*ss(4,12,ad),low,ss(7,74,a)); v+=Math.max(0,crag(x,z,f.k,ad,128)-22)*ss(110,250,ad)+crag(x,z,f.k+7,ad,16)*ss(12,50,ad); h=lerp(h,v,q*ss(3.2,7,ad)); continue; } // хребет над облаками
    if (f.t==='viad'){ const u=Math.abs(x-f.x+13*Math.sin((z-pathZ(f.x))*.016)), q=1-ss(f.L-6,f.L+26,Math.abs(x-f.x)); if(q<=0) continue; const v=ty-f.deep-1.6+3.6*ss(6,15,u+3*noise(z*.05,f.k))+(f.deep+3)*ss(20,f.L-4,u)**.85+crag(x,z,f.k,60,9)*ss(24,60,u)*(1-ss(f.L-50,f.L-12,u)); const w=lerp(v,Math.max(v,h),ss(f.L*.55,f.L,u)*ss(6,40,ad)); h=lerp(h,Math.min(w,lerp(ty-.5,400,ss(8,40,ad))),q); continue; } // глубокая долина под каменным виадуком
    if (f.t==='gall'){ const q=1-ss(f.L-8,f.L+45,Math.abs(x-f.x)+6*noise(z*.04,f.k)); if(q<=0) continue; const o=d*f.s; let v; if(o>0) v=ty-.35+10.5*ss(6.6,8.4,o)+Math.max(0,o-8)*.95*(1-ss(40,120,o)*.45)+crag(x,z,f.k,ad,34)*ss(12,60,o); else v=lerp(lerp(ty-.35,f.y-5,ss(5.4,26,-o+2.5*noise(x*.07,f.k)*ss(6,12,-o))),Math.max(h,f.y+1.5),ss(190,250,-o+24*noise(x*.012,f.k))); h=lerp(h,v,q); continue; } // скала с одной стороны, озеро внизу с другой
    if (f.t==='high'){ const u=x-f.x, o=d*f.s, a=-o, au=Math.abs(u)+13*noise(z*.025,f.k)*ss(10,60,ad), q=1-ss(f.L-115,f.L-28,au); if(q<=0) continue; let v; // уступ: справа склон и пики, слева обрыв в долину
      if(o>0) v=ty-.35+1.5*ss(5.9,7.6,o)+Math.max(0,o-8)*.13+Math.max(0,o-60)*.2+2.4*noise(x*.03,z*.03)*ss(12,40,o)+crag(x,z,f.k,ad,150)*ss(75,250,o);
      else { const t=clamp((a-5.3)/(66+22*noise(x*.011+f.k,2))), e=Math.hypot((u-60)/1.9,a-135)+7*noise(x*.03,z*.03+f.k); v=ty-.35-76*(1-(1-t)**1.9)+(5*noise(x*.05,z*.05)+crag(x,z,f.k+5,60,13))*ss(0,.25,t)*(1-ss(.7,1,t))+1.1*noise(x*.03,z*.03)*ss(.8,1,t); v=lerp(ty-83,v,ss(34,46,e)); v+=Math.max(0,a-232)*.34+crag(x,z,f.k+9,ad,185)*ss(225,420,a); }
      h=lerp(h,v,q*ss(3.2,6,ad)); continue; }
    if (f.t==='yard'){ const q=(1-ss(f.L-5,f.L+45,Math.abs(x-f.x)))*(1-ss(86,116,ad+6*noise(x*.03,f.k))); h=lerp(h,ty-.35,q); continue; }
    if (f.t==='wall'){ const o=d*f.s, w=wallO(f,x), k=wallK(f,x)*ss(14,40,o)*(1-ss(w+50,w+130,o)); h=lerp(h,ty+(h-ty)*.12+2*noise(x*.02,z*.02),k)+(17+9*noise(x*.008+f.k,2))*wallK(f,x)*wallCut(f,x)*Math.exp(-(((o-w)/38)**2)); continue; } // стена идёт по гребню
    if (f.t==='dam'){ const q=1-ss(f.L-2,f.L+62,Math.abs(x-f.x)+10*noise(z*.03,f.k)), o=d*f.s; if(q<=0) continue; const far=ss(230,340,ad+30*noise(x*.01,f.k)), up=Math.max(h,ty+2); // справа водохранилище, слева глубокая долина
      const b2=ad<5?ty-.35:o>0?lerp(lerp(ty-.35,ty-15,ss(5,7.5,o)),up,far):lerp(lerp(lerp(ty-.6,ty-37,clamp((-o-5)/27))+(o<-34?2.2*noise(x*.03,z*.03):0),ty-32.7+.5*noise(x*.03,z*.03),ss(122,146,-o+7*noise(x*.025,f.k))),up,ss(262,350,-o+24*noise(x*.01,f.k))); /* внизу озеро, за ним ровный берег с городом */ h=lerp(h,b2,q); continue; }
    if (f.t==='vale'){ const dx=Math.abs(x-f.x)+14*noise(z*.02+f.k,3), o=ad+30*noise(x*.011+f.k,z*.011), rim=(1-ss(f.L+60,f.L+130,dx))*ss(4,14,ad); if(rim<=0&&dx>f.L+60) continue; // дно, склоны долины и насыпь под рельсами
      h=lerp(h,Math.max(h,f.y+1.1+.5*noise(x*.05,z*.05)),rim); const bank=Math.max(h,f.y+1.2)+(9+7*noise(x*.012,f.k))*ss(f.w+20,f.w+130,ad); let v=lerp(f.y-3.6+1.3*noise(x*.03,z*.03+f.k),bank,ss(f.w-10,f.w+45,o)); v=lerp(ty-.35,v,ss(2.2,9,ad)); h=lerp(v,h,ss(f.L-45,f.L+25,dx)); continue; }
    if (f.t==='lake'){ const e=Math.hypot(x-f.x,(z-pathZ(f.x)-f.s*f.D)*1.15)+7*noise(x*.03+f.k,z*.03); if(e<f.R+62){ const bed=lerp(f.y-8,f.y+.9,ss(f.R*.55,f.R+5,e)); h=lerp(bed,h,ss(f.R+4,f.R+62,e)*ss(-2,30,e-f.R)); if(ad<11) h=lerp(ty-.35,h,ss(3.2,11,ad)); } continue; }
    if (f.t==='port'){ const dx=Math.abs(x-f.x), q=1-ss(f.O-70,f.O+10,dx+22*noise(z*.03,f.k)), o=d*f.s-f.D; if(q>0&&o>-12){ const c=1-ss(f.L,f.L+5,dx), sea=ty-8+Math.max(0,fbm(x*.011+f.k,z*.011)-.02)*f.isl*ss(170,260,o), beach=lerp(ty-.2+.5*noise(x*.05,z*.05),sea,ss(13,40,o+7*noise(x*.03,f.k))); h=lerp(h,lerp(lerp(h,beach,ss(-12,8,o)),o>7?(o<27.5?ty+.1:sea):h,c),q); } continue; }
    if (f.t==='road'){ if(!f.str) continue; if(f.sea&&d*f.sea<-34) continue; const q=Math.abs(x-roadX(f,z)); if(q<f.w+3) h=lerp(Math.max(h,b.water+.8),h,ss(f.w+.6,f.w+3,q)); continue; }
    const e = Math.abs(x-bed(f,z));
    if (f.t==='river'){ if (e<f.w+12) h = lerp(ty-5.5,h,ss(f.w*.4,f.w+10,e)); }
    else if (e<f.w+6){ const k=ss(f.w*.42,f.w+4,e+2.5*noise(x*.12,z*.12)), s=Math.floor(k*4)/4, q=lerp(k,s+ss(.35,1,(k-s)*4)*.25,.5); h = lerp(ty-f.deep+1.5*noise(x*.09,z*.09),h,q); } }
  if(x<W&&canalBed(x,d)) return -5;
  { const q=sideDist(x,z); if(Math.abs(q)<29){ const wd=2.7+Math.min(8,ad*.045); h=lerp(ty-.35,h,ss(wd,wd+12,Math.abs(q))); } }
  if (ad<5.5) h=Math.min(h,lerp(ty-.35,h,ss(3.2,5.5,ad))); // земля никогда не поднимается выше полотна: на тюльпановом поле она закрывала рельсы почти на километр
  return h;
}
export const ground = (x, z) => Math.abs(z-pathZ(x))<3 ? trackY(x)-.35 : height(x,z,true);
export const lakeAt=(x,z,pad=0)=>near(x).find(f=>f.t==='lake'&&Math.hypot(x-f.x,(z-pathZ(f.x)-f.s*f.D)*1.15)<f.R+9+pad);
// вода затопленной долины в этой точке
export const valeAt=(x,z,pad=0)=>VALE.find(f=>Math.abs(x-f.x)<f.L+45+pad&&Math.abs(z-pathZ(x))<f.w+90+pad);
export function waterAt(x, z, base){ if(x<W&&Math.abs(x-CITIES[0].x)<CANAL.E+30&&Math.abs(z-pathZ(x))<202) return CANAL.Y; const q=valeAt(x,z,60); if(q) return q.y; const m=siteAt('dam',x,75); if(m&&Math.abs(z-pathZ(x))<330) return trackY(x)-((z-pathZ(x))*m.s>4?2.4:34.8); const n=spanAt(x,z)||mirrorAt(x,z); if(n) return n.y; for(const f of near(x)){ const d=z-pathZ(x), u=Math.abs(x-f.x); if(f.t==='coast'&&u<f.L+500&&d*f.s>0) return f.y; if(f.gh){ if(u<f.L+70&&d*f.s>2.8&&d*f.s<66) return f.y; continue; } if(f.t==='cause'&&u<f.L+70&&(f.oc||Math.abs(d)<f.W+90)) return f.y; if(f.t==='swan'&&u<f.L+60&&d*f.s>2.8&&d*f.s<270) return f.y; if(f.t==='gall'&&u<f.L+48&&d*f.s<-4&&d*f.s>-262) return f.y; if(f.t==='high'&&u<f.L+30&&d*f.s<3) return f.y; if(f.t==='viad'&&u<f.L+10) return Math.abs(x-f.x+13*Math.sin((z-pathZ(f.x))*.016))<30?f.y:f.y-60; if((f.t==='sea'||f.t==='rice')&&u<f.L+60) return trackY(x)-120; } const l=lakeAt(x,z,2); if(l) return l.y; const w=siteAt('fall',x); if(w&&Math.hypot(x-w.x,((z-pathZ(x))*w.s-w.D)*1.15)<w.R+14) return w.y; for (const f of near(x)) if (f.t==='gorge'&&Math.abs(x-bed(f,z))<f.w+24) return trackY(x)-f.deep+2.2; return base; }
setSeed(1);

// тонкие водопады в ущельях: с какой стороны русла и в скольких метрах от моста. В сухих краях их нет
