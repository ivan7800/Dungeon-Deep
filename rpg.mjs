// Original RPG rules; no renderer, DOM or external dependencies.
import {LOST_BOSSES,campaignSize} from './lost.mjs';
export const BOSSES=[
 {id:'abbot',name:'El abad sin rostro',hp:78,speed:.82,range:1.7,windup:1.1,recovery:1.65,damage:20,detect:6,style:'cleave',material:8,pattern:'Corte amplio'},
 {id:'saltking',name:'El rey de la sal',hp:94,speed:.65,range:2.3,windup:1.25,recovery:1.8,damage:23,detect:6,style:'pulse',material:8,pattern:'Onda de sal'},
 {id:'rootmother',name:'La madre de las raíces',hp:100,speed:.72,range:4.2,windup:1.2,recovery:1.5,damage:17,detect:6,style:'mark',material:9,pattern:'Raíces venenosas',poison:true},
 {id:'colossus',name:'El coloso de obsidiana',hp:126,speed:.55,range:1.6,windup:1.45,recovery:2.05,damage:34,detect:6,style:'crush',material:10,pattern:'Martillazo'},
 {id:'drownedking',name:'El ahogado eterno',hp:114,speed:1.15,range:3.2,windup:.95,recovery:1.45,damage:22,detect:6,style:'pulse',material:11,pattern:'Marea circular'},
 {id:'scribe',name:'El escriba de los muertos',hp:108,speed:.65,range:5,windup:1.35,recovery:1.45,damage:24,detect:7,style:'mark',material:12,pattern:'Sello maldito'},
 {id:'fleshsaint',name:'El santo de carne',hp:142,speed:1.12,range:1.6,windup:.85,recovery:1.45,damage:27,detect:6,style:'leech',material:13,pattern:'Mordida voraz'},
 {id:'boss',name:'La garganta viviente',hp:128,speed:.9,range:1.45,windup:.95,recovery:1.5,damage:30,detect:7,style:'abyss',material:14,pattern:'Fauces del abismo'}
];
BOSSES.push(...LOST_BOSSES);
export const SPELLS={spark:{name:'Ascua del peregrino',cost:18,damage:22,range:5,unlock:0},mend:{name:'Plegaria de ceniza',cost:28,heal:26,unlock:1},bind:{name:'Raíces de hierro',cost:32,damage:34,range:4.2,unlock:3},
 frost:{name:'Aguja de escarcha',cost:14,damage:16,range:6,unlock:1,stagger:.45},
 blood:{name:'Sangre de la piedra',cost:24,damage:25,range:2.7,unlock:2,leech:12},
 salt:{name:'Círculo de sal',cost:20,ward:35,unlock:2},
 flame:{name:'Llama de los votos',cost:35,damage:45,range:4.5,unlock:3},
 vigor:{name:'Aliento del minero',cost:22,stamina:50,unlock:4},
 tide:{name:'Marea de silencio',cost:38,damage:28,range:5,unlock:4,stagger:1.5},
 renewal:{name:'Liturgia del retorno',cost:40,heal:48,regen:12,unlock:5},
 cleanse:{name:'Purga del nombre',cost:24,cleanse:true,ward:18,unlock:5},
 echo:{name:'Eco del umbral',cost:48,damage:62,range:6,unlock:6}};
export const ATTRS={might:'Fuerza',focus:'Voluntad',resolve:'Temple'};
export function initRpg(s){s.xp=0;s.rank=1;s.points=0;s.attributes={might:0,focus:0,resolve:0};s.mana=60;s.bossesDefeated=[];s.spell='spark';s.magicCooldown=0;return s;}
export const maxMana=s=>60+10*(s.attributes?.focus||0);
export const rankFor=xp=>1+Math.floor(xp/100);
export const availableSpell=(s,id)=>Object.hasOwn(SPELLS,id)&&s.bossesDefeated.length>=SPELLS[id].unlock;
export function reward(s,o){if(!s.attributes)return;const boss=BOSSES.find(b=>b.id===o.kind);if(boss&&s.bossesDefeated.includes(boss.id))return;const prev=s.rank;s.xp+=boss?75:20;s.rank=rankFor(s.xp);s.points+=s.rank-prev;if(boss){s.bossesDefeated.push(boss.id);s.mana=maxMana(s);}}
export function train(s,id,safe){if(!safe)return 'Necesitas un campamento seguro.';if(!Object.hasOwn(ATTRS,id)||s.points<1||s.attributes[id]>=5)return 'No puedes mejorar ese atributo.';s.attributes[id]++;s.points--;return `${ATTRS[id]} mejorado.`;}
export function carryRpg(from,to){for(const k of ['xp','rank','points','attributes','mana','bossesDefeated','spell','magicCooldown'])to[k]=structuredClone(from[k]);return to;}
export function magicTick(s,dt){s.magicCooldown=Math.max(0,s.magicCooldown-dt);s.mana=Math.min(maxMana(s),s.mana+dt*(2.5+.4*s.attributes.focus));}
export function validateRpg(s){const int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;const keys=Object.keys(ATTRS);if(!int(s.xp,0,campaignSize(s)===12?3000:1600)||s.rank!==rankFor(s.xp)||!s.attributes||Object.keys(s.attributes).length!==3||!keys.every(k=>int(s.attributes[k],0,5))||!int(s.points,0,campaignSize(s)===12?30:15)||s.points+keys.reduce((n,k)=>n+s.attributes[k],0)!==s.rank-1||!Number.isFinite(s.mana)||s.mana<0||s.mana>maxMana(s)||!Number.isFinite(s.magicCooldown)||s.magicCooldown<0||s.magicCooldown>2||!Array.isArray(s.bossesDefeated)||s.bossesDefeated.length>campaignSize(s)||new Set(s.bossesDefeated).size!==s.bossesDefeated.length||!s.bossesDefeated.every(id=>BOSSES.some(b=>b.id===id))||!availableSpell(s,s.spell))throw Error('Progresión RPG inválida');return s;}
