// Enemy Authenticity 7.7.2. Twenty bespoke sculptures, local X forward, Y up.
// Geometry is shared by the default renderer and build-time skinned GLBs.
import {footContact} from './enemy-motion.mjs';
import {solveLimb} from './organic-animation.mjs';
export const AUTHENTIC_IDS=['sentinel','stalker','brute','blindguard','whisperer','eyehound','bellkeeper','reefwalker','eel','drownedoracle','shellback','glassknight','shardling','prism','ossuary','clockhand','starlarva','astrologer','orbitguard','eclipse'];
export function authenticCreature(e,t,B,S,J,motion=null,W=null){
 const id=e.kind;if(!AUTHENTIC_IDS.includes(id))return false;
 const wave=motion?.strideWave??0,phase=motion?.phase??0,blend=motion?.blend??0;
 const wind=e.mode==='windup',reach=motion?.attackAmount!==undefined?.16*motion.attackAmount:wind?.13:e.mode==='recover'?-.05:0;
 const breath=.012*Math.sin(t*2.3),oval=[[0,.10],[.12,.63],[.36,1],[.66,.94],[.88,.59],[1,.08]],armor=[[0,.68],[.12,.96],[.55,1],[.86,.77],[1,.44]],shard=[[0,.12],[.18,.88],[.46,1],[.83,.47],[1,.02]],cloth=[[0,1],[.16,.93],[.44,.80],[.74,.57],[1,.67]];
 const E=(x,y,z,w,h,d,m,n=12,p=oval)=>S(x,y,z,w,h,d,m,0,p,n);
 const spike=(a,b,w,m)=>J(a,b,w,w*.72,m);
 const eye=(x,y,z,r=.047,m=23)=>{E(x-.014,y-r*.65,z,r*1.25,r*1.65,r*1.8,25,10);E(x+r*.36,y-r*.30,z,r*.55,r*.85,r*1.12,m,10);};
 const rib=(a,b,w=.045,m=16)=>J(a,b,w,w,m);
 // Shared continuous limb with a broad proximal mass, narrow joint and tapered distal mass.
 const limb=(a,b,c,w,m,n=10)=>{const mix=(p,q,u)=>p.map((v,i)=>v+(q[i]-v)*u);W([[...a,w*.46,w*.40],[...mix(a,b,.48),w*.48,w*.42],[...b,w*.34,w*.32],[...mix(b,c,.55),w*.37,w*.31],[...c,w*.27,w*.25]],m,n);};
 const claw=(x,y,z,m=16)=>{for(let j=-1;j<=1;j++){const zz=z+j*.055;spike([x,y+.05,zz],[x+.11,y+.015,zz+j*.013],.037,m);}};
 const legs=(mat,w=.18,height=.53)=>{for(const k of [-1,1]){const v=wave*k,c=footContact(motion,k<0?0:.5,.15,.065),hip=[-.02,height,k*.16];let foot=[c?.x??v*.15,.105+(c?.y??Math.max(0,v)*.055),k*.15+(c?.z??0)*.62],knee=[.045+(c?.x??v*.15)*.53,height*.51,k*.17+(c?.z??0)*.30];if(W&&c){const ik=solveLimb(hip,[.045,height*.51,k*.17],[0,.105,k*.15],foot);if(ik){knee=ik.knee;foot=ik.foot;}}if(W){limb(hip,knee,foot,w,mat,mat===26?6:10);E(knee[0],knee[1]-.045,knee[2],w*.68,.09,w*.68,16,8,armor);}else{J(hip,knee,w,w*.92,mat);E(...[knee[0],knee[1]-.065,knee[2]],w*1.12,.13,w*1.10,16,10);J(knee,foot,w*.78,w*.76,mat);}E(foot[0]+.055,foot[1]-.10,foot[2],.27,.14,w*1.09,mat,10,armor);}};
 const torso=(m,w=.46,h=.65,d=.52,y=.46)=>E(-.035,y,0,w,h,d,m,14,armor);
 const head=(m,y=1.13,w=.33,h=.37,d=.35)=>E(.065,y,0,w,h,d,m,14,oval);
 const arms=(m,w=.16,shoulder=.32,y=1.04)=>{for(const k of [-1,1]){const f=reach-wave*k*.075,a=[-.025,y,k*shoulder],b=[.04+f,y-.28,k*(shoulder+.055)],c=[.23+f,y-.52,k*(shoulder+.025)];if(W){limb(a,b,c,w,m,m===26?6:12);E(c[0],c[1]-.065,c[2],w*.84,.14,w*.78,m,10);}else{J(a,b,w,w*.9,m);E(b[0],b[1]-.06,b[2],w*1.1,.12,w*1.1,16,9);J(b,c,w*.82,w*.77,m);E(c[0],c[1]-.085,c[2],w*.95,.17,w*.85,m,10);}}};
 const drape=(m,w=.64,h=1.10)=>{E(-.06,.04,0,w*.72,h,w,m,18,cloth);for(let j=0;j<9;j++){const a=j*Math.PI*2/9;J([Math.cos(a)*w*.19,.68,Math.sin(a)*w*.26],[Math.cos(a)*w*.36,.08+(j%3)*.035,Math.sin(a)*w*.47],.032,.04,j%3===0?21:m);}};
 const ring=(x,y,z,r,mat=19,n=18)=>{if(W){W(Array.from({length:n+1},(_,i)=>{const a=i*2*Math.PI/n;return [x,y+r*Math.cos(a),z+r*Math.sin(a),.014,.013];}),mat,8);return;}for(let i=0;i<n;i++){const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n;rib([x,y+r*Math.cos(a),z+r*Math.sin(a)],[x,y+r*Math.cos(b),z+r*Math.sin(b)],.032,mat);}};
 const plates=(m,y=.88,w=.32)=>{for(const k of [-1,1])for(let i=0;i<3;i++){E(-.04-i*.022,y-i*.071,k*(w+i*.016),.32-i*.034,.13,.24-i*.024,m,9,armor);}};
 const tendril=(points,w,m)=>{if(W){W(points.map((p,i)=>{const u=i/(points.length-1),r=w*.48*(1-.64*u);return [...p,r,r*.79];}),m,10);return;}for(let i=1;i<points.length;i++)J(points[i-1],points[i],w*(1-(i-1)/points.length*.6),w*.8*(1-(i-1)/points.length*.6),m);};
 const quadruped=(hound=false)=>{const m=hound?17:6;E(-.06,.29,0,.81,.39+breath,.40,m,16,armor);E(.21,.36,0,.43,.38,.43,m,14);E(.40,.47,0,.36,.25,.30,16,14);E(.55,.38,0,.31,.16,.25,17,14);for(const k of [-1,1]){for(const [i,x] of [-.26,.27].entries()){const v=Math.sin(phase+(i+(k<0?1:0))*Math.PI)*blend,c=footContact(motion,(i+(k<0?1:0))*.5,.12,.055),hip=[x,.45,k*.17];let knee=[x-.09+(c?.x??v*.12)/3,.23,k*.26+(c?.z??0)*.25],foot=[x+.09+(c?.x??v*.12),.07+(c?.y??Math.max(0,v)*.045),k*.29+(c?.z??0)*.60];if(W&&c){const ik=solveLimb(hip,[x-.09,.23,k*.26],[x+.09,.07,k*.29],foot);if(ik){knee=ik.knee;foot=ik.foot;}}if(W){limb(hip,knee,foot,.14,m);E(knee[0],knee[1]-.035,knee[2],.075,.075,.075,16,8,armor);}else{J(hip,knee,.14,.13,m);J(knee,foot,.095,.105,16);}claw(foot[0],foot[1]-.035,foot[2]);}for(let j=0;j<(hound?3:1);j++)eye(.54-j*.03,.56+j*.055,k*(.10+j*.017),.045,hound?24:23);for(let j=0;j<4;j++)spike([.50+j*.036,.49,k*.09],[.53+j*.036,.41,k*.11],.026,16);}for(let j=0;j<6;j++){const x=-.36+j*.11;spike([x,.62,0],[x-.06,.72+(j%3)*.036,0],.065,16);}tendril([[-.39,.45,0],[-.50,.36,.04],[-.59,.23,.09]],.105,m);};
 switch(id){
 case 'sentinel':{
  legs(18);torso(21);E(.02,.59,0,.37,.45,.53,18,12,armor);for(let j=0;j<4;j++)E(.18,.60+j*.094,0,.08,.063,.43-j*.037,16,9,armor);
  plates(18);arms(18);head(16);E(-.006,1.25,0,.37,.28,.40,18,14,armor);E(.218,1.26,0,.042,.105,.24,25,10);eye(.241,1.30,-.066,.038);eye(.241,1.30,.066,.038);
  E(.16,.59,-.41,.16,.46,.34,18,10,armor);ring(.255,.81,-.41,.085,19,12);rib([.23+reach,.47,.40],[.30+reach,1.22,.40],.072,16);B(.23+reach,.55,.40,.23,.055,.10,19);break;}
 case 'stalker':quadruped();break;
 case 'eyehound':quadruped(true);for(let j=0;j<4;j++)eye(-.14+j*.13,.57,.20,.045,24);break;
 case 'brute':{
  legs(28,.27,.54);torso(28,.58,.68,.67,.43);for(const k of [-1,1]){E(-.06,.80,k*.34,.40,.36,.40,9,14,armor);tendril([[-.25,1.00,k*.27],[-.34,1.20,k*.34],[-.25,1.43,k*.27]],.10,28);tendril([[.18,.49,k*.20],[.29,.75,k*.28],[.15,1.02,k*.38]],.085,9);}arms(28,.26,.38,1.03);head(16,1.05,.34,.39,.39);eye(.24,1.27,-.075,.045);eye(.24,1.25,.075,.037);for(let i=0;i<5;i++)rib([.24,.60+i*.10,-.18],[.25,.63+i*.10,.17],.026,9);break;}
 case 'blindguard':{
  legs(21,.17,.57);drape(27,.49,.72);torso(18,.34,.59,.47,.53);arms(18,.15,.28,1.07);head(16,1.15,.33,.36,.34);E(.238,1.29,0,.045,.095,.34,21,12,armor);for(let j=0;j<5;j++)rib([.262,1.30,-.13+j*.055],[.267,1.37,-.11+j*.055],.014,16);
  E(-.025,.94,-.30,.29,.26,.25,19,10,armor);for(let k=0;k<4;k++)rib([-.10,.54+k*.13,.24],[.14,.60+k*.13,.25],.035,19);B(.29,.39,-.42,.09,.63,.30,18);rib([.22,.45,.33],[.35,1.36,.34],.052,19);break;}
 case 'whisperer':{
  drape(25,.52,1.20);torso(25,.29,.43,.41,.98);tendril([[.02,1.17,0],[-.06,1.37,0],[.10,1.48,0]],.12,17);E(.04,1.37,0,.31,.34,.31,27,16,cloth);
  for(const k of [-1,1]){tendril([[0,1.15,k*.17],[.13+reach,.86,k*.30],[.34+reach,.72,k*.44]],.095,27);for(let j=0;j<4;j++)rib([.34+reach,.77,k*(.39+j*.028)],[.49+reach,.67-j*.018,k*(.41+j*.028)],.023,16);}for(let j=0;j<5;j++)B(.207,1.46+j*.033,0,.027,.014,.15-j*.018,25);break;}
 case 'bellkeeper':{
  drape(21,.67,.90);torso(19,.50,.48,.60,.78);E(0,.95,0,.47,.50,.53,19,20,[[0,1],[.08,1],[.16,.81],[.55,.65],[.9,.45],[1,.16]]);E(0,.92,0,.48,.10,.55,25,12,armor);
  for(const k of [-1,1]){E(-.07,.75,k*.36,.29,.35,.30,19,14,[[0,1],[.12,1],[.55,.65],[1,.20]]);rib([-.10,.79,k*.35],[-.15,1.18,k*.35],.07,18);}arms(16,.19,.38,1.03);B(.245,1.12,0,.04,.16,.17,25);for(let j=0;j<5;j++)E(.24,.64+j*.055,0,.065,.028,.14,18,8);break;}
 case 'reefwalker':{
  legs(22,.21,.53);torso(22,.43,.61,.58,.46);head(22,1.06,.34,.36,.37);arms(22,.21,.34,1.02);for(const k of [-1,1]){eye(.25,1.24,k*.095,.05,24);for(let i=0;i<5;i++){const y=.70+i*.095;rib([.13,y,k*.17],[.23,y+.035,k*.30],.037,16);tendril([[-.20,y,k*.22],[-.29,y+.12,k*.34],[-.24,y+.22,k*.38]],.060,28);}}for(let i=0;i<4;i++)E(-.22,.95+i*.10,.03,.13,.13,.15,16,10);break;}
 case 'eel':{
  if(W)W(Array.from({length:8},(_,j)=>{const u=j/7,k=j*.9;return [.32-.86*u,.15+(.32-k*.035)*.30+(.29-k*.018)*.5,Math.sin(phase-k*.70)*.105*(.18+.82*blend),.125-.064*u,.123-.063*u];}),22,14);
  for(let j=0;j<7;j++){const x=.28-j*.135,z=Math.sin(phase-j*.70)*.105*(.18+.82*blend),y=.15+(.32-j*.035)*.30;if(!W)E(x,y,z,.29-j*.014,.29-j*.018,.27-j*.015,22,14);if(j<6)spike([x,y+.24,z],[x-.06,y+.35-j*.015,z],.085,28);}
  E(.38,.28,0,.41,.26,.29,22,16);E(.54+reach,.26,0,.24,.13,.23,17,14);for(const k of [-1,1]){eye(.51,.43,k*.10,.045,24);for(let j=0;j<4;j++)spike([.43+j*.043,.36,k*.09],[.45+j*.043,.29,k*.10],.024,16);}break;}
 case 'drownedoracle':{
  drape(29,.62,1.16);torso(22,.34,.40,.43,.95);head(16,1.29,.33,.40,.35);E(-.05,1.35,0,.41,.43,.44,22,16,cloth);arms(22,.14,.32,1.14);
  for(const k of [-1,1]){eye(.25,1.44,k*.08,.042,24);for(let j=0;j<4;j++){const y=.79+j*.14;tendril([[-.12,y,k*.25],[-.30,y+.12,k*.34],[-.24,y+.19,k*.42]],.055,22);}tendril([[.15,1.25,k*.12],[.30,1.08,k*.20],[.25,.85,k*.28]],.046,22);}rib([.27,.09,-.42],[.27,1.58,-.42],.060,16);E(.27,1.55,-.42,.18,.27,.18,24,12,shard);break;}
 case 'shellback':{
  E(-.10,.27,0,.88,.62,.75,28,18,armor);for(let j=0;j<6;j++){const x=-.37+j*.13;E(x,.58+Math.sin(j*.55)*.13,0,.29,.26,.59-j*.025,16,12,armor);spike([x,.78,0],[x-.08,.91+(j%2)*.07,0],.079,28);}E(.36,.34,0,.36,.31,.35,22,14);
  for(const k of [-1,1]){eye(.50,.51,k*.105,.05,24);for(let j=0;j<3;j++){const x=-.32+j*.29,v=Math.sin(phase+j*2*Math.PI/3+(k<0?Math.PI:0))*blend;const hip=[x,.43,k*.25],knee=[x-.07,.23,k*.43],foot=[x+.09+v*.09,.055+Math.max(v,0)*.05,k*.52];if(W){limb(hip,knee,foot,.14,28,8);E(knee[0],knee[1]-.035,knee[2],.075,.075,.075,22,8,armor);}else{J(hip,knee,.14,.13,28);J(knee,foot,.105,.10,22);}}E(.42+reach,.16,k*.33,.30,.20,.19,28,12,armor);claw(.50+reach,.19,k*.33);}break;}
 case 'glassknight':{
  legs(26,.17,.57);torso(25,.38,.58,.51,.51);E(.03,.61,0,.38,.54,.56,26,6,armor);arms(26,.16,.31,1.07);head(26,1.14,.36,.38,.38);E(.24,1.25,0,.048,.12,.26,25,8,armor);for(const k of [-1,1]){eye(.27,1.30,k*.069,.039,24);E(-.02,.92,k*.34,.36,.36,.27,26,5,shard);for(let j=0;j<3;j++)rib([.205,.66+j*.14,k*.04],[.23,.73+j*.14,k*.18],.019,24);}
  rib([.24+reach,.43,.40],[.39+reach,1.38,.40],.07,26);E(.30+reach,.50,.40,.23,.055,.10,19,8,armor);E(.20,.64,-.40,.12,.44,.28,26,5,armor);break;}
 case 'shardling':{
  E(0,.16,0,.39,.43,.40,26,6,shard);E(.14,.30,0,.13,.18,.17,24,8);for(let j=0;j<6;j++){const a=j*Math.PI/3,v=Math.sin(phase+j*Math.PI/3)*blend,k=[Math.cos(a)*.12,.34,Math.sin(a)*.12],n=[Math.cos(a)*.29,.21+Math.max(0,v)*.05,Math.sin(a)*.29],f=[Math.cos(a)*.39,.045+Math.max(0,v)*.075,Math.sin(a)*.39];if(W)limb(k,n,f,.093,26,6);else{J(k,n,.093,.092,26);J(n,f,.070,.055,26);}}for(let j=0;j<3;j++)E(-.15+j*.10,.42,0,.12,.17+j*.025,.10,26,5,shard);break;}
 case 'prism':{
  E(0,.13+breath,0,.38,.73,.38,26,6,W?[[0,.03],[.16,.52],[.35,1],[.58,.78],[.79,.65],[1,.015]]:shard);E(.16,.38,0,.16,.19,.16,24,8);for(let j=0;j<5;j++){const a=j*Math.PI*2/5+t*.32,r=.30+.025*Math.sin(t*2+j);E(Math.cos(a)*r,.28+(j%3)*.09,Math.sin(a)*r,.14,.38+(j%2)*.13,.14,26,5,shard);}break;}
 case 'ossuary':{
  legs(16,.23,.49);torso(25,.50,.70,.57,.40);head(16,1.13,.32,.34,.35);arms(16,.23,.37,1.03);for(const k of [-1,1]){eye(.26,1.29,k*.078,.045,23);for(let j=0;j<5;j++){const y=.48+j*.113;tendril([[-.15,y,k*.19],[-.02,y+.035,k*.31],[.22,y+.07,k*.14]],.068,16);}E(-.10,.84,k*.36,.32,.39,.27,26,5,shard);}for(let j=0;j<3;j++){E(.18,.45+j*.18,0,.20,.19,.20,16,11);B(.29,.50+j*.18,0,.025,.048,.11,25);}break;}
 case 'clockhand':{
  legs(19,.12,.65);torso(18,.28,.51,.38,.59);head(19,1.15,.27,.33,.29);arms(19,.12,.26,1.08);ring(.16,.86,0,.16,19,16);ring(-.20,.95,0,.21,19,18);for(let j=0;j<10;j++){const a=j*Math.PI/5;B(-.20,.95+Math.sin(a)*.21,Math.cos(a)*.21,.08,.053,.063,18,a);}E(.21,.81,0,.08,.11,.11,23,10);eye(.23,1.31,0,.064,23);rib([.24+reach,.44,.30],[.49+reach,.91,.35],.055,18);E(.49+reach,.89,.35,.075,.28,.09,16,5,shard);break;}
 case 'starlarva':{
  for(let j=0;j<6;j++){const x=.28-j*.15,z=Math.sin(phase-j*.75)*.08*(.2+.8*blend),y=.14+Math.sin(j*.5)*.045;E(x,y,z,.29,.30,.30,28,14,armor);E(x-.018,y+.23,z,.13,.12,.15,26,6,shard);for(const k of [-1,1]){const v=Math.sin(phase-j*.8+(k<0?Math.PI:0))*blend;const hip=[x,y+.12,z+k*.12],knee=[x-.04,.08+Math.max(0,v)*.045,z+k*.23],foot=[x+.06+v*.06,.035,z+k*.30];if(W){limb(hip,knee,foot,.065,28,8);E(knee[0],knee[1]-.025,knee[2],.04,.05,.04,16,6,armor);}else{J(hip,knee,.065,.058,28);J(knee,foot,.048,.043,16);}}}
  E(.41,.28,0,.31,.28,.33,28,14);for(const k of [-1,1])eye(.54,.42,k*.09,.049,24);E(.56,.29,0,.15,.13,.22,17,12);break;}
 case 'astrologer':{
  drape(25,.57,1.17);torso(27,.33,.39,.44,.99);head(25,1.29,.34,.40,.39);arms(27,.14,.31,1.14);ring(-.18,1.24,0,.35,19,22);ring(.19,1.12,0,.13,19,16);E(.21,1.07,0,.052,.11,.11,24,8);for(let j=0;j<6;j++){const a=j*Math.PI/3+t*.34;E(-.16,1.24+.35*Math.cos(a),.35*Math.sin(a),.08,.12,.09,j%2?26:24,6,shard);}for(const k of [-1,1])eye(.25,1.44,k*.071,.036,24);break;}
 case 'orbitguard':{
  legs(26,.24,.54);torso(18,.49,.62,.58,.49);E(.11,.67,0,.28,.33,.42,26,7,armor);head(18,1.12,.34,.35,.35);arms(18,.23,.36,1.03);plates(26,.91,.34);ring(-.18,.89,0,.40,19,24);for(let j=0;j<4;j++){const a=j*Math.PI/2+t*.30;E(-.18,.89+.40*Math.cos(a),.40*Math.sin(a),.12,.14,.13,26,6,shard);}eye(.26,1.28,0,.065,24);break;}
 case 'eclipse':{
  drape(25,.65,1.30);torso(25,.37,.39,.46,1.02);E(-.02,1.26,0,.44,.34,.46,25,18,cloth);E(.22,1.33,0,.055,.13,.27,25,10);for(const k of [-1,1]){eye(.255,1.39,k*.085,.039,24);tendril([[0,1.17,k*.23],[.21+reach,.83,k*.40],[.38+reach,.56,k*.49]],.13,25);for(let j=0;j<4;j++)spike([.37+reach,.61,k*(.40+j*.04)],[.48+reach,.43-j*.015,k*(.43+j*.04)],.044,16);tendril([[-.20,.83,k*.25],[-.35,.59,k*.35],[-.29,.18,k*.31]],.08,25);}break;}
 }
 return true;
}
