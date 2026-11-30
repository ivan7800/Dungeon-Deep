// Pure adapter: convert the legacy triangle stream to material groups for Three.js.
export function convertMesh(source, count=32){
 if(source.length%27!==0)throw Error('Malla incompleta');
 const counts=new Uint32Array(count);
 for(let i=0;i<source.length;i+=27){const m=source[i+8];if(!Number.isInteger(m)||m<0||m>=count||source[i+17]!==m||source[i+26]!==m)throw Error('Material de triángulo inválido');counts[m]+=3;}
 const starts=new Uint32Array(count);for(let i=1;i<count;i++)starts[i]=starts[i-1]+counts[i-1];const offsets=starts.slice();
 const n=source.length/9,position=new Float32Array(n*3),normal=new Float32Array(n*3),uv=new Float32Array(n*2);
 for(let i=0;i<source.length;i+=27){const m=source[i+8],a=i,b=i+9,c=i+18;
  const ux=source[b]-source[a],uy=source[b+1]-source[a+1],uz=source[b+2]-source[a+2],vx=source[c]-source[a],vy=source[c+1]-source[a+1],vz=source[c+2]-source[a+2];
  const dot=(uy*vz-uz*vy)*source[a+3]+(uz*vx-ux*vz)*source[a+4]+(ux*vy-uy*vx)*source[a+5];
  for(const p of dot<0?[a,c,b]:[a,b,c]){const k=offsets[m]++;position.set(source.subarray(p,p+3),k*3);normal.set(source.subarray(p+3,p+6),k*3);uv.set(source.subarray(p+6,p+8),k*2);}
 }
 return {position,normal,uv,groups:Array.from(counts,(n,i)=>({start:starts[i],count:n,materialIndex:i})).filter(g=>g.count)};
}
export function verticalFov(aspect){return 2*Math.atan(1/(1.55*aspect))*180/Math.PI;}
export function facingYaw(angle){return Math.PI/2-angle;}
export function animationRole(enemy){if(enemy.hitFlash>0)return 'hit';return ({windup:'attack',recover:'recover',stagger:'hit',chase:'walk',patrol:'walk',search:'walk'})[enemy.mode]??'idle';}
export function entityKey(s,e){return `${s.level}:${e.kind}:${e.homeX}:${e.homeY}`;}
