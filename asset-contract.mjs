import {TYPES} from './combat.mjs';
import {WEAPONS} from './arsenal.mjs';
import {SURFACES} from './reborn-materials.mjs';
export const REQUIRED={creatures:Object.keys(TYPES),weapons:WEAPONS.map((_,i)=>String(i)),surfaces:SURFACES.map((_,i)=>String(i))};
const fileOK=(v,ext)=>typeof v==='string'&&new RegExp(`^[a-zA-Z0-9][a-zA-Z0-9_-]*\\.(${ext})$`).test(v);
const vector=v=>Array.isArray(v)&&v.length===3&&v.every(n=>Number.isFinite(n)&&Math.abs(n)<=20);
const text=v=>typeof v==='string'&&v.trim().length>0&&v.length<=1000;
export function validateCatalog(c,{strict=false}={}){
 if(!c||typeof c!=='object'||Array.isArray(c)||c.schema!==1)throw Error('Catálogo: schema 1 requerido');
 const files=new Set(),missing=[];
 for(const category of Object.keys(REQUIRED)){
  const entries=c[category];if(!entries||typeof entries!=='object'||Array.isArray(entries))throw Error('Catálogo: falta '+category);
  for(const [id,a] of Object.entries(entries)){
   if(!REQUIRED[category].includes(id)||!a||!text(a.author)||!text(a.license)||!text(a.source))throw Error('ID o procedencia inválida: '+category+'/'+id);
   if(category==='surfaces'){
    for(const k of ['color','normal','roughness']){if(!fileOK(a[k],'png|jpg|webp'))throw Error('Mapa PBR inválido: '+id+'/'+k);files.add(a[k]);}
    if(a.metalnessMap!==undefined){if(!fileOK(a.metalnessMap,'png|jpg|webp'))throw Error('Mapa metálico inválido');files.add(a.metalnessMap);}
   }else{
    if(!fileOK(a.file,'glb'))throw Error('GLB inválido: '+id);files.add(a.file);
    if(category==='creatures'){
     if(!Number.isFinite(a.height)||a.height<.3||a.height>3.5||!Number.isFinite(a.yaw??0)||Math.abs(a.yaw??0)>Math.PI*2)throw Error('Escala/orientación inválida: '+id);
     if(a.preserveOrigin!==undefined&&typeof a.preserveOrigin!=='boolean')throw Error('Origen de modelo inválido: '+id);
     if(a.clips!==undefined&&(!a.clips||typeof a.clips!=='object'||Array.isArray(a.clips)||Object.entries(a.clips).some(([k,v])=>!['idle','walk','attack','recover','hit'].includes(k)||!text(v))))throw Error('Clips inválidos: '+id);
     if(strict&&(!a.clips?.idle||!a.clips?.walk||!a.clips?.attack))throw Error('Faltan clips obligatorios: '+id);
    }else if(!vector(a.position)||!vector(a.rotation)||!Number.isFinite(a.scale)||a.scale<=0||a.scale>10)throw Error('Transformación de arma inválida: '+id);
   }
  }
  for(const id of REQUIRED[category])if(!Object.hasOwn(entries,id))missing.push(category+'/'+id);
 }
 if(strict&&missing.length)throw Error('Catálogo incompleto: '+missing.join(', '));
 return {files:[...files].sort(),missing};
}
// Check GLB framing, embedded resources and unsupported required codecs before distribution.
export function inspectGLB(bytes){
 const b=new Uint8Array(bytes.buffer,bytes.byteOffset,bytes.byteLength),d=new DataView(b.buffer,b.byteOffset,b.byteLength);
 if(b.length<20||d.getUint32(0,true)!==0x46546c67||d.getUint32(4,true)!==2||d.getUint32(8,true)!==b.length)throw Error('Cabecera GLB inválida');
 const len=d.getUint32(12,true);if(len<2||len%4||20+len>b.length||d.getUint32(16,true)!==0x4e4f534a)throw Error('JSON GLB inválido');
 const j=JSON.parse(new TextDecoder().decode(b.subarray(20,20+len)).trim());
 let bin=0,offset=20+len;if(offset<b.length){if(offset+8>b.length||d.getUint32(offset+4,true)!==0x004e4942)throw Error('BIN GLB inválido');bin=d.getUint32(offset,true);if(bin%4||offset+8+bin!==b.length)throw Error('Longitud BIN inválida');}
 if(j.asset?.version!=='2.0'||!j.meshes?.length||!j.scenes?.length)throw Error('GLB sin escena/malla');
 for(const b of j.buffers??[])if(b.uri!==undefined||!Number.isInteger(b.byteLength)||b.byteLength<0||b.byteLength>bin)throw Error('Buffer externo o inválido');
 for(const im of j.images??[])if(im.uri!==undefined||!Number.isInteger(im.bufferView)||!['image/png','image/jpeg','image/webp'].includes(im.mimeType))throw Error('Imagen externa o inválida');
 if((j.extensionsRequired??[]).some(e=>['KHR_draco_mesh_compression','KHR_texture_basisu','EXT_meshopt_compression'].includes(e)))throw Error('Códec no incluido');
 return j;
}
