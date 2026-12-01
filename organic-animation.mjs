// Organic 7.7.4: shared normalized curves; no logical movement or damage changes.
export const ORGANIC_KEYS=17;
const TAU=Math.PI*2,clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
export function attackEnvelope(progress){const p=clamp(progress);if(p===0)return 0;return p<.75?-.32*smooth(p/.75):-.32+1.32*smooth((p-.75)/.25);}
export function recoverEnvelope(progress){return 1-smooth(progress);}
export function deathScale(progress){return 1-.86*smooth(progress);}
const HEAVY=new Set(['brute','shellback','ossuary','bellkeeper','orbitguard','saltking','colossus','fleshsaint']);
const CAST=new Set(['whisperer','drownedoracle','prism','astrologer','rootmother','scribe','eyeking','glassqueen','astronomer']);
const BEAST=new Set(['stalker','eyehound','eel','starlarva','leviathan','boss']);
const CRAWLER=new Set(['stalker','eyehound','shellback','shardling','rootmother','starlarva','leviathan']);
const ROBE=new Set(['whisperer','drownedoracle','astrologer','eclipse','abbot','scribe','drownedking','eyeking','glassqueen','astronomer','bellkeeper','saltking']);
const LEG=new Set(['leg','foot','limb','tip']),UPPER=new Set(['arm','forearm','hand','jaw','head','spine','canopy','wing','orbit','tail','limb','tip']);
export function quaternionXYZ(x,y,z){const a=Math.cos(x/2),b=Math.sin(x/2),c=Math.cos(y/2),d=Math.sin(y/2),e=Math.cos(z/2),f=Math.sin(z/2);return [b*c*e+a*d*f,a*d*e-b*c*f,a*c*f+b*d*e,a*c*e-b*d*f];}

// Analytic two-link IK in local coordinates. Rest knee supplies the bend plane.
// Targets outside reach are clamped, never stretch the two bones.
const delta=(a,b)=>a.map((v,i)=>v-b[i]),plus=(a,b)=>a.map((v,i)=>v+b[i]),mul=(a,n)=>a.map(v=>v*n),dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],length=a=>Math.hypot(...a),unit=a=>mul(a,1/length(a));
export function solveLimb(hip,restKnee,restFoot,target){
 const a=length(delta(restKnee,hip)),b=length(delta(restFoot,restKnee));
 if(![hip,restKnee,restFoot,target].every(p=>p.length===3&&p.every(Number.isFinite))||a<1e-6||b<1e-6)return null;
 let v=delta(target,hip),d=length(v);if(d<1e-8){v=delta(restFoot,hip);d=length(v);}if(d<1e-8)return null;
 const direction=unit(v),reach=Math.max(Math.abs(a-b)+1e-7,Math.min(a+b-1e-7,d)),pole=delta(restKnee,hip);
 let bend=delta(pole,mul(direction,dot(pole,direction)));if(length(bend)<1e-7){const axis=Math.abs(direction[0])<.8?[1,0,0]:[0,0,1];bend=delta(axis,mul(direction,dot(axis,direction)));}
 bend=unit(bend);const along=(a*a-b*b+reach*reach)/(2*reach),height=Math.sqrt(Math.max(0,a*a-along*along));
 return {knee:plus(plus(hip,mul(direction,along)),mul(bend,height)),foot:plus(hip,mul(direction,reach)),clamped:Math.abs(reach-d)>1e-6};
}
function fromTo(a,b){const u=unit(a),v=unit(b),d=dot(u,v);if(d<-.999999){const axis=unit(cross(u,Math.abs(u[0])<.8?[1,0,0]:[0,1,0]));return [...axis,0];}const q=[...cross(u,v),1+d];return mul(q,1/length(q));}
function quatProduct(a,b){return [a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];}
export function limbRotations(hip,knee,foot,target){const s=solveLimb(hip,knee,foot,target);if(!s)return null;const upper=fromTo(delta(knee,hip),delta(s.knee,hip)),lower=fromTo(delta(foot,knee),delta(s.foot,s.knee));return {upper,lower:quatProduct([-upper[0],-upper[1],-upper[2],upper[3]],lower)};}

export function organicAnimation(id,bones,role,profile){
 const heavy=HEAVY.has(id),caster=CAST.has(id),beast=BEAST.has(id),crawler=CRAWLER.has(id),robed=ROBE.has(id);
 const duration={Idle:heavy?3:2.4,Walk:Math.max(.55,Math.min(1.6,.75/profile.speed)),Attack:profile.windup,Recover:profile.recovery,Hit:.28}[role];
 const tracks=[],walkIK=new Map();
 // Baked sagittal IK for actual leg/foot pairs. Robes and radial/serpentine rigs retain their own curves.
 if(role==='Walk')for(let i=1;i<bones.length;i++){const upper=bones[i];if(upper.kind!=='leg')continue;const j=bones.findIndex(b=>b.parent===i&&b.kind==='foot');if(j<0)continue;const lower=bones[j],hip=upper.start,knee=lower.start,foot=lower.end,span=length(delta(foot,hip)),side=hip[0]<0?.5:0,index=Number(upper.name.match(/_(\d+)$/)?.[1]??0),offset=side+(crawler?index*.5:0),reach=span*(heavy?.16:.23),lift=span*(heavy?.07:.105);const poses=Array.from({length:ORGANIC_KEYS},(_,k)=>{const cycle=(k/(ORGANIC_KEYS-1)+offset)%1,stance=.62,swing=cycle>=stance,q=swing?(cycle-stance)/(1-stance):0,line=swing?-1+2*q*q*(3-2*q):1-2*cycle/stance,target=plus(foot,[0,swing?Math.sin(Math.PI*q)**2*lift:0,line*reach]);return limbRotations(hip,knee,foot,target);});if(poses.every(Boolean)){walkIK.set(i,poses.map(p=>p.upper));walkIK.set(j,poses.map(p=>p.lower));}}
 for(let i=1;i<bones.length;i++){
  if(walkIK.has(i)){tracks.push({i,q:walkIK.get(i)});continue;}
  const b=bones[i],k=b.kind,side=b.start[0]<0?-1:1,idx=Number(b.name.match(/(?:_|Segment|Ray|RootBranch|RootTip|Canopy|Tendril|Fin|SpineFin)(\d+)$/)?.[1]??0),lag=idx*.70;
  const offset=(side<0?Math.PI:0)+(crawler?idx*Math.PI:0);
  const amplitude=heavy?.74:1;
  const pose=p=>{let x=0,y=0,z=0;
   const theta=p*TAU+offset,w=Math.sin(theta),cos=Math.cos(theta);
   if(role==='Idle'){
    const a=Math.sin(p*TAU-lag);
    if(k==='spine'){x=.024*a;z=.012*Math.sin(p*TAU);}
    else if(k==='head'){y=.05*a;x=.02*Math.cos(p*TAU);}
    else if(['tail','canopy','wing','orbit','robe','hem','tip'].includes(k)){y=.035*a;z=.025*a*side;}
   }else if(role==='Walk'){
    if(k==='leg'){x=w*.32*amplitude;if(crawler)z=side*.09*cos;}
    else if(k==='foot'){x=-w*.15+Math.max(0,-cos)*.24*amplitude;if(crawler)z=-side*.055*cos;}
    else if(k==='limb'||k==='tip'){y=Math.sin(p*TAU-lag+offset)*.17*amplitude;x=Math.max(0,w)*.12;}
    else if(k==='tail'){y=Math.sin(p*TAU-lag)*.19;x=.025*Math.sin(p*TAU-lag);}
    else if(k==='arm'){x=-w*(heavy?.16:.26);z=side*.035*cos;}
    else if(k==='forearm'||k==='hand'){x=-w*.11+.035*Math.sin(theta-.55);}
    else if(k==='spine'){x=.045*Math.cos(p*TAU*2);z=.025*Math.sin(p*TAU);}
    else if(k==='head'){x=-.027*Math.cos(p*TAU*2);y=.027*Math.sin(p*TAU);}
    else if(['robe','hem','canopy','wing','orbit'].includes(k)){y=.055*Math.sin(p*TAU-lag);z=side*.035*Math.sin(theta);}
   }else if((role==='Attack'||role==='Recover')&&UPPER.has(k)){
    const a=role==='Attack'?attackEnvelope(p):recoverEnvelope(p);
    if(k==='spine'){x=-a*(heavy?.18:.12);y=a*(caster?.13:.06);}
    else if(k==='head'){x=-a*(beast?.20:.09);y=a*.04;}
    else if(k==='jaw'){x=a*(beast?.46:.28);}
    else if(k==='arm'){x=-a*(caster?.22:heavy?.57:.44);z=side*a*(caster?.35:.10);}
    else if(k==='forearm'||k==='hand'){x=a*(caster?.20:.35);z=side*a*.09;}
    else if(k==='tail'){y=a*.14*Math.cos(lag);}
    else{z=side*a*(caster?.23:.15);x=a*.10;}
   }else if(role==='Hit'&&UPPER.has(k)){
    const a=p<.24?smooth(p/.24):1-smooth((p-.24)/.76);
    x=a*(k==='head'?.21:k==='spine'?.13:.08)*(heavy?.62:1);z=side*a*.045;
   }
   if(robed&&role==='Walk'&&LEG.has(k)){x*=.60;z*=.60;}
   return quaternionXYZ(x,y,z);
  };
  const q=Array.from({length:ORGANIC_KEYS},(_,j)=>pose(j/(ORGANIC_KEYS-1)));
  if(q.some(v=>Math.abs(v[0])+Math.abs(v[1])+Math.abs(v[2])>1e-6))tracks.push({i,q});
 }
 return {duration,tracks};
}
