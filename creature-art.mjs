// Original normal-enemy sculptures converted from shared WebGL geometry.
import {objects,compactCreatureRig} from './renderer.mjs';
import {organicAnimation,ORGANIC_KEYS} from './organic-animation.mjs';
import {AUTHENTIC_IDS} from './enemy-sculpt.mjs';
import {packAnatomy} from './boss-art.mjs';
import {TYPES} from './combat.mjs';
export const CREATURE_MODEL_IDS=['stalker','brute','whisperer','eyehound','bellkeeper','reefwalker','eel','drownedoracle','shellback','shardling','prism','ossuary','clockhand','starlarva','astrologer','orbitguard','eclipse'];
const QUAD=new Set(['stalker','eyehound','shellback']),SERPENT=new Set(['eel','starlarva']),RADIAL=new Set(['shardling','prism']),ROBE=new Set(['whisperer','bellkeeper','drownedoracle','astrologer','eclipse']);
export function anatomy(id){
 const scale=id==='stalker'?.86:id==='brute'?1.18:1,bones=[];
 const a=(name,parent,start,end,kind)=>{const convert=([x,y,z])=>[-z*scale,y*scale,x*scale];bones.push({name,parent,start:convert(start),end:convert(end),kind});return bones.length-1;};
 const root=a('Root',-1,[0,.12,0],[0,.36,0],'root');
 if(QUAD.has(id)){
  const shell=id==='shellback',body=a('Body',root,[-.28,.45,0],[.28,.55,0],'spine'),head=a('Head',body,[.28,.51,0],[.59,.66,0],'head');a('Jaw',head,[.39,.47,0],[.66,.43,0],'jaw');
  const xs=shell?[-.32,-.03,.26]:[-.23,.29];for(const side of [-1,1])for(let n=0;n<xs.length;n++){const x=xs[n],p=a('Leg'+side+'_'+n,body,[x,.42,side*.17],[x-.08,.22,side*(shell?.46:.30)],'leg');a('Foot'+side+'_'+n,p,[x-.08,.22,side*(shell?.46:.30)],[x+.08,.06,side*(shell?.53:.31)],'foot');}
  a('Back',body,[-.30,.65,0],[.12,.85,0],'crown');
 }else if(SERPENT.has(id)){
  let parent=root;const segments=[];for(let i=0;i<6;i++){const x=.32-i*.15,y=.34-i*.028;parent=a('Segment'+i,parent,[x,y,0],[x-.14,y-.03,0],i===0?'spine':'tail');segments.push(parent);if(id==='starlarva')for(const side of [-1,1])a('Leg'+side+'_'+i,parent,[x,y,side*.10],[x,.06,side*.29],'limb');}
  const head=a('Head',segments[0],[.34,.38,0],[.64,.49,0],'head');a('Jaw',head,[.43,.34,0],[.65,.32,0],'jaw');
  if(id==='eel')for(let i=0;i<5;i++)a('SpineFin'+i,segments[i],[.28-i*.15,.38,0],[.28-i*.15,.60,0],'tip');
 }else if(RADIAL.has(id)){
  const body=a('Core',root,[0,.28,0],[0,id==='prism'?.95:.64,0],'spine');a('Face',body,[.11,.38,0],[.25,.48,0],'head');
  for(let i=0;i<6;i++){const t=i*Math.PI/3,c=Math.cos(t),s=Math.sin(t),p=a('Ray'+i,body,[c*.12,.34,s*.12],[c*.29,.22,s*.29],id==='prism'?'orbit':'limb');a('RayTip'+i,p,[c*.29,.22,s*.29],[c*.40,.07,s*.40],'tip');}
 }else{
  const robed=ROBE.has(id),wide=['brute','ossuary','orbitguard'].includes(id),w=wide?.37:.30;
  const spine=a('Spine',root,[0,.49,0],[0,1.08,0],'spine'),head=a('Head',spine,[0,1.12,0],[.10,1.48,0],'head');a('Crown',head,[0,1.38,0],[0,1.75,0],'crown');
  for(const side of [-1,1]){const arm=a('Arm'+side,spine,[0,1.02,side*w],[.06,.71,side*(w+.04)],'arm'),elbow=a('Forearm'+side,arm,[.06,.71,side*(w+.04)],[.24,.47,side*w],'forearm');a('Hand'+side,elbow,[.24,.47,side*w],[.38,.40,side*w],'hand');const leg=a('Lower'+side,root,[0,.54,side*.16],[.06,.26,side*.17],robed?'robe':'leg');a('Foot'+side,leg,[.06,.26,side*.17],[.13,.05,side*.17],robed?'hem':'foot');}
  if(['astrologer','orbitguard'].includes(id))a('OrbitalRing',spine,[-.16,.85,0],[-.16,1.40,0],'orbit');
  if(['drownedoracle','reefwalker'].includes(id))for(const side of [-1,1])a('Fin'+side,spine,[-.10,.86,side*.25],[-.26,1.35,side*.40],'tip');
 }
 return bones;
}
const CAST=new Set(['whisperer','drownedoracle','prism','astrologer']),HEAVY=new Set(['brute','shellback','ossuary','bellkeeper','orbitguard']);
export function creatureAnimation(id,bones,role){
 const p=TYPES[id],duration={Idle:2.1,Walk:Math.max(.55,Math.min(1.5,1.05/p.speed)),Attack:p.windup,Recover:p.recovery,Hit:.25}[role],tracks=[];
 for(let i=1;i<bones.length;i++){const b=bones[i],k=b.kind,side=b.start[0]<0?-1:1,phase=(side<0?0:Math.PI)+(i%3)*.65;let axis=0,v;
  if(role==='Idle'&&['head','spine','tail','orbit','tip','robe'].includes(k)){axis=k==='orbit'?2:1;v=[0,.035*side,0,-.035*side,0];}
  if(role==='Walk'&&['leg','foot','limb','tip','tail','arm','forearm','robe','hem','spine','head','orbit'].includes(k)){
   axis=['tail','limb','tip','orbit'].includes(k)?1:0;const amp=k==='tail'?.22:k==='leg'?.30:k==='foot'?.22:k==='robe'||k==='hem'?.045:k==='spine'||k==='head'?.055:k==='orbit'?.12:.17;
   v=Array.from({length:5},(_,j)=>amp*Math.sin(j*Math.PI/2+phase));
  }
  if(['Attack','Recover'].includes(role)&&['spine','head','jaw','arm','forearm','hand','limb','tip','tail','orbit'].includes(k)){
   axis=CAST.has(id)?2:k==='tail'?1:0;const amp=(k==='jaw'?.40:k==='head'?.19:k==='spine'?.20:k==='orbit'?.32:k==='tail'?.28:HEAVY.has(id)?.50:.40)*(CAST.has(id)?side:1);
   v=role==='Attack'?[0,-amp*.35,-amp*.65,-amp*.85,amp]:[amp,amp*.45,amp*.18,0,0];
  }
  if(role==='Hit'&&['spine','head','jaw','arm','limb','tail'].includes(k))v=[0,.16*side,-.07*side,.02*side,0];
  if(v)tracks.push({i,axis,v});
 }
 return {duration,tracks};
}
export function makeCreatureModel(id){
 if(!CREATURE_MODEL_IDS.includes(id))throw Error('Unknown creature '+id);
 const raw=objects({time:0,objects:[{type:'m',kind:id,x:0,y:0,alive:true,facing:0,mode:'idle',hitFlash:0}]});
 return packAnatomy(id,anatomy(id),raw,creatureAnimation,'Dungeon Deep creature rig v1','Creature anatomy');
}

// Keep archived generators reproducible; the new build chooses these replacements.
export function makeAuthenticCreature(id){
 if(!AUTHENTIC_IDS.includes(id))throw Error('Unknown authentic creature '+id);
 const raw=objects({time:0,objects:[{type:'m',kind:id,x:0,y:0,alive:true,facing:0,mode:'idle',hitFlash:0}]},()=>false,()=>null,true);
 let lo=Infinity,hi=-Infinity;for(let i=1;i<raw.length;i+=9){lo=Math.min(lo,raw[i]);hi=Math.max(hi,raw[i]);}
 const bytes=packAnatomy(id,compactCreatureRig(id,anatomy(id)),raw,(id,bones,role)=>organicAnimation(id,bones,role,TYPES[id]),'Dungeon Deep Authenticity 7.7.4','Creature anatomy',ORGANIC_KEYS);return {bytes,height:hi-lo};
}
