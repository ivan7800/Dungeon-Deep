// Build-only original procedural PBR maps. No network, external assets or runtime dependency.
import {deflateSync} from 'node:zlib';
import {SURFACES,TILE,surfaceFields,proceduralMaps} from './reborn-materials.mjs';
const roles=['color','normal','roughness'];
const crcTable=Uint32Array.from({length:256},(_,i)=>{let c=i;for(let j=0;j<8;j++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0;});
export function crc32(bytes){let c=0xffffffff;for(const b of bytes)c=crcTable[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0;}
function chunk(type,data){const b=Buffer.alloc(data.length+12);b.writeUInt32BE(data.length);b.write(type,4,4,'ascii');b.set(data,8);b.writeUInt32BE(crc32(b.subarray(4,8+data.length)),8+data.length);return b;}
export function encodeRGBPNG(rgb,size){if(!Number.isInteger(size)||size<4||size>1024||rgb.length!==size*size*3)throw Error('Invalid PNG dimensions');
 const header=Buffer.alloc(13);header.writeUInt32BE(size,0);header.writeUInt32BE(size,4);header[8]=8;header[9]=2;
 const stride=size*3,scan=Buffer.alloc((stride+1)*size);
 for(let y=0;y<size;y++){const p=y*(stride+1);scan[p]=1;for(let x=0;x<stride;x++){const i=y*stride+x;scan[p+1+x]=(rgb[i]-(x>=3?rgb[i-3]:0))&255;}}
 return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',header),chunk('IDAT',deflateSync(scan,{level:6})),chunk('IEND',Buffer.alloc(0))]);
}
export function materialRaster(id,size=TILE){if(!Number.isInteger(id)||id<0||id>=SURFACES.length||!Number.isInteger(size)||size<4||size>1024)throw Error('Invalid material');
 const color=new Uint8Array(size*size*3),normal=new Uint8Array(color.length),roughness=new Uint8Array(color.length),p=proceduralMaps(id,size);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){const i=y*size+x;color.set(surfaceFields(id,x/size,y/size).color,i*3);normal.set(p.normal.subarray(i*4,i*4+3),i*3);roughness.set(p.roughness.subarray(i*4,i*4+3),i*3);}
 return {color,normal,roughness};
}
export function completeMaterials(source,size=TILE){
 const catalog=structuredClone(source),generated=new Map();
 for(let id=0;id<SURFACES.length;id++){if(Object.hasOwn(catalog.surfaces,id))continue;
  const raster=materialRaster(id,size),entry={author:'Dungeon Deep procedural surface library',license:'Original generated for this project; use subject to applicable rights',source:'reborn-materials.mjs / bake-materials.mjs; computed color, height-derived normal and roughness; not scanned'};
  for(const role of roles){const f='dd-procedural-'+id+'-'+role+'.png';if(generated.has(f)||Object.values(catalog.surfaces).some(a=>roles.some(r=>a[r]===f)))throw Error('Material filename collision: '+f);generated.set(f,encodeRGBPNG(raster[role],size));entry[role]=f;}
  catalog.surfaces[id]=entry;
 }return {catalog,generated};
}
