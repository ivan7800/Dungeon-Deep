// Authored optional environmental encounters; independent of legacy map/object IDs.
import {campaignSize} from './lost.mjs';
import {classicLevels,levels} from './regions.mjs';
import {CHAPTERS} from './story.mjs';
import {grant} from './survival.mjs';
import {clear,dist,isEnemy} from './combat.mjs';
// Lever coordinates, chest and breakable urn. Each tuple denotes an existing empty cell.
const LOCATIONS=[
 [[2,13],[12,14],[12,16],[2,15]],
 [[1,13],[12,14],[12,16],[3,16]],
 [[2,14],[12,15],[12,17],[3,17]],
 [[1,14],[12,15],[12,17],[3,16]],
 [[2,14],[12,15],[12,17],[2,17]],
 [[1,14],[12,14],[12,17],[6,16]],
 [[1,14],[12,15],[12,17],[2,16]],
 [[1,15],[13,16],[12,18],[2,17]],
 [[2,2],[12,5],[16,11],[3,10]],
 [[7,3],[16,8],[16,11],[2,10]],
 [[6,3],[15,8],[16,11],[3,10]],
 [[6,3],[15,8],[16,11],[3,10]]
];
const TITLES=['Las dos campanas','Los votos de sal','Las raíces gemelas','Las válvulas de la fundición','La compuerta de marea','El índice tachado','El relicario de carne','El eco del umbral','El doble tañido','Las válvulas de la bajamar','El tributo de cristal','El meridiano de los nombres'];
const REWARDS=[['meals','herb'],['salt','wood'],['antidote','mushroom'],['ore','wood'],['ration','salt'],['tonic','herb'],['bitter','ore'],['embertea','meals'],['salt','tonic'],['ore','ration'],['ore','rootserum'],['echoelixir','meals']];
// Different sequence by region, explicitly exposed in the journal clue.
const ORDERS=[0,1,1,0,1,0,0,1,1,0,0,0];
const SPECIAL_CLUES={8:"Lee el manuscrito de Leto y activa levante antes que poniente.",9:"Recupera el testimonio de la región. Después abre poniente y levante.",10:"Ofrenda 1 mineral oscuro en poniente y 1 sal ritual en levante.",11:"Descifra la inscripción del sello. Después alinea poniente y levante."};
export const expanded=s=>s.level<LOCATIONS.length&&s.map?.length===levels[s.level]?.map.length;
export const puzzleRecord=s=>s.living?.[s.level]||{stage:0,claimed:false,broken:false};
const point=([x,y])=>({x:x+.5,y:y+.5});
export function puzzleInfo(s){if(!expanded(s))return null;const r=puzzleRecord(s),order=ORDERS[s.level];return {title:TITLES[s.level],clue:SPECIAL_CLUES[s.level]??`Activa primero la palanca ${order===0?'de poniente':'de levante'} y después la otra.`,stage:r.stage,claimed:r.claimed,broken:r.broken};}
export function features(s){const out=[];const camp=s.objects.find(o=>o.type==='c'&&o.alive);if(camp)out.push({id:'npc',label:CHAPTERS[s.level].person,x:camp.x+.27,y:camp.y-.24});
 if(expanded(s)){const r=puzzleRecord(s);for(const [i,p] of LOCATIONS[s.level].entries()){if(i===3&&r.broken)continue;out.push({...point(p),id:['lever0','lever1','chest','urn'][i],label:[`Palanca de poniente`,`Palanca de levante`,r.claimed?'Relicario vacío':r.stage===2?'Relicario abierto':'Relicario sellado','Vasija de provisiones'][i],active:i<2&& (r.stage===2||(r.stage===1&&i===ORDERS[s.level])),open:i===2&&r.claimed,unlocked:i===2&&r.stage===2});}}
 const start=startPoint(s.level,s.map);if(s.level>0&&s.archive?.[s.level-1]&&start)out.push({...start,id:'back',label:'Paso a '+levels[s.level-1].name});
 const seal=s.objects.find(o=>o.type==='D');if(seal&&s.level<campaignSize(s)-1&&s.level<s.seals&&s.archive?.[s.level+1])out.push({x:seal.x,y:seal.y,id:'forward',label:'Paso a '+levels[s.level+1].name});return out;}
// Broken urn remains are visual only: no extra interactions or rewards.
export function debris(s){if(!expanded(s)||!puzzleRecord(s).broken)return [];return [point(LOCATIONS[s.level][3])];}
export function startPoint(level,map){const src=(map.length===classicLevels[level].map.length?classicLevels:levels)[level].map;const y=src.findIndex(r=>r.includes('S'));return point([src[y].indexOf('S'),y]);}
export function nearbyFeature(s){return features(s).filter(f=>dist(s,f)<=1.10&&clear(s,s,f)).sort((a,b)=>dist(s,a)-dist(s,b))[0];}
export function quiet(s){return !s.objects.some(o=>o.alive&&isEnemy(o)&&dist(s,o)<3&&clear(s,s,o));}
export function operate(s,f){if(!quiet(s))return 'No puedes manipular el mecanismo con enemigos próximos.';if(!expanded(s))return 'Mecanismo no disponible.';const r=puzzleRecord(s);const record=()=>{s.living??={};return s.living[s.level]??={...r};};if(f.id==='lever0'||f.id==='lever1'){if(r.stage===2)return 'Las dos palancas ya están activadas.';const i=Number(f.id.at(-1));const first=ORDERS[s.level];const next=r.stage===0?(i===first?1:0):(i!==first?2:1);
 if(next>r.stage){if(s.level===8&&!s.story.chapters[8].read)return 'Necesitas leer el registro de Leto.';if(s.level===9&&!s.objects.some(o=>o.type==='l'&&!o.alive))return 'Recupera primero el testimonio de la marea.';if(s.level===11&&!s.story.chapters[11].solved)return 'Descifra primero la inscripción del sello.';if(s.level===10){const k=i===0?'ore':'salt';if(!s.inventory[k])return 'Falta la ofrenda de '+(i===0?'mineral oscuro.':'sal ritual.');s.inventory[k]--;}}
 record().stage=next;return next===2?'El cierre del relicario cede. Un antiguo atajo se abre.':next===1?'Primera palanca activada. Busca la otra.':'El mecanismo no responde. Consulta el diario.';}
 if(f.id==='chest'){if(r.claimed)return 'El relicario está vacío.';if(r.stage!==2)return 'Relicario sellado. Activa las dos palancas en orden.';record().claimed=true;for(const k of REWARDS[s.level])grant(s,k,2);return 'Relicario abierto: recuperas provisiones y materiales.';}
 if(f.id==='urn'){if(r.broken)return 'La vasija ya está rota.';record().broken=true;grant(s,'wood');grant(s,'food');return 'Rompes la vasija y recuperas madera y carne.';}return 'Nada que manipular.';}
export function validateLiving(s,frontier){if(s.living===undefined)return;if(!s.living||typeof s.living!=='object'||Array.isArray(s.living))throw Error('Mecanismos inválidos');for(const [k,r] of Object.entries(s.living)){const i=Number(k),map=i===s.level?s.map:s.archive?.[i]?.map;if(!Number.isInteger(i)||String(i)!==k||i<0||i>frontier||!map||map.length!==levels[i].map.length||!r||Object.keys(r).sort().join(',')!=='broken,claimed,stage'||![0,1,2].includes(r.stage)||typeof r.claimed!=='boolean'||typeof r.broken!=='boolean'||(r.claimed&&r.stage!==2))throw Error('Estado de mecanismo inválido');}}
