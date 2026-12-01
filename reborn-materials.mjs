import {AUTHORED_RGB} from './authored-materials.mjs';
// Reborn surface library: original deterministic 128px textures, packed in a padded atlas.
export const TILE=256,COLS=8,ROWS=4,ATLAS_WIDTH=TILE*COLS,ATLAS_HEIGHT=TILE*ROWS;
export const SURFACES=['Limestone','Flagstone','Vault','Oak','Forged iron','Carved brass','Dried flesh','Fire','Saltstone','Root bark','Obsidian','Water','Parchment','Living flesh','Abyss rock','Bioluminescence','Bone','Skin','Armor steel','Bronze','Woven charcoal','Leather','Wet scales','Amber eye','Jade eye','Black velvet','Crystal','Pale cloth','Chitin','Blue cloth','Red cloth','Carved stone'];
const palette=[[98,96,86],[102,108,105],[89,89,82],[112,75,43],[85,94,101],[135,105,56],[107,62,55],[255,166,63],[114,116,103],[73,89,57],[71,74,89],[48,94,105],[156,125,79],[125,60,74],[75,62,100],[104,226,175],[151,145,124],[123,72,65],[100,112,119],[99,81,56],[55,60,62],[92,62,44],[51,98,99],[255,171,45],[75,197,158],[35,32,49],[117,160,169],[135,127,107],[82,61,72],[49,74,89],[105,51,48],[101,99,87]];
const mix=(a,b,t)=>a+(b-a)*t, smooth=x=>x*x*(3-2*x), fract=x=>x-Math.floor(x);
function rnd(x,y,k){let n=Math.imul(x+123,374761393)^Math.imul(y+71,668265263)^Math.imul(k+37,1274126177);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;}
// Periodic, independently specified colour, height and roughness fields.
// A procedural material is not a scanned or separately painted catalog asset.
const ROUGH=[.82,.83,.88,.69,.38,.42,.76,.95,.87,.79,.60,.24,.89,.55,.72,.68,.80,.62,.34,.45,.91,.72,.45,.30,.32,.94,.29,.88,.64,.91,.91,.82];
const wrap=(v,n)=>((v%n)+n)%n;
function periodic(u,v,nx,ny,k){const x=u*nx,y=v*ny,i=Math.floor(x),j=Math.floor(y),a=smooth(fract(x)),b=smooth(fract(y)),R=(x,y)=>rnd(wrap(x,nx),wrap(y,ny),k);return mix(mix(R(i,j),R(i+1,j),a),mix(R(i,j+1),R(i+1,j+1),a),b);}
const unit=v=>Math.max(0,Math.min(1,v));
export function surfaceFields(k,u,v){u=fract(u);v=fract(v);const N=(x,y,s=0)=>periodic(u,v,x,y,k+s),large=N(4,4),grain=N(64,64,3),detail=N(16,16,7);let f=.80+.25*large+.15*detail+.10*(grain-.5),h=.5+.09*(detail-.5),r=ROUGH[k]+.10*(large-.5),accent=[0,0,0];
 const edge=(x,y)=>Math.min(fract(x),1-fract(x),fract(y),1-fract(y));
 if([0,1,2,8,31].includes(k)){const rows=k===0?4:k===8?4:2,yy=v*rows,xx=u*2+(k===0?Math.floor(yy)*.5:0),e=edge(xx,yy)+.02*(detail-.5);const bevel=unit((e-.013)/.053);h=.20+.58*bevel+.05*(grain-.5);f*=.44+.56*bevel;const mineral=N(8,8,14);if(k===8){f+=.16*mineral;accent=[6,5,-3];}if(k===31){const incise=Math.abs(Math.sin(2*Math.PI*(u*4+v*2)));h-=.10*(incise<.12);f-=.17*(incise<.12);}}
 else if(k===3||k===9){const streak=Math.sin(2*Math.PI*(u*17+N(3,5,11)*.65));const groove=unit((streak+.65)*2);h=.35+.26*groove+.08*(grain-.5);f*=.76+.30*groove;r+=.06*(1-groove);}
 else if([4,5,18,19].includes(k)){const scratch=N(48,5,23),patina=unit((large-.55)*4);h=.56+.035*(scratch-.5)-.08*patina;f*=.91+.14*scratch-.22*patina;r+=.30*patina;if(k===18||k===19){const pit=unit((grain-.71)*3.4),line=1-unit(Math.abs(Math.sin(2*Math.PI*(u*29+v*3+N(4,4,36)*.38)))/.15);h-=.10*pit+.025*line;f*=1-.20*pit+.09*line;r+=.12*pit;}accent=k===5||k===19?[-15*patina,12*patina,5*patina]:[8*patina,-4*patina,-8*patina];}
 else if([6,13].includes(k)){const vein=Math.abs(Math.sin(2*Math.PI*(u*3+v*2+N(5,5,12)*.48)));const ridge=1-unit(vein/.25);h=.42+.17*ridge+.09*(detail-.5);f*=1-.24*ridge;r-=.15*ridge;accent=[12*ridge,-7*ridge,-4*ridge];}
 else if([10,14].includes(k)){const vein=1-unit(Math.abs(Math.sin(2*Math.PI*(u*3-v*2+N(4,4,19)*.65)))/.16);h=.40+.18*detail+.07*vein;f*=.74+.34*detail+.25*vein;r-=.16*vein;accent=[5*vein,9*vein,14*vein];}
 else if(k===11){const wave=Math.sin(2*Math.PI*(v*6+u*2+N(4,4,13)*.45));h=.5+.07*wave;f*=.95+.10*wave;r=.19+.07*detail;}
 else if([20,27,29,30].includes(k)){const warp=Math.sin(2*Math.PI*u*64),weft=Math.sin(2*Math.PI*v*64);h=.48+.045*warp*weft;f*=.96+.08*warp*weft;r+=.04*weft;}
 else if(k===21){h=.45+.11*detail+.07*grain;f*=.88+.20*detail;}
 else if(k===22){const row=Math.floor(v*12),x=fract(u*10+row*.5)-.5,y=fract(v*12);const scale=Math.sin(Math.PI*y)*Math.sqrt(Math.max(0,1-4*x*x));h=.27+.43*scale+.035*(grain-.5);f*=.64+.47*scale;r-=.20*scale;accent=[-3*scale,8*scale,9*scale];}
 else if(k===12){const fiber=N(3,48,31);h=.46+.035*(fiber-.5);f*=.87+.22*fiber;}
 else if(k===16){const pores=unit((grain-.68)*3.1),fissure=1-unit(Math.abs(Math.sin(2*Math.PI*(u*5+v*2+N(5,5,21)*.7)))/.095);h=.56-.19*pores-.14*fissure+.065*(detail-.5);f*=.88+.20*detail-.22*pores-.23*fissure;r+=.09*pores;accent=[6*large,3*large,-5*large];}
 else if(k===17){const vein=1-unit(Math.abs(Math.sin(2*Math.PI*(u*3+v*2+N(5,7,12)*.62)))/.16),pore=unit((grain-.73)*3.7);h=.48+.08*vein-.09*pore+.06*(detail-.5);f*=.89+.19*large-.21*vein-.12*pore;r-=.23*vein;accent=[15*vein,-9*vein,-4*vein];}
 else if(k===28){const row=Math.floor(v*8),x=fract(u*9+(row%2)*.5)-.5,y=fract(v*8),seam=Math.min(y,1-y,.5-Math.abs(x)),bevel=smooth(unit(seam/.15)),rib=.5+.5*Math.cos(2*Math.PI*(u*18+v*8));h=.28+.38*bevel+.05*rib;f*=.66+.38*bevel+.12*rib;r-=.23*bevel;accent=[6*bevel,-1*bevel,8*bevel];}
 else if(k===26){const fracture=1-unit(Math.abs(Math.sin(2*Math.PI*(u*4-v*3+N(7,7,19)*.70)))/.12),facet=unit((N(6,6,47)-.25)*1.9);h=.40+.18*facet-.12*fracture;f*=.78+.38*facet+.25*fracture;r=.18+.18*facet+.17*fracture;accent=[7*fracture,15*fracture,19*fracture];}
 else if(k===25){const fold=.5+.5*Math.sin(2*Math.PI*(u*7+N(3,5,42)*.5)),nap=N(48,64,43);h=.42+.14*fold+.035*(nap-.5);f*=.71+.44*fold+.11*nap;r=.91+.05*nap;}
 else if([7,15,23,24].includes(k)){h=.5+.018*(detail-.5);f*=.95+.08*detail;}
 return {color:palette[k].map((c,i)=>Math.round(Math.max(0,Math.min(255,c*f+accent[i])))),height:unit(h),roughness:Math.max(.12,Math.min(.98,r))};}
export function surfacePixel(k,x,y){return surfaceFields(k,x/128,y/128).color;}
export function proceduralMaps(id,size=TILE){if(!Number.isInteger(id)||id<0||id>=SURFACES.length||!Number.isInteger(size)||size<4||size>1024)throw Error('Superficie inválida');const height=new Float32Array(size*size),normal=new Uint8Array(size*size*4),roughness=new Uint8Array(normal.length);for(let y=0;y<size;y++)for(let x=0;x<size;x++){const i=y*size+x,p=surfaceFields(id,x/size,y/size),r=Math.round(p.roughness*255);height[i]=p.height;roughness.set([r,r,r,255],i*4);}const H=(x,y)=>height[wrap(y,size)*size+wrap(x,size)];for(let y=0;y<size;y++)for(let x=0;x<size;x++){const dx=(H(x-1,y)-H(x+1,y))*2,dy=(H(x,y-1)-H(x,y+1))*2,n=Math.hypot(dx,dy,1);normal.set([Math.round(127.5*(1+dx/n)),Math.round(127.5*(1+dy/n)),Math.round(127.5*(1+1/n)),255],(y*size+x)*4);}return {normal,roughness};}
let cached;export function atlasRGBA(){if(cached)return cached;cached=new Uint8Array(ATLAS_WIDTH*ATLAS_HEIGHT*4);for(let k=0;k<SURFACES.length;k++)for(let y=0;y<TILE;y++)for(let x=0;x<TILE;x++){const i=((Math.floor(k/COLS)*TILE+y)*ATLAS_WIDTH+k%COLS*TILE+x)*4;cached.set([...surfacePixel(k,x/2,y/2),255],i);}for(const [id,encoded] of Object.entries(AUTHORED_RGB)){const k=Number(id),raw=atob(encoded);if(raw.length!==TILE*TILE*3)throw Error("Material original de tamaño inválido");for(let y=0;y<TILE;y++)for(let x=0;x<TILE;x++){const i=((Math.floor(k/COLS)*TILE+y)*ATLAS_WIDTH+k%COLS*TILE+x)*4,j=(y*TILE+x)*3;cached[i]=raw.charCodeAt(j);cached[i+1]=raw.charCodeAt(j+1);cached[i+2]=raw.charCodeAt(j+2);}}return cached;}
// Mapping distinguishes creature materials from architecture; never reuse masonry on faces or armor.
export function creatureSurface(m,kind){if(m===7)return 23;if(m===15)return kind==='glassqueen'?26:24;return ({0:16,1:16,2:20,3:21,4:18,5:19,6:17,8:16,9:28,10:26,11:22,12:27,13:17,14:25})[m]??m;}

// New sculptures already use the full atlas. Preserve the legacy mapping for archived GLBs.
export function sculptSurface(m){return Number.isInteger(m)&&m>=0&&m<SURFACES.length?m:16;}
