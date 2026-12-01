// GLB conversion of the game's original boss sculptures, with anatomy-specific rigs.
// Positions, normals and UVs are preserved; weights are generated from authored bone segments.
import {objects,compactCreatureRig} from './renderer.mjs';
import {TYPES} from './combat.mjs';
import {organicAnimation,ORGANIC_KEYS} from './organic-animation.mjs';
import {NIGHTMARE_IDS} from './boss-sculpt.mjs';
export const BOSS_MODEL_IDS=['abbot','saltking','rootmother','colossus','drownedking','scribe','fleshsaint','boss','eyeking','leviathan','glassqueen','astronomer'];
const PALETTE=[[.45,.42,.34],[.39,.42,.40],[.30,.30,.27],[.38,.22,.11],[.30,.32,.35],[.46,.30,.12],[.36,.16,.13],[1,.48,.12],[.61,.58,.47],[.23,.32,.16],[.19,.20,.27],[.12,.34,.40],[.56,.40,.22],[.42,.16,.23],[.25,.17,.37],[.24,.75,.49],[.57,.54,.43],[.38,.19,.16],[.36,.39,.42],[.43,.30,.16],[.15,.17,.18],[.28,.16,.08],[.14,.36,.38],[.9,.42,.08],[.13,.64,.42],[.09,.075,.14],[.30,.50,.58],[.45,.40,.29],[.29,.21,.25],[.14,.26,.34],[.35,.13,.12],[.36,.35,.29]];
const add=(a,b)=>a.map((n,i)=>n+b[i]),sub=(a,b)=>a.map((n,i)=>n-b[i]),mul=(a,n)=>a.map(v=>v*n),dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],length=a=>Math.hypot(...a),clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const transform=([x,y,z])=>[-z,y,x];
function rig(id,scale,compact=false){
 const narrow=compact?({colossus:.67,drownedking:.68,astronomer:.64}[id]??1):1,adjust=([x,y,z])=>[x*narrow,y,z*narrow];
 const bones=[],a=(name,parent,start,end,kind)=>{bones.push({name,parent,start:mul(transform(adjust(start)),scale),end:mul(transform(adjust(end)),scale),kind});return bones.length-1;};
 const root=a('Root',-1,[0,.12,0],[0,.44,0],'root');
 if(id==='leviathan'&&compact){
  const mid=a('Body',root,[-.10,.42,0],[.16,.71,0],'spine'),head=a('Head',mid,[.16,.71,0],[.34,.85,0],'head');const tail=a('TailBase',mid,[-.13,.53,0],[-.23,.77,0],'tail');a('TailTip',tail,[-.23,.77,0],[-.35,.90,0],'tail');a('Jaw',head,[.23,.59,0],[.42,.49,0],'jaw');
  for(const side of [-1,1])for(let i=0;i<5;i++){const x=-.27+i*.105,y=.39+i*.015,p=a('Fin'+side+'_'+i,mid,[x,y,side*.15],[x-.025,y-.07,side*.24],'limb');a('FinTip'+side+'_'+i,p,[x-.025,y-.07,side*.24],[x+.105,.075,side*.31],'tip');}
 }else if(id==='leviathan'){
  const mid=a('Body',root,[-.10,.42,0],[.31,.51,0],'spine'),head=a('Head',mid,[.31,.51,0],[.78,.60,0],'head');a('TailBase',mid,[-.25,.41,0],[-.50,.36,0],'tail');a('TailTip',3,[-.50,.36,0],[-.85,.30,0],'tail');a('Jaw',head,[.48,.46,0],[.82,.33,0],'jaw');
  for(const side of [-1,1])for(let i=0;i<5;i++){const x=-.48+i*.19,p=a('Fin'+side+'_'+i,mid,[x,.45,side*.24],[x-.03,.27,side*.53],'limb');a('FinTip'+side+'_'+i,p,[x-.03,.27,side*.53],[x+.25,.13,side*.84],'tip');}
 }else if(id==='rootmother'){
  const spine=a('Trunk',root,[0,.40,0],[0,1.04,0],'spine');a('Head',spine,[.10,1.05,0],[.13,1.47,0],'head');
  for(let i=0;i<6;i++){const t=i*Math.PI/3,c=Math.cos(t),s=Math.sin(t),p=a('RootBranch'+i,root,[c*.12,.22,s*.12],[c*.36,.12,s*.36],'limb');a('RootTip'+i,p,[c*.36,.12,s*.36],[c*.62,.08,s*.62],'tip');a('Canopy'+i,spine,[c*.21,.74,s*.21],[c*.30,1.40,s*.30],'canopy');}
 }else if(id==='boss'){
  const spine=a('Mass',root,[0,.45,0],[0,1.18,0],'spine');a('Maw',spine,[.25,1.01,0],[.42,1.01,0],'jaw');a('Crown',spine,[0,1.24,0],[0,1.53,0],'head');
  for(const side of [-1,1])for(let i=0;i<4;i++){const y=.40+i*.30,p=a('Tendril'+side+'_'+i,spine,[0,y,side*.26],[.08,y+.20,side*.48],'limb');a('TendrilTip'+side+'_'+i,p,[.08,y+.20,side*.48],[.15,y+.55,side*.54],'tip');}
 }else{
  const legged=['colossus','fleshsaint'].includes(id),spine=a('Spine',root,[0,.55,0],[0,1.11,0],'spine');const head=a('Head',spine,[0,1.17,0],[0,1.65,0],'head');a('Crown',head,[0,1.57,0],[0,1.95,0],'crown');
  for(const side of [-1,1]){const shoulder=a('UpperArm'+side,spine,[0,1.13,side*.31],[.10,.82,side*.39],'arm');const elbow=a('Forearm'+side,shoulder,[.10,.82,side*.39],[.25,.53,side*.40],'forearm');a('Hand'+side,elbow,[.25,.53,side*.40],[.38,.56,side*.40],'hand');const lower=a('Lower'+side,root,[0,.52,side*.16],[0,.26,side*.20],legged?'leg':'robe');a('Foot'+side,lower,[0,.26,side*.20],[.10,.05,side*.20],legged?'foot':'hem');}
  if(id==='astronomer')a('Orbits',spine,[-.27,1.33,0],[-.27,1.94,0],'orbit');
  if(id==='glassqueen')for(const side of [-1,1])a('CrystalWings'+side,spine,[-.10,1.05,side*.28],[-.30,1.77,side*.60],'wing');
 }
 return bones;
}
function distanceToBone(p,b){const d=sub(b.end,b.start),t=clamp(dot(sub(p,b.start),d)/Math.max(1e-8,dot(d,d)),0,1);return length(sub(p,add(b.start,mul(d,t))));}
function weights(p,bones){const d=bones.map((b,i)=>({i,d:distanceToBone(p,b)})).sort((a,b)=>a.d-b.d||a.i-b.i).slice(0,4);const scores=d.map(b=>1/(.045+b.d)**4),sum=scores.reduce((a,b)=>a+b,0);return {joints:d.map(b=>b.i),weights:scores.map(x=>x/sum)};}
function animation(id,bones,role){const cast=['rootmother','scribe','glassqueen','astronomer'].includes(id),crush=['abbot','colossus','fleshsaint'].includes(id),ring=['saltking','drownedking','eyeking','leviathan','boss'].includes(id);
 const duration={Idle:2.4,Walk:id==='colossus'?1.5:id==='leviathan'?.95:1.2,Attack:1.2,Recover:1,Hit:.32}[role],tracks=[];
 for(let i=1;i<bones.length;i++){const k=bones[i].kind,side=bones[i].start[0]<0?-1:1,alt=(i%2?1:-1),phase=i*.7;let axis=0,v=null;
 if(role==='Idle'){if(['spine','head','canopy','tail','orbit','wing','tip'].includes(k)){axis=k==='orbit'?2:1;v=[0,.035*alt,-.035*alt,0];}}
 if(role==='Walk'){if(['leg','foot','limb','tip','tail','arm','forearm','robe','hem','spine','canopy','head'].includes(k)){axis=['tail','limb','tip','canopy'].includes(k)?1:0;const amp=k==='leg'?.25:k==='foot'?.17:k==='robe'||k==='hem'?.025:k==='spine'||k==='head'?.04:.13;v=Array.from({length:5},(_,j)=>amp*Math.sin(j*Math.PI/2+phase));}}
 if(role==='Attack'){if(k==='spine'){axis=crush?0:1;v=crush?[0,.15,-.23,-.12,0]:[0,-.10,.16,.10,0];}else if(['arm','forearm','hand','limb','tip','canopy','jaw','head','wing','orbit','tail'].includes(k)){axis=cast||ring?2:0;let amp=k==='jaw'?.34:k==='head'?.10:k==='orbit'||k==='wing'?.20:k==='forearm'?.44:.65;if(cast||ring)amp*=side;v=[0,amp*.65,amp,-amp*.18,0];}}
 if(role==='Recover'&&['spine','arm','forearm','head','jaw','limb','tip','tail'].includes(k)){v=[-.09*alt,-.04*alt,.025*alt,0,0];}
 if(role==='Hit'&&['spine','head','jaw','arm','limb','tip'].includes(k)){v=[0,.14*alt,-.065*alt,.02*alt,0];}
 if(v){if(v.length===4)v=[v[0],v[1],v[2],v[2]*.5,v[3]];tracks.push({i,axis,v});}
 }return {duration,tracks};}
export function makeBossModel(id){if(!BOSS_MODEL_IDS.includes(id))throw Error('Unknown boss '+id);
 const scale=id==='colossus'?1.45:id==='scribe'?1.12:1.25,bones=rig(id,scale),raw=objects({time:0,objects:[{type:'b',kind:id,x:0,y:0,alive:true,facing:0,mode:'idle',hitFlash:0}]});
 return packAnatomy(id,bones,raw,animation);}
// Shared binary writer; existing boss output is kept byte-compatible.
export function packAnatomy(id,bones,raw,animate,generator='Dungeon Deep boss rig v1',skinName='Boss anatomy',samples=5){
 const j={asset:{version:'2.0',generator},scene:0,scenes:[{nodes:[0,1]}],nodes:[{name:'Geometry',mesh:0,skin:0}],meshes:[{primitives:[]}],materials:[],buffers:[{byteLength:0}],bufferViews:[],accessors:[],skins:[],animations:[]},blocks=[];
 for(const b of bones){j.nodes.push({name:b.name.replaceAll('-','L'),translation:b.parent<0?b.start:sub(b.start,bones[b.parent].start)});if(b.parent>=0)(j.nodes[b.parent+1].children??=[]).push(j.nodes.length-1);}
 const push=(data,type,component,count,min,max,target)=>{const i=j.bufferViews.length;j.bufferViews.push({buffer:0,byteOffset:j.buffers[0].byteLength,byteLength:data.byteLength,...(target?{target}:{})});j.buffers[0].byteLength+=(data.byteLength+3)&~3;blocks.push(data);j.accessors.push({bufferView:i,componentType:component,count,type,...(min?{min}:{}),...(max?{max}:{})});return j.accessors.length-1;};
 const groups=new Map();for(let i=0;i<raw.length;i+=27){const mat=raw[i+8];if(!groups.has(mat))groups.set(mat,{p:[],n:[],uv:[],j:[],w:[]});const g=groups.get(mat),p=[0,9,18].map(k=>transform(Array.from(raw.slice(i+k,i+k+3)))),n=[0,9,18].map(k=>transform(Array.from(raw.slice(i+k+3,i+k+6))));if(length(cross(sub(p[1],p[0]),sub(p[2],p[0])))<1e-8)continue;const order=dot(cross(sub(p[1],p[0]),sub(p[2],p[0])),add(add(n[0],n[1]),n[2]))<0?[0,2,1]:[0,1,2];for(const k of order){const w=weights(p[k],bones);g.p.push(...p[k]);g.n.push(...n[k]);g.uv.push(raw[i+k*9+6],raw[i+k*9+7]);g.j.push(...w.joints);g.w.push(...w.weights);}}
 for(const [mat,g] of groups){const count=g.p.length/3;if(!count)continue;const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];for(let i=0;i<g.p.length;i++){const k=i%3;lo[k]=Math.min(lo[k],g.p[i]);hi[k]=Math.max(hi[k],g.p[i]);}const material=j.materials.length,metal=[4,5,18,19,26].includes(mat),em=[7,15,23,24].includes(mat);j.materials.push({name:'DD_Surface_'+mat,pbrMetallicRoughness:{baseColorFactor:[...PALETTE[mat],1],metallicFactor:metal?.3:0,roughnessFactor:metal?.4:.8},...(em?{emissiveFactor:PALETTE[mat].map(x=>x*.7)}:{})});
 const attr={POSITION:push(new Float32Array(g.p),'VEC3',5126,count,lo,hi,34962),NORMAL:push(new Float32Array(g.n),'VEC3',5126,count,null,null,34962),TEXCOORD_0:push(new Float32Array(g.uv),'VEC2',5126,count,null,null,34962),JOINTS_0:push(new Uint8Array(g.j),'VEC4',5121,count,null,null,34962),WEIGHTS_0:push(new Float32Array(g.w),'VEC4',5126,count,null,null,34962)};j.meshes[0].primitives.push({attributes:attr,material,mode:4});}
 const matrices=new Float32Array(bones.length*16);for(let i=0;i<bones.length;i++){const p=i*16;matrices[p]=matrices[p+5]=matrices[p+10]=matrices[p+15]=1;for(let k=0;k<3;k++)matrices[p+12+k]=-bones[i].start[k];}j.skins.push({name:skinName,joints:bones.map((_,i)=>i+1),skeleton:1,inverseBindMatrices:push(matrices,'MAT4',5126,bones.length)});
 for(const role of ['Idle','Walk','Attack','Recover','Hit']){const {duration,tracks}=animate(id,bones,role),times=new Float32Array(samples===5?[0,duration*.25,duration*.5,duration*.75,duration]:Array.from({length:samples},(_,i)=>duration*i/(samples-1))),input=push(times,'SCALAR',5126,samples,[0],[times[samples-1]]),anim={name:role,channels:[],samplers:[]};for(const t of tracks){const out=new Float32Array(t.q?t.q.flat():t.v.flatMap(v=>{const q=[0,0,0,Math.cos(v/2)];q[t.axis]=Math.sin(v/2);return q;}));anim.channels.push({sampler:anim.samplers.length,target:{node:t.i+1,path:'rotation'}});anim.samplers.push({input,output:push(out,'VEC4',5126,samples),interpolation:'LINEAR'});}j.animations.push(anim);}
 const json=Uint8Array.from(JSON.stringify(j),c=>c.charCodeAt(0)),size=(json.length+3)&~3,bin=j.buffers[0].byteLength,out=new Uint8Array(28+size+bin),d=new DataView(out.buffer);d.setUint32(0,0x46546c67,true);d.setUint32(4,2,true);d.setUint32(8,out.length,true);d.setUint32(12,size,true);d.setUint32(16,0x4e4f534a,true);out.fill(32,20,20+size);out.set(json,20);d.setUint32(20+size,bin,true);d.setUint32(24+size,0x004e4942,true);let offset=28+size;for(const b of blocks){out.set(new Uint8Array(b.buffer,b.byteOffset,b.byteLength),offset);offset+=(b.byteLength+3)&~3;}return out;
}

// Archived GLBs remain reproducible through makeBossModel; distribution uses this new sculpture.
export function makeNightmareBoss(id){if(!NIGHTMARE_IDS.includes(id))throw Error('Unknown nightmare boss '+id);const scale=id==='colossus'?1.45:id==='scribe'?1.12:1.25,bones=compactCreatureRig(id,rig(id,scale,true)),raw=objects({time:0,objects:[{type:'b',kind:id,x:0,y:0,alive:true,facing:0,mode:'idle',hitFlash:0}]},()=>false,()=>null,true);let lo=Infinity,hi=-Infinity;for(let i=1;i<raw.length;i+=9){lo=Math.min(lo,raw[i]);hi=Math.max(hi,raw[i]);}return {bytes:packAnatomy(id,bones,raw,(id,bones,role)=>organicAnimation(id,bones,role,TYPES[id]),'Dungeon Deep Nightmare 7.7.4','Boss anatomy',ORGANIC_KEYS),height:hi-lo};}
