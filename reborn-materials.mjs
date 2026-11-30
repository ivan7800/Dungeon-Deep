import {AUTHORED_RGB} from './authored-materials.mjs';
// Reborn surface library: original deterministic 128px textures, packed in a padded atlas.
export const TILE=256,COLS=8,ROWS=4,ATLAS_WIDTH=TILE*COLS,ATLAS_HEIGHT=TILE*ROWS;
export const SURFACES=['Limestone','Flagstone','Vault','Oak','Forged iron','Carved brass','Dried flesh','Fire','Saltstone','Root bark','Obsidian','Water','Parchment','Living flesh','Abyss rock','Bioluminescence','Bone','Skin','Armor steel','Bronze','Woven charcoal','Leather','Wet scales','Amber eye','Jade eye','Black velvet','Crystal','Pale cloth','Chitin','Blue cloth','Red cloth','Carved stone'];
const palette=[[98,96,86],[102,108,105],[89,89,82],[112,75,43],[85,94,101],[135,105,56],[107,62,55],[255,166,63],[114,116,103],[73,89,57],[71,74,89],[48,94,105],[156,125,79],[125,60,74],[75,62,100],[104,226,175],[151,145,124],[123,72,65],[100,112,119],[99,81,56],[55,60,62],[92,62,44],[51,98,99],[255,171,45],[75,197,158],[35,32,49],[117,160,169],[135,127,107],[82,61,72],[49,74,89],[105,51,48],[101,99,87]];
const mix=(a,b,t)=>a+(b-a)*t, smooth=x=>x*x*(3-2*x), fract=x=>x-Math.floor(x);
function rnd(x,y,k){let n=Math.imul(x+123,374761393)^Math.imul(y+71,668265263)^Math.imul(k+37,1274126177);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;}
function noise(x,y,k){let X=Math.floor(x),Y=Math.floor(y),a=smooth(fract(x)),b=smooth(fract(y));return mix(mix(rnd(X,Y,k),rnd(X+1,Y,k),a),mix(rnd(X,Y+1,k),rnd(X+1,Y+1,k),a),b);}
export function surfacePixel(k,x,y){const X=x/128,Y=y/128;let f=.80+.30*noise(x/26,y/26,k)+.18*noise(x/8,y/8,k)+.09*(rnd(x,y,k)-.5),a=1;
 if([0,1,2,8].includes(k)){const rows=k===0?4:k===8?3:2,cols=k===0?2:2,yy=Y*rows,row=Math.floor(yy),xx=X*cols+(k===0?row*.5:0),bx=fract(xx),by=fract(yy),edge=Math.min(bx,1-bx,by,1-by),damage=(noise(x/8,y/8,k)-.5)*.045;const e=edge+damage;a=e<.018?.43:e<.052?mix(.55,1.1,(e-.018)/.034):1;f*=.79+.31*rnd(Math.floor(xx),row,k+60);if(Math.abs(Math.sin(X*22+Y*14+noise(x/15,y/15,k)*4))<.055&&noise(x/30,y/30,k)>.64)f*=.62;}
 if(k===3||k===9){let grain=Math.sin(x*.45+4*noise(x/19,y/49,k)+Math.sin(y*.027)*2);f*=.80+.20*grain+.12*Math.sin(x*1.3+noise(x/6,y/24,k)*2);if(k===3&&x%32<2)a=.53;}
 if([4,5,18,19].includes(k)){f*=.85+.22*noise(x/12,y/34,k)+.055*Math.sin(y*1.7+x*.07);if(rnd(x,y,k)>.985)a=.63;}
 if([6,13,17,28].includes(k)){let veins=Math.abs(Math.sin(x*.075+y*.054+4*noise(x/23,y/20,k)));f*=veins<.11?.57:veins<.19?1.12:1;}
 if(k===10||k===14||k===26){f*=.65+.65*noise(x/32,y/22,k);if(Math.abs(Math.sin(x*.12+y*.17+noise(x/16,y/24,k)*2))<.045)f*=1.45;}
 if(k===11)f*=.86+.25*Math.sin(y*.13+2*noise(x/21,y/19,k));
 if([20,25,27,29,30].includes(k)){f*=.93+.065*Math.sin(x*2.7)*Math.sin(y*2.3);f*=.83+.28*Math.sin(X*12*Math.PI)**2;}
 if(k===21)f*=.82+.24*noise(x/4,y/7,k);
 if(k===22){const row=Math.floor(y/10),u=fract(x/14+row*.5)-.5,v=fract(y/10);f*=.66+.48*Math.sin(Math.PI*v)*Math.sqrt(Math.max(0,1-u*u*4));}
 if(k===16)f*=.82+.24*noise(x/13,y/26,k);
 if(k===23||k===24)f=.94+.04*noise(x/20,y/20,k);
 if(k===7||k===15)f=.93+.10*Math.sin(x*.18+y*.2);
 return palette[k].map((c,i)=>Math.max(0,Math.min(255,Math.round(c*f*a+(noise(x/11,y/13,k+10)-.5)*(i===2?9:13)))));}
let cached;export function atlasRGBA(){if(cached)return cached;cached=new Uint8Array(ATLAS_WIDTH*ATLAS_HEIGHT*4);for(let k=0;k<SURFACES.length;k++)for(let y=0;y<TILE;y++)for(let x=0;x<TILE;x++){const i=((Math.floor(k/COLS)*TILE+y)*ATLAS_WIDTH+k%COLS*TILE+x)*4;cached.set([...surfacePixel(k,x/2,y/2),255],i);}for(const [id,encoded] of Object.entries(AUTHORED_RGB)){const k=Number(id),raw=atob(encoded);if(raw.length!==TILE*TILE*3)throw Error("Material original de tamaño inválido");for(let y=0;y<TILE;y++)for(let x=0;x<TILE;x++){const i=((Math.floor(k/COLS)*TILE+y)*ATLAS_WIDTH+k%COLS*TILE+x)*4,j=(y*TILE+x)*3;cached[i]=raw.charCodeAt(j);cached[i+1]=raw.charCodeAt(j+1);cached[i+2]=raw.charCodeAt(j+2);}}return cached;}
// Mapping distinguishes creature materials from architecture; never reuse masonry on faces or armor.
export function creatureSurface(m,kind){if(m===7)return 23;if(m===15)return kind==='glassqueen'?26:24;return ({0:16,1:16,2:20,3:21,4:18,5:19,6:17,8:16,9:28,10:26,11:22,12:27,13:17,14:25})[m]??m;}
