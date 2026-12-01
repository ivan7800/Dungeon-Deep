import assert from 'node:assert/strict';
import {TYPES} from './combat.mjs';
import {gaitProfile} from './enemy-motion.mjs';
import {creatureBody,creatureContact,creatureSound} from './audio.mjs';
import {sculptSurface,creatureSurface,surfaceFields,proceduralMaps} from './reborn-materials.mjs';
import {objects} from './renderer.mjs';
import {makeAuthenticCreature} from './creature-art.mjs';
import {makeNightmareBoss} from './boss-art.mjs';
import {NIGHTMARE_IDS} from './boss-sculpt.mjs';
import {inspectGLB} from './asset-contract.mjs';
assert.equal(creatureSurface(10,'colossus'),26);assert.equal(sculptSurface(10),10);
assert.equal(creatureSurface(9,'brute'),28);assert.equal(sculptSurface(9),9);
for(const [id,expected] of [['colossus',10],['brute',9],['rootmother',9],['glassqueen',26],['stalker',6],['shellback',28],['reefwalker',22]]){
 const boss=NIGHTMARE_IDS.includes(id),e={kind:id,type:boss?'b':'m',x:0,y:0,alive:true,facing:0,mode:'idle',hitFlash:0},q=objects({objects:[e],time:0},()=>false,()=>null,true);assert(q.some((v,i)=>i%9===8&&v===expected),id);
 const g=inspectGLB((boss?makeNightmareBoss(id):makeAuthenticCreature(id)).bytes);assert(g.materials.some(m=>m.name==='DD_Surface_'+expected),id);
}
for(const id of [16,17,18,19,22,25,26,28]){const a=proceduralMaps(id,32);assert(new Set(a.roughness).size>3);for(const t of [0,.17,.46,.85]){assert.deepEqual(surfaceFields(id,0,t),surfaceFields(id,1,t));assert.deepEqual(surfaceFields(id,t,0),surfaceFields(id,t,1));}}
const bodies=new Set();
for(const id of Object.keys(TYPES)){bodies.add(creatureBody(id));const p=gaitProfile(id),g=p.stride/(['hover','serpent'].includes(p.family)?1:2);assert.equal(creatureSound(id,'step').gait,g);for(const role of ['step','impact','strike','death']){const c=creatureContact(id,role);assert.equal(c.gait,g);assert(c.voice.slice(0,4).every(Number.isFinite));assert(c.voice[0]>=20&&c.voice[1]>=20&&c.voice[2]>0&&c.voice[2]<2&&c.voice[3]>0&&c.voice[3]<.17);}}
assert.equal(bodies.size,9);assert.notDeepEqual(creatureContact('colossus').voice,creatureContact('glassqueen').voice);
console.log('PASS literal sculpture materials; 7 mesh/GLB checks, 8 periodic surfaces, 32 contact rhythms and 128 material audio envelopes');
