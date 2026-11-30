// Hand-authored campaign. Every row and encounter is explicitly placed.
// S start; D seal; c camp; m sentinel; a stalker; r brute; b boss.
// f mixed supplies; h herbs; o ore; t salt; w timber; n mushrooms; p provisions;
// ? hidden cache; ~ shallow water; ^ toxic ground. # solid.
import {LOST_LEVELS,LOST_NOTES} from './lost.mjs';
export const RESOURCE_TYPES='fh otwnp?l'.replaceAll(' ','');
export const classicLevels=[
{name:'El monasterio abandonado',id:'monastery',intro:'La orden dejó la nave vacía. Encuentra el sello entre las celdas.',theme:{wall:0,floor:1,ceiling:2,trim:5,height:2.8,tint:[1,.91,.76],style:'arch'},map:[
'#################',
'#S..c..#....w...#',
'#.###..#..###...#',
'#...#.....#.....#',
'#.f.#..m..#..p..#',
'#...###.###.....#',
'#h......#...#...#',
'###.##..#...#...#',
'#?..#...a...#...#',
'#...#..###..#...#',
'#w.....#....D...#',
'#################']},
{name:'Las catacumbas de sal',id:'catacombs',intro:'Los nichos funerarios guardan sal ritual y algo que no descansa.',theme:{wall:8,floor:5,ceiling:2,trim:8,height:2.25,tint:[.86,.94,1],style:'niche'},map:[
'#################',
'#S.c..#t........#',
'#.##..#.###.###.#',
'#.....#...#...#.#',
'###.###.#.#.t.#.#',
'#f......#...#...#',
'#.###.#####.#.###',
'#...#...m...#...#',
'#.?...#...#...r.#',
'#####.#.###.###.#',
'#o....#...t...D.#',
'#################']},
{name:'El bosque subterráneo',id:'forest',intro:'Las raíces beben de la roca. Evita los brotes venenosos y recoge hierbas.',theme:{wall:9,floor:4,ceiling:9,trim:3,height:3.1,tint:[.62,1,.74],style:'root'},map:[
'###################',
'#S.c...#.....n....#',
'#..h...#..###.....#',
'#......#..#?......#',
'#..##.....#...^...#',
'#..##..a..###.^...#',
'#n.....^..........#',
'###.##.^.####.##..#',
'#...##...#..#.....#',
'#w......r#..#..a..#',
'#..##.......#.....#',
'#..h.....n.....D..#',
'###################']},
{name:'Las minas negras',id:'mines',intro:'Sigue las vigas de la antigua explotación. El mineral negro espera en las galerías.',theme:{wall:10,floor:2,ceiling:10,trim:3,height:2.45,tint:[.81,.85,1],style:'beam'},map:[
'###################',
'#S.c......#...o...#',
'####.####.#.###...#',
'#w...#....#...#...#',
'#.####.######.#...#',
'#......o......#...#',
'#.###.#####.###.###',
'#...#...m...#.....#',
'#o..###...r.#..o..#',
'#...........#.....#',
'###.###.###.#.###.#',
'#?..#...a.....#D..#',
'###################']},
{name:'La ciudad sumergida',id:'drowned',intro:'Cruza las plazas anegadas: el agua ralentiza tus pasos, pero las cornisas ofrecen rutas secas.',theme:{wall:11,floor:11,ceiling:2,trim:5,height:3.0,tint:[.63,.84,1],style:'column'},map:[
'###################',
'#S.c.....#...p....#',
'#..###...#...###..#',
'#........#........#',
'#..~~~~..#..~~~~..#',
'#..~m~~.....~~~~..#',
'#..~~~~..#..~~a~..#',
'#........#........#',
'####.#####.####...#',
'#t...#....?.......#',
'#....#..r...###...#',
'#....w........D...#',
'###################']},
{name:'La biblioteca prohibida',id:'library',intro:'Los archivos conservan una salida oculta entre estanterías y manuscritos.',theme:{wall:12,floor:3,ceiling:2,trim:3,height:2.7,tint:[1,.78,.51],style:'shelf'},map:[
'###################',
'#S.c...#......w...#',
'#.###..#.####.###.#',
'#...#..#.#..#...#.#',
'#h..#....#..#...#.#',
'#...####.#..###.#.#',
'#........#m.......#',
'####.###.#####.####',
'#....#...#...#....#',
'#.##.#.###...#.r..#',
'#?..a........#....#',
'#.....n...#....D..#',
'###################']},
{name:'La catedral de carne',id:'flesh',intro:'Las paredes laten. Las costras tóxicas castigan a quien no prepara antídotos.',theme:{wall:13,floor:6,ceiling:13,trim:6,height:3.25,tint:[1,.48,.55],style:'rib'},map:[
'###################',
'#S.c...#..h.......#',
'#..###.#..###.##..#',
'#......#..........#',
'#.^..^...r....^...#',
'#.^..^.###.##.^...#',
'#......#...##.....#',
'###.####.###..##..#',
'#n....a....#......#',
'#..##......#..m...#',
'#?..#..^..........#',
'#t.....^......D...#',
'###################']},
{name:'El corazón del abismo',id:'abyss',intro:'Los ocho sellos convergen en la última cámara. La garganta viviente te espera.',theme:{wall:14,floor:10,ceiling:14,trim:14,height:3.4,tint:[.75,.61,1],style:'obelisk'},map:[
'#####################',
'#S.c...#...o........#',
'#..###.#.###.###....#',
'#......#...#...#....#',
'#h.........#...#....#',
'###.####.###.###.####',
'#...#....r..........#',
'#n..#..###...###....#',
'#......#.......#....#',
'#..###.#...b...#....#',
'#..#?..#.......#....#',
'#..#...###...###....#',
'#w.......t.......D..#',
'#####################']}
];
// Explicit annex plans; no random room generation. Original coordinates remain stable.
export const ANNEXES=[
 {
  "name": "El claustro de las velas",
  "entry": 2,
  "rows": [
   "#...#.........#",
   "#...#..w......#",
   "#...#....###..#",
   "#......m.#.h..#",
   "#.p......#....#",
   "#....##.......#"
  ]
 },
 {
  "name": "La cripta de los juramentos",
  "entry": 2,
  "rows": [
   "#.............#",
   "#.###...###...#",
   "#.t.#...#..o..#",
   "#...#..r#.....#",
   "#.......#.....#",
   "#.....n.......#"
  ]
 },
 {
  "name": "El vivero invertido",
  "entry": 2,
  "rows": [
   "#.............#",
   "#..^^..#..n...#",
   "#..^^..#......#",
   "#...h..#..a...#",
   "#......#......#",
   "#.w...........#"
  ]
 },
 {
  "name": "La fundición clausurada",
  "entry": 2,
  "rows": [
   "#.............#",
   "#.##..####....#",
   "#.o...#..#....#",
   "#.....#..r....#",
   "#..w..#..#....#",
   "#.......o.....#"
  ]
 },
 {
  "name": "Los baños de la marea",
  "entry": 2,
  "rows": [
   "#.............#",
   "#..~~~~..###..#",
   "#..~t~~..#....#",
   "#..~~~~..#..a.#",
   "#........#....#",
   "#..p..........#"
  ]
 },
 {
  "name": "El archivo de los tachados",
  "entry": 2,
  "rows": [
   "#.............#",
   "#.###.###.....#",
   "#.h.#...#..n..#",
   "#...#...#.....#",
   "#.m.#...###...#",
   "#.......w.....#"
  ]
 },
 {
  "name": "La sacristía palpitante",
  "entry": 2,
  "rows": [
   "#.............#",
   "#..^^..#......#",
   "#..^h..#..r...#",
   "#......#......#",
   "#.n....###....#",
   "#.....t.......#"
  ]
 },
 {
  "name": "La cámara de los ecos",
  "entry": 2,
  "rows": [
   "#.............#",
   "#.###.....###.#",
   "#.o.#.....#...#",
   "#...#..m..#...#",
   "#...#.....#...#",
   "#..n....t.....#"
  ]
 }
];
export const ANNEX_NOTES=[
'El sacristán apagó las velas una a una. Bajo cada llama encontró un nombre que nadie recordaba haber pronunciado.',
'Los juramentos inscritos en sal no eran votos de obediencia, sino listas de personas que habían desaparecido de la memoria de sus familias.',
'Mara dejó semillas en un cuenco. Brotaron hacia el fondo del pozo, buscando una luz que no pertenecía al sol.',
'Los mineros oían golpes desde el interior de la veta antes de tocarla. Cuando cesaron, el mineral empezó a repetir sus nombres.',
'La ciudad no se inundó en una noche. Cada mañana desaparecía una calle de los mapas, y el agua ocupaba su lugar.',
'Silas escribió ocho veces el mismo nombre. La novena página quedó en blanco, pero de ella procedía una voz.',
'Ada reconoció en los muros las cicatrices de sus compañeros. Comprendió que las plegarias habían alimentado la piedra.',
'El testigo dejó una advertencia: cerrar la garganta no destruye los recuerdos. Decide quién podrá conservarlos cuando vuelva el alba.'
];
export const levels=classicLevels.map((l,i)=>{const a=ANNEXES[i],width=l.map[0].length;if(l.map.at(-2)[a.entry]==='#')throw Error('Entrada de anexo bloqueada '+l.id);const bridge='#'.repeat(a.entry)+'.'+'#'.repeat(width-a.entry-1);return {...l,annex:a.name,map:[...l.map.slice(0,-1),bridge,...a.rows.map((r,j)=>{if(j===a.rows.length-1){const x=r.lastIndexOf('.');r=r.slice(0,x)+'l'+r.slice(x+1);}return r.padEnd(width,'#');}),'#'.repeat(width)]};});
levels.push(...LOST_LEVELS);classicLevels.push(...LOST_LEVELS);ANNEX_NOTES.push(...LOST_NOTES);
export const layoutFor=s=>s.map?.length===classicLevels[s.level]?.map.length?classicLevels[s.level]:levels[s.level];
export const terrainAt=(s,x=s.x,y=s.y)=>layoutFor(s)?.map[Math.floor(y)]?.[Math.floor(x)]??'#';
export const themeFor=s=>levels[s.level]?.theme??levels[0].theme;

// Boss positions, authored on existing walkable cells near each seal.
export const BOSS_CELLS=[[10,10],[12,10],[13,11],[17,11],[12,11],[13,11],[12,11]];
