import {loadState} from './save.mjs';
import {maxMana} from './rpg.mjs';
import {SAVE_KEYS,OLD_SAVE_KEYS} from './polish.mjs';
export const RELEASE='8.0.0-rc.1';
export const RELEASE_LABEL='8.0 Masterpiece RC1';
export const MAX_SAVE_BYTES=200000;
// Portable save. Validate before any storage write; never replace a slot on import.
export function encodeSave(state){const raw=JSON.stringify(state);loadState(raw);return raw;}
export function decodeSave(raw){if(typeof raw!=='string'||new TextEncoder().encode(raw).length>MAX_SAVE_BYTES)throw Error('Archivo de partida demasiado grande o inválido.');return loadState(raw);}
export function availableSlots(storage){const slots={};for(const id of ['manual','auto','backup']){try{const raw=storage.getItem(SAVE_KEYS[id])??storage.getItem(OLD_SAVE_KEYS[id]);if(raw===null&&id==='manual'&&storage.getItem(SAVE_KEYS.legacy)!==null){slots[id]='legacy';continue;}slots[id]=raw===null?'empty':decodeSave(raw)?'valid':'invalid';}catch{slots[id]='invalid';}}return slots;}
// Conservative depth bound: the projection far plane is 15; models extend less than 2.5 cells.
export function withinRenderRange(camera,object,far=15){const depth=(object.x-camera.x)*Math.cos(camera.a)+(object.y-camera.y)*Math.sin(camera.a);const margin=object.type==='b'&&object.mode==='windup'?4:2.5;return depth>=-margin&&depth<=far+margin;}
export function normalizeAngle(angle){return Math.atan2(Math.sin(angle),Math.cos(angle));}
export function progress(state){return {hp:Math.ceil(state.hp),stamina:Math.ceil(state.stamina),hunger:Math.ceil(state.hunger),mana:Math.ceil(state.mana),seals:state.seals};}

// Independent invalidation key for HUD meters; inventory text is unrelated.
export function meterKey(state){return JSON.stringify([progress(state),maxMana(state)]);}
