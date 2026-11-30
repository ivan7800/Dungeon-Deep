import assert from 'node:assert/strict';
import {effectiveMap} from './doors.mjs';
import {create,levels} from './world.mjs';
import {world,objects} from './renderer.mjs';
function inspect(data){assert(data instanceof Float32Array);assert(data.length>0);assert.equal(data.length%27,0);for(let i=0;i<data.length;i+=9){const [x,y,z,nx,ny,nz,u,v,m]=data.subarray(i,i+9);assert([x,y,z,nx,ny,nz,u,v,m].every(Number.isFinite));assert(Math.abs(Math.hypot(nx,ny,nz)-1)<.00001);assert(Number.isInteger(m)&&m>=0&&m<32);assert(y>=0&&y<=3.4+.00001);} }
for(let i=0;i<levels.length;i++){const s=create(i);const mesh=world(s);inspect(mesh);let floors=0,ceilings=0;for(let j=0;j<mesh.length;j+=9){if(mesh[j+1]===0&&mesh[j+4]===1)floors++;if(Math.abs(mesh[j+1]-levels[i].theme.height)<.00001&&mesh[j+4]===-1)ceilings++;}const cells=effectiveMap(s).join('').split('.').length-1;assert.equal(ceilings,cells*6);assert.equal(floors,cells*6);const initial=objects(s);inspect(initial);s.time=3;inspect(objects(s));assert.notDeepEqual(objects(s),initial);s.objects.forEach(o=>o.alive=false);assert.equal(objects(s).length,0);console.log(`OK ${levels[i].name}: ${mesh.length/27} triángulos estáticos, ${initial.length/27} dinámicos`);}
console.log('OK: geometría finita, normales unitarias, materiales, suelo/techo, animación, retirada de objetos');
