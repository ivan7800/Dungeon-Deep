// Currency belongs to the expedition; regional merchant stock is finite and persistent.
import {BOSSES} from './rpg.mjs';
import {count,grant,ITEMS} from './survival.mjs';
export const COIN_CAP=99999;
export const PRICES=Object.freeze({food:4,wood:4,mushroom:5,herb:6,ore:9,salt:5,meals:10,tonic:18,antidote:12,embertea:14});
export const stockLimit=(level,id)=>['food','wood'].includes(id)?6:['tonic','antidote','embertea'].includes(id)?2:3;
export const coins=s=>s.economy?.coins??0;
const wallet=s=>s.economy??={coins:0,bought:{}};
export function earn(s,n){if(Number.isSafeInteger(n)&&n>0){const w=wallet(s);w.coins=Math.min(COIN_CAP,w.coins+n);}}
export function merchantStock(s,id){return Object.hasOwn(PRICES,id)?stockLimit(s.level,id)-(s.economy?.bought?.[s.level]?.[id]??0):0;}
export function tradeStatus(s,kind,id,safe){if(s.hp<=0||s.won)return 'Expedición terminada.';if(!safe)return 'Comercia en un campamento seguro.';if(!Object.hasOwn(PRICES,id)||!['buy','sell'].includes(kind))return 'Artículo desconocido.';if(kind==='buy'){if(!merchantStock(s,id))return 'Agotado.';if(coins(s)<PRICES[id])return 'Faltan óbolos.';if(count(s,id)>=999)return 'Inventario lleno.';}else{if(count(s,id)<1)return 'No tienes ese artículo.';if(coins(s)+Math.floor(PRICES[id]/2)>COIN_CAP)return 'Monedero lleno.';}return '';}
export function trade(s,kind,id,safe){const err=tradeStatus(s,kind,id,safe);if(err)return err;const w=wallet(s);if(kind==='buy'){w.coins-=PRICES[id];const r=w.bought[s.level]??={};r[id]=(r[id]??0)+1;grant(s,id);}else{if(['food','wood','meals'].includes(id))s[id]--;else s.inventory[id]--;earn(s,Math.floor(PRICES[id]/2));}return `${kind==='buy'?'Compras':'Vendes'} ${ITEMS[id][0]}.`;}
export function validateEconomy(s,frontier){if(s.economy===undefined)return;const w=s.economy;const record=o=>o&&typeof o==='object'&&!Array.isArray(o);if(!record(w)||Object.keys(w).sort().join(',')!=='bought,coins'||!Number.isSafeInteger(w.coins)||w.coins<0||w.coins>COIN_CAP||!record(w.bought))throw Error('Economía inválida');for(const [key,r] of Object.entries(w.bought)){const i=Number(key);if(!Number.isInteger(i)||String(i)!==key||i<0||i>frontier||!record(r))throw Error('Mercader inválido');for(const [id,n] of Object.entries(r))if(!Object.hasOwn(PRICES,id)||!Number.isInteger(n)||n<1||n>stockLimit(i,id))throw Error('Existencias inválidas');}}
// Four non-craftable boss relics; existing IDs and recipes are unchanged.
export const LEGENDARY_REGIONS=Object.freeze([3,7,9,11]);
export function bossTreasure(s,o){const i=LEGENDARY_REGIONS.indexOf(s.level);if(o.type!=='b'||i<0||BOSSES[s.level]?.id!==o.kind||!Array.isArray(s.bossesDefeated)||s.bossesDefeated.includes(o.kind))return;const id=15+i;if(!s.arsenal.weapon.includes(id)){s.arsenal.weapon.push(id);s.arsenal.weapon.sort((a,b)=>a-b);}}
