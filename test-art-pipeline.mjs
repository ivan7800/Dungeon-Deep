import {strict as assert} from 'node:assert';
import {mkdtemp,readFile,writeFile,readdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {MATERIALS,selectMaps,verifyBytes,assetURL,acquire} from './fetch-art.mjs';
const bytes=Buffer.from([255,216,1,2,3,255,217]); // synthetic bytes; tests framing/hash, NOT image decoding
const md5=createHash('md5').update(bytes).digest('hex');
const meta=slug=>Object.fromEntries(['diff','nor_gl','rough'].map(k=>[k,{'2k':{jpg:{url:`https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/${slug}/${slug}_${k}_2k.jpg`,size:bytes.length,md5}}}]));
const fake=async url=>url.startsWith('https://api.polyhaven.com/files/')?new Response(JSON.stringify(meta(url.split('/').at(-1)))):new Response(bytes);
const original={schema:1,creatures:{},weapons:{},surfaces:{}};
async function dir(fn){const d=await mkdtemp(join(tmpdir(),'dd-art-'));try{await writeFile(join(d,'catalog.json'),JSON.stringify(original));await fn(d);}finally{await rm(d,{recursive:true,force:true});}}
let n=0;async function test(name,fn){await fn();n++;console.log('OK '+name);}
await test('tres materiales oficiales, nueve mapas y resolución seleccionada',()=>{assert.equal(MATERIALS.length,3);for(const m of MATERIALS)assert.deepEqual(Object.keys(selectMaps(meta(m.slug),m.slug)),['color','normal','roughness']);});
await test('rechaza dominios ajenos, http y rutas ajenas',()=>{for(const u of ['https://evil.test/file/ph-assets/Textures/jpg/x/a.jpg','http://dl.polyhaven.org/file/ph-assets/Textures/jpg/x/a.jpg','https://dl.polyhaven.org/file/ph-assets/Textures/jpg/y/a.jpg'])assert.throws(()=>assetURL(u,'x'));});
await test('checksum y tamaño incorrectos rechazados',()=>{const f=selectMaps(meta('x'),'x').color;assert.equal(verifyBytes(bytes,f).length,64);assert.throws(()=>verifyBytes(Buffer.from([255,216,3,2,1,255,217]),f));assert.throws(()=>verifyBytes(bytes.subarray(0,6),f));});
await test('no acepta metadatos incompletos',()=>{assert.throws(()=>selectMaps({},'x'));assert.throws(()=>selectMaps(meta('x'),'x','8k'));});
await test('instalación simulada completa, manifiesto, procedencia e idempotencia',()=>dir(async d=>{let downloads=0;const f=async url=>{if(url.includes('dl.polyhaven'))downloads++;return fake(url);};const report=await acquire({directory:d,fetcher:f,log:()=>{}});assert.equal(report.files.length,9);assert.equal(downloads,9);const c=JSON.parse(await readFile(join(d,'catalog.json')));assert.deepEqual(Object.keys(c.surfaces),['0','1','2']);assert.equal(c.surfaces[1].license,'CC0-1.0');assert.equal(JSON.parse(await readFile(join(d,'POLYHAVEN-RECEIPT.json'))).files.length,9);await acquire({directory:d,fetcher:f,log:()=>{}});assert.equal(downloads,9);}));
await test('fallo de descarga no modifica catálogo ni deja archivos',()=>dir(async d=>{let count=0;await assert.rejects(acquire({directory:d,log:()=>{},fetcher:async url=>url.includes('dl.polyhaven')&&++count===5?new Response('fail',{status:503}):fake(url)}));assert.deepEqual(JSON.parse(await readFile(join(d,'catalog.json'))),original);assert.deepEqual(await readdir(d),['catalog.json']);}));
await test('no sobrescribe textura registrada por el usuario',()=>dir(async d=>{const c=structuredClone(original);c.surfaces[0]={color:'custom.jpg',normal:'normal.jpg',roughness:'rough.jpg',author:'User',source:'local',license:'own'};await writeFile(join(d,'catalog.json'),JSON.stringify(c));await assert.rejects(acquire({directory:d,fetcher:fake,log:()=>{}}));assert.deepEqual(JSON.parse(await readFile(join(d,'catalog.json'))),c);assert.deepEqual(await readdir(d),['catalog.json']);}));
await test('bloqueo de instalaciones simultáneas',()=>dir(async d=>{const {mkdir}=await import('node:fs/promises');await mkdir(join(d,'.art-install-lock'));await assert.rejects(acquire({directory:d,fetcher:fake,log:()=>{}}));assert.deepEqual(JSON.parse(await readFile(join(d,'catalog.json'))),original);}));
console.log(n+' pruebas de canalización superadas (HTTP simulado).');
