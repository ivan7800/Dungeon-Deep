import assert from 'node:assert/strict';
import {create} from './world.mjs';
import {creatureVisualFit,objects} from './renderer.mjs';
import {TYPES} from './combat.mjs';
const room={level:0,map:['#######','#.....#','#.....#','#.....#','#.....#','#.....#','#######']};
for(const kind of Object.keys(TYPES)){const e={kind,x:3.5,y:3.5};assert.equal(creatureVisualFit(room,e),1);const fit=creatureVisualFit(room,{...e,x:1.21});assert(fit>=.75&&fit<=1);assert.equal(creatureVisualFit({},e),1);}
const s=create(1),e=s.objects.find(o=>o.kind==='saltking'),before=JSON.stringify(s);
assert(creatureVisualFit(s,e)<=.92);const pose={angle:0,phase:0,blend:0,strideWave:0};const state={...s,objects:[e]},raw=objects(state,()=>false,()=>pose,true,false),fitted=objects(state,()=>false,()=>pose,true);
assert.equal(raw.length,fitted.length);assert(Math.max(...fitted.filter((_,i)=>i%9===1))<2.25);assert.equal(JSON.stringify(s),before);
console.log('PASS bounded proportional visual fit, open rooms unchanged, low ceiling and no state mutation');
