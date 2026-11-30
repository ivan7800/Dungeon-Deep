import {loadState,migrateV6} from './save.mjs';
export const SAVE_KEYS=Object.freeze({manual:'dungeon-deep-premium-manual',auto:'dungeon-deep-premium-auto',backup:'dungeon-deep-premium-backup',legacy:'dungeon-deep-v6'});
export const OLD_SAVE_KEYS=Object.freeze({manual:'dungeon-deep-v7',auto:'dungeon-deep-auto-v1',backup:'dungeon-deep-backup-v1'});
export const GRAPHICS=Object.freeze({low:[640,360,30],medium:[800,450,60],high:[1280,720,60]});
export function swingDuration(weapon,heavy=false){return Math.round(Math.max(180,Math.min(700,(weapon?.cooldown??.55)*480+(heavy?100:0))));}
export function normalizeGraphics(value){return Object.hasOwn(GRAPHICS,value)?value:'medium';}
export function writeSave(storage,state,slot='manual'){
 if(!['manual','auto'].includes(slot))throw Error('Ranura inválida');
 if(state.hp<=0)throw Error('No se guarda una expedición perdida');
 const raw=JSON.stringify(state);loadState(raw);
 if(slot==='manual'){
  const old=storage.getItem(SAVE_KEYS.manual);let valid=false;
  if(old!==null){try{loadState(old);valid=true;}catch{}}
  if(valid&&old!==raw)storage.setItem(SAVE_KEYS.backup,old);
 }
 storage.setItem(SAVE_KEYS[slot],raw);
}
export function readSave(storage,slot='manual'){
 if(!['manual','auto','backup'].includes(slot))throw Error('Ranura inválida');
 const raw=storage.getItem(SAVE_KEYS[slot])??storage.getItem(OLD_SAVE_KEYS[slot]);
 if(raw===null&&slot==='manual')return migrateV6(storage.getItem(SAVE_KEYS.legacy));
 return loadState(raw);
}
export function shouldAutosave(state,elapsed,force=false){return state.hp>0&&(force||elapsed>=30);}
export function activeGamepad(pads){return Array.from(pads||[]).find(p=>p&&p.connected&&p.mapping==='standard')||null;}
export function gamepadEdges(pad,previous=[]){const current=pad?.buttons.map(b=>!!b.pressed)||[];return {current,pressed:i=>!!current[i]&&!previous[i]};}
