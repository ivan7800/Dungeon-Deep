// A single origin and service-worker scope for both renderers. No remote runtime imports.
import {readFileSync,writeFileSync,copyFileSync,mkdirSync,readdirSync,lstatSync,existsSync,renameSync,rmSync,mkdtempSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {RELEASE,RELEASE_LABEL} from './release.mjs';
const marker='.dd-web-build';
function filesAt(dir,base=''){
 const files=[];for(const name of readdirSync(join(dir,base))){const rel=base?base+'/'+name:name;if(!/^[a-zA-Z0-9._/-]+$/.test(rel)||rel.split('/').some(s=>s==='.'||s==='..'))throw Error('Ruta inválida: '+rel);const st=lstatSync(join(dir,rel));if(st.isDirectory())files.push(...filesAt(dir,rel));else if(st.isFile())files.push(rel);else throw Error('Recurso no regular: '+rel);}return files.sort();
}
function copy(src,dest,rel,as=rel){mkdirSync(resolve(dest,as,'..'),{recursive:true});copyFileSync(join(src,rel),join(dest,as));}
function htmlFor(html,{three,dual}){
 const current=three?'Calidad · Three.js (experimental)':'Rendimiento · WebGL';
 const target=three?'index.html':'three.html';const other=three?'Rendimiento · WebGL':'Calidad · Three.js (experimental)';
 const controls=dual?`<button type="button" data-engine-target="${target}">Cambiar a ${other}</button><p>El cambio vuelve al menú. Si estás jugando, se guarda en la ranura automática. Carga «Auto» para continuar.</p>`:'<p>Esta distribución contiene solo el motor WebGL. Three.js no está incluido.</p>';
 const block=`<section class="web-engine" aria-label="Motor gráfico"><p><strong>${current}</strong></p>${controls}<p id="engine-status" role="status" aria-live="polite"></p></section>`;
 if(!html.includes('<label for="graphics-quality">')||!html.includes('src="game.js"'))throw Error('HTML incompatible');
 if(!html.includes(RELEASE_LABEL+' · WebGL'))throw Error('Etiqueta de versión incompatible');
 return html.replace(RELEASE_LABEL+' · WebGL', RELEASE_LABEL+' · '+(three?'Three.js experimental':'WebGL')).replace('<label for="graphics-quality">',block+'<label for="graphics-quality">').replace('src="game.js"',`src="${three?'game-three.js':'game.js'}"`).replace('id="menu-graphics"','id="menu-graphics" title="Motor gráfico, resolución y FPS"');
}
export function assembleWeb({classic='dist',three=null,dest='dist-web'}={}){
 const target=resolve(dest);if(existsSync(target)&&(!lstatSync(target).isDirectory()||!existsSync(join(target,marker))))throw Error('Destino no reconocido; no se modificará: '+target);
 const stage=mkdtempSync(target+'.stage-');try{
  const base=filesAt(classic);for(const f of base)copy(classic,stage,f);
  const sourceSW=readFileSync(join(classic,'sw.js'),'utf8');const dual=!!three;
  if(dual){
   const meta=JSON.parse(readFileSync(join(three,'GRAPHICS-BUILD.json'),'utf8'));if(meta.three!=='0.180.0'||!meta.materialsSlice)throw Error('Se requiere la compilación Three.js de materiales');
   for(const f of filesAt(three)){if(['.dd-three-build','.nojekyll','sw.js','index.html'].includes(f))continue;if(f==='game.js'){copy(three,stage,f,'game-three.js');continue;}if(base.includes(f)){if(!readFileSync(join(classic,f)).equals(readFileSync(join(three,f))))throw Error('Módulos comunes incompatibles: '+f);continue;}copy(three,stage,f);}
   for(const f of ['game-three.js','renderer-three.mjs','three.module.min.js','three.core.min.js','GLTFLoader.js','THREE-LICENSE.txt','assets-3d/catalog.json'])if(!existsSync(join(stage,f)))throw Error('Falta '+f);
   writeFileSync(join(stage,'three.html'),htmlFor(readFileSync(join(classic,'index.html'),'utf8'),{three:true,dual:true}));
  }
  writeFileSync(join(stage,'index.html'),htmlFor(readFileSync(join(classic,'index.html'),'utf8'),{three:false,dual}));
  const css=join(stage,'release.css');writeFileSync(css,readFileSync(css,'utf8')+'\n.web-engine{border:1px solid #6b5940;padding:.6rem;margin-bottom:1rem;background:#1a2223}.web-engine p{margin:.35rem 0}.web-engine button{white-space:normal}\n');
  const inventory=filesAt(stage).filter(f=>!['sw.js','.nojekyll'].includes(f));const hash=createHash('sha256').update(sourceSW);for(const f of inventory)hash.update(f+'\0').update(readFileSync(join(stage,f)));const revision=hash.digest('hex').slice(0,20);
  const metadata={release:RELEASE,revision,modes:dual?['webgl','three-experimental']:['webgl'],default:'webgl',files:inventory.length,browserGateRequired:true};
  writeFileSync(join(stage,'WEB-BUILD.json'),JSON.stringify(metadata,null,2)+'\n');
  // One manifest, one cache; never cache the other site's content or return classic HTML for Three.
  const sw=sourceSW.replace(/const CACHE=PREFIX\+[^;]+;/,`const CACHE=PREFIX+'web-${revision}';`).replace(/const FILES=\[[^\n]+\];/,'const FILES='+JSON.stringify([...inventory,'WEB-BUILD.json'])+';');
  if(sw===sourceSW||!sw.includes('web-'+revision))throw Error('No se pudo actualizar el service worker');writeFileSync(join(stage,'sw.js'),sw);
  writeFileSync(join(stage,marker),'Dungeon Deep web build\n');
  let backup=null;if(existsSync(target)){backup=target+'.previous';if(existsSync(backup))throw Error('Retira la copia anterior antes de construir');renameSync(target,backup);}try{renameSync(stage,target);}catch(e){if(backup)renameSync(backup,target);throw e;}if(backup)rmSync(backup,{recursive:true});return metadata;
 }finally{if(existsSync(stage))rmSync(stage,{recursive:true});}
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const classicOnly=process.argv.includes('--classic-only');if(process.argv.slice(2).some(a=>a!=='--classic-only'))throw Error('Argumento no reconocido');
 execFileSync(process.execPath,['build-pages.mjs'],{stdio:'inherit'});
 if(!classicOnly)execFileSync(process.execPath,['build-three.mjs','--materials-slice','--strict'],{stdio:'inherit'});
 console.log('WEB:',assembleWeb({three:classicOnly?null:'dist-three'}));
}
