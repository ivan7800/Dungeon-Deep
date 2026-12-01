import {readFileSync,writeFileSync,copyFileSync,mkdirSync,readdirSync,statSync,lstatSync,existsSync,renameSync,rmSync,mkdtempSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {validateCatalog,inspectGLB} from './asset-contract.mjs';
import {completeMaterials} from './bake-materials.mjs';
import {AUTHENTIC_IDS} from './enemy-sculpt.mjs';
import {makeAuthenticCreature} from './creature-art.mjs';
import {NIGHTMARE_IDS,MASTERPIECE_PILOTS,MASTERPIECE_GUARDIANS} from './boss-sculpt.mjs';
import {makeNightmareBoss} from './boss-art.mjs';
import {RELEASE} from './release.mjs';
const strict=process.argv.includes('--strict');
const materialsSlice=process.argv.includes('--materials-slice');
const root=resolve('node_modules/three');
const expected='0.180.0';
if(!existsSync(join(root,'package.json')))throw Error('Three.js no instalado. Ejecuta npm install --ignore-scripts --no-audit --no-fund y vuelve a compilar.');
if(JSON.parse(readFileSync(join(root,'package.json'),'utf8')).version!==expected)throw Error('Versión de Three.js distinta de '+expected);
const source=JSON.parse(readFileSync('assets-3d/catalog.json','utf8'));validateCatalog(source);
const {catalog:c,generated}=completeMaterials(source);const generatedMaterialFiles=generated.size;
for(const id of AUTHENTIC_IDS){const {bytes,height}=makeAuthenticCreature(id),entry=c.creatures[id];generated.set(entry.file,Buffer.from(bytes));entry.height=height;entry.preserveOrigin=true;entry.source='enemy-sculpt.mjs, renderer.mjs and creature-art.mjs; original 8.1 continuous-surface anatomy generated at build';}
for(const id of NIGHTMARE_IDS){const {bytes,height}=makeNightmareBoss(id),entry=c.creatures[id];generated.set(entry.file,Buffer.from(bytes));entry.height=height;entry.preserveOrigin=true;entry.source=[...MASTERPIECE_PILOTS,...MASTERPIECE_GUARDIANS].includes(id)?'boss-sculpt.mjs, renderer.mjs and boss-art.mjs; original 8.1 continuous-surface anatomy generated at build':'boss-sculpt.mjs and boss-art.mjs; original procedural 7.7.4 anatomy and organic motion generated at build';}
const audit=validateCatalog(c,{strict});
if(materialsSlice&&['0','1','2','3'].some(id=>!c.surfaces[id]))throw Error('Faltan los cuatro materiales originales del monasterio.');
let total=0;
for(const f of audit.files){const path=join('assets-3d',f),made=generated.get(f);if(!made&&!lstatSync(path).isFile())throw Error('Recurso no regular: '+f);const size=made?made.length:statSync(path).size;if(size<=0||size>32*1024*1024)throw Error('Recurso vacío o mayor de 32 MiB: '+f);total+=size;if(total>180*1024*1024)throw Error('Presupuesto de recursos superior a 180 MiB');const b=made??readFileSync(path);if(f.endsWith('.glb')){const g=inspectGLB(b);for(const a of Object.values(c.creatures).filter(a=>a.file===f)){for(const clip of Object.values(a.clips??{}))if(!g.animations?.some(x=>x.name===clip))throw Error(f+': clip no encontrado '+clip);if(strict&&!g.skins?.length)throw Error(f+': falta esqueleto');}}else{const ok=f.endsWith('.png')?b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])):f.endsWith('.jpg')?b[0]===255&&b[1]===216:f.endsWith('.webp')?b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WEBP':false;if(!ok)throw Error('Firma de textura inválida: '+f);}}
if(materialsSlice){const receipt=JSON.parse(readFileSync('assets-3d/ORIGINAL-RECEIPT.json','utf8'));const files=new Map(receipt.files.map(r=>[r.file,r]));for(const id of ['0','1','2','3'])for(const key of ['color','normal','roughness']){const f=c.surfaces[id][key],r=files.get(f);if(!r||createHash('sha256').update(readFileSync(join('assets-3d',f))).digest('hex')!==r.sha256)throw Error('Material sin recibo válido o modificado: '+f);}}
// Build classic first; only the separate staged output receives the experimental renderer.
execFileSync(process.execPath,['build-pages.mjs'],{stdio:'inherit'});
const target=resolve('dist-three');if(existsSync(target)&&(!lstatSync(target).isDirectory()||!existsSync(join(target,'.dd-three-build'))))throw Error('dist-three existe y no es una salida de este compilador');
const stage=mkdtempSync(resolve('.three-stage-'));
try{
 for(const f of readdirSync('dist'))copyFileSync(join('dist',f),join(stage,f));
 for(const f of ['renderer-three.mjs','three-bridge.mjs'])copyFileSync(f,join(stage,f));
 for(const f of ['three.module.min.js','three.core.min.js'])copyFileSync(join(root,'build',f),join(stage,f));
 copyFileSync(join(root,'LICENSE'),join(stage,'THREE-LICENSE.txt'));
 for(const [f,source] of [['GLTFLoader.js','loaders/GLTFLoader.js'],['BufferGeometryUtils.js','utils/BufferGeometryUtils.js'],['SkeletonUtils.js','utils/SkeletonUtils.js']]){
  const code=readFileSync(join(root,'examples/jsm',source),'utf8').replace(/from\s+['"]three['"]/g,"from './three.module.min.js'").replaceAll('../utils/BufferGeometryUtils.js','./BufferGeometryUtils.js');writeFileSync(join(stage,f),code);
 }
 mkdirSync(join(stage,'assets-3d'));for(const f of audit.files){const target=join(stage,'assets-3d',f);if(generated.has(f))writeFileSync(target,generated.get(f));else copyFileSync(join('assets-3d',f),target);}writeFileSync(join(stage,'assets-3d/catalog.json'),JSON.stringify(c,null,2)+'\n');
 if(materialsSlice)copyFileSync('assets-3d/ORIGINAL-RECEIPT.json',join(stage,'assets-3d/ORIGINAL-RECEIPT.json'));
 writeFileSync(join(stage,'asset-catalog.mjs'),'export const catalog=JSON.parse('+JSON.stringify(JSON.stringify(c))+');\n');
 const game=readFileSync(join(stage,'game.js'),'utf8');const updated=game.replace("import {makeRenderer} from './renderer.mjs';","import {makeRenderer} from './renderer-three.mjs';").replace("c.dataset.renderer='webgl'","c.dataset.renderer='three'").replace('drawWeapon(g,s.weapon,','if(!renderer.hasWeapon(s))drawWeapon(g,s.weapon,');if(updated===game||!updated.includes('renderer-three.mjs')||!updated.includes('if(!renderer.hasWeapon(s))'))throw Error('No se pudo integrar el renderizador');writeFileSync(join(stage,'game.js'),updated);
 const sw=readFileSync(join(stage,'sw.js'),'utf8'),extra=['renderer-three.mjs','three-bridge.mjs','three.module.min.js','three.core.min.js','GLTFLoader.js','BufferGeometryUtils.js','SkeletonUtils.js','THREE-LICENSE.txt','asset-catalog.mjs','assets-3d/catalog.json',...audit.files.map(f=>'assets-3d/'+f),...(materialsSlice?['assets-3d/ORIGINAL-RECEIPT.json']:[])];
 const hash=createHash('sha256');for(const f of [...readdirSync('dist'),...extra].sort())hash.update(f).update(readFileSync(join(stage,f)));const revision=hash.digest('hex').slice(0,16);
 const updatedSW=sw.replace("PREFIX+'"+RELEASE+"'","PREFIX+'"+RELEASE+"-three-"+revision+"'").replace(/const FILES=(\[[^\n]+\]);/,(_,list)=>'const FILES='+JSON.stringify([...JSON.parse(list.replaceAll("'",'"')),...extra])+';');writeFileSync(join(stage,'sw.js'),updatedSW);
 const html=readFileSync(join(stage,'index.html'),'utf8');writeFileSync(join(stage,'index.html'),html.replace('</body>','<div style="position:fixed;right:8px;bottom:6px;pointer-events:none;color:#b9a17c;font:11px system-ui;z-index:5">Three.js · Graphics Preview'+(materialsSlice?' · PBR: materiales originales, mapas derivados':'')+'</div></body>'));
 writeFileSync(join(stage,'.dd-three-build'),'Dungeon Deep graphics preview\n');
 writeFileSync(join(stage,'GRAPHICS-BUILD.json'),JSON.stringify({three:expected,strict,materialsSlice,missing:audit.missing,assetBytes:total,assetFiles:audit.files.length,generatedMaterialFiles,generatedCreatureFiles:AUTHENTIC_IDS.length,generatedBossFiles:NIGHTMARE_IDS.length},null,2));
 // Import the official runtime and decode a GLB before replacing a previous build.
 execFileSync(process.execPath,['check-three-runtime.mjs',stage],{stdio:'inherit'});
 // Keep the previous build until staging has succeeded. No deletion of arbitrary user directories.
 let backup=null;if(existsSync(target)){backup=target+'.previous';if(existsSync(backup))throw Error('Retira dist-three.previous antes de reconstruir');renameSync(target,backup);}
 try{renameSync(stage,target);}catch(e){if(backup)renameSync(backup,target);throw e;}if(backup)rmSync(backup,{recursive:true});
 console.log('Three.js: dist-three/ · recursos:',audit.files.length,'· ranuras sin arte:',audit.missing.length,'· strict:',strict);
}finally{if(existsSync(stage))rmSync(stage,{recursive:true});}
