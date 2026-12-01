import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {AUTHENTIC_IDS} from './enemy-sculpt.mjs';
import {BOSSES} from './rpg.mjs';
import {TYPES} from './combat.mjs';
import {objects} from './renderer.mjs';
import {inspectGLB} from './asset-contract.mjs';
import {makeAuthenticCreature} from './creature-art.mjs';
const catalog=JSON.parse(readFileSync('assets-3d/catalog.json'));
assert.deepEqual([...AUTHENTIC_IDS].sort(),Object.keys(TYPES).filter(id=>!BOSSES.some(b=>b.id===id)).sort());
let triangles=0;
for(const kind of AUTHENTIC_IDS){
 const e={type:'m',kind,x:0,y:0,alive:true,facing:0,mode:'idle',hitFlash:0};
 const s={time:0,objects:[e]},old=objects(s),mesh=objects(s,()=>false,()=>null,true);
 assert.notDeepEqual(mesh,old);assert(mesh.length>0&&mesh.length%27===0&&mesh.every(Number.isFinite));
 let min=Infinity,max=-Infinity,radius=0;
 for(let i=0;i<mesh.length;i+=9){min=Math.min(min,mesh[i+1]);max=Math.max(max,mesh[i+1]);radius=Math.max(radius,Math.hypot(mesh[i],mesh[i+2]));assert(Math.abs(Math.hypot(...mesh.subarray(i+3,i+6))-1)<1e-5);assert(mesh[i+8]>=0&&mesh[i+8]<32);}
 assert(min>=-.06&&max<2.15&&radius<1.10,kind+' bounds '+[min,max,radius]);
 const {bytes,height}=makeAuthenticCreature(kind),g=inspectGLB(bytes);
 assert(Math.abs(height-(max-min))<1e-6);assert(height>.3&&height<2.3);
 assert(g.skins[0].joints.length>=11);assert.deepEqual(g.animations.map(a=>a.name),['Idle','Walk','Attack','Recover','Hit']);
 assert(g.materials.every(m=>/^DD_Surface_[0-9]+$/.test(m.name)));
 assert.notDeepEqual(Buffer.from(bytes),readFileSync('assets-3d/'+catalog.creatures[kind].file));
 assert.deepEqual(makeAuthenticCreature(kind).bytes,bytes);
 triangles+=mesh.length/27;
}
console.log('PASS 20 new procedural creature sculptures and GLBs; '+triangles+' triangles, finite normals, bounds, skins and deterministic build');
