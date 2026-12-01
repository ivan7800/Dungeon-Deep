// Requires actual staged official Three.js; deliberately fails if absent.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
const dir=resolve(process.argv[2]??'dist-three');
const moduleAt=f=>import(pathToFileURL(join(dir,f)).href);
const T=await moduleAt('three.module.min.js');
const {GLTFLoader}=await moduleAt('GLTFLoader.js');
const {clone}=await moduleAt('SkeletonUtils.js');
const {makeRenderer,updateDynamicGeometry}=await moduleAt('renderer-three.mjs');
const {clipPhase}=await moduleAt('three-bridge.mjs');
assert.equal(T.REVISION,'180');assert.equal(typeof makeRenderer,'function');assert.equal(typeof clone,'function');
const build=JSON.parse(readFileSync(join(dir,'GRAPHICS-BUILD.json')));assert.equal(build.three,'0.180.0');
// Minimal real glTF triangle, with embedded binary. No external files or artist claims.
const pos=new Float32Array([0,0,0,1,0,0,0,1,0]);
const gltf={asset:{version:'2.0'},scene:0,scenes:[{nodes:[0]}],nodes:[{mesh:0}],meshes:[{primitives:[{attributes:{POSITION:0}}]}],buffers:[{byteLength:36}],bufferViews:[{buffer:0,byteLength:36}],accessors:[{bufferView:0,componentType:5126,count:3,type:'VEC3',min:[0,0,0],max:[1,1,0]}]};
// Binary GLB avoids network/file loading entirely; test the same parser as the game.
let j=Buffer.from(JSON.stringify(gltf));j=Buffer.concat([j,Buffer.alloc((4-j.length%4)%4,32)]);const head=Buffer.alloc(20),bin=Buffer.alloc(8);head.writeUInt32LE(0x46546c67);head.writeUInt32LE(2,4);head.writeUInt32LE(20+j.length+8+36,8);head.writeUInt32LE(j.length,12);head.writeUInt32LE(0x4e4f534a,16);bin.writeUInt32LE(36);bin.writeUInt32LE(0x004e4942,4);const bytes=Buffer.concat([head,j,bin,Buffer.from(pos.buffer)]);
const g=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');assert.equal(g.scene.children.length,1);const b=new T.Box3().setFromObject(g.scene);assert.deepEqual(b.max.toArray(),[1,1,0]);assert.equal(clone(g.scene).children.length,1);console.log('PASS official Three r180 modules, actual GLB parser and scene clone. No WebGL context tested.');

// Parse the actual shipped assets, not only the triangle fixture; exercise cloned skinned geometry.
const catalog=JSON.parse(readFileSync(join(dir,'assets-3d/catalog.json')));
const report=[];
for(const category of ['creatures','weapons'])for(const [id,entry] of Object.entries(catalog[category])){
 const bytes=readFileSync(join(dir,'assets-3d',entry.file)),g=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
 const model=clone(g.scene);model.updateMatrixWorld(true);const box=new T.Box3().setFromObject(model);assert(box.min.toArray().every(Number.isFinite)&&box.max.toArray().every(Number.isFinite));assert(box.max.y>box.min.y);
 if(category==='creatures'){let skin;model.traverse(o=>{if(o.isSkinnedMesh&&!skin)skin=o;});assert(skin&&skin.skeleton.bones.length>=11);for(const name of Object.values(entry.clips))assert(g.animations.some(c=>c.name===name));const clip=g.animations.find(c=>c.name===entry.clips.walk),mixer=new T.AnimationMixer(model),before=skin.skeleton.bones.map(b=>b.quaternion.toArray());mixer.clipAction(clip).play();mixer.update(.19);model.updateMatrixWorld(true);assert(skin.skeleton.bones.some((b,i)=>b.quaternion.toArray().some((v,k)=>Math.abs(v-before[i][k])>.0001)));mixer.stopAllAction();mixer.uncacheRoot(model);}

 // Sample every authored animation on the actual cloned rig, including CPU skinning.
 if(category==='creatures'){
  const roles=['idle','walk','attack','recover','hit'],samples=[];
  for(const role of roles){
   const clip=g.animations.find(c=>c.name===entry.clips[role]);assert(clip&&Number.isFinite(clip.duration)&&clip.duration>0,id+'/'+role);
   const rig=clone(g.scene),mixer=new T.AnimationMixer(rig),action=mixer.clipAction(clip);action.setLoop(T.LoopOnce,1);action.clampWhenFinished=true;action.play();
   const skins=[];rig.traverse(o=>{if(o.isSkinnedMesh)skins.push(o);});assert(skins.length>0);
   for(const fraction of [0,.125,.25,.375,.5,.625,.75,.875,1]){
    mixer.setTime(clip.duration*fraction);rig.updateMatrixWorld(true);
    for(const skin of skins){
     skin.skeleton.update();const pos=skin.geometry.getAttribute('position'),weights=skin.geometry.getAttribute('skinWeight'),indices=skin.geometry.getAttribute('skinIndex');assert(pos&&weights&&indices&&pos.count===weights.count&&pos.count===indices.count);
     const v=new T.Vector3();
     for(let i=0;i<pos.count;i++){
      const ws=[weights.getX(i),weights.getY(i),weights.getZ(i),weights.getW(i)],js=[indices.getX(i),indices.getY(i),indices.getZ(i),indices.getW(i)];
      assert(ws.every(w=>Number.isFinite(w)&&w>=0)&&Math.abs(ws.reduce((a,b)=>a+b,0)-1)<.01,id+' weights');
      assert(js.every(j=>Number.isInteger(j)&&j>=0&&j<skin.skeleton.bones.length),id+' joints');
      skin.getVertexPosition(i,v);assert(v.toArray().every(Number.isFinite),id+'/'+role+' vertex');
     }
    }
    const bounds=new T.Box3().setFromObject(rig,true),size=bounds.getSize(new T.Vector3());assert(size.toArray().every(v=>Number.isFinite(v)&&v>=0)&&size.y>0,id+'/'+role+' bounds');samples.push({role,fraction,size:size.toArray(),min:bounds.min.toArray(),max:bounds.max.toArray()});
   }
   // Runtime seeks must work on real Three actions even after offscreen time or a crossfade.
   const fraction=clipPhase(role,{timer:.4},{phase:Math.PI},{windup:.8,recovery:.8});if(fraction!==null){action.enabled=true;action.paused=false;action.time=fraction*clip.duration;action.setEffectiveTimeScale(0);mixer.update(.04);assert(Math.abs(action.time-fraction*clip.duration)<1e-6,id+'/'+role+' absolute phase');}
   mixer.stopAllAction();mixer.uncacheRoot(rig);
  }
  report.push({id,category,samples});
 }else report.push({id,category,size:box.getSize(new T.Vector3()).toArray()});

 console.log('PASS actual GLB '+category+'/'+id+' decoded'+(category==='creatures'?' and animated':''));
}

// Measure the actual default renderer at authored enemy placements, not just archived meshes.
const {create}=await moduleAt('world.mjs');
const {objects,creatureVisualFit}=await moduleAt('renderer.mjs');
const {TYPES,combatTiming}=await moduleAt('combat.mjs');
const {themeFor}=await moduleAt('regions.mjs');
const {effectiveMap}=await moduleAt('doors.mjs');
const spawnAudit=[];
for(let level=0;level<12;level++){
 const s=create(level),map=effectiveMap(s),ceiling=themeFor(s).height;
 for(const original of s.objects.filter(o=>o.alive&&TYPES[o.kind])){
  const record={level,kind:original.kind,x:original.x,y:original.y,fit:creatureVisualFit(s,original),poses:0,trianglesMax:0,wallVertices:0,ceilingVertices:0,floorVertices:0,vertices:0,unfittedWallVertices:0,unfittedCeilingVertices:0};
  for(const angle of [0,Math.PI/2,Math.PI,Math.PI*1.5])for(const mode of ['idle','chase','windup','recover']){
   const e={...original,mode,facing:angle,phase:1},timing=combatTiming(s,e);e.timer=mode==='windup'?timing.windup*.20:mode==='recover'?timing.recovery*.5:0;
   const state={...s,time:.75,objects:[e]},motion={angle,phase:1.2,blend:mode==='chase'?1:0,strideWave:mode==='chase'?.65:0};
   const warning=objects(state,()=>true,()=>motion,true).length,mesh=objects(state,()=>false,()=>motion,true).subarray(warning);
   assert(mesh.length>0&&mesh.length%27===0&&mesh.every(Number.isFinite),e.kind+' WebGL pose');
   const raw=objects(state,()=>false,()=>motion,true,false).subarray(warning);assert.equal(raw.length,mesh.length);for(let i=0;i<raw.length;i+=9){if(map[Math.floor(raw[i+2])]?.[Math.floor(raw[i])]!=='.')record.unfittedWallVertices++;if(raw[i+1]>ceiling+.001)record.unfittedCeilingVertices++;}
   const triangles=mesh.length/27;assert(triangles<=12000,e.kind+' geometry budget');record.trianglesMax=Math.max(record.trianglesMax,triangles);record.poses++;
   for(let i=0;i<mesh.length;i+=9){const [x,y,z,nx,ny,nz]=mesh.subarray(i,i+6);assert(Math.abs(Math.hypot(nx,ny,nz)-1)<1e-5);record.vertices++;if(map[Math.floor(z)]?.[Math.floor(x)]!=='.')record.wallVertices++;if(y>ceiling+.001)record.ceilingVertices++;if(y<-.001)record.floorVertices++;}
  }
  spawnAudit.push(record);
 }
}
assert.deepEqual([...new Set(spawnAudit.map(a=>a.kind))].sort(),Object.keys(TYPES).sort());
const summary={unfittedWallActors:spawnAudit.filter(a=>a.unfittedWallVertices>0).length,unfittedWallVertices:spawnAudit.reduce((n,a)=>n+a.unfittedWallVertices,0),wallVertices:spawnAudit.reduce((n,a)=>n+a.wallVertices,0),unfittedCeilingActors:spawnAudit.filter(a=>a.unfittedCeilingVertices>0).length,actors:spawnAudit.length,poses:spawnAudit.reduce((n,a)=>n+a.poses,0),maxTriangles:Math.max(...spawnAudit.map(a=>a.trianglesMax)),wallActors:spawnAudit.filter(a=>a.wallVertices>0).length,ceilingActors:spawnAudit.filter(a=>a.ceilingVertices>0).length,floorActors:spawnAudit.filter(a=>a.floorVertices>0).length};
assert.equal(summary.wallActors,0);assert.equal(summary.wallVertices,0);assert.equal(summary.ceilingActors,0);assert.equal(summary.floorActors,0);assert(summary.wallActors<summary.unfittedWallActors&&summary.wallVertices<summary.unfittedWallVertices);assert(spawnAudit.every(a=>a.fit>=.75&&a.fit<=1));
console.log('WebGL spawn audit (vertex samples; contacts reported, not visually approved): '+JSON.stringify(summary));
writeFileSync(join(dir,'ART-AUDIT.json'),JSON.stringify({scope:'CPU skinning and bounds; WebGL sampled spawn geometry; not visual approval',assets:report,spawnAudit,summary},null,2));

// Reuse and empty draw range, tested with the actual Three implementation.
const dynamic=new T.Mesh(new T.BufferGeometry());const empty=new Float32Array();updateDynamicGeometry(dynamic,empty);const first=dynamic.geometry;for(let i=0;i<120;i++)updateDynamicGeometry(dynamic,empty);assert.equal(dynamic.geometry,first);assert.equal(first.drawRange.count,0);assert.equal(first.boundingSphere.radius,0);console.log('PASS dynamic geometry reuse and empty bounds');

// Exercise actual Three buffers through growth, shrink and zero with finite bounds.
const triangle=new Float32Array([0,0,0,0,1,0,0,0,0,0,0,1,0,1,0,0,1,0,1,0,0,0,1,0,1,0,0]);
updateDynamicGeometry(dynamic,triangle);assert.equal(dynamic.geometry.drawRange.count,3);const reused=dynamic.geometry;
for(let i=0;i<120;i++){updateDynamicGeometry(dynamic,triangle);assert.equal(dynamic.geometry,reused);assert.equal(dynamic.geometry.drawRange.count,3);}
const large=new Float32Array(triangle.length*100);for(let i=0;i<100;i++)large.set(triangle,i*triangle.length);
updateDynamicGeometry(dynamic,large);const grown=dynamic.geometry;assert.equal(grown.drawRange.count,300);updateDynamicGeometry(dynamic,triangle);assert.equal(dynamic.geometry,grown);assert.equal(grown.drawRange.count,3);updateDynamicGeometry(dynamic,empty);assert.equal(dynamic.geometry,grown);assert.equal(grown.drawRange.count,0);assert.equal(grown.boundingSphere.radius,0);
console.log('PASS actual Three reusable conversion and geometry: steady frames, growth, shrink, empty');
