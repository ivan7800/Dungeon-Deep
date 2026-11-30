// Original expansion data. Enemy placement is authored; no random generation.
export const campaignSize=s=>s.campaign==='lost'?12:8;
const rows=[
// token, id, name, HP, speed, range, windup, recovery, damage, detection, style, behavior, material, silhouette
['A','blindguard','Vigía ciego',48,1.05,1.4,.8,1.2,17,7,'cleave','hunter',8,0],
['B','whisperer','Susurrante',32,1.1,4.2,1.25,1.65,15,6,'mark','kite',12,1],
['C','eyehound','Sabueso de ojos',38,1.6,1.1,.55,1.1,14,6,'cleave','flank',13,2],
['E','bellkeeper','Custodio de campanas',62,.7,2.1,1.25,1.7,20,5,'pulse','sentry',5,3],
['F','reefwalker','Caminante del arrecife',54,1.05,1.3,.8,1.3,18,5,'leech','hunter',11,4],
['G','eel','Anguila de piedra',34,1.5,1.2,.58,1.15,14,6,'cleave','flank',11,5],
['H','drownedoracle','Oráculo ahogado',40,.8,4.1,1.45,1.7,17,7,'mark','kite',11,6],
['I','shellback','Espalda de concha',72,.55,1.6,1.45,1.8,26,5,'crush','sentry',8,7],
['J','glassknight','Caballero de cristal',58,.9,1.5,.95,1.4,21,6,'cleave','hunter',15,8],
['K','shardling','Esquirla viviente',28,1.75,1.0,.48,1.15,12,5,'cleave','flank',15,9],
['L','prism','Prisma errante',42,.75,3.5,1.4,1.7,16,6,'mark','kite',14,10],
['M','ossuary','Osario de vidrio',74,.6,2,1.35,1.8,24,5,'pulse','sentry',8,11],
['N','clockhand','Aguja del reloj',45,1.35,1.6,.7,1.2,18,6,'cleave','hunter',5,12],
['O','starlarva','Larva sideral',35,1.5,1.1,.6,1.2,16,5,'leech','flank',14,13],
['P','astrologer','Astrólogo hueco',44,.8,4.5,1.4,1.8,18,7,'mark','kite',12,14],
['Q','orbitguard','Guardián orbital',66,.7,2.2,1.3,1.75,24,6,'pulse','sentry',10,15],
['R','eclipse','Sombra del eclipse',52,1.3,1.4,.85,1.4,20,6,'leech','ambush',14,16]
];
export const ENEMY_TOKENS=Object.fromEntries(rows.map(([t,id])=>[t,id]));
export const LOST_ENEMIES=Object.fromEntries(rows.map(([t,id,name,hp,speed,range,windup,recovery,damage,detect,style,behavior,material,silhouette])=>[id,{name,hp,speed,range,windup,recovery,damage,detect,style,behavior,material,silhouette,pattern:({cleave:'Corte dirigido',mark:'Marca a distancia',pulse:'Onda circular',crush:'Golpe rompeguardia',leech:'Mordida absorbente'})[style],poison:id==='eel'||id==='starlarva'}]));
export const LOST_BOSSES=[
{id:'eyeking',name:'El monarca de las mil pupilas',hp:150,speed:.8,range:4.5,windup:1.35,recovery:1.65,damage:25,detect:7,style:'mark',material:8,silhouette:17,pattern:'Mirada de las mil pupilas'},
{id:'leviathan',name:'Leviatán de los recuerdos',hp:166,speed:.95,range:2.3,windup:1.15,recovery:1.65,damage:29,detect:7,style:'leech',material:11,silhouette:18,pattern:'Mordida de la marea'},
{id:'glassqueen',name:'La reina fracturada',hp:155,speed:.75,range:2.6,windup:1.4,recovery:1.8,damage:29,detect:7,style:'pulse',material:15,silhouette:19,pattern:'Estallido de cristal'},
{id:'astronomer',name:'El astrónomo sin tiempo',hp:180,speed:.9,range:4.8,windup:1.45,recovery:1.65,damage:32,detect:8,style:'mark',material:14,silhouette:20,pattern:'Conjunción terminal'}];
export const LOST_LEVELS=[
{name:'El reino de los ciegos',id:'blind',intro:'La ciudad escuchaba con los ojos cerrados. Busca el trono después de atravesar la galería de campanas.',theme:{wall:8,floor:1,ceiling:2,trim:5,height:3,tint:[.92,.84,.63],style:'niche'},map:[
'###################','#S.c..#....w......#','#.....#..###.###..#','#..A.....#...#....#','#.###.##.#.B.#.h..#','#...#....#...#....#','#.p.#.C......###..#','#...###.####......#','#.?.......#..E....#','#.#####...#..###..#','#w...o....#.......#','#......l.....b.D..#','###################']},
{name:'El océano bajo la piedra',id:'ocean',intro:'El océano de los recuerdos se retira por instantes. Avanza por los corredores secos entre pozas.',theme:{wall:11,floor:11,ceiling:10,trim:5,height:3.2,tint:[.48,.88,.94],style:'column'},map:[
'###################','#S.c.....#....p...#','#.####...#..###...#','#....F...#........#','#.~~~~...#...~~~~.#','#.~~~~.......~G~~.#','#.~~~~...#...~~~~.#','#.....####.##.....#','#.?...#.....#..H..#','#.w...#..I..#.....#','#.....#.....#..o..#','#..l......n..b.D..#','###################']},
{name:'La necrópolis de cristal',id:'crystal',intro:'Las estatuas conservan los últimos instantes de sus dueños. El reflejo de la reina aún se mueve.',theme:{wall:10,floor:5,ceiling:14,trim:15,height:3.1,tint:[.72,.91,1],style:'obelisk'},map:[
'###################','#S.c...#.....o....#','#..##..#..###.....#','#..J......#...K...#','#..##.....#...##..#','#.....#####.......#','#..h......L..##...#','#.####.###...##...#','#.?....#..........#','#...M..#..###.....#','#.w....#..n.......#','#......l.....b.D..#','###################']},
{name:'El observatorio imposible',id:'observatory',intro:'Los astros giran bajo la tierra. El astrónomo custodia el último límite entre ambos mundos.',theme:{wall:14,floor:10,ceiling:2,trim:5,height:3.4,tint:[.69,.66,1],style:'arch'},map:[
'###################','#S.c...#....p.....#','#.###..#..###.....#','#....N....#...O...#','#.###.....#...##..#','#.....#####.......#','#.h.......P...##..#','#.####.###....##..#','#.?....#....Q.....#','#...R..#..###.....#','#.w....#..o.......#','#......l.....b.D..#','###################']}
];
export const LOST_NOTES=['Las campanas no avisaban del peligro: medían la distancia entre una voz y quien la recordaba.','El océano guarda recuerdos que nunca sucedieron. El agua no distingue un deseo de un hecho.','Cada cristal conserva una despedida. Romperlo no devuelve al ausente.','El observatorio registró el primer nombre antes de que naciera la primera persona.'];
