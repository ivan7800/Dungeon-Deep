import {swingEnvelope} from './arsenal.mjs';
// Pure adapter: convert the legacy triangle stream to material groups for Three.js.
export function convertMesh(source, count=32,workspace=null){
 if(source.length%27!==0)throw Error('Malla incompleta');
 const counts=new Uint32Array(count);
 for(let i=0;i<source.length;i+=27){const m=source[i+8];if(!Number.isInteger(m)||m<0||m>=count||source[i+17]!==m||source[i+26]!==m)throw Error('Material de triángulo inválido');counts[m]+=3;}
 const starts=new Uint32Array(count);for(let i=1;i<count;i++)starts[i]=starts[i-1]+counts[i-1];const offsets=starts.slice();
 const n=source.length/9;function array(key,size){if(!workspace)return new Float32Array(n*size);if(!workspace[key]||workspace[key].length<n*size)workspace[key]=new Float32Array(Math.max(64,2**Math.ceil(Math.log2(Math.max(1,n))))*size);return workspace[key].subarray(0,n*size);}const position=array('position',3),normal=array('normal',3),uv=array('uv',2);
 for(let i=0;i<source.length;i+=27){const m=source[i+8],a=i,b=i+9,c=i+18;
  const ux=source[b]-source[a],uy=source[b+1]-source[a+1],uz=source[b+2]-source[a+2],vx=source[c]-source[a],vy=source[c+1]-source[a+1],vz=source[c+2]-source[a+2];
  const dot=(uy*vz-uz*vy)*source[a+3]+(uz*vx-ux*vz)*source[a+4]+(ux*vy-uy*vx)*source[a+5];
  for(let j=0;j<3;j++){const p=j===0?a:j===1?(dot<0?c:b):(dot<0?b:c),k=offsets[m]++,v=k*3,u=k*2;position[v]=source[p];position[v+1]=source[p+1];position[v+2]=source[p+2];normal[v]=source[p+3];normal[v+1]=source[p+4];normal[v+2]=source[p+5];uv[u]=source[p+6];uv[u+1]=source[p+7];}
 }
 return {position,normal,uv,groups:Array.from(counts,(n,i)=>({start:starts[i],count:n,materialIndex:i})).filter(g=>g.count)};
}
// Derived PBR fallback from the local atlas, not a replacement for authored textures.
export function deriveSurfaceMaps(color,size,id){if(!Number.isInteger(size)||size<4||color.length!==size*size*4)throw Error('Superficie inválida');const normal=new Uint8Array(color.length),roughness=new Uint8Array(color.length),height=new Float32Array(size*size);const base=[.82,.83,.88,.69,.38,.42,.76,.95,.87,.79,.60,.24,.89,.55,.72,.68,.80,.62,.34,.45,.91,.72,.45,.30,.32,.94,.29,.88,.64,.91,.91,.82][id]??.8;
 for(let i=0;i<height.length;i++)height[i]=(color[i*4]*.299+color[i*4+1]*.587+color[i*4+2]*.114)/255;
 const h=(x,y)=>height[((y+size)%size)*size+(x+size)%size],strength=[7,11,15,23,24].includes(id)?.6:2;
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){const i=(y*size+x)*4,dx=(h(x-1,y)-h(x+1,y))*strength,dy=(h(x,y-1)-h(x,y+1))*strength,n=Math.hypot(dx,dy,1),v=Math.round(255*Math.max(.12,Math.min(.98,base+(h(x,y)-.5)*.12)));normal.set([Math.round(127.5*(dx/n+1)),Math.round(127.5*(dy/n+1)),Math.round(127.5*(1/n+1)),255],i);roughness.set([v,v,v,255],i);}
 return {normal,roughness};}
export function verticalFov(aspect){return 2*Math.atan(1/(1.55*aspect))*180/Math.PI;}
export function facingYaw(angle){return Math.PI/2-angle;}
export function animationRole(enemy,motion){if(motion){if(motion.deathActive)return 'hit';if(enemy.mode==='windup')return 'attack';if(enemy.mode==='recover')return 'recover';if(enemy.hitFlash>0||enemy.mode==='stagger')return 'hit';return motion.moving?'walk':'idle';}if(enemy.hitFlash>0)return 'hit';return ({windup:'attack',recover:'recover',stagger:'hit',chase:'walk',patrol:'walk',search:'walk'})[enemy.mode]??'idle';}
export function entityKey(s,e){return `${s.level}:${e.kind}:${e.homeX}:${e.homeY}`;}

// Pure first-person weapon pose. A swing is driven only by accepted physical attacks.
export function weaponPose(entry,family,{swing=0,heavy=false,guard=false,time=0,reduced=false,recoil=0,evade=0}={}){const p=Math.max(0,Math.min(1,Number.isFinite(swing)?swing:0)),wave=swingEnvelope(p,family,heavy,reduced),thrust=['dagger','rapier','spear','trident','knife'].includes(family),impact=['axe','mace','hammer','greatsword','scythe','sickle'].includes(family),bob=reduced?0:Math.sin(time*5)*.009;
 const pos=entry.position.slice(),rot=entry.rotation.slice();pos[1]+=bob;const kick=Math.max(0,Math.min(1,Number.isFinite(recoil)?recoil:0))*(reduced?.2:1);pos[2]+=.045*kick;rot[0]-=.12*kick;pos[1]-=.045*Math.max(0,Math.min(1,evade||0))*(reduced?.2:1);if(guard){pos[0]-=.12;pos[1]+=.08;rot[2]+=.80;}else if(thrust){pos[2]-=.26*wave;pos[0]-=.07*wave;rot[0]-=.20*wave;}else if(impact){pos[1]+=.06*wave;rot[0]+=.65*wave;rot[2]-=.70*wave;}else{pos[0]-=.11*wave;rot[0]+=.24*wave;rot[2]-=.82*wave;}return {position:pos,rotation:rot};}

 // Visual clips track the real attack preparation and recovery windows, including phase two.
export function clipRate(role,duration,profile,motion){if(role==='walk'&&motion)return Math.max(.02,Math.min(4,duration*motion.stepRate));const target=role==='attack'?profile?.windup:role==='recover'?profile?.recovery:null;return Number.isFinite(target)&&target>0&&Number.isFinite(duration)&&duration>0?Math.max(.25,Math.min(4,duration/target)):1;}

// Absolute clip phase: movement and attacks use the simulation clock, not the
// time since a model became visible or an animation crossfade was started.
export function clipPhase(role,enemy,motion,timing){
 if(role==='walk'&&Number.isFinite(motion?.phase))return ((motion.phase/(Math.PI*2))%1+1)%1;
 const duration=role==='attack'?timing?.windup:role==='recover'?timing?.recovery:null;
 if(Number.isFinite(duration)&&duration>0&&Number.isFinite(enemy.timer))return Math.max(0,Math.min(1,1-enemy.timer/duration));
 return null;
}
