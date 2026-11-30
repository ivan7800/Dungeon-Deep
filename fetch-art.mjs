// Download only the three selected Poly Haven CC0 materials. No network at runtime.
import {readFile,writeFile,mkdir,mkdtemp,rename,rm,lstat} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {validateCatalog} from './asset-contract.mjs';
export const MATERIALS=[
 {id:'0',slug:'stone_brick_wall_001',author:'Dimitrios Savva (photography), Rico Cilliers (processing)'},
 {id:'1',slug:'cobblestone_floor_001',author:'Rob Tuytel'},
 {id:'2',slug:'medieval_wall_02',author:'Rob Tuytel'},
];
const MAPS={color:'diff',normal:'nor_gl',roughness:'rough'};
const digest=(alg,b)=>createHash(alg).update(b).digest('hex');
export function assetURL(value,slug){const u=new URL(value);if(u.protocol!=='https:'||u.hostname!=='dl.polyhaven.org'||u.port||u.username||u.password||u.search||u.hash||!u.pathname.startsWith('/file/ph-assets/Textures/jpg/')||!u.pathname.split('/').includes(slug)||!u.pathname.endsWith('.jpg'))throw Error('URL de recurso no admitida');return u.href;}
export function selectMaps(meta,slug,res='2k'){
 if(!['1k','2k'].includes(res))throw Error('Resolución permitida: 1k o 2k');
 return Object.fromEntries(Object.entries(MAPS).map(([key,type])=>{const entry=meta?.[type]?.[res]?.jpg;if(!entry||!Number.isInteger(entry.size)||entry.size<=0||entry.size>24*1024*1024||!/^([a-fA-F0-9]{32})$/.test(entry.md5??''))throw Error('Metadatos incompletos: '+slug+'/'+type);return [key,{url:assetURL(entry.url,slug),size:entry.size,md5:entry.md5.toLowerCase(),name:`ph-${slug}-${type}-${res}.jpg`}];}));
}
export function verifyBytes(bytes,entry){if(bytes.length!==entry.size||digest('md5',bytes)!==entry.md5||bytes[0]!==255||bytes[1]!==216||bytes.at(-2)!==255||bytes.at(-1)!==217)throw Error('JPEG o checksum inválido: '+entry.name);return digest('sha256',bytes);}
async function boundedFetch(url,max,fetcher){const response=await fetcher(url,{redirect:'error',signal:AbortSignal.timeout(90000),headers:{'User-Agent':'DungeonDeep-ArtPipeline/5.1 (local asset preparation)'}});if(!response.ok)throw Error('HTTP '+response.status+' '+url);const len=Number(response.headers.get('content-length'));if(len>max)throw Error('Descarga superior al límite');const reader=response.body.getReader(),chunks=[];let total=0;try{for(;;){const {done,value}=await reader.read();if(done)break;total+=value.length;if(total>max)throw Error('Descarga superior al límite');chunks.push(Buffer.from(value));}}finally{await reader.cancel();}return Buffer.concat(chunks,total);}
async function exists(p){try{await lstat(p);return true;}catch(e){if(e.code==='ENOENT')return false;throw e;}}
export async function acquire({directory=resolve('assets-3d'),resolution='2k',fetcher=fetch,log=console.log}={}){
 await mkdir(directory,{recursive:true});const catalogPath=join(directory,'catalog.json');const oldText=await readFile(catalogPath,'utf8'),old=JSON.parse(oldText);validateCatalog(old);const catalog=structuredClone(old),report={schema:1,resolution,files:[]};const lock=join(directory,'.art-install-lock');await mkdir(lock);let stage;const created=[];const receiptPath=join(directory,'POLYHAVEN-RECEIPT.json');let previousReceipt=null,receiptCommitted=false;

 try{stage=await mkdtemp(join(directory,'.art-stage-'));if(await exists(receiptPath)){if(!(await lstat(receiptPath)).isFile())throw Error('Recibo no regular');previousReceipt=await readFile(receiptPath);}for(const a of MATERIALS){const source='https://polyhaven.com/a/'+a.slug;const meta=JSON.parse(await boundedFetch('https://api.polyhaven.com/files/'+a.slug,2*1024*1024,fetcher));const maps=selectMaps(meta,a.slug,resolution),entry={author:a.author,license:'CC0-1.0',source};for(const [key,file] of Object.entries(maps)){const path=join(directory,file.name);let bytes;if(await exists(path)){if(!(await lstat(path)).isFile())throw Error('No es archivo regular: '+path);bytes=await readFile(path);}else{log('Descargando '+file.name);bytes=await boundedFetch(file.url,file.size,fetcher);await writeFile(join(stage,file.name),bytes,{flag:'wx'});}const sha256=verifyBytes(bytes,file);entry[key]=file.name;report.files.push({file:file.name,source,url:file.url,author:a.author,license:'CC0-1.0',bytes:bytes.length,sha256,md5:file.md5});}if(catalog.surfaces[a.id]&&JSON.stringify(catalog.surfaces[a.id])!==JSON.stringify(entry))throw Error('La ranura '+a.id+' ya contiene otro material; no se sobrescribe.');catalog.surfaces[a.id]=entry;}
 validateCatalog(catalog);await writeFile(join(stage,'catalog.json'),JSON.stringify(catalog,null,2)+'\n');await writeFile(join(stage,'POLYHAVEN-RECEIPT.json'),JSON.stringify(report,null,2)+'\n');for(const f of report.files){const dst=join(directory,f.file);if(!(await exists(dst))){await rename(join(stage,f.file),dst);created.push(dst);}}if(await readFile(catalogPath,'utf8')!==oldText)throw Error('El catálogo cambió durante la instalación. Reintenta.');await rename(join(stage,'POLYHAVEN-RECEIPT.json'),receiptPath);receiptCommitted=true;await rename(join(stage,'catalog.json'),catalogPath);log('Instalados '+report.files.length+' mapas PBR.');return report;
 }catch(e){for(const p of created)await rm(p,{force:true});if(receiptCommitted){if(previousReceipt)await writeFile(receiptPath,previousReceipt);else await rm(receiptPath,{force:true});}throw e;}finally{if(stage)await rm(stage,{recursive:true,force:true});await rm(lock,{recursive:true,force:true});}
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){try{await acquire({resolution:process.argv.includes('--1k')?'1k':'2k'});}catch(e){console.error('No se pudo preparar el arte:',e.message,e.cause?.code??'');process.exitCode=1;}}
