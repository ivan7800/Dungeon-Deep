import {shortcut,effectiveMap,permanentArch} from './doors.mjs';
import {features,debris,vestiges} from './living.mjs';
import {creatureArt} from './art.mjs';
import {authenticCreature} from './enemy-sculpt.mjs';
import {nightmareBoss} from './boss-sculpt.mjs';
import {createMotionTracker,bossBodyPose,encounterProfile} from './enemy-motion.mjs';
import {atlasRGBA,ATLAS_WIDTH,ATLAS_HEIGHT,creatureSurface,sculptSurface} from './reborn-materials.mjs';
import {rebornBoss} from './reborn-models.mjs';
import {withinRenderRange} from './release.mjs';
import {TYPES,attackProfile,clear,combatTiming,combatEvents,attackContains,creatureImpact} from './combat.mjs';
import {attackEnvelope,recoverEnvelope} from './organic-animation.mjs';
import {themeFor,terrainAt,RESOURCE_TYPES,ANNEXES,classicLevels,levels} from './regions.mjs';
// Original WebGL geometry renderer. Coordinates: x, height, z (map y).
export const VS=`attribute vec3 pos;attribute vec3 normal;attribute vec2 uv;attribute float material;uniform mediump vec3 camera;uniform mediump vec2 direction;uniform float aspect;varying mediump vec3 p,n;varying mediump vec2 t;varying mediump float m;void main(){p=pos;n=normal;t=uv;m=material;vec3 d=pos-camera;float depth=dot(d.xz,direction);float right=dot(d.xz,vec2(-direction.y,direction.x));gl_Position=vec4(right*1.55,d.y*1.55*aspect,depth*1.008-.12,depth);}`;
// Linear-light shading, textured microrelief, material-dependent gloss, emissive sources and filmic fog.
export const FS=`precision mediump float;
uniform sampler2D atlas;uniform mediump vec3 camera;uniform vec3 fire;uniform vec3 lamp0;uniform vec3 lamp1;uniform float time;uniform vec3 tint;uniform vec3 realmLamp;uniform vec3 realmFog;uniform float realmDensity;uniform vec3 realmAmbient;uniform float realmMist;uniform float realmPulse;uniform float realmPower;uniform mediump vec2 direction;uniform vec4 cinema;uniform vec3 keyColor;uniform vec4 arenaAccent;
varying mediump vec3 p,n;varying mediump vec2 t;varying mediump float m;
vec3 tex(vec2 cell,vec2 q){return texture2D(atlas,(cell+(fract(q)*252.+2.)/256.)/vec2(8.,4.)).rgb;}
float luma(vec3 x){return dot(x,vec3(.299,.587,.114));}
vec3 source(vec3 at,vec3 color,vec3 N,vec3 V,float strength,float rough){if(at.x< -90.)return vec3(0.);vec3 delta=at-p;float d=length(delta);vec3 L=normalize(delta);float lam=max(0.,dot(N,L));float att=strength/(1.+d*d*.68);float spec=pow(max(0.,dot(N,normalize(L+V))),mix(48.,8.,rough));return color*att*(lam+.10+spec*(1.-rough)*.85);}
void main(){float id=floor(m+.5);vec2 cell=vec2(mod(id,8.),floor(id/8.));vec3 albedo=tex(cell,t);vec3 base=pow(max(albedo,vec3(.001)),vec3(2.2));vec3 N=normalize(n);vec3 V=normalize(camera-p);float d=length(camera-p);float metal=0.;float rough=.82;
if(id==4.||id==5.||id==18.||id==19.){rough=.38;metal=.40;}if(id==26.){rough=.24;metal=.05;}if(id==11.||id==22.)rough=.30;if(id==17.||id==13.)rough=.46;if(id==28.)rough=.52;if(id==16.)rough=.82;if(id==25.)rough=.94;if(id==9.)rough=.79;if(id==10.)rough=.60;
vec3 axis=abs(N.y)>.75?vec3(1.,0.,0.):normalize(cross(vec3(0.,1.,0.),N));vec3 bit=normalize(cross(N,axis));float dx=luma(tex(cell,t+vec2(.0078,0.)))-luma(tex(cell,t-vec2(.0078,0.)));float dy=luma(tex(cell,t+vec2(0.,.0078)))-luma(tex(cell,t-vec2(0.,.0078)));N=normalize(N-axis*dx*.8-bit*dy*.8);
float flicker=realmPulse;float contact=.58+.42*smoothstep(.0,.52,p.y);float hemi=.74+.26*N.y;vec3 ambient=(realmAmbient*tint+vec3(.045,.037,.025))*contact*hemi;float alignment=dot(normalize(p.xz-camera.xz+vec2(.0001)),direction);float beam=mix(cinema.y,1.,smoothstep(cinema.w-.42,cinema.w,alignment));float rim=pow(1.-clamp(dot(N,V),0.,1.),2.)*.10;ambient+=realmLamp*(rim+cinema.y*.045)*contact;float readable=cinema.z*(1.-smoothstep(2.,5.,d))*smoothstep(.35,.8,alignment);ambient+=keyColor*readable*(.06+.035*rim)*contact;
vec3 light=ambient+source(camera+vec3(0.,.24,0.),keyColor,N,V,1.85*flicker*beam,rough)+source(fire,vec3(1.,.37,.10),N,V,4.,rough)+source(lamp0,realmLamp,N,V,4.4*realmPower*flicker,rough)+source(lamp1,realmLamp,N,V,4.4*realmPower*flicker,rough);
light+=source(arenaAccent.xyz,realmLamp,N,V,arenaAccent.w*2.7,rough);vec3 lit=base*light*(1.-metal*.20)*cinema.x;if(id==7.||id==15.||id==23.||id==24.)lit=base*(1.7+.12*sin(time*5.+p.x));if(id==11.&&N.y>.5)lit+=vec3(.008,.025,.032)*pow(max(0.,sin(p.x*11.+p.z*8.+time*2.)),8.);
float groundMist=realmMist*exp(-max(0.,p.y)*1.6);float fog=1.-exp(-d*(realmDensity+groundMist)-d*d*.0022);vec3 fogColor=realmFog;lit=mix(lit,fogColor,fog);lit=lit/(lit+vec3(.85));vec3 col=pow(max(lit,vec3(0.)),vec3(1./2.2));gl_FragColor=vec4(col,1.);}`;
function texture(gl){const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,ATLAS_WIDTH,ATLAS_HEIGHT,0,gl.RGBA,gl.UNSIGNED_BYTE,atlasRGBA());gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return tex;}
function quad(out,a,b,c,d,n,m,u=1,v=1){for(const [p,t] of [[a,[0,0]],[b,[u,0]],[c,[u,v]],[a,[0,0]],[c,[u,v]],[d,[0,v]]])out.push(...p,...n,...t,m);}
function box(out,x,y,z,w,h,d,m,angle=0){const co=Math.cos(angle),si=Math.sin(angle),rot=(a,b,c)=>[x+a*co-c*si,y+b,z+a*si+c*co],norm=(a,b,c)=>[a*co-c*si,b,a*si+c*co];let a=rot(-w/2,0,-d/2),b=rot(w/2,0,-d/2),c=rot(w/2,h,-d/2),e=rot(-w/2,h,-d/2),f=rot(-w/2,0,d/2),g=rot(w/2,0,d/2),i=rot(w/2,h,d/2),j=rot(-w/2,h,d/2);quad(out,b,a,e,c,norm(0,0,-1),m);quad(out,f,g,i,j,norm(0,0,1),m);quad(out,a,f,j,e,norm(-1,0,0),m);quad(out,g,b,c,i,norm(1,0,0),m);quad(out,e,j,i,c,[0,1,0],m);quad(out,a,b,g,f,[0,-1,0],m);}
// Faceted elliptical mesh with sloped faces. Authored profiles use normalized height and radii.
// Unlike the box primitive, bevels and variable cross-sections give bodies readable silhouettes.
export function sculpt(out,x,y,z,w,h,d,m,angle=0,profile=[[0,.62],[.18,1],[.75,.9],[1,.55]],sides=8){
 sides=Math.max(sides,3);const co=Math.cos(angle),si=Math.sin(angle),rings=profile.map(([v,r])=>Array.from({length:sides},(_,i)=>{const a=2*Math.PI*i/sides,px=Math.cos(a)*w*r/2,pz=Math.sin(a)*d*r/2;return [x+px*co-pz*si,y+v*h,z+px*si+pz*co];}));
 const normals=profile.map(([v,r],j)=>Array.from({length:sides},(_,i)=>{const a=i*2*Math.PI/sides,A=profile[Math.max(0,j-1)],B=profile[Math.min(profile.length-1,j+1)],slope=(B[1]-A[1])/Math.max(1e-6,(B[0]-A[0])*h);const nx=Math.cos(a)/Math.max(w/2,1e-6),nz=Math.sin(a)/Math.max(d/2,1e-6),ny=-slope,l=Math.hypot(nx,ny,nz);return [(nx*co-nz*si)/l,ny/l,(nx*si+nz*co)/l];}));
 const tri=(a,b,c,u,v,t,ns)=>{const A=b.map((n,i)=>n-a[i]),B=c.map((n,i)=>n-a[i]);const n=[A[1]*B[2]-A[2]*B[1],A[2]*B[0]-A[0]*B[2],A[0]*B[1]-A[1]*B[0]],l=Math.hypot(...n);if(l<1e-9)return;let j=0;for(const [p,uv] of [[a,u],[b,v],[c,t]])out.push(...p,...(ns?ns[j++]:n.map(k=>k/l)),...uv,m);};
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<sides;i++){const k=(i+1)%sides,a=rings[j][i],b=rings[j+1][i],c=rings[j+1][k],d=rings[j][k],A=normals[j][i],B=normals[j+1][i],C=normals[j+1][k],D=normals[j][k];tri(a,b,c,[i/sides,profile[j][0]],[i/sides,profile[j+1][0]],[(i+1)/sides,profile[j+1][0]],m===26?null:[A,B,C]);tri(a,c,d,[i/sides,profile[j][0]],[(i+1)/sides,profile[j+1][0]],[(i+1)/sides,profile[j][0]],m===26?null:[A,C,D]);}
 for(let i=0;i<sides;i++){const k=(i+1)%sides;tri([x,y,z],rings[0][i],rings[0][k],[.5,.5],[0,0],[1,0]);const last=rings.at(-1);tri([x,y+h,z],last[k],last[i],[.5,.5],[1,1],[0,1]);}
}
// Continuous tapered surface along an authored polyline. Shared by live and baked meshes.
// Each knot is [x,y,z, radius, depthRadius]; no internal caps or disconnected cylinders.
export function organicSweep(out,knots,m,sides=10){
 const sub=(a,b)=>a.slice(0,3).map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const d=Math.hypot(...a);if(d<1e-8)throw Error('Degenerate sweep');return a.map(v=>v/d);};
 if(knots.length<2||sides<3||knots.some(k=>k.length!==5||!k.every(Number.isFinite)||k[3]<=0||k[4]<=0))throw Error('Invalid sweep');
 const closed=knots.length>=4&&Math.hypot(...sub(knots[0],knots.at(-1)))<1e-8&&knots[0][3]===knots.at(-1)[3]&&knots[0][4]===knots.at(-1)[4];
 let axis=null;const rings=[],normals=[];
 for(let j=0;j<knots.length;j++){if(closed&&j===knots.length-1){rings.push(rings[0]);normals.push(normals[0]);break;}const k=knots[j],p=knots[closed&&j===0?knots.length-2:Math.max(0,j-1)],q=knots[Math.min(knots.length-1,j+1)],t=unit(sub(q,p));let ref=axis??(Math.abs(t[0])<.9?[1,0,0]:[0,0,1]);if(Math.abs(dot(ref,t))>.98)ref=Math.abs(t[0])<.9?[1,0,0]:[0,0,1];axis=unit(ref.map((v,i)=>v-dot(ref,t)*t[i]));const b=cross(t,axis),length=Math.hypot(...sub(q,p)),dr=(q[3]-p[3])/length,dd=(q[4]-p[4])/length;
  rings.push(Array.from({length:sides},(_,i)=>{const a=i*2*Math.PI/sides,c=Math.cos(a),s=Math.sin(a);return k.slice(0,3).map((v,n)=>v+axis[n]*k[3]*c+b[n]*k[4]*s);}));
  normals.push(Array.from({length:sides},(_,i)=>{const a=i*2*Math.PI/sides,c=Math.cos(a),s=Math.sin(a);return unit(axis.map((v,n)=>v*c/k[3]+b[n]*s/k[4]-t[n]*(dr*c*c/k[3]+dd*s*s/k[4])));}));
 }
 const tri=(a,b,c,na,nb,nc,u,v,w)=>{const face=cross(sub(b,a),sub(c,a));if(Math.hypot(...face)<1e-9)return;if(dot(face,na)<0){[b,c]=[c,b];[nb,nc]=[nc,nb];[v,w]=[w,v];}out.push(...a,...na,...u,m,...b,...nb,...v,m,...c,...nc,...w,m);};
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<sides;i++){const k=(i+1)%sides,a=rings[j][i],b=rings[j+1][i],c=rings[j+1][k],d=rings[j][k],A=normals[j][i],B=normals[j+1][i],C=normals[j+1][k],D=normals[j][k],u=i/sides,v=(i+1)/sides,h=j/(rings.length-1),l=(j+1)/(rings.length-1);tri(a,b,c,A,B,C,[u,h],[u,l],[v,l]);tri(a,c,d,A,C,D,[u,h],[v,l],[v,h]);}
 if(!closed)for(const j of [0,rings.length-1]){const n=unit(j===0?sub(knots[0],knots[1]):sub(knots[j],knots[j-1]));for(let i=0;i<sides;i++)tri(knots[j].slice(0,3),rings[j][i],rings[j][(i+1)%sides],n,n,n,[.5,.5],[0,0],[1,0]);}
}

// A tapered limb aligned with its two joints, including transformed normals.
export function bone(out,a,b,width,depth,material,simple=false){const delta=b.map((v,i)=>v-a[i]),len=Math.hypot(...delta);if(len<1e-6)return;const y=delta.map(v=>v/len),ref=Math.abs(y[0])<.9?[1,0,0]:[0,0,1],dot=ref.reduce((sum,v,i)=>sum+v*y[i],0),raw=ref.map((v,i)=>v-dot*y[i]),l=Math.hypot(...raw),x=raw.map(v=>v/l),z=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]];const tmp=[];sculpt(tmp,0,0,0,width,len,depth,material,0,simple?[[0,1],[1,1]]:[[0,.78],[.22,1],[.80,.84],[1,.65]],simple?5:8);for(let i=0;i<tmp.length;i+=9){for(let j=0;j<3;j++)out.push(a[j]+x[j]*tmp[i]+y[j]*tmp[i+1]+z[j]*tmp[i+2]);for(let j=0;j<3;j++)out.push(x[j]*tmp[i+3]+y[j]*tmp[i+4]+z[j]*tmp[i+5]);out.push(...tmp.slice(i+6,i+9));}}
// Wall-mounted lights are static and derived from the same collision map as geometry.
const lightCache=new WeakMap();
// A threshold is an aperture in a wall, not a decorative door in a room.
export function thresholds(s){const result=[],d=shortcut(s);if(d)result.push({...d,kind:'shortcut'});const arch=permanentArch(s);if(arch)result.push(arch);const annex=ANNEXES[s.level],y=classicLevels[s.level]?.map.length-1;if(annex&&s.map.length===levels[s.level].map.length&&s.map[y]?.[annex.entry]==='.')result.push({x:annex.entry,y,axis:'z',open:true,kind:'annex'});return result;}
const atThreshold=(list,x,z)=>list.some(d=>d.x===x&&d.y===z);
export function wallLights(s){const m=effectiveMap(s);let result=lightCache.get(m);if(result)return result;result=[];const gates=thresholds(s);for(let z=1;z<m.length-1;z++)for(let x=1;x<m[z].length-1;x++){if(m[z][x]!=='.'||atThreshold(gates,x,z)||(x*13+z*7+s.level*3)%17!==0)continue;const dir=[[1,0],[0,1],[-1,0],[0,-1]].find(([dx,dz])=>m[z+dz]?.[x+dx]==='#'&&!atThreshold(gates,x+dx,z+dz));if(!dir)continue;const [dx,dz]=dir;result.push({x:x+.5+dx*.40,z:z+.5+dz*.40,dx,dz,y:Math.min(1.65,themeFor(s).height-.45)});}lightCache.set(m,result);return result;}
// Select the two closest unobstructed fixtures; cap visibility work to relevant lights.
export function visibleLamps(s){const candidates=wallLights(s).map(l=>({l,d:(l.x-s.x)**2+(l.z-s.y)**2})).filter(v=>v.d<=36).sort((a,b)=>a.d-b.d);const lamps=[];for(const {l} of candidates){if(clear(s,s,{x:l.x,y:l.z}))lamps.push(l);if(lamps.length===2)break;}return lamps;}
// The camp is a local light, not a source shining through solid walls.
export function visibleCamp(s){const c=s.objects.find(e=>e.type==='c'&&e.alive!==false);return c&&Math.hypot(c.x-s.x,c.y-s.y)<=8&&clear(s,s,c)?c:null;}
// The portal occupies its authored wall cell, with a full-width clear opening.
// Portal finishes are authored per realm; collision aperture stays unchanged.
const PORTAL_PROFILES=[
 [31,5,3],[8,16,31],[9,15,3],[3,4,10],[11,5,31],[12,3,5],
 [13,6,15],[14,26,5],[8,19,5],[11,15,19],[15,26,10],[14,5,26]
];
export function portalProfile(level){return PORTAL_PROFILES[level]??PORTAL_PROFILES[0];}
export function thresholdMesh(out,d,H,profile=portalProfile(0)){const {x,y,axis,open}=d;const point=(depth,side,h)=>[x+.5+(axis==='x'?depth:side),h,y+.5+(axis==='x'?side:depth)];
const B=(depth,side,h,w,ht,dep,mat)=>{const [px,py,pz]=point(depth,side,h);box(out,px,py,pz,axis==='x'?dep:w,ht,axis==='x'?w:dep,mat);};
for(const face of [-1,1]){const depth=face*.5,normal=axis==='x'?[face,0,0]:[0,0,face];
 if(!open){quad(out,point(depth,-.5,0),point(depth,.5,0),point(depth,.5,H),point(depth,-.5,H),normal,3);for(let j=-2;j<=2;j++)B(depth+face*.012,j*.16,.10,.025,H-.30,.024,4);for(const h of [.30,H-.48])B(depth+face*.025,0,h,.84,.09,.04,4);B(depth+face*.04,0,.91,.16,.23,.06,5);B(depth+face*.08,0,1.02,.04,.10,.025,7);}
 // Jambs project at most .035 into the passage; lintel is above eye height.
 const [frame,accent,lining]=profile;
 for(const side of [-.49,.49])B(depth,side,.015,.05,H-.23,.10,frame);B(depth,0,H-.21,1,.19,.12,frame);B(depth,0,H-.29,.68,.06,.10,open?accent:4);
 }
 // Continuous reveals and soffit join the two faces instead of floating frames.
 // Jambs leave .93 units between them; overhead trim never drops below H-.29.
 const [frame,accent,lining]=profile;
 for(const side of [-.49,.49])B(0,side,.015,.05,H-.23,.90,lining);
 B(0,0,H-.21,1,.19,.88,lining);
 // Stepped voussoirs follow the arch opening; the key is at the crown.
 for(const face of [-1,1])for(let j=-2;j<=2;j++){
   const h=H-.29+(.035*(2-Math.abs(j)));
   B(face*.38,j*.16,h,.145,.045,.12,j===0?accent:frame);
 }
}
export function doorMesh(out,s){for(const d of thresholds(s))thresholdMesh(out,d,themeFor(s).height,portalProfile(s.level));}
// Compress wall-mounted ornament depth so it cannot intrude into the player body clearance.
function shallowRelief(out,start,axis,plane){for(let i=start;i<out.length;i+=9){out[i+axis]=plane+(out[i+axis]-plane)*.48;out[i+3+axis]/=.48;const n=Math.hypot(out[i+3],out[i+4],out[i+5]);for(let k=3;k<6;k++)out[i+k]/=n;}}
// Ceiling structures and seal inlays are attached to the authored map.
const REGION_MARKS=[[5,3],[8,4],[9,15],[3,10],[11,5],[12,3],[13,6],[14,26],[8,19],[11,15],[15,26],[14,5]];
// Hand-placed rooms on the existing campaign, not randomly selected rectangles.
const ROOM_PLANS=[
 ['Nave de los votos',13,6,3,5,'vault'],['Cámara funeraria',13,7,3,2,'ossuary'],['Vivero de la madre',13,8,5,4,'roots'],['Galería de la forja',13,7,5,3,'beams'],['Atrio de las aguas',7,9,5,3,'waves'],['Sala de los nombres',14,8,4,4,'shelves'],['Nave del santo',12,8,5,4,'ribs'],['Garganta interior',10,7,3,5,'eye'],['Cámara de campanas',11,10,5,2,'bells'],['Cámara de mareas',13,7,5,5,'tide'],['Salón de los espejos',13,8,5,4,'crystal'],['Sala del meridiano',13,8,5,4,'orbits']
];
export function roomLandmark(s){const p=ROOM_PLANS[s.level];if(!p)return null;const [name,x,z,w,d,style]=p;if(!Array.from({length:d},(_,j)=>s.map[z+j]?.slice(x,x+w)==='.'.repeat(w)).every(Boolean))return null;return {name,x,z,w,d,style};}
export function roomMesh(s){const room=roomLandmark(s),out=[];if(!room)return out;const {x,z,w,d,style}=room,H=themeFor(s).height,[main,trim]=REGION_MARKS[s.level],cx=x+w/2,cz=z+d/2,rx=w/2-.16,rz=d/2-.16;
 const line=(a,b,m=main,th=.10)=>{const ax=cx+a[0]*rx,az=cz+a[1]*rz,bx=cx+b[0]*rx,bz=cz+b[1]*rz;const len=Math.hypot(bx-ax,bz-az);if(len<.02)return;box(out,(ax+bx)/2,H-.21,(az+bz)/2,len,.15,th,m,Math.atan2(bz-az,bx-ax));};
 const ring=(sx,sz,m,rot=0,n=12)=>{for(let i=0;i<n;i++){const a=i*2*Math.PI/n+rot,b=(i+1)*2*Math.PI/n+rot;line([Math.cos(a)*sx,Math.sin(a)*sz],[Math.cos(b)*sx,Math.sin(b)*sz],m,.075);}};
 const spokes=(n,m,rad=.85)=>{for(let i=0;i<n;i++){const a=i*2*Math.PI/n;line([0,0],[Math.cos(a)*rad,Math.sin(a)*rad],m,.07);}};
 if(style==='vault'){for(const k of [-.7,0,.7])line([-1,k],[1,k]);line([-1,-1],[1,1],trim);line([-1,1],[1,-1],trim);}
 else if(style==='ossuary'){for(const k of [-.75,-.25,.25,.75])line([k,-1],[k,1]);line([-1,0],[1,0],trim);}
 else if(style==='roots'){for(let i=0;i<5;i++){const t=-.85+i*.42;line([t,-1],[t*.3,-.25]);line([t*.3,-.25],[-t*.3,.25],trim);line([-t*.3,.25],[-t,1]);}}
 else if(style==='beams'){for(const k of [-.8,-.4,0,.4,.8])line([k,-1],[k,1],main,.18);for(const k of [-.65,.65])line([-1,k],[1,k],trim,.14);}
 else if(style==='waves'||style==='tide'){const n=style==='waves'?3:5;for(let j=0;j<n;j++){const v=-.7+j*1.4/(n-1);for(let i=0;i<8;i++){const a=-1+i*.25,b=a+.25;line([a,v+.12*Math.sin(a*Math.PI*2)],[b,v+.12*Math.sin(b*Math.PI*2)],j%2?trim:main,.09);}}}
 else if(style==='shelves'){for(const k of [-.8,-.4,0,.4,.8])line([-1,k],[1,k],main,.15);for(const k of [-.85,.85])line([k,-1],[k,1],trim);}
 else if(style==='ribs'){for(const k of [-.8,-.4,0,.4,.8]){line([-1,k],[0,k+.12],main,.16);line([0,k+.12],[1,k],trim,.16);}line([0,-1],[0,1],main,.12);}
 else if(style==='eye'){ring(.9,.65,trim);ring(.32,.43,main,Math.PI/8,8);line([-1,0],[-.35,0],trim);line([.35,0],[1,0],trim);}
 else if(style==='bells'){for(const k of [-.65,0,.65]){line([k-.15,-1],[k,.35],main,.10);line([k+.15,-1],[k,.35],main,.10);line([k-.19,.35],[k+.19,.35],trim,.15);}}
 else if(style==='crystal'){ring(.95,.90,trim,Math.PI/4,4);ring(.45,.45,main,0,4);spokes(8,trim);}
 else if(style==='orbits'){ring(.9,.9,main);ring(.58,.58,trim,Math.PI/12);ring(.25,.25,main,0,8);spokes(8,trim);}
 return out;
}
// Real curved ceiling surfaces, bounded by the fixed authored room footprint.
// A low rim joins the original ceiling; no new collision or save coordinates.
const VAULTS=[['pointed',.52,31,5],['barrel',.33,8,31],['organic',.49,9,15],['trapezoid',.39,3,4],['barrel',.46,2,5],['coffer',.36,3,5],['organic',.52,13,6],['pointed',.49,14,26],['barrel',.41,8,19],['organic',.45,11,15],['trapezoid',.43,10,26],['coffer',.50,14,5]];
export function vaultMesh(s){const r=roomLandmark(s),out=[];if(!r)return out;const [kind,drop,mat,rib]=VAULTS[s.level],H=themeFor(s).height,along=r.d>=r.w,A=along?r.w:r.d,B=along?r.d:r.w;
 const width=A-.18,length=B-.18,N=12,mid=H-.09,rim=Math.max(1.82,mid-drop),origin=[r.x+r.w/2,r.z+r.d/2];
 const height=u=>{const a=Math.abs(u),curve=kind==='pointed'?(1-a)**.57:kind==='trapezoid'?Math.min(1,(1-a)*2.1):kind==='coffer'?Math.min(1,(1-a)*3):kind==='organic'?Math.sqrt(Math.max(0,1-a*a))*(.92+.08*Math.cos(u*8)):Math.sqrt(Math.max(0,1-a*a));return rim+(mid-rim)*curve;};
 const P=(u,v,offset=0)=>[origin[0]+(along?u*width/2:v),height(u)+offset,origin[1]+(along?v:u*width/2)];
 const surface=(a,b,c,d,material,repeat=1)=>{const v=b.map((x,i)=>x-a[i]),w=d.map((x,i)=>x-a[i]),n=[v[1]*w[2]-v[2]*w[1],v[2]*w[0]-v[0]*w[2],v[0]*w[1]-v[1]*w[0]],l=Math.hypot(...n);if(l<1e-8)return;if(n[1]>0)n.forEach((v,i)=>n[i]=-v);quad(out,a,b,c,d,n.map(v=>v/l),material,1,repeat);};
 for(let j=0;j<N;j++){const a=-1+2*j/N,b=-1+2*(j+1)/N;surface(P(a,-length/2),P(b,-length/2),P(b,length/2),P(a,length/2),mat,length);for(const end of [-length/2,length/2]){const p=P(a,end),q=P(b,end);surface(p,q,[q[0],H-.005,q[2]],[p[0],H-.005,p[2]],mat);}}
 for(const a of [-1,1]){const p=P(a,-length/2),q=P(a,length/2);surface(p,q,[q[0],H-.005,q[2]],[p[0],H-.005,p[2]],mat,length);}
 const count=Math.max(2,Math.ceil(length/1.35));for(let k=0;k<count;k++){const v=-length/2+.18+(length-.36)*k/(count-1);for(let j=0;j<N;j++){const a=-1+2*j/N,b=-1+2*(j+1)/N;bone(out,P(a,v,-.045),P(b,v,-.045),.075,.075,rib,true);}}
 return out;
}
// Linear colour palettes shared by both rendering backends. Twelve deliberately distinct moods.
const MOODS=[[[1,.64,.29],[.008,.009,.012],.085],[[.75,.85,1],[.006,.010,.018],.10],[[.52,.88,.53],[.006,.016,.009],.105],[[1,.49,.21],[.012,.007,.006],.095],[[.39,.76,1],[.005,.014,.025],.115],[[1,.70,.38],[.014,.009,.006],.075],[[1,.31,.32],[.021,.006,.010],.115],[[.68,.48,1],[.012,.007,.024],.12],[[1,.74,.39],[.016,.013,.008],.09],[[.36,.88,.88],[.004,.017,.021],.12],[[.60,.90,1],[.007,.014,.024],.08],[[.75,.61,1],[.012,.009,.027],.095]];
// Original art-direction presets: ambient RGB, lamp power, pulse frequency/amplitude,
// low mist, floor accent, motif, particle material, size and motion.
const ATMOSPHERES=[
 [[.14,.13,.11],1.08,7,.055,.012,31,'aisle',7,.013,'rise'],
 [[.10,.15,.23],.90,1.3,.018,.036,16,'border',16,.012,'fall'],
 [[.11,.20,.12],.96,2.1,.035,.032,9,'patch',15,.016,'rise'],
 [[.19,.12,.08],1.16,8,.065,.016,4,'track',7,.014,'rise'],
 [[.08,.17,.24],.91,1.2,.025,.048,5,'border',26,.012,'bubble'],
 [[.19,.15,.10],1.05,4,.028,.009,3,'aisle',16,.012,'fall'],
 [[.22,.09,.11],.99,2.6,.045,.040,6,'patch',15,.014,'drift'],
 [[.13,.10,.24],.92,1.6,.035,.030,26,'radial',26,.013,'drift'],
 [[.18,.15,.11],1.04,3.8,.025,.021,8,'aisle',19,.012,'fall'],
 [[.07,.20,.23],.88,1.0,.030,.055,31,'border',26,.013,'bubble'],
 [[.13,.20,.25],1.13,1.7,.018,.018,26,'radial',26,.014,'fall'],
 [[.15,.12,.24],1.02,.9,.025,.014,5,'radial',15,.011,'drift']
];
export function realmMood(s){const [lamp,fog,density]=MOODS[s.level]??MOODS[0];
 const [ambient,power,frequency,amplitude,mist,accent,motif,particle,size,motion]=ATMOSPHERES[s.level]??ATMOSPHERES[0];
 return {lamp,fog,density,ambient,power,frequency,amplitude,mist,accent,motif,particle,size,motion};
}
// Realm-specific photographic key light, cool/warm fill and exposure.
const CINEMA=[
 [[1,.76,.50],1.04,.21,.92],[[.82,.91,1],1.10,.25,.83],
 [[.92,1,.70],1.04,.23,.87],[[1,.77,.50],.97,.19,.95],
 [[.61,.87,1],1.13,.27,.85],[[1,.84,.59],.99,.23,.92],
 [[1,.71,.64],1.06,.22,.85],[[.85,.75,1],1.12,.25,.85],
 [[1,.88,.68],1.02,.23,.91],[[.64,1,.94],1.14,.28,.84],
 [[.78,.93,1],1.06,.26,.88],[[.91,.80,1],1.08,.24,.89]
];
export function cinematicProfile(level){const [key,exposure,fill,focus]=CINEMA[level]??CINEMA[0];return {key:key.slice(),exposure,fill,focus};}
// Arena light is attached to the authored chamber, not the moving boss.
// Visibility is checked through the same map used by combat; fade at range.
export function arenaLight(s){
 const boss=s.objects.find(o=>o.type==='b'&&o.alive);if(!boss)return null;
 const x=boss.homeX??boss.x,z=boss.homeY??boss.y,dist=Math.hypot(s.x-x,s.y-z);
 if(!Number.isFinite(dist)||dist>=6||!clear(s,s,{x,y:z}))return null;
 const p=Math.max(0,Math.min(1,(6-dist)/2)),strength=p*p*(3-2*p)*(boss.phase===2?1.18:1);
 return {x,y:Math.max(.5,themeFor(s).height-.38),z,strength};
}

// Modest cinematic fill in close, visible combat; never amplify hidden enemies.
// Weight is bounded and based on the strongest threat, not number of actors.
export function combatReadability(s){
 let weight=0;
 for(const o of s.objects){
  if(!o.alive||!TYPES[o.kind]||!['windup','chase','recover'].includes(o.mode))continue;
  const dx=o.x-s.x,dz=o.y-s.y,d=Math.hypot(dx,dz);
  if(!Number.isFinite(d)||d<1e-6||d>=5)continue;
  const facing=(dx*Math.cos(s.a)+dz*Math.sin(s.a))/d;
  if(facing<=.35||!clear(s,s,o))continue;
  const near=Math.min(1,(5-d)/2),front=Math.min(1,(facing-.35)/.45);
  weight=Math.max(weight,near*front*(o.mode==='windup'?1:o.mode==='chase'?.68:.45)*(o.type==='b'?1:.80));
 }
 return weight;
}
// Time-based damping, independent of render FPS and never persisted.
export function createLightingTracker(){
 let map,level,time,value=0;
 return (s,reduced=false)=>{
  const t=Number.isFinite(s.time)?s.time:0,target=combatReadability(s);
  if(map!==s.map||level!==s.level||!Number.isFinite(time)||t<time){map=s.map;level=s.level;time=t;value=reduced?0:target;return value;}
  const dt=Math.min(.25,Math.max(0,t-time));time=t;
  if(reduced){value=0;return value;}
  value+=(target-value)*(1-Math.exp(-dt*(target>value?7:3)));
  return Math.max(0,Math.min(1,value));
 };
}
export function realmPulse(mood,time,reduced=false){if(reduced)return 1;const t=Number.isFinite(time)?time:0;return 1+mood.amplitude*(.7*Math.sin(t*mood.frequency)+.3*Math.sin(t*mood.frequency*2.13));}
// Only replace the floor finish in patterned areas of the authored room.
export function realmFloor(s,x,z,room=roomLandmark(s),mood=realmMood(s)){
 const tile=terrainAt(s,x,z),base=themeFor(s).floor;if(tile==='~')return 11;if(tile==='^')return 13;
 if(!room||x<room.x||x>=room.x+room.w||z<room.z||z>=room.z+room.d)return base;
 const u=x-room.x,v=z-room.z,cx=Math.floor((room.w-1)/2),cz=Math.floor((room.d-1)/2);
 const edge=u===0||v===0||u===room.w-1||v===room.d-1;
 const mark=mood.motif==='aisle'?u===cx:mood.motif==='border'?edge:mood.motif==='track'?u===0||u===room.w-1:mood.motif==='patch'?(u+2*v)%4===0:Math.abs(u-cx)+Math.abs(v-cz)<=1;
 return mark?mood.accent:base;
}
// Local micro-particles are deterministic and never modify gameplay.
const fract=v=>v-Math.floor(v);
// Short, deterministic material fragments at the actual point of impact.
// Cosmetic only; no persistent particles, no extra simulation, bounded geometry.
export function impactMesh(s,reduced=false){const out=[],map=effectiveMap(s),ceiling=themeFor(s).height;
 for(const e of combatEvents(s).filter(e=>['hit','heavy','kill','magic'].includes(e.kind)).slice(-4)){
  if(!Number.isFinite(e.x)||!Number.isFinite(e.y)||!withinRenderRange(s,e))continue;
  const age=s.time-e.time,p=Math.max(0,Math.min(1,age/.48)),kind=e.target?.kind,arcane=!!e.spell;
  const low=['eel','starlarva','shellback','stalker','eyehound','leviathan','shardling'].includes(kind),base=low?.38:e.target?.type==='b'?1.0:.72;
  const count=reduced?3:e.heavy||e.kind==='kill'?12:7,travel=reduced?.10:e.heavy?.37:.25;
  const material=arcane?24:['sentinel','blindguard','glassknight','clockhand','orbitguard','colossus','astronomer'].includes(kind)?23:['prism','shardling','glassqueen'].includes(kind)?26:16;
  for(let i=0;i<count;i++){const angle=i*2.399963+e.x*.71+e.y*.43,rad=.08+p*travel*(.65+(i%3)*.17),x=e.x+Math.cos(angle)*rad,z=e.y+Math.sin(angle)*rad,y=base+Math.sin(p*Math.PI)*.20-(p*p)*.18+(i%4)*.045,size=(e.heavy?.042:.032)*(1-p*.82);
   if(y<.02||y+size>=ceiling||![-size,size].every(dx=>[-size,size].every(dz=>map[Math.floor(z+dz)]?.[Math.floor(x+dx)]==='.'))||!clear(s,s,{x,y:z}))continue;
   box(out,x,y,z,size,size*(i%2?1.8:1),size,material,angle+p*2);
  }
 }return new Float32Array(out);}
// Material-specific collapse debris. Purely cosmetic, bounded and clipped to the map.
export function bossCollapseMesh(s,motion,reduced=false){const out=[],map=effectiveMap(s),H=themeFor(s).height;
 for(const e of s.objects){const p=e.type==='b'&&encounterProfile(e.kind),m=motion.get(e);if(!p||!m?.deathActive||!withinRenderRange(s,e)||!clear(s,s,e))continue;
  const u=Math.max(0,Math.min(1,m.deathProgress??0)),count=reduced?4:12;
  for(let i=0;i<count;i++){const a=i*2.399963+e.x*.71,offset=i%3*.045,rad=.12+u*(reduced?.09:p.effect==='scatter'?.56:p.effect==='orbit'?.40:.22),angle=a+(p.effect==='orbit'?u*1.6:0),x=e.x+Math.cos(angle)*rad,z=e.y+Math.sin(angle)*rad;
   const y=p.effect==='drift'?.35+u*.44+offset:p.effect==='scatter'?.35+Math.sin(u*Math.PI)*.45+offset:p.effect==='orbit'?.50+u*.20+offset:Math.max(.035,(1-u)*.70+offset-u*u*.2);
   const size=(.07+(i%3)*.016)*(1-u*.85),h=size*(p.effect==='wilt'?2.2:p.effect==='fall'?1.5:1);
   const radius=size*.75;if(y<0||y+h>=H||![-radius,radius].every(dx=>[-radius,radius].every(dz=>map[Math.floor(z+dz)]?.[Math.floor(x+dx)]==='.'))||!clear(s,s,{x,y:z}))continue;
   if(p.effect==='scatter'||p.effect==='orbit')sculpt(out,x,y,z,size,h,size,i%3?p.material:p.accent,angle,[[0,.20],[.40,1],[1,.04]],5);else box(out,x,y,z,size,h,size,i%3?p.material:p.accent,angle);
  }
 }return new Float32Array(out);}

export function atmosphereMesh(s,reduced=false){
 if(reduced)return new Float32Array(0);
 const mood=realmMood(s),map=effectiveMap(s),out=[],H=themeFor(s).height,t=Number.isFinite(s.time)?s.time:0;
 const px=Math.floor(s.x),pz=Math.floor(s.y);let count=0;
 for(let z=pz-3;z<=pz+3;z++)for(let x=px-3;x<=px+3;x++){
  if(count>=18||map[z]?.[x]!=='.'||Math.hypot(x+.5-s.x,z+.5-s.y)>3.6)continue;
  const seed=fract(Math.sin(x*12.9898+z*78.233+s.level*37.719)*43758.5453);if(seed>.62)continue;
  if(mood.motion==='bubble'&&terrainAt(s,x,z)!=='~')continue;
  const speed=mood.motion==='fall'?-.095:mood.motion==='rise'?.13:mood.motion==='bubble'?.20:.045;
  const phase=fract(seed*7.31+t*speed),height=mood.motion==='bubble'?.08+phase*.75:.30+phase*(H-.65);
  const a=seed*31+t*.35,xx=x+.5+.22*Math.sin(a),zz=z+.5+.22*Math.cos(a*.81);
  if(Math.hypot(xx-s.x,zz-s.y)<.55)continue;
  const size=mood.size*(.75+seed*.5);
  sculpt(out,xx,height,zz,size,size*(mood.motion==='fall'?1.5:1),size,mood.particle,0,[[0,.35],[.5,1],[1,.35]],4);count++;
 }
 return new Float32Array(out);
}
// Boss chamber inlays use only reachable floor around the authored spawn, never a wall.
const ARENA_STYLES=[3,8,6,4,11,12,13,14,19,11,15,26];
export function arenaMesh(s){const e=s.objects.find(o=>o.type==='b');if(!e)return [];const out=[],x=e.homeX??e.x,z=e.homeY??e.y,m=ARENA_STYLES[s.level],map=effectiveMap(s);const ok=(a,b)=>map[Math.floor(b)]?.[Math.floor(a)]==='.';const n=6+s.level%5;for(const r of [.65,1.25,1.8])for(let i=0;i<n*2;i++){const a=i*Math.PI/n,b=a+.66*Math.PI/n,P=(t,r)=>[x+Math.cos(t)*r,.012,z+Math.sin(t)*r];const points=[P(a,r-.06),P(a,r),P(b,r),P(b,r-.06),P((a+b)/2,r)];if(!points.every(p=>ok(p[0],p[2])&&clear(s,{x,y:z},{x:p[0],y:p[2]})))continue;quad(out,...points.slice(0,4),[0,1,0],m);}return out;}
// Master Rooms 8.2: distinctive, non-emissive stone/metal inlays, not attack cues.
// All ribbons are split into short quads and rejected across walls, gates and hazardous terrain.
const MASTER_ROOM_ART=[
 ['El camino de los votos',31,5,'cross'],
 ['La losa de los olvidados',8,16,'tombs'],
 ['El árbol invertido',9,21,'branches'],
 ['La vía de la veta negra',10,4,'tracks'],
 ['La plaza de las aguas',2,5,'waves'],
 ['El índice de los ausentes',3,12,'pages'],
 ['La costilla del santo',13,16,'ribs'],
 ['El ojo que no ve',14,25,'eye'],
 ['El juramento de las campanas',8,19,'bells'],
 ['La rosa de las mareas',11,19,'compass'],
 ['La fractura de los nombres',10,26,'fracture'],
 ['El mapa del cielo enterrado',14,5,'orbits']
];
export function masterRoomPlan(s){const r=roomLandmark(s),a=MASTER_ROOM_ART[s.level];if(!r||!a)return null;return {...r,title:a[0],primary:a[1],secondary:a[2],motif:a[3]};}
function inlayWriter(s,out,y,accept){const map=effectiveMap(s),gates=thresholds(s),valid=(x,z)=>{const a=Math.floor(x),b=Math.floor(z);return map[b]?.[a]==='.'&&!atThreshold(gates,a,b)&&!['~','^'].includes(terrainAt(s,x,z))&&accept(x,z);};
 return (a,b,m,width=.045)=>{const dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz);if(d<1e-6)return;const n=Math.ceil(d/.15),nx=-dz/d*width/2,nz=dx/d*width/2;
  for(let i=0;i<n;i++){const u=i/n,v=(i+1)/n,x=a[0]+dx*u,z=a[1]+dz*u,X=a[0]+dx*v,Z=a[1]+dz*v,p=[[x+nx,z+nz],[X+nx,Z+nz],[X-nx,Z-nz],[x-nx,z-nz]];if(!p.concat([[(x+X)/2,(z+Z)/2]]).every(q=>valid(...q)))continue;quad(out,...p.map(q=>[q[0],y,q[1]]),[0,1,0],m);}
 };
}
// Inlays remain underneath combat warnings; never use glowing materials or obstacles.
export function masterRoomMesh(s){const r=masterRoomPlan(s),out=[];if(!r)return out;const cx=r.x+r.w/2,cz=r.z+r.d/2,rx=r.w/2-.23,rz=r.d/2-.23,m=r.primary,t=r.secondary,write=inlayWriter(s,out,.006,(x,z)=>x>r.x&&x<r.x+r.w&&z>r.z&&z<r.z+r.d);
 const line=(a,b,c=m,w=.065)=>write([cx+a[0]*rx,cz+a[1]*rz],[cx+b[0]*rx,cz+b[1]*rz],c,w);
 const path=(p,c=m,w=.065)=>{for(let i=1;i<p.length;i++)line(p[i-1],p[i],c,w);};
 const ring=(x,z,a,b,c=m,n=24,offset=0)=>path(Array.from({length:n+1},(_,i)=>{const q=offset+i*2*Math.PI/n;return [x+a*Math.cos(q),z+b*Math.sin(q)];}),c,.045);
 switch(r.motif){
 case 'cross':for(const k of [-.15,.15]){line([k,-.93],[k,.93],t);line([-.67,k],[.67,k],t);}ring(0,0,.49,.43,m,12);break;
 case 'tombs':for(const k of [-.58,0,.58]){path([[k-.19,-.66],[k-.19,.66],[k+.19,.66],[k+.19,-.66],[k-.19,-.66]],t);line([k-.13,.15],[k+.13,.15],m);}break;
 case 'branches':line([0,-.92],[0,.92],m,.09);for(const k of [-1,1])for(const v of [-.55,0,.55])path([[0,v],[k*.36,v-.14],[k*.72,v-.29]],t);ring(0,-.63,.19,.15,m,12);break;
 case 'tracks':for(const k of [-.38,.38])line([k,-.92],[k,.92],t,.09);for(let i=0;i<6;i++)line([-.47,-.80+i*.32],[.47,-.80+i*.32],m);break;
 case 'waves':for(const k of [-.55,0,.55])path(Array.from({length:17},(_,i)=>{const a=-.92+i*1.84/16;return [a,k+.13*Math.cos(a*Math.PI*2)];}),t);break;
 case 'pages':for(const k of [-1,1]){path([[0,-.65],[k*.73,-.80],[k*.73,.62],[0,.77],[0,-.65]],t);for(let j=0;j<4;j++)line([k*.13,-.39+j*.23],[k*.58,-.50+j*.23],m,.04);}break;
 case 'ribs':line([0,-.90],[0,.90],t,.085);for(const k of [-1,1])for(const v of [-.72,-.36,0,.36,.72])path([[0,v],[k*.42,v-.11],[k*.72,v-.06]],m);break;
 case 'eye':path([[-.9,0],[-.44,-.45],[0,-.55],[.44,-.45],[.9,0],[.44,.45],[0,.55],[-.44,.45],[-.9,0]],t);ring(0,0,.24,.35,m,16);break;
 case 'bells':for(const k of [-.42,.42]){path([[k,-.65],[k-.27,.27],[k+.27,.27],[k,-.65]],t);line([k-.34,.40],[k+.34,.40],m);ring(k,.58,.06,.10,t,8);}break;
 case 'compass':ring(0,0,.75,.75,t);for(let j=0;j<8;j++){const a=j*Math.PI/4,b=a+.13;path([[Math.cos(a)*.70,Math.sin(a)*.70],[0,0],[Math.cos(b)*.48,Math.sin(b)*.48]],m);}break;
 case 'fracture':ring(0,0,.86,.78,t,4);path([[-.70,-.40],[-.20,-.11],[-.38,.17],[.24,.32],[.55,.76]],m,.085);path([[-.20,-.11],[.28,-.38],[.52,-.72]],t);break;
 case 'orbits':ring(0,0,.84,.80,t,32);ring(0,0,.51,.51,m,24);line([-.91,0],[.91,0],t);line([0,-.91],[0,.91],t);for(let j=0;j<8;j++){const a=j*Math.PI/4;ring(.68*Math.cos(a),.68*Math.sin(a),.045,.06,t,6);}break;
 }
 return out;
}
// Guardian-specific pavement geometry; anchored to original encounter, not current position.
export function masterArenaMesh(s){const e=s.objects.find(o=>o.type==='b'),out=[];if(!e)return out;const x=e.homeX??e.x,z=e.homeY??e.y,p=MASTER_ROOM_ART[s.level];if(!p)return out;const write=inlayWriter(s,out,.012,(a,b)=>clear(s,{x,y:z},{x:a,y:b})),m=p[1],t=p[2];
 // Continuous small central emblem with outer motifs clipped to valid dry floor.
 const line=(a,b,c=m,w=.055)=>write([x+a[0],z+a[1]],[x+b[0],z+b[1]],c,w);
 const path=(a,c=m,w=.055)=>{for(let i=1;i<a.length;i++)line(a[i-1],a[i],c,w);};
 const ring=(r,n,c=m,offset=0)=>path(Array.from({length:n+1},(_,i)=>{const a=offset+i*2*Math.PI/n;return [Math.cos(a)*r,Math.sin(a)*r];}),c);
 const spoke=(a,b,c,d,mat=t)=>line([Math.cos(a)*c,Math.sin(a)*c],[Math.cos(b)*d,Math.sin(b)*d],mat);
 const [n,turn]=[[4,Math.PI/4],[6,0],[6,Math.PI/6],[4,0],[8,Math.PI/8],[4,Math.PI/4],[8,0],[3,Math.PI/2],[6,0],[12,0],[5,Math.PI/2],[12,Math.PI/12]][s.level];
 ring(.30,n,t,turn);ring(.85,n,m,turn);
 for(let j=0;j<n;j++){const a=j*2*Math.PI/n+turn;switch(p[3]){
 case 'branches':case 'ribs':spoke(a,a,.43,1.22);spoke(a,a+.26,.79,1.40);spoke(a,a-.26,.79,1.40);break;
 case 'waves':case 'compass':spoke(a,a+.26,.50,1.27);spoke(a+.26,a+.48,1.27,1.46);break;
 case 'fracture':spoke(a,a+.18,.36,1.03);spoke(a+.18,a-.12,1.03,1.43);break;
 case 'orbits':spoke(a,a,.84,1.36);spoke(a,a+.12,1.36,1.36,m);break;
 default:spoke(a,a,.45,1.38);spoke(a,a+.23,1.38,1.38,m);break;
 }}
 return out;
}

// Cornices bridge the narrow seam between the vault and the original room.
export function roomBorderMesh(s){const r=roomLandmark(s),out=[];if(!r)return out;
 const H=themeFor(s).height,[main,trim]=REGION_MARKS[s.level],cx=r.x+r.w/2,cz=r.z+r.d/2;
 for(const sign of [-1,1]){
  box(out,cx,H-.15,cz+sign*(r.d/2-.095),r.w-.06,.09,.13,main);
  box(out,cx+sign*(r.w/2-.095),H-.15,cz,.13,.09,r.d-.32,main);
  box(out,cx,H-.20,cz+sign*(r.d/2-.11),r.w-.14,.035,.08,trim);
  box(out,cx+sign*(r.w/2-.11),H-.20,cz,.08,.035,r.d-.36,trim);
 }
 return out;
}
// An overhead boss-chamber crown is anchored to the spawn, not to the moving enemy.
// Outer pieces are omitted at walls and portals. No change to combat clearance.
export function arenaCrownMesh(s){const e=s.objects.find(o=>o.type==='b'),out=[];if(!e)return out;
 const x=e.homeX??e.x,z=e.homeY??e.y,H=themeFor(s).height,map=effectiveMap(s),gates=thresholds(s),[main,trim]=REGION_MARKS[s.level],n=8+s.level%5;
 const valid=(a,b)=>map[Math.floor(b)]?.[Math.floor(a)]==='.'&&!atThreshold(gates,Math.floor(a),Math.floor(b));
 for(const radius of [.32,1.12])for(let j=0;j<n;j++){
  const a=j*2*Math.PI/n,b=(j+1)*2*Math.PI/n;
  const ax=x+Math.cos(a)*radius,az=z+Math.sin(a)*radius,bx=x+Math.cos(b)*radius,bz=z+Math.sin(b)*radius;
  const len=Math.hypot(bx-ax,bz-az),angle=Math.atan2(bz-az,bx-ax),dx=-Math.sin(angle)*.045,dz=Math.cos(angle)*.045;
  if(![[ax,az],[bx,bz],[(ax+bx)/2,(az+bz)/2]].every(([px,pz])=>valid(px+dx,pz+dz)&&valid(px-dx,pz-dz)))continue;
  box(out,(ax+bx)/2,H-.17,(az+bz)/2,len,.085,.08,radius<.5?trim:main,angle);
 }
 return out;
}
export function architectureMesh(s){const out=[],map=effectiveMap(s),H=themeFor(s).height,gates=thresholds(s),[main,trim]=REGION_MARKS[s.level]??REGION_MARKS[0];
 for(let z=1;z<map.length-1;z++)for(let x=1;x<map[z].length-1;x++){if(map[z][x]!=='.'||atThreshold(gates,x,z))continue;const ew=map[z][x-1]==='#'&&map[z][x+1]==='#',ns=map[z-1][x]==='#'&&map[z+1][x]==='#';if(ew===ns||(x+z+s.level)%3!==0)continue;const a=ew?0:Math.PI/2;box(out,x+.5,H-.22,z+.5,1,.18,.13,main,a);for(const d of [-.36,.36])box(out,x+.5+Math.cos(a)*d,H-.28,z+.5+Math.sin(a)*d,.14,.12,.19,trim,a);}
 const seal=s.objects.find(e=>e.type==='D');if(seal){const x=seal.x,z=seal.y;for(let j=0;j<4;j++){const a=j*Math.PI/2+s.level*Math.PI/12;box(out,x+Math.cos(a)*.28,.006,z+Math.sin(a)*.28,.16,.009,.055,trim,a);}for(let j=0;j<3+s.level%4;j++){const a=j*2*Math.PI/(3+s.level%4);box(out,x+Math.cos(a)*.39,.006,z+Math.sin(a)*.39,.09,.009,.035,main,a);}}
 for(const mesh of [roomMesh(s),roomBorderMesh(s),masterRoomMesh(s),masterArenaMesh(s),arenaCrownMesh(s)])for(const v of mesh)out.push(v);return out;
}
// Wall-mounted set dressing. The footprint stays outside the player's body clearance.
const FIXTURE_STYLES=['reliquary panel','ossuary plaque','root lattice','tool rack','water gauge','scroll cabinet','rib shrine','void sigil','bell rack','tide valve','crystal mirror','star chart'];
const fixtureCache=new WeakMap();
export function fixtureSites(s){const map=effectiveMap(s),old=fixtureCache.get(map);if(old?.level===s.level)return old.sites;const room=roomLandmark(s),seal=s.objects.find(e=>e.type==='D'),cx=room?room.x+room.w/2:seal?.x??s.x,cz=room?room.z+room.d/2:seal?.y??s.y,gates=thresholds(s),lamps=wallLights(s),candidates=[];
 for(let z=1;z<map.length-1;z++)for(let x=1;x<map[z].length-1;x++){if(map[z][x]!=='.'||atThreshold(gates,x,z))continue;for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){if(map[z+dz]?.[x+dx]!=='#'||atThreshold(gates,x+dx,z+dz)||lamps.some(l=>Math.floor(l.x)===x&&Math.floor(l.z)===z))continue;candidates.push({x,z,dx,dz,style:FIXTURE_STYLES[s.level],score:Math.hypot(x+.5-cx,z+.5-cz)});}}
 candidates.sort((a,b)=>a.score-b.score||a.z-b.z||a.x-b.x||a.dx-b.dx||a.dz-b.dz);const sites=[];for(const p of candidates){if(sites.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<1.5))continue;sites.push(p);if(sites.length===5)break;}fixtureCache.set(map,{level:s.level,sites});return sites;}
export function fixtureMesh(s,f){const out=[],{x,z,dx,dz}=f,ax=x+.5+dx*.5,az=z+.5+dz*.5,rot=dx?Math.PI/2:0,[main,trim]=REGION_MARKS[s.level]??REGION_MARKS[0];
 const P=(u,y,depth)=>[ax+dz*u-dx*depth,y,az-dx*u-dz*depth];
 const B=(u,y,w,h,d,m,offset=.003)=>{const [px,py,pz]=P(u,y,offset+d/2);box(out,px,py,pz,w,h,d,m,rot);};
 const L=(a,b,m=trim,w=.026)=>bone(out,P(a[0],a[1],.112),P(b[0],b[1],.112),w,w,m,true);
 const ring=(y,r,m=trim,n=12)=>{for(let j=0;j<n;j++){const a=j*Math.PI*2/n,b=(j+1)*Math.PI*2/n;L([Math.cos(a)*r,y+Math.sin(a)*r],[Math.cos(b)*r,y+Math.sin(b)*r],m);}};
 B(0,.51,.68,.96,.035,main);for(const q of [-1,1]){B(q*.32,.52,.034,.94,.055,trim);B(0,q===-1?.52:1.425,.65,.035,.055,trim);}B(0,.47,.72,.055,.09,main);
 switch(s.level){
 case 0:for(const q of [-1,1]){B(q*.19,.68,.14,.53,.035,5,.04);L([q*.26,1.21],[q*.19,1.32],5);L([q*.19,1.32],[q*.12,1.21],5);}ring(1.13,.14,5);B(0,.76,.045,.30,.05,5,.045);B(0,.91,.23,.04,.05,5,.045);break;
 case 1:for(const q of [-1,0,1]){B(q*.19,.70,.13,.40,.05,8,.04);B(q*.19,1.13,.16,.13,.07,16,.035);B(q*.19,1.16,.06,.035,.022,10,.105);}L([-.23,.63],[.23,.63],16);break;
 case 2:for(const q of [-1,0,1]){L([q*.19,.58],[q*.08,.92],9,.04);L([q*.08,.92],[q*.22,1.35],9,.04);L([q*.08,.92],[q*.22+.04,1.09],15);}break;
 case 3:for(const q of [-1,0,1]){B(q*.20,.65,.055,.60,.05,3,.04);B(q*.20,1.18,.15,.07,.07,4,.038);}L([-.27,.84],[.27,.84],4,.035);break;
 case 4:B(0,.63,.22,.66,.04,11,.04);for(let j=0;j<7;j++)B(-.16,.68+j*.09,.065,.022,.035,5,.065);L([.15,.66],[.15,1.31],5);break;
 case 5:for(let j=0;j<3;j++){const y=.68+j*.23;B(0,y,.57,.035,.09,3,.02);for(let k=0;k<4;k++)B(-.21+k*.14,y+.035,.10,.12+(k%2)*.04,.05,[12,21,30,27][k],.04);}break;
 case 6:for(const q of [-1,1])for(let j=0;j<4;j++){const y=.65+j*.17;L([0,y],[q*.20,y+.055],13,.045);L([q*.20,y+.055],[q*.27,y+.15],6,.035);}B(0,.61,.08,.72,.06,13,.04);break;
 case 7:ring(1,.25,26);ring(1,.12,14,8);for(let j=0;j<6;j++){const a=j*Math.PI/3;L([Math.cos(a)*.12,1+Math.sin(a)*.12],[Math.cos(a)*.24,1+Math.sin(a)*.24],26);}break;
 case 8:for(const q of [-1,1]){L([q*.14,1.33],[q*.14,1.14],19,.035);B(q*.14,.85,.18,.28,.07,5,.035);B(q*.14,.82,.22,.05,.07,19,.035);B(q*.14,.77,.035,.07,.05,19,.035);}break;
 case 9:ring(1,.25,5,12);ring(1,.07,19,8);for(let j=0;j<4;j++){const a=j*Math.PI/2;L([Math.cos(a)*.07,1+Math.sin(a)*.07],[Math.cos(a)*.24,1+Math.sin(a)*.24],5,.035);}break;
 case 10:for(const q of [-1,1]){L([0,1.32],[q*.24,1],26,.05);L([q*.24,1],[0,.68],26,.05);}B(0,.83,.24,.34,.045,26,.04);break;
 default:ring(1,.26,5);ring(1,.17,26,10);for(let j=0;j<8;j++){const a=j*Math.PI/4;L([Math.cos(a)*.21,1+Math.sin(a)*.21],[Math.cos(a)*.26,1+Math.sin(a)*.26],5);}L([-.12,.87],[.15,1.16],26);break;
 }return out;}
// Masterpiece 8.2 — hand-placed narrative wall compositions, two per realm.
// [name, cell x,z, adjacent wall dx,dz]. No random placement or map mutation.
const MASTER_SITES=[
 [['Retablo de los votos',15,7,1,0],['Relicario del sacristán',2,1,0,-1]],
 [['Sepulcro del nombre borrado',15,7,1,0],['Tablillas de sal',2,1,0,-1]],
 [['Santuario de la raíz madre',17,9,1,0],['Semillero de Mara',2,1,0,-1]],
 [['Fragua de la veta muda',17,8,1,0],['Herramientas de los ausentes',2,1,0,-1]],
 [['Compuerta de la marea',9,9,0,-1],['Medidor de la inundación',2,1,0,-1]],
 [['Archivo de los nombres tachados',17,9,1,0],['Mesa de los copistas',2,1,0,-1]],
 [['Relieve del santo',15,11,0,1],['Exvotos de la novicia',4,1,0,-1]],
 [['Mandorla de la garganta',12,7,1,0],['Memorial del testigo',2,1,0,-1]],
 [['Trono de las campanas',14,10,0,-1],['Campana sin badajo',2,1,0,-1]],
 [['Válvula del océano',17,9,1,0],['Medidor de profundidad',2,1,0,-1]],
 [['Mausoleo de la reina',17,9,1,0],['Espejo de la despedida',2,1,0,-1]],
 [['Meridiano de los nombres',17,9,1,0],['Carta del primer astro',2,1,0,-1]]
];
export function masterSites(s){
 const map=effectiveMap(s),gates=thresholds(s),lamps=wallLights(s);
 return (MASTER_SITES[s.level]??[]).map(([name,x,z,dx,dz],i)=>({name,x,z,dx,dz,primary:i===0})).filter(f=>map[f.z]?.[f.x]==='.'&&map[f.z+f.dz]?.[f.x+f.dx]==='#'&&!atThreshold(gates,f.x,f.z)&&!atThreshold(gates,f.x+f.dx,f.z+f.dz)&&!lamps.some(l=>Math.floor(l.x)===f.x&&Math.floor(l.z)===f.z));
}
export function masterRelief(s,f){
 const out=[],H=themeFor(s).height,[main,trim]=REGION_MARKS[s.level],scale=f.primary?1:.72,base=f.primary?.24:.48,top=Math.min(H-.32,base+1.66*scale),height=top-base,ax=f.x+.5+f.dx*.5,az=f.z+.5+f.dz*.5,rot=f.dx?Math.PI/2:0;
 const P=(u,v,d)=>[ax+f.dz*u*scale-f.dx*d,base+v*height,az-f.dx*u*scale-f.dz*d];
 const B=(u,v,w,h,d,m,offset=.003)=>{const [x,y,z]=P(u,v,offset+d/2);box(out,x,y,z,w*scale,h*height,d,m,rot);};
 const L=(a,b,m=trim,w=.026)=>bone(out,P(a[0],a[1],.083),P(b[0],b[1],.083),w*scale,w*scale,m,true);
 const arc=(u,v,rx,ry,m=trim,n=16,start=0,end=Math.PI*2)=>{for(let i=0;i<n;i++){const a=start+(end-start)*i/n,b=start+(end-start)*(i+1)/n;L([u+Math.cos(a)*rx,v+Math.sin(a)*ry],[u+Math.cos(b)*rx,v+Math.sin(b)*ry],m,.028);}};
 B(0,0,.79,1,.028,main);B(0,.01,.84,.055,.092,trim);B(0,.94,.84,.055,.092,trim);
 for(const k of [-1,1]){B(k*.375,.06,.065,.88,.064,trim);B(k*.375,.08,.105,.07,.092,main);B(k*.375,.84,.105,.07,.092,main);}
 switch(s.level){
 case 0:
  for(const k of [-1,1]){L([k*.30,.22],[k*.30,.62],31,.05);L([k*.30,.62],[k*.20,.79],31,.05);L([k*.20,.79],[0,.91],31,.05);}
  B(0,.20,.49,.09,.10,5);arc(0,.64,.12,.12,5);L([0,.31],[0,.73],5,.035);L([-.14,.51],[.14,.51],5,.035);break;
 case 1:
  B(0,.12,.48,.64,.045,8,.029);arc(0,.75,.24,.14,16,12,0,Math.PI);for(let j=0;j<6;j++)L([-.23,.22+j*.077],[.22-(j%3)*.07,.22+j*.077],j===3?25:16,.021);arc(0,.68,.09,.065,16,10);break;
 case 2:
  for(const k of [-1,1]){L([k*.29,.12],[k*.11,.34],9,.060);L([k*.11,.34],[k*.19,.58],9,.052);L([k*.19,.58],[k*.04,.84],9,.042);L([k*.19,.58],[k*.31,.73],28,.032);}
  arc(0,.53,.115,.18,15,12);L([0,.17],[0,.39],21,.04);L([0,.68],[0,.88],21,.032);break;
 case 3:
  B(0,.23,.55,.09,.075,4,.028);B(0,.13,.22,.11,.07,10,.025);L([-.28,.81],[.22,.37],18,.051);L([.25,.78],[-.18,.37],3,.055);L([-.32,.77],[-.18,.88],4,.075);L([.15,.88],[.33,.75],18,.065);break;
 case 4:
  B(0,.12,.40,.70,.043,11,.029);for(let j=0;j<5;j++)L([-.23,.22+j*.12],[.23,.22+j*.12],5,.030);L([-.29,.17],[-.29,.83],19,.055);L([.29,.17],[.29,.83],19,.055);arc(0,.65,.14,.12,5);break;
 case 5:
  for(let j=0;j<3;j++){B(0,.20+j*.21,.59,.041,.087,3,.018);for(let k=0;k<4;k++)B(-.23+k*.15,.25+j*.21,.11,.10+(k%2)*.035,.053,[12,21,30,27][k],.037);}
  L([-.24,.85],[.24,.85],16,.023);L([-.15,.89],[.17,.82],25,.033);break;
 case 6:
  L([0,.14],[0,.87],13,.055);for(const k of [-1,1])for(let j=0;j<5;j++){const v=.23+j*.12;L([0,v],[k*.18,v+.045],16,.034);L([k*.18,v+.045],[k*.29,v+.11],6,.042);}arc(0,.51,.09,.12,24,12);break;
 case 7:
  arc(0,.54,.29,.30,26,18,.20,Math.PI*2-.20);arc(0,.54,.17,.19,14,12);arc(0,.54,.07,.10,24,10);for(const k of [-1,1]){L([k*.22,.20],[k*.11,.34],25,.04);L([k*.22,.85],[k*.11,.73],25,.04);}break;
 case 8:
  for(const k of [-1,1]){L([k*.18,.85],[k*.18,.67],19,.032);L([k*.18,.67],[k*.28,.43],5,.05);L([k*.18,.67],[k*.08,.43],5,.05);B(k*.18,.39,.24,.055,.075,19,.025);}
  B(0,.15,.46,.085,.09,8,.022);L([-.24,.24],[-.24,.35],8,.05);L([.24,.24],[.24,.35],8,.05);break;
 case 9:
  arc(0,.51,.27,.25,19,18);arc(0,.51,.12,.11,5,12);for(let j=0;j<6;j++){const a=j*Math.PI/3;L([Math.cos(a)*.10,.51+Math.sin(a)*.09],[Math.cos(a)*.25,.51+Math.sin(a)*.23],5,.035);}
  B(0,.11,.10,.15,.08,11,.03);B(0,.78,.10,.13,.08,11,.03);break;
 case 10:
  for(const k of [-1,1]){L([0,.87],[k*.28,.55],26,.054);L([k*.28,.55],[0,.18],26,.054);}
  B(0,.30,.34,.44,.038,26,.037);L([-.17,.67],[.06,.53],18,.024);L([.06,.53],[-.06,.38],18,.024);L([.06,.53],[.19,.47],18,.024);break;
 case 11:
  arc(0,.53,.28,.31,5,20);arc(0,.53,.16,.22,26,16);L([-.28,.53],[.28,.53],19,.031);L([0,.22],[0,.84],19,.031);for(let j=0;j<8;j++){const a=j*Math.PI/4;L([Math.cos(a)*.24,.53+Math.sin(a)*.26],[Math.cos(a)*.28,.53+Math.sin(a)*.30],5,.026);}arc(0,.53,.05,.06,24,8);break;
 }
 return out;
}

export function world(s){const o=[],theme=themeFor(s),H=theme.height,map=effectiveMap(s),gates=thresholds(s),masters=new Map(masterSites(s).map(f=>[`${f.x},${f.z},${f.dx},${f.dz}`,f])),fixtures=new Map(fixtureSites(s).map(f=>[`${f.x},${f.z},${f.dx},${f.dz}`,f])),room=roomLandmark(s),mood=realmMood(s);for(let z=0;z<map.length;z++)for(let x=0;x<map[z].length;x++){if(map[z][x]!=='.')continue;const tile=terrainAt(s,x,z),floor=realmFloor(s,x,z,room,mood);quad(o,[x,0,z],[x+1,0,z],[x+1,0,z+1],[x,0,z+1],[0,1,0],floor);quad(o,[x,H,z+1],[x+1,H,z+1],[x+1,H,z],[x,H,z],[0,-1,0],theme.ceiling);if(tile==='^'){for(let j=0;j<4;j++)box(o,x+.22+j*.17,.012,z+.5,.09,.06,.09,15);}
for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){if(map[z+dz]?.[x+dx]==='.')continue;if(atThreshold(gates,x+dx,z+dz))continue;const ax=x+(dx>0?1:0),az=z+(dz>0?1:0),cx=dx?ax-dx*.055:x+.5,cz=dz?az-dz*.055:z+.5;const B=(side,y,w,h,depth,m)=>box(o,cx+(dx?0:side),y,cz+(dx?side:0),dx?depth:w,h,dx?w:depth,m);if(dx)quad(o,[ax,0,z],[ax,0,z+1],[ax,H,z+1],[ax,H,z],[-dx,0,0],theme.wall,1,2);else quad(o,[x,0,az],[x+1,0,az],[x+1,H,az],[x,H,az],[0,0,-dz],theme.wall,1,2);if(atThreshold(gates,x,z))continue;const master=masters.get(`${x},${z},${dx},${dz}`);if(master){for(const v of masterRelief(s,master))o.push(v);continue;}const fixture=fixtures.get(`${x},${z},${dx},${dz}`);if(fixture){for(const v of fixtureMesh(s,fixture))o.push(v);continue;}const reliefStart=o.length,axis=dx?0:2,plane=dx?ax:az;B(0,0,1,.13,.10,31);B(0,H-.12,1,.12,.10,31);
const point=(side,h,depth=.015)=>[cx+(dx?-dx*depth:side),h,cz+(dx?side:-dz*depth)];const rod=(a,b,w,dep,m)=>bone(o,point(...a),point(...b),w,dep,m,true);const style=theme.style,seed=x*13+z*17+s.level*11;
if(style==='arch'||style==='column'||style==='niche'||style==='obelisk'){
 if(seed%3===0){B(0,.15,.13,H-.29,.09,31);shallowRelief(o,reliefStart,axis,plane);continue;}
 const mid=H*.57;for(const k of [-1,1]){B(k*.41,.13,.15,.13,.12,31);B(k*.41,mid-.08,.15,.09,.12,31);rod([k*.41,.25,.045],[k*.41,mid-.09,.045],.105,.12,31);for(let j=0;j<2;j++)rod([k*.41+(j-1)*.025,.28,.10],[k*.41+(j-1)*.025,mid-.10,.10],.018,.018,31);let last=[k*.41,mid,.035];for(let j=1;j<=6;j++){let t=j/6,side=k*.41*Math.cos(t*Math.PI/2),height=mid+(H*.86-mid)*Math.sin(t*Math.PI/2)**.78;const p=[side,height,.035];rod(last,p,.12,.13,31);last=p;} }
 if(seed%4===0){B(0,.35,.54,.10,.15,31);B(0,.45,.43,mid-.48,.08,style==='niche'?8:2);for(let j=0;j<9;j++){const a=j*Math.PI*2/9,b=(j+1)*Math.PI*2/9,r=.16;rod([Math.cos(a)*r,mid-.19+Math.sin(a)*r,.10],[Math.cos(b)*r,mid-.19+Math.sin(b)*r,.10],.023,.023,19);}}
 if(style==='obelisk'){rod([0,.31,.06],[0,mid-.23,.06],.08,.08,26);}
}else if(style==='root'||style==='rib'){
 for(let j=0;j<3;j++){let last=[-.30+j*.28,.14,.035];for(let k=1;k<=8;k++){let yy=.14+(H-.38)*k/8,p=[-.30+j*.28+Math.sin(k*.72+j+seed)*.10,yy,.045+.025*Math.sin(k)];rod(last,p,.11-k*.007,.11-k*.007,style==='root'?9:13);last=p;} }if(seed%4===0)for(let j=0;j<3;j++){let yy=.18+j*.09;rod([-.15,yy,.07],[.15,yy+.14,.12],.06,.06,15);}
}else if(style==='beam'){for(const k of [-1,1]){B(k*.42,.10,.14,H-.25,.17,3);B(k*.42,H*.61,.18,.09,.20,4);}B(0,H-.30,1,.19,.15,3);if(seed%3===0)rod([-.34,H-.34,.06],[.30,H*.45,.06],.11,.12,3);
}else if(style==='shelf'){if(seed%4===0){B(0,.15,.17,H-.29,.12,31);shallowRelief(o,reliefStart,axis,plane);continue;}for(let j=0;j<4;j++){const yy=.24+j*(H-.40)/4;B(0,yy,.91,.08,.19,3);for(let k=0;k<8;k++){let h=.14+((seed+k*7+j*3)%11)*.016;B(-.36+k*.103,yy+.08,.08,h,.15,[12,21,30,27][(k+j)%4]);}}}
else {B(0,.15,.21,H-.35,.10,31);}
shallowRelief(o,reliefStart,axis,plane);
}}for(const f of wallLights(s)){const {x,z,dx,dz,y}=f;box(o,x,y-.32,z,.11,.31,.11,3);box(o,x+dx*.045,y-.25,z+dz*.045,.19,.09,.19,5);sculpt(o,x,y-.09,z,.13,.25,.13,7,0,[[0,.64],[.4,1],[1,.04]],6);box(o,x+dx*.11,y-.46,z+dz*.11,.14,.12,.14,4);}doorMesh(o,s);for(const v of architectureMesh(s))o.push(v);for(const v of vaultMesh(s))o.push(v);return new Float32Array(o);}
// Ground telegraph: segmented ring, geometry only, no effect on collision or damage.
function solidAtPoint(s,p){return effectiveMap(s)[Math.floor(p[2])]?.[Math.floor(p[0])]!=='.';}
export function warningRing(out,x,z,r,m,s=null,source=null){const N=32,inner=Math.max(.04,r-.045);for(let i=0;i<N;i++){if(i%4===3)continue;const a=i*2*Math.PI/N,b=(i+.82)*2*Math.PI/N,P=(a,r)=>[x+Math.cos(a)*r,.018,z+Math.sin(a)*r];const ps=[P(a,inner),P(a,r),P(b,r),P(b,inner)];if(s&&!ps.every(p=>!solidAtPoint(s,p)&&(!source||clear(s,source,{x:p[0],y:p[2]}))))continue;quad(out,...ps,[0,1,0],m);}}
// Directional attacks advertise actual reach; segments stay within visible floor.
export function attackArc(out,s,e,p){const angle=e.facing??0,spread=Math.acos(p.style==='cleave'?.05:.52),r=p.range+.12;for(let i=0;i<12;i++){const a=angle-spread+2*spread*i/12,b=a+2*spread*.78/12,P=(a,r)=>[e.x+Math.cos(a)*r,.019,e.y+Math.sin(a)*r];const A=P(a,r),B=P(b,r),mid=P((a+b)/2,r);if(![A,B,mid].every(v=>clear(s,e,{x:v[0],y:v[2]})))continue;quad(out,P(a,r-.045),A,B,P(b,r-.045),[0,1,0],7);}}
// Complementary ritual glyphs bounded by the actual attack geometry.
const BOSS_GLYPHS={
 abbot:[6,'cross',.14],saltking:[8,'diamond',.12],rootmother:[7,'fork',.14],
 colossus:[4,'bar',.18],drownedking:[10,'wave',.15],scribe:[6,'bar',.11],
 fleshsaint:[5,'fork',.13],boss:[8,'cross',.17],eyeking:[9,'diamond',.10],
 leviathan:[7,'wave',.18],glassqueen:[5,'diamond',.16],astronomer:[12,'cross',.10]
};
export function bossGlyphProfile(kind){const p=BOSS_GLYPHS[kind];return p?{count:p[0],shape:p[1],size:p[2]}:null;}
const glyphCache=new WeakMap();
export function bossTelegraphMesh(s,e){
 const out=[],g=bossGlyphProfile(e.kind),p=attackProfile(e);
 if(!g||e.type!=='b'||!e.alive||e.mode!=='windup'||!p||!s.map)return out;
 const map=effectiveMap(s),key=[e.phase,e.x,e.y,e.facing,e.markX,e.markY].join(','),cached=glyphCache.get(e);
 if(cached?.map===map&&cached.key===key)return cached.mesh;
 const mark=p.style==='mark',radial=mark||p.style==='pulse'||p.style==='ring',cx=mark?e.markX:e.x,cz=mark?e.markY:e.y;
 if(![cx,cz,e.facing].every(Number.isFinite))return out;
 const radius=mark?(p.markRadius??.72):p.range+.12,inner=p.style==='ring'?p.inner:0,spread=radial?Math.PI:Math.acos(p.style==='cleave'?.05:.52);
 const valid=(x,z)=>map[Math.floor(z)]?.[Math.floor(x)]==='.'&&attackContains(s,e,p,{x,y:z});
 const stamp=(x,z,a,size,shape)=>{
  const u=[Math.cos(a),Math.sin(a)],v=[-u[1],u[0]],P=(i,j)=>[x+i*size*u[0]+j*size*v[0],z+i*size*u[1]+j*size*v[1]];
  const strip=(a,b,c,d)=>{const pts=[P(...a),P(...b),P(...c),P(...d)],samples=[...pts,[x,z],...pts.map((q,i)=>[(q[0]+pts[(i+1)%4][0])/2,(q[1]+pts[(i+1)%4][1])/2])];if(samples.every(q=>valid(...q)))quad(out,...pts.map(q=>[q[0],.021,q[1]]),[0,1,0],7);};
  if(shape==='diamond')strip([1,0],[0,.65],[-1,0],[0,-.65]);
  else if(shape==='bar')strip([-.9,-.22],[.9,-.22],[.9,.22],[-.9,.22]);
  else if(shape==='cross'){strip([-.85,-.16],[.85,-.16],[.85,.16],[-.85,.16]);strip([-.16,-.85],[.16,-.85],[.16,-.20],[-.16,-.20]);strip([-.16,.20],[.16,.20],[.16,.85],[-.16,.85]);}
  else if(shape==='fork'){strip([-.8,-.12],[.1,-.12],[.1,.12],[-.8,.12]);strip([.05,-.10],[.8,-.65],[.94,-.44],[.20,.12]);strip([.05,.10],[.8,.65],[.94,.44],[.20,-.12]);}
  else{strip([-.8,-.4],[-.06,.22],[.1,.03],[-.65,-.55]);strip([-.06,.22],[.8,-.27],[.68,-.46],[-.20,.03]);}
 };
 for(const frac of [.42,.78]){const r=inner+(radius-inner)*frac;for(let i=0;i<g.count;i++){const a=e.facing-spread+2*spread*(i+.5)/g.count;stamp(cx+Math.cos(a)*r,cz+Math.sin(a)*r,a,Math.min(g.size,(radius-inner)*.12),g.shape);}}
 glyphCache.set(e,{map,key,mesh:out});return out;
}

// Twelve original ritual monuments, with a consistent footprint and readable glowing seal.
const SEAL_FORMS=[['reliquary',31,5],['sarcophagus',8,16],['root',9,15],['forge',10,4],['well',11,5],['lectern',3,12],['altar',13,6],['obelisk',14,26],['bell',8,19],['tide',11,15],['prism',26,18],['orrery',14,5]];
export function sealMesh(out,s,e){const x=e.x,z=e.y,t=s.time,[kind,main,trim]=SEAL_FORMS[s.level]??SEAL_FORMS[0],B=(dx,y,dz,w,h,d,m,a=0)=>box(out,x+dx,y,z+dz,w,h,d,m,a),S=(dx,y,dz,w,h,d,m,a=0,p=undefined,n=10)=>sculpt(out,x+dx,y,z+dz,w,h,d,m,a,p,n),J=(a,b,w,d,m)=>bone(out,[x+a[0],a[1],z+a[2]],[x+b[0],b[1],z+b[2]],w,d,m,true);
 S(0,.015,0,.68,.17,.68,main,Math.PI/8,[[0,1],[.3,1],[1,.85]],8);S(0,.185,0,.51,.10,.51,trim,Math.PI/8,[[0,1],[1,.83]],8);
 let height=1.30;
 if(kind==='reliquary'){S(0,.285,0,.43,.98,.43,main,Math.PI/4,[[0,1],[.16,.83],[.85,.83],[1,1]],8);for(const d of [-1,1]){B(d*.20,.39,0,.045,.67,.40,trim);B(0,.39,d*.20,.40,.67,.045,trim);}S(0,1.26,0,.56,.30,.56,trim,Math.PI/4,[[0,1],[.3,1],[1,.08]],4);height=1.58;}
 else if(kind==='sarcophagus'){S(0,.285,0,.49,1.06,.35,main,0,[[0,.75],[.35,1],[.80,.88],[1,.54]],8);for(const d of [-1,1])J([d*.16,.45,-.17],[d*.10,1.17,-.13],.06,.06,trim);S(0,1.25,0,.29,.26,.26,trim,0,[[0,.85],[.55,1],[1,.5]],10);height=1.56;}
 else if(kind==='root'||kind==='altar'){for(let j=0;j<5;j++){const a=j*Math.PI*2/5;J([Math.cos(a)*.26,.27,Math.sin(a)*.26],[Math.cos(a+.6)*.09,.92,Math.sin(a+.6)*.09],.13,.13,main);J([Math.cos(a+.6)*.09,.92,Math.sin(a+.6)*.09],[Math.cos(a)*.19,1.22,Math.sin(a)*.19],.10,.10,trim);}S(0,1.08,0,.39,.29,.39,main,0,[[0,.65],[.55,1],[1,.75]],10);height=1.42;}
 else if(kind==='forge'){S(0,.28,0,.40,.71,.40,main,Math.PI/4,[[0,.93],[.25,.78],[.8,.52],[1,1]],8);B(0,.96,0,.59,.22,.35,trim);B(0,1.18,0,.35,.08,.28,5);height=1.34;}
 else if(kind==='well'||kind==='tide'){S(0,.28,0,.51,.65,.51,main,0,[[0,.85],[.25,1],[.80,.9],[1,1]],12);S(0,.91,0,.60,.13,.60,trim,0,[[0,.90],[1,1]],12);for(let j=0;j<4;j++){const a=j*Math.PI/2;J([Math.cos(a)*.23,1.00,Math.sin(a)*.23],[Math.cos(a+.3)*.10,1.28,Math.sin(a+.3)*.10],.065,.065,trim);}height=1.27;}
 else if(kind==='lectern'){S(0,.285,0,.36,.83,.36,main,Math.PI/4,[[0,1],[.25,.77],[.90,.65],[1,1]],4);B(0,1.10,0,.57,.10,.38,main);B(-.14,1.21,0,.25,.055,.32,trim,.08);B(.14,1.21,0,.25,.055,.32,trim,-.08);height=1.36;}
 else if(kind==='obelisk'||kind==='prism'){S(0,.28,0,.42,1.28,.42,main,Math.PI/4,[[0,.75],[.24,1],[.76,.82],[1,.04]],kind==='prism'?6:4);for(let j=0;j<4;j++){const a=j*Math.PI/2;J([Math.cos(a)*.23,.35,Math.sin(a)*.23],[Math.cos(a)*.10,.95,Math.sin(a)*.10],.055,.055,trim);}height=1.61;}
 else if(kind==='bell'){for(const dx of [-.22,.22])B(dx,.28,0,.075,.99,.17,main);B(0,1.22,0,.58,.11,.21,trim);S(0,.61,0,.39,.55,.39,trim,0,[[0,1],[.16,.92],[.66,.58],[1,.40]],12);S(0,.55,0,.12,.17,.12,main);height=1.39;}
 else {S(0,.285,0,.36,.79,.36,main,Math.PI/8,[[0,1],[.2,.72],[.85,.72],[1,.9]],8);for(let j=0;j<12;j++){const a=j*Math.PI/6,b=a+Math.PI/6;J([Math.cos(a)*.29,1.28+Math.sin(a)*.29,0],[Math.cos(b)*.29,1.28+Math.sin(b)*.29,0],.045,.045,trim);J([0,1.28+Math.cos(a)*.29,Math.sin(a)*.29],[0,1.28+Math.cos(b)*.29,Math.sin(b)*.29],.035,.035,trim);}height=1.28;}
 S(0,height+.025*Math.sin(t*2.7),0,.19,.23,.19,7,t*.5,[[0,.04],[.5,1],[1,.04]],6);
}
// Conservative swept radii from the 7.7.7 WebGL spawn audit, rounded upward.
// A proportional visual fit preserves anatomy; it is deliberately bounded to 75%
// in narrow corridors. It does not change hitboxes, AI, paths, home or saves.
// Fixed, authored horizontal proportion changes for the nine remaining contact offenders.
// Preserve vertical anatomy, triangle topology and telegraphs; legacy generators are untouched.
const COMPACT_SILHOUETTES={abbot:.72,brute:.84,saltking:.70,rootmother:.84,scribe:.68,fleshsaint:.60,eyehound:.88,eyeking:.72,glassqueen:.72};
export function creatureSilhouette(id){return COMPACT_SILHOUETTES[id]??1;}
export function compactCreatureRig(id,bones){const f=creatureSilhouette(id);if(f===1)return bones;const point=([x,y,z])=>[x*f,y,z*f];return bones.map(b=>({...b,start:point(b.start),end:point(b.end)}));}

const VISUAL_RADII={sentinel:.63,stalker:.62,abbot:.87,brute:.75,saltking:.90,rootmother:.75,colossus:0.68,drownedking:0.63,scribe:.93,fleshsaint:1.04,boss:.83,blindguard:.68,whisperer:.78,eyehound:.72,bellkeeper:.61,reefwalker:.59,eel:.76,drownedoracle:.61,shellback:.82,leviathan:.66,glassknight:.66,shardling:.42,prism:.41,ossuary:.62,glassqueen:.88,clockhand:.72,starlarva:.65,astrologer:.54,orbitguard:.61,eclipse:.81,astronomer:0.63,eyeking:.87};
export function creatureVisualFit(s,e){
 if(!s.map||!Number.isFinite(e.x)||!Number.isFinite(e.y))return 1;
 const r=VISUAL_RADII[e.kind]*creatureSilhouette(e.kind);if(!r)return 1;
 const map=effectiveMap(s),ix=Math.floor(e.x),iz=Math.floor(e.y);let distance=r+.02;
 for(let z=iz-2;z<=iz+2;z++)for(let x=ix-2;x<=ix+2;x++){
  if(map[z]?.[x]==='.')continue;
  const dx=Math.max(x-e.x,0,e.x-x-1),dz=Math.max(z-e.y,0,e.y-z-1);
  distance=Math.min(distance,Math.hypot(dx,dz));
 }
 const clearance=Math.max(.75,Math.min(1,(distance-.015)/r));
 // The salt king's crown exceeds the 2.25-cell catacomb ceiling at full scale.
 // The cap is applied only in a low-ceiling region, even in an open chamber.
 const headroom=e.kind==='saltking'?Math.min(1,(themeFor(s).height-.06)/2.40):1;
 return Math.min(clearance,headroom);
}

export function objects(s,skipCreature=()=>false,motionFor=()=>null,enhanced=false,fitEnabled=true,reduced=false){let o=[];for(const e of s.objects){const tracked=motionFor(e);if(!e.alive&&!tracked?.deathActive)continue;let x=e.x,z=e.y,t=s.time;const B=(dx,y,dz,w,h,d,m,a=0)=>box(o,x+dx,y,z+dz,w,h,d,m,a);if(e.type==='c'){for(let j=0;j<8;j++){let a=j*Math.PI/4;B(Math.cos(a)*.27,.02,Math.sin(a)*.27,.18,.14,.17,5,a);}B(0,.08,0,.46,.10,.12,3,.6);B(0,.1,0,.46,.10,.12,3,-.6);for(let j=0;j<5;j++){let a=t*5+j*2;sculpt(o,x+Math.sin(a)*.09,.18+j*.06,z+Math.cos(a)*.07,.23-j*.028,.18+.06*Math.sin(a),.2-j*.025,7,a,[[0,.65],[.28,1],[1,.04]],6);}}else if(e.type==='D'){sealMesh(o,s,e);}else if(RESOURCE_TYPES.includes(e.type)){if(e.type==='l'){B(0,.04,0,.40,.045,.28,8,.24);for(let j=0;j<4;j++)B(0,.088,(j-1.5)*.045,.23,.006,.012,3,.24);continue;}if(e.type==='?'){B(0,0,0,.34,.23,.32,3);B(0,.23,0,.34,.055,.32,5);B(0,.12,-.17,.07,.08,.035,7);continue;}if('ot'.includes(e.type)){for(let j=0;j<4;j++)B(Math.cos(j*2.4)*.13,.02,Math.sin(j*2.4)*.13,.18,.15+j*.05,.17,e.type==='o'?10:8,j);continue;}if('wp'.includes(e.type)){for(let j=0;j<3;j++)B(0,.05+j*.1,0,.39,.10,.15,e.type==='w'?3:6,j*.8);continue;}for(let j=0;j<4;j++){let a=j*2.4;let dx=Math.cos(a)*.16,dz=Math.sin(a)*.16;B(dx,0,dz,.07,.18+j*.025,.07,5);B(dx,.16+j*.025,dz,.21,.10,.21,e.type==='h'?4:e.type==='n'?15:6,a);B(dx,.25+j*.025,dz,.12,.045,.12,6,a);}}else{let boss=e.type==='b',profile=attackProfile(e);if(e.alive&&e.mode==='windup'&&profile){if(profile.style==='mark')warningRing(o,e.markX,e.markY,profile.markRadius??.72,7,s,e);else if(profile.style==='pulse'||profile.style==='ring'){warningRing(o,x,z,profile.range+.12,7,s,e);if(profile.style==='ring')warningRing(o,x,z,profile.inner,15,s,e);}else attackArc(o,s,e,profile);if(boss&&(enhanced||tracked))for(const v of bossTelegraphMesh(s,e))o.push(v);}if(skipCreature(e))continue;const motion=tracked;const surface=(enhanced||motion)?sculptSurface:m=>creatureSurface(m,e.kind);const start=o.length;const poseEntity=e.alive?e:{...e,mode:'idle',hitFlash:0};const timing=motion&&profile?combatTiming(s,e,profile):null;const envelope=timing?(e.mode==='windup'?attackEnvelope(1-e.timer/timing.windup):e.mode==='recover'?recoverEnvelope(1-e.timer/timing.recovery):0):null;const pose=motion?{...motion,attackAmount:Number.isFinite(envelope)?envelope:0}:null;let scale=(boss?(e.kind==='colossus'?1.45:e.kind==='scribe'?1.12:1.25):e.kind==='brute'?1.18:e.kind==='stalker'?.86:1)*(fitEnabled&&(enhanced||motion)?(motion?.fit??creatureVisualFit(s,e)):1),ang=motion?.angle??(Number.isFinite(e.facing)?e.facing:Math.atan2(s.y-z,s.x-x)),co=Math.cos(ang),si=Math.sin(ang);const L=(a,y,b,w,h,d,m,rot=0)=>B((a*co-b*si)*scale,y*scale,(a*si+b*co)*scale,w*scale,h*scale,d*scale,surface(m),ang+rot);const S=(a,y,b,w,h,d,m,rot=0,profile=undefined,sides=8)=>sculpt(o,x+(a*co-b*si)*scale,y*scale,z+(a*si+b*co)*scale,w*scale,h*scale,d*scale,surface(m),ang+rot,profile,sides);const transform=([a,b,c])=>[x+(a*co-c*si)*scale,b*scale,z+(a*si+c*co)*scale];const J=(a,b,w,d,m)=>bone(o,transform(a),transform(b),w*scale,d*scale,e.hitFlash>0?23:surface(m));const W=(knots,m,sides=10)=>organicSweep(o,knots.map(k=>[...transform(k.slice(0,3)),k[3]*scale,k[4]*scale]),e.hitFlash>0?23:surface(m),sides);if(!((enhanced||motion)&&(authenticCreature(poseEntity,t,L,S,J,pose,W)||nightmareBoss(poseEntity,t,L,S,J,pose,W)))){if(!rebornBoss(poseEntity,t,L,S,J))creatureArt(poseEntity,t,L,S,J,pose);}const narrow=(enhanced||motion)?creatureSilhouette(e.kind):1;if(narrow!==1){for(let i=start;i<o.length;i+=9){o[i]=x+(o[i]-x)*narrow;o[i+2]=z+(o[i+2]-z)*narrow;o[i+3]/=narrow;o[i+5]/=narrow;const n=Math.hypot(o[i+3],o[i+4],o[i+5]);for(let k=3;k<6;k++)o[i+k]/=n;}}if((enhanced||motion)&&((boss&&e.phase===2)||(!e.alive&&motion?.deathActive))){const [sx,sy,sz]=bossBodyPose(e,motion);for(let i=start;i<o.length;i+=9){o[i]=x+(o[i]-x)*sx;o[i+1]*=sy;o[i+2]=z+(o[i+2]-z)*sz;o[i+3]/=sx;o[i+4]/=sy;o[i+5]/=sz;const n=Math.hypot(o[i+3],o[i+4],o[i+5]);for(let k=3;k<6;k++)o[i+k]/=n;}} const reaction=creatureImpact(s,e,reduced);if(reaction.dx||reaction.dz){for(let i=start;i<o.length;i+=9){const h=o[i+1];o[i]+=reaction.dx*h;o[i+2]+=reaction.dz*h;o[i+4]-=reaction.dx*o[i+3]+reaction.dz*o[i+5];const n=Math.hypot(o[i+3],o[i+4],o[i+5]);if(n>0)for(let k=3;k<6;k++)o[i+k]/=n;}} }}return new Float32Array(o);}
// Optional props and camp inhabitants. Separate from combat and resource objects.
// Render-only animation state; saves keep the original logical mechanism states.
const propAnimations=new WeakMap();
export function propProgress(s,id,target,duration=.45){let e=propAnimations.get(s);if(!e||e.map!==s.map||s.time<e.time){e={map:s.map,time:s.time,props:new Map()};propAnimations.set(s,e);}e.time=s.time;let p=e.props.get(id);const end=target?1:0;const at=p=>{const t=Math.max(0,Math.min(1,(s.time-p.start)/duration));return p.from+(p.to-p.from)*t*t*(3-2*t);};if(!p){p={from:end,to:end,start:s.time};e.props.set(id,p);}else if(p.to!==end){p={from:at(p),to:end,start:s.time};e.props.set(id,p);}return at(p);}
// Rotate lid vertices and normals around a fixed horizontal hinge.
export function hingedLid(out,x,z,progress){const hingeY=.38,hingeZ=z+.20,angle=progress*Math.PI*.48,co=Math.cos(angle),si=Math.sin(angle),lid=[];box(lid,x,hingeY,z,.61,.09,.43,3);for(const dx of [-.24,.24])box(lid,x+dx,hingeY+.09,z,.055,.025,.43,5);for(let i=0;i<lid.length;i+=9){const y=lid[i+1]-hingeY,d=lid[i+2]-hingeZ,ny=lid[i+4],nz=lid[i+5];lid[i+1]=hingeY+y*co-d*si;lid[i+2]=hingeZ+y*si+d*co;lid[i+4]=ny*co-nz*si;lid[i+5]=ny*si+nz*co;}for(const v of lid)out.push(v);}
// Reliefs are attached to existing walls; they do not occupy a navigation cell.
const VESTIGE_GLYPHS=[["00100","01110","11011","11111","00100"],["11011","10001","11111","10101","11011"],["00100","01110","10101","01110","00100"],["10101","11111","01110","01110","11111"],["00100","10101","01110","00100","01010"],["10001","01010","00100","01110","10101"],["11111","00100","11111","00100","11111"],["01110","11011","10001","11011","01110"],["01110","11000","10000","11000","01110"],["10001","11111","00100","10101","01110"],["11111","10101","10101","10001","11111"],["10001","11011","10101","10001","11111"],["11011","10001","01010","00100","10101"],["01110","10101","11111","10101","01110"],["10001","10001","01010","10001","10001"],["11111","10001","01010","10001","11111"],["00100","01110","01110","11111","00100"],["00100","01110","11011","01110","00100"],["10101","01010","10101","01010","10101"],["11011","11011","00000","11011","10001"],["00100","01110","11011","01110","00101"],["11001","10101","10011","10101","11001"],["01110","10001","10101","10001","01110"],["01010","10001","10001","10001","01010"]];
function vestigeRelief(out,f){
 const angle=Math.atan2(-f.dx,f.dy),ux=f.dy,uz=-f.dx;
 const piece=(u,h,depth,w,height,d,m)=>box(out,f.x+f.dx*depth+ux*u,h,f.y+f.dy*depth+uz*u,w,height,d,m,angle);
 const trim=[5,8,3,10,5,3,6,14,5,11,15,14][Math.floor(f.motif/2)];
 piece(0,.64,.448,.70,.85,.08,trim);
 piece(0,.70,.39,.59,.73,.045,0);
 for(const side of [-1,1])piece(side*.30,.68,.375,.045,.77,.045,5);
 for(const h of [.67,1.42])piece(0,h,.375,.65,.045,.045,5);
 const glyph=VESTIGE_GLYPHS[f.motif];
 for(let y=0;y<5;y++)for(let x=0;x<5;x++)if(glyph[y][x]==='1')piece((x-2)*.085,1.24-y*.085,.353,.068,.068,.025,trim===5?8:5);
 for(let i=0;i<3;i++)piece(0,.76+i*.045,.353,.31-i*.045,.012,.018,8);
}
// Twelve authored miniature archaeological scenes on recessed wall shelves.
// Local coordinates: lateral, height, depth towards wall; no collidable objects.
export function vestigeSceneMesh(s,f){
 if(!f||f.motif!==s.level*2||!Number.isInteger(s.level)||s.level<0||s.level>11)return new Float32Array();
 const out=[],angle=Math.atan2(-f.dx,f.dy),ux=f.dy,uz=-f.dx;
 const at=(u,depth)=>[f.x+f.dx*depth+ux*u,f.y+f.dy*depth+uz*u];
 const B=(u,y,depth,w,h,d,m,rot=0)=>{const [x,z]=at(u,depth);box(out,x,y,z,w,h,d,m,angle+rot);};
 const S=(u,y,depth,w,h,d,m,profile)=>{const [x,z]=at(u,depth);sculpt(out,x,y,z,w,h,d,m,angle,profile,10);};
 const slab=(u,w,m)=>B(u,.21,.29,w,.035,.16,m);
 const urn=(u,m,h=.26)=>S(u,.245,.31,.16,h,.16,m,[[0,.55],[.25,1],[.72,.92],[1,.42]]);
 const rod=(u,y,h,m,rot=0)=>B(u,y,.29,.035,h,.035,m,rot);
 // Stone bracket, underside and lip. All scenes remain inside the relief cell.
 B(0,.15,.32,.72,.07,.29,5);B(0,.12,.43,.48,.10,.10,0);B(0,.215,.185,.70,.025,.025,5);
 switch(s.level){
 case 0: // Broken bell, detached clapper and abandoned keys.
  S(-.13,.245,.31,.27,.25,.22,5,[[0,1],[.20,.85],[.80,.58],[1,.27]]);
  B(-.13,.245,.20,.035,.16,.025,0,.2);rod(.09,.245,.15,5,.3);
  for(const u of [.15,.23]){slab(u,.065,5);B(u,.245,.27,.025,.04,.12,5);}
  break;
 case 1: // Burial salt, sealed vessel, uninscribed child's tablet.
  urn(-.22,8,.27);for(let i=0;i<5;i++)S(-.02+i*.033,.245,.31,.06,.045+(i%2)*.03,.06,8);
  B(.22,.245,.33,.15,.27,.045,0);B(.22,.255,.30,.10,.018,.02,5);
  break;
 case 2: // Split planting tray and a root reaching towards an ear.
  B(-.12,.245,.30,.33,.08,.19,3);B(-.12,.315,.30,.28,.025,.14,4);
  for(let i=0;i<4;i++){const u=-.23+i*.07;rod(u,.34,.11+(i%2)*.06,9);B(u+.02,.44,.30,.065,.022,.035,9,.4);}
  urn(.20,3,.18);break;
 case 3: // Hammer, wedge and three chisel marks in black mineral.
  B(-.17,.245,.31,.25,.18,.18,10,.18);for(let i=0;i<3;i++)B(-.23+i*.07,.43,.31,.022,.027,.09,5);
  rod(.16,.245,.23,3);B(.16,.44,.30,.19,.075,.10,10);B(.27,.245,.30,.06,.12,.08,5,.25);break;
 case 4: // Mooring rings and flood-damaged navigational tablet.
  B(-.13,.245,.34,.30,.28,.055,11);for(let i=0;i<4;i++)B(-.13,.29+i*.045,.30,.25,.013,.025,5);
  for(const u of [.12,.26]){S(u,.245,.31,.13,.12,.13,5,[[0,.8],[.5,1],[1,.8]]);rod(u,.36,.15,3);}
  break;
 case 5: // Bound books around a deliberately empty index.
  for(let i=0;i<3;i++)B(-.24+i*.085,.245,.32,.063,.20+i*.025,.14,[3,12,8][i]);
  B(.12,.245,.31,.26,.045,.18,12);B(.12,.29,.31,.24,.02,.16,8);
  B(.12,.31,.31,.018,.025,.16,3);break;
 case 6: // Unfinished ritual: separated votive figures and broken clasp.
  for(const u of [-.22,.21]){S(u,.245,.32,.12,.19,.12,6);S(u,.42,.32,.09,.09,.09,8);}
  B(-.05,.245,.29,.10,.055,.12,5,.5);B(.05,.245,.29,.10,.055,.12,5,-.5);break;
 case 7: // Two equal fragments with a gap between them.
  for(const u of [-.19,.19]){B(u,.245,.32,.22,.07,.17,14);S(u,.315,.32,.17,.22,.16,14,[[0,1],[.65,.65],[1,.15]]);}
  B(0,.245,.26,.025,.06,.14,5);break;
 case 8: // Small polished bell beside a larger unused bell.
  for(const [u,w,h,m] of [[-.19,.18,.17,5],[.13,.30,.29,8]]){S(u,.245,.31,w,h,.23,m,[[0,1],[.20,.83],[.85,.56],[1,.25]]);S(u,.245+h,.31,.06,.04,.06,m);}
  break;
 case 9: // Two ceramic memorials, a dry route and a discarded shell.
  for(const u of [-.20,.02]){B(u,.245,.34,.17,.24,.07,11);for(let i=0;i<3;i++)B(u,.29+i*.05,.29,.12,.012,.02,5);}
  S(.23,.245,.30,.16,.12,.15,8,[[0,.8],[.7,1],[1,.18]]);break;
 case 10: // Paired translucent and opaque crystal memorials.
  for(const [u,m,h] of [[-.18,15,.28],[.15,8,.25]]){B(u,.245,.31,.19,.035,.17,5);S(u,.28,.31,.16,h,.16,m,[[0,.72],[.66,1],[1,.05]]);}
  B(.02,.245,.21,.08,.045,.08,15,.4);break;
 case 11: // Instrument with an unfinished meridian and empty central socket.
  B(0,.245,.32,.30,.07,.19,5);
  for(let i=0;i<7;i++){const a=(i+1)*Math.PI/8;B(Math.cos(a)*.24,.32+Math.sin(a)*.18,.32,.065,.035,.045,5,a);}
  for(const u of [-.24,.24])rod(u,.245,.12,14);
  break;
 }
 return new Float32Array(out);
}
// Static archaeological geometry is generated once per layout and wall placement.
// Weak map keys let discarded levels and imported saves release their meshes.
export function createVestigeGeometryCache(){
 const layouts=new WeakMap();
 return (s,f)=>{
  let cache=layouts.get(s.map);
  if(!cache){cache=new Map();layouts.set(s.map,cache);}
  const key=[s.level,f.motif,f.x,f.y,f.dx,f.dy].join(':');
  let mesh=cache.get(key);
  if(!mesh){
   const out=[];vestigeRelief(out,f);for(const v of vestigeSceneMesh(s,f))out.push(v);
   mesh=new Float32Array(out);
   // Normal maps contain exactly two vestiges. Bound exceptional shared-layout use.
   if(cache.size>=24)cache.clear();
   cache.set(key,mesh);
  }
  return mesh;
 };
}
const cachedVestigeGeometry=createVestigeGeometryCache();
export function livingMesh(s){const out=[];for(const f of [...features(s),...vestiges(s)]){const progress=f.id.startsWith('lever')?propProgress(s,f.id,f.active):f.id==='chest'?propProgress(s,f.id,f.open,.6):0;if(!withinRenderRange(s,f))continue;const x=f.x,z=f.y,t=s.time;const B=(dx,y,dz,w,h,d,m,a=0)=>box(out,x+dx,y,z+dz,w,h,d,m,a);const S=(dx,y,dz,w,h,d,m,a=0,p=undefined,n=8)=>sculpt(out,x+dx,y,z+dz,w,h,d,m,a,p,n);
 if(f.id.startsWith('vestige')){for(const v of cachedVestigeGeometry(s,f))out.push(v);}
 else if(f.id==='npc'){const cloth=[21,27,20,25,29,27,30,25,27,29,20,25][s.level]??21,ang=Math.atan2(s.y-z,s.x-x),bob=.018*Math.sin(t*2.1);S(0,.02,0,.47,.93,.38,cloth,ang,[[0,1],[.65,.65],[1,.78]],8);S(0,.76+bob,0,.43,.36,.32,cloth,ang);S(0,1.08+bob,0,.24,.28,.23,17,ang);S(0,1.12+bob,0,.32,.27,.30,cloth,ang,[[0,1],[.7,.78],[1,.18]],8);for(const side of [-1,1]){const dx=-Math.sin(ang)*side*.23,dz=Math.cos(ang)*side*.23;S(dx,.69+bob,dz,.13,.39,.13,cloth,ang);S(dx,.65+bob,dz,.11,.12,.10,17,ang);}B(Math.cos(ang)*.15,.88+bob,Math.sin(ang)*.15,.09,.1,.09,5,ang);}
 else if(f.id.startsWith('lever')){B(0,.01,0,.44,.17,.44,5);S(0,.17,0,.29,.43,.28,3);const ang=(progress*2-1)*.52,dx=Math.sin(ang)*.39,h=.59+Math.cos(ang)*.39;B(0,.56,0,.19,.085,.19,4);bone(out,[x,.61,z],[x+dx,h,z],.065,.065,5,true);S(dx,h-.025,0,.12,.12,.12,f.active?15:7);}
 else if(f.id==='chest'){B(0,.02,0,.6,.08,.42,3);for(const dx of [-.27,.27])B(dx,.10,0,.06,.28,.42,3);for(const dz of [-.18,.18])B(0,.10,dz,.48,.28,.06,3);for(const dx of [-.24,.24])B(dx,.03,-.21,.06,.35,.035,5);hingedLid(out,x,z,progress);if(!f.open)B(0,.26,-.22,.12,.12,.035,f.unlocked?15:7);}
 else if(f.id==='urn'){S(0,.01,0,.34,.52,.34,8,0,[[0,.58],[.23,.95],[.65,1],[.88,.45],[1,.6]],10);B(0,.51,0,.20,.045,.20,5);}
 else if(f.id==='back'||f.id==='forward'){// Inter-region travel is a seal interaction, not a physical wall opening.
  warningRing(out,x,z,.44,15);warningRing(out,x,z,.32,5);}}
 for(const f of debris(s)){if(!withinRenderRange(s,f))continue;for(let j=0;j<7;j++){const a=j*2.39996;box(out,f.x+Math.cos(a)*(.08+j*.018),.015,f.y+Math.sin(a)*(.08+j*.018),.10,.035,.065,8,a);}}
 return new Float32Array(out);}
// Reusable CPU staging and GPU allocation. Only the active prefix is submitted.
export function createDynamicStream(gl,buffer){
 let staging=new Float32Array(0),capacity=0;
 return {upload(...parts){const used=parts.reduce((n,p)=>n+p.length,0);if(used>staging.length){const size=Math.max(256,2**Math.ceil(Math.log2(used)));staging=new Float32Array(size);}
  let offset=0;for(const p of parts){staging.set(p,offset);offset+=p.length;}
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);if(staging.byteLength>capacity){capacity=staging.byteLength;gl.bufferData(gl.ARRAY_BUFFER,capacity,gl.DYNAMIC_DRAW);}
  if(used)gl.bufferSubData(gl.ARRAY_BUFFER,0,staging.subarray(0,used));return used/9;
 },get capacity(){return capacity;}};
}
export function makeRenderer(canvas){const gl=canvas.getContext('webgl',{alpha:false,antialias:true,preserveDrawingBuffer:false});if(!gl)throw new Error('WebGL no disponible');function shader(type,src){let sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh;}const p=gl.createProgram();gl.attachShader(p,shader(gl.VERTEX_SHADER,VS));gl.attachShader(p,shader(gl.FRAGMENT_SHADER,FS));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));gl.useProgram(p);const at=['pos','normal','uv','material'].map(n=>gl.getAttribLocation(p,n));const un=Object.fromEntries(['camera','direction','aspect','fire','lamp0','lamp1','time','tint','realmLamp','realmFog','realmDensity','realmAmbient','realmMist','realmPulse','realmPower','cinema','keyColor','arenaAccent','atlas'].map(n=>[n,gl.getUniformLocation(p,n)]));const staticBuf=gl.createBuffer(),dynamicBuf=gl.createBuffer(),resourceBuf=gl.createBuffer(),stream=createDynamicStream(gl,dynamicBuf);texture(gl);gl.uniform1i(un.atlas,0);gl.enable(gl.DEPTH_TEST);const motionTracker=createMotionTracker(),lightingTracker=createLightingTracker();let map,lastCount=0,resourceKey=null,resourceCount=0;function draw(buf,count){gl.bindBuffer(gl.ARRAY_BUFFER,buf);[3,3,2,1].forEach((n,i)=>{gl.enableVertexAttribArray(at[i]);gl.vertexAttribPointer(at[i],n,gl.FLOAT,false,36,[0,12,24,32][i]);});gl.drawArrays(gl.TRIANGLES,0,count);}return{render(s,visual={}){const activeMap=effectiveMap(s);if(map!==activeMap){map=activeMap;resourceKey=null;const data=world(s);lastCount=data.length/9;gl.bindBuffer(gl.ARRAY_BUFFER,staticBuf);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);}const f=visibleCamp(s);gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(.025,.03,.029,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform3f(un.camera,s.x,1.05,s.y);gl.uniform2f(un.direction,Math.cos(s.a),Math.sin(s.a));gl.uniform1f(un.aspect,canvas.width/canvas.height);gl.uniform3f(un.fire,f?.x??-100,.40,f?.y??-100);const lamps=visibleLamps(s);for(let i=0;i<2;i++){const l=lamps[i];gl.uniform3f(un['lamp'+i],l?.x??-100,l?.y??0,l?.z??-100);}gl.uniform1f(un.time,visual.reduced?0:s.time);gl.uniform3fv(un.tint,themeFor(s).tint);const mood=realmMood(s);gl.uniform3fv(un.realmLamp,mood.lamp);gl.uniform3fv(un.realmFog,mood.fog);gl.uniform1f(un.realmDensity,mood.density);gl.uniform3fv(un.realmAmbient,mood.ambient);gl.uniform1f(un.realmMist,mood.mist);gl.uniform1f(un.realmPulse,realmPulse(mood,s.time,visual.reduced));gl.uniform1f(un.realmPower,mood.power);const cp=cinematicProfile(s.level),accent=arenaLight(s);gl.uniform4f(un.cinema,cp.exposure,cp.fill,lightingTracker(s,visual.reduced),cp.focus);gl.uniform3fv(un.keyColor,cp.key);gl.uniform4f(un.arenaAccent,accent?.x??-100,accent?.y??0,accent?.z??0,accent?.strength??0);draw(staticBuf,lastCount);const resources=s.objects.filter(e=>e.alive&&RESOURCE_TYPES.includes(e.type));const key=resources.map(e=>`${e.type}:${e.x}:${e.y}`).join('|');if(key!==resourceKey){resourceKey=key;const data=objects({...s,objects:resources});resourceCount=data.length/9;gl.bindBuffer(gl.ARRAY_BUFFER,resourceBuf);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);}if(resourceCount)draw(resourceBuf,resourceCount);const motion=new Map(s.objects.filter(e=>TYPES[e.kind]).map(e=>[e,motionTracker.sample(e,s.time,TYPES[e.kind].speed,creatureVisualFit(s,e))]));const data=objects({...s,objects:s.objects.filter(e=>!RESOURCE_TYPES.includes(e.type)&&withinRenderRange(s,e))},()=>false,e=>motion.get(e),false,true,visual.reduced);const props=livingMesh(s),particles=atmosphereMesh(s,visual.reduced),impacts=impactMesh(s,visual.reduced);const count=stream.upload(data,props,particles,impacts,bossCollapseMesh(s,motion,visual.reduced));if(count)draw(dynamicBuf,count);},error:()=>gl.getError()};}
