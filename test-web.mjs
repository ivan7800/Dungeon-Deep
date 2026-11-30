import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,cpSync,writeFileSync,readFileSync,readdirSync,rmSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {execFileSync} from 'node:child_process';
import {assembleWeb} from './build-web.mjs';
import {RELEASE} from './release.mjs';
let count=0;function test(label,fn){fn();count++;console.log('PASS '+label);}
const root=mkdtempSync(join(tmpdir(),'dd-web-test-'));try{
 execFileSync(process.execPath,['build-pages.mjs'],{stdio:'inherit'});
 const classic=join(root,'classic'),three=join(root,'fixture-three'),dest=join(root,'site');cpSync('dist',classic,{recursive:true});
 const classicMeta=assembleWeb({classic,dest});const text=f=>readFileSync(join(dest,f),'utf8');const list=()=>JSON.parse(text('sw.js').match(/const FILES=(\[[^\n]+\]);/)[1]);
 test('classic output declares only actual engine; no fictitious Three.js option',()=>{assert.deepEqual(classicMeta.modes,['webgl']);assert(!existsSync(join(dest,'three.html')));assert(text('index.html').includes('Three.js no está incluido'));assert(!text('index.html').includes('data-engine-target='));});
 test('static resources cache inventory is complete and relative',()=>{assert(list().every(f=>!f.startsWith('/')&&!f.includes('..')&&existsSync(join(dest,f))));assert(list().includes('WEB-BUILD.json'));assert(list().includes('index.html'));assert.equal(JSON.parse(text('manifest.webmanifest')).scope,'./');});
 test('same input gives same cache revision',()=>assert.equal(assembleWeb({classic,dest}).revision,classicMeta.revision));
 test('unowned output and a missing Three build are rejected without touching previous site',()=>{const other=join(root,'not-ours');mkdirSync(other);writeFileSync(join(other,'keep'),'safe');assert.throws(()=>assembleWeb({classic,dest:other}));assert.equal(readFileSync(join(other,'keep'),'utf8'),'safe');assert.throws(()=>assembleWeb({classic,three:join(root,'missing'),dest}));assert.equal(JSON.parse(text('WEB-BUILD.json')).revision,classicMeta.revision);});
 // Deliberate mock package to test assembly only; never included in the shipped site.
 cpSync(classic,three,{recursive:true});writeFileSync(join(three,'GRAPHICS-BUILD.json'),JSON.stringify({three:'0.180.0',materialsSlice:true}));
 for(const f of ['renderer-three.mjs','three.module.min.js','three.core.min.js','GLTFLoader.js','THREE-LICENSE.txt'])writeFileSync(join(three,f),'test fixture, not runtime');
 mkdirSync(join(three,'assets-3d'));writeFileSync(join(three,'assets-3d/catalog.json'),'{}');writeFileSync(join(three,'game.js'),"// mock enhanced entry\n");
 const dual=assembleWeb({classic,three,dest});
 test('dual assembly retains classic and enhanced entry points',()=>{assert.deepEqual(dual.modes,['webgl','three-experimental']);assert(text('index.html').includes('src="game.js"'));assert(text('three.html').includes('src="game-three.js"'));assert(text('index.html').includes('data-engine-target="three.html"'));assert(text('three.html').includes('data-engine-target="index.html"'));assert(text('game-three.js').includes('mock enhanced entry'));});
 test('shared cache contains both entry points and nested assets, new revision',()=>{assert.notEqual(dual.revision,classicMeta.revision);for(const f of ['index.html','three.html','game.js','game-three.js','assets-3d/catalog.json'])assert(list().includes(f));assert.equal(new URL('three.html','https://example.test/PROJECT/index.html').pathname,'/PROJECT/three.html');});
 test('cross-engine game save handler rejects arbitrary targets and stops on save failure',()=>{const s=text('game.js');assert(s.includes("['index.html','three.html'].includes(target)"));assert(s.includes("if(!saveGame('auto'))"));assert(s.includes('location.assign(new URL(target,location.href))'));});
 test('mismatched common modules fail closed, previous dual build intact',()=>{writeFileSync(join(three,'world.mjs'),'unexpected');assert.throws(()=>assembleWeb({classic,three,dest}),/incompatibles/);assert.equal(JSON.parse(text('WEB-BUILD.json')).revision,dual.revision);});
 test('returning to classic removes stale enhanced assets',()=>{assembleWeb({classic,dest});assert(!existsSync(join(dest,'three.html')));assert(!existsSync(join(dest,'three.module.min.js')));assert(!list().includes('three.html'));});
 test('package and cache release match',()=>{assert.equal(JSON.parse(readFileSync('package.json','utf8')).version,RELEASE);assert.equal(JSON.parse(text('WEB-BUILD.json')).release,RELEASE);});
 console.log(`${count} web assembly checks (dual uses test fixtures; not real Three.js).`);
}finally{rmSync(root,{recursive:true,force:true});}
