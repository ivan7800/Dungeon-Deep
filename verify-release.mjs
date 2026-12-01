
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {RELEASE} from './release.mjs';
import {REQUIRED,validateCatalog} from './asset-contract.mjs';
const dir=process.argv[2]??'dist-web',read=f=>readFileSync(join(dir,f),'utf8'),json=f=>JSON.parse(read(f));
const meta=json('WEB-BUILD.json');assert.equal(meta.release,RELEASE);assert.equal(meta.default,'webgl');assert.equal(meta.browserGateRequired,true);
assert.equal(JSON.parse(readFileSync('package.json','utf8')).version,RELEASE);
const inventory=JSON.parse(read('sw.js').match(/const FILES=(\[[^\n]+\]);/)[1]);
assert.equal(new Set(inventory).size,inventory.length);assert(inventory.every(f=>existsSync(join(dir,f))));
assert(read('sw.js').includes('web-'+meta.revision));
const title=RELEASE.replace(/\.0-rc\.1$/,' Enemy Authenticity RC1');
assert(read('index.html').includes(title+' · WebGL'));
const dual=meta.modes.includes('three-experimental');
if(dual){
 assert(read('three.html').includes(title+' · Three.js experimental'));
 const catalog=json('assets-3d/catalog.json'),assets=validateCatalog(catalog,{strict:true});
 assert.equal(assets.missing.length,0);assert(assets.files.every(f=>inventory.includes('assets-3d/'+f)));
 const art=json('ART-AUDIT.json'),roles=['idle','walk','attack','recover','hit'];
 for(const category of ['creatures','weapons']){
  const records=art.assets.filter(a=>a.category===category);assert.deepEqual(records.map(a=>a.id).sort(),[...REQUIRED[category]].sort());
  if(category==='creatures')for(const record of records){assert.equal(record.samples.length,45);for(const role of roles){const samples=record.samples.filter(s=>s.role===role);assert.deepEqual(samples.map(s=>s.fraction),[0,.125,.25,.375,.5,.625,.75,.875,1]);assert(samples.every(s=>s.size.length===3&&s.size.every(v=>Number.isFinite(v)&&v>=0)&&s.size[1]>0));}}
 }
 assert.equal(art.assets.length,51);
 assert.deepEqual([...new Set(art.spawnAudit.map(a=>a.kind))].sort(),[...REQUIRED.creatures].sort());assert(art.spawnAudit.every(a=>a.poses===16&&a.trianglesMax>0&&a.trianglesMax<=12000&&a.vertices>0));assert.equal(art.summary.poses,art.spawnAudit.length*16);assert.equal(art.summary.actors,art.spawnAudit.length);assert(art.spawnAudit.some(a=>a.kind==='leviathan'));assert(art.spawnAudit.filter(a=>a.kind==='leviathan').every(a=>a.wallVertices===0));assert.equal(art.summary.ceilingActors,0);assert.equal(art.summary.floorActors,0);assert(art.summary.wallActors<art.summary.unfittedWallActors&&art.summary.wallVertices<art.summary.unfittedWallVertices);
}else{assert.deepEqual(meta.modes,['webgl']);assert(!existsSync(join(dir,'three.html')));}
console.log('PASS release '+RELEASE+' · '+(dual?'dual · 51 GLB and 1440 sampled animation poses':'classic')+' · '+inventory.length+' cached files');
