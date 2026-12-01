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
export function organicAnimation(id,bones,role,profile){
 const heavy=HEAVY.has(id),caster=CAST.has(id),beast=BEAST.has(id),crawler=CRAWLER.has(id),robed=ROBE.has(id);
 const duration={Idle:heavy?3:2.4,Walk:Math.max(.55,Math.min(1.6,.75/profile.speed)),Attack:profile.windup,Recover:profile.recovery,Hit:.28}[role];
 const tracks=[];
 for(let i=1;i<bones.length;i++){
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
