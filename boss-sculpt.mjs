// Boss Nightmare 7.7.3. Shared original sculptures; +X is forward, +Y up.
// Dimensions are local; renderer applies existing boss scale and combat facing.
import {footContact} from './enemy-motion.mjs';
import {solveLimb} from './organic-animation.mjs';
export const NIGHTMARE_IDS=['abbot','saltking','rootmother','colossus','drownedking','scribe','fleshsaint','boss','eyeking','leviathan','glassqueen','astronomer'];
export const MASTERPIECE_PILOTS=['rootmother','glassqueen','astronomer'];
export const MASTERPIECE_GUARDIANS=['abbot','saltking','drownedking','scribe','eyeking','colossus','fleshsaint','boss','leviathan'];
export function nightmareBoss(e,t,B,S,J,motion=null,W=null){
 if(!NIGHTMARE_IDS.includes(e.kind))return false;
 const id=e.kind,phase=motion?.phase??0,blend=motion?.blend??0,wave=motion?.strideWave??0;
 const wind=e.mode==='windup',reach=motion?.attackAmount!==undefined?.18*motion.attackAmount:wind?.13:e.mode==='recover'?-.06:0,breath=.016*Math.sin(t*2.2);
 const oval=[[0,.08],[.14,.66],[.38,1],[.66,.94],[.88,.60],[1,.08]],plate=[[0,.65],[.14,1],[.68,.92],[1,.45]],point=[[0,.75],[.35,1],[.74,.44],[1,.02]],cloth=[[0,1],[.22,.92],[.54,.70],[.82,.54],[1,.69]];
 const E=(x,y,z,w,h,d,m,n=12,p=oval)=>S(x,y,z,w,h,d,m,0,p,n);
 const rod=(a,b,w,m=16)=>J(a,b,w,w*.87,m);
 const continuous=W&&MASTERPIECE_GUARDIANS.includes(id);
 const chain=(ps,w,m)=>{if(continuous){W(ps.map((p,i)=>{const u=i/(ps.length-1),r=w*.48*(1-.66*u);return [...p,r,r*.79];}),m,10);return;}for(let i=1;i<ps.length;i++)rod(ps[i-1],ps[i],w*(1-.55*(i-1)/ps.length),m);};
 const eye=(x,y,z,r=.06,m=23)=>{E(x-.018,y-r*.60,z,r*1.5,r*1.65,r*1.9,25,10);E(x+r*.36,y-r*.28,z,r*.65,r*.90,r*1.12,m,10);};
 const ring=(x,y,z,r,mat=19,n=18,tilt=0)=>{for(let i=0;i<n;i++){const a=i*Math.PI*2/n,b=(i+1)*Math.PI*2/n,P=q=>[x+Math.sin(q)*r*tilt,y+Math.cos(q)*r,z+Math.sin(q)*r];rod(P(a),P(b),.036,mat);}};
 const mantle=(m,w=.78,h=1.15)=>{E(-.06,.045,0,w*.78,h,w,m,20,cloth);for(let i=0;i<10;i++){const a=i*Math.PI/5;chain([[Math.cos(a)*w*.19,.88,Math.sin(a)*w*.26],[Math.cos(a)*w*.29,.37,Math.sin(a)*w*.41],[Math.cos(a)*w*.38,.075+(i%3)*.035,Math.sin(a)*w*.47]],.048,i%3===0?21:m);}};
 const core=(m,w=.48,h=.55,d=.59,y=.84)=>E(-.025,y,0,w,h,d,m,14,plate);
 const skull=(m,y=1.27,w=.37,h=.37,d=.39)=>E(.065,y,0,w,h,d,m,16,oval);
 const arms=(m,w=.19,y=1.15,z=.35)=>{const f=['drownedking','astronomer'].includes(id)?.72:1;for(const k of [-1,1]){const a=[-.02*f,y,k*z],b=[(.08+reach-wave*k*.055)*f,y-.30,k*(z+.07)],c=[(.27+reach-wave*k*.08)*f,y-.55,k*(z+.06)];if(continuous){const mid=a.map((v,i)=>v*.48+b[i]*.52),fore=b.map((v,i)=>v*.42+c[i]*.58);W([[...a,w*.46,w*.40],[...mid,w*.49,w*.36],[...b,w*.35,w*.32],[...fore,w*.37,w*.30],[...c,w*.28,w*.25]],m,12);E(c[0],c[1]-.065,c[2],w*.81,.14,w*.84,m,10);}else{rod(a,b,w,m);E(b[0],b[1]-.07,b[2],w*1.1,.14,w*1.1,16,10);rod(b,c,w*.81,m);E(c[0],c[1]-.085,c[2],w,.17,w,m,10);}for(let j=0;j<3;j++)rod([c[0]+.045*f,c[1]+.015,c[2]+(j-1)*.039],[c[0]+.13*f,c[1]-.065,c[2]+(j-1)*.043],.033,16);}};
 const legs=(m,w=.24,h=.52)=>{for(const k of [-1,1]){const v=wave*k,f=footContact(motion,k<0?0:.5,.14,.06),a=[-.015,h,k*.19];let b=[.07+(f?.x??v*.14)*.57,h*.49,k*.21+(f?.z??0)*.26],c=[f?.x??v*.14,.12+(f?.y??Math.max(0,v)*.055),k*.22+(f?.z??0)*.55];if(continuous&&f){const ik=solveLimb(a,[.07,h*.49,k*.21],[0,.12,k*.22],c);if(ik){b=ik.knee;c=ik.foot;}}if(continuous){const mid=a.map((v,i)=>v*.45+b[i]*.55),calf=b.map((v,i)=>v*.45+c[i]*.55);W([[...a,w*.46,w*.43],[...mid,w*.48,w*.42],[...b,w*.34,w*.35],[...calf,w*.38,w*.32],[...c,w*.29,w*.27]],m,10);}else{rod(a,b,w,m);E(b[0],b[1]-.07,b[2],w*1.16,.16,w*1.1,m,10,plate);rod(b,c,w*.8,m);}E(c[0]+.06,c[1]-.10,c[2],.34,.16,w*1.1,m,10,plate);}};
 const staff=(z,m=19,h=1.70)=>{const f=['drownedking','astronomer'].includes(id)?.74:1;rod([.31*f,.10,z],[.31*f,h,z],.072,21);ring(.32*f,h-.04,z,.13*f,m,12);E(.35*f,h-.13,z,.16*f,.22,.16*f,24,8,point);};
 const crown=(m,y,r,count=7)=>{for(let i=0;i<count;i++){const a=i*Math.PI*2/count,x=Math.cos(a)*r,z=Math.sin(a)*r;E(x,y-.05,z,.12,.13,.12,m,8,plate);rod([x,y,z],[x*1.22,y+.18+(i%3)*.075,z*1.20],.08,m);}};
 // 8.1 pilot: swept roots, tapered articulated arms and connected ritual frameworks.
 // Existing rigs, scale and combat envelopes are retained; all shapes are authored in local coordinates.
 if(W&&MASTERPIECE_PILOTS.includes(id)){
  const tube=(points,m,n=10)=>W(points,m,n);
  const organicArms=(mat,z,width)=>{for(const k of [-1,1]){const x=.08+reach-wave*k*.035; tube([[-.06,1.14,k*z,width,width*.85],[x*.45,1.04,k*(z+.035),width*.91,width*.72],[x,.84,k*(z+.06),width*.69,width*.62],[x+.12,.70,k*(z+.045),width*.72,width*.57],[x+.18,.60,k*(z+.03),width*.39,width*.36]],mat,12);for(let j=0;j<3;j++){const zz=k*(z+.03)+(j-1)*width*.36;tube([[x+.14,.63,zz,width*.22,width*.17],[x+.22,.57,zz,width*.19,width*.14],[x+.26,.53,zz+.012,width*.07,width*.065]],16,6);}}};
  if(id==='rootmother'){
   E(-.07,.23,0,.60,.92,.57,28,18,[[0,.65],[.14,.90],[.35,.96],[.58,.78],[.80,1],[1,.44]]);
   E(.055,1.02,0,.35,.37,.36,16,14);for(const k of [-1,1])eye(.25,1.23,k*.081,.046,24);
   for(let j=0;j<6;j++){const a=j*Math.PI/3,c=Math.cos(a),s=Math.sin(a),v=Math.sin(phase+j)*blend,offset=j%2?.025:0;
    tube([[c*.12,.43,s*.12,.079,.065],[c*.25,.30,s*.25,.083,.061],[c*.35,.18,s*.35,.067,.053],[c*.46,.09+Math.max(0,v)*.035,s*.46,.046,.039],[c*.55,.043,s*.55,.018,.016]],28,12);
    tube([[c*.14,.75,s*.14,.066,.059],[c*.24,.99,s*.24,.080,.058],[c*.34,1.23+reach*.45,s*.34,.066,.047],[c*.35,1.45+offset+reach*.35,s*.35,.043,.033],[c*.26,1.64+offset,s*.26,.012,.014]],28,12);
    tube([[c*.23,.99,s*.23,.029,.022],[c*.32,1.08,s*.32,.035,.025],[c*.37,1.20,s*.37,.012,.011]],21,8);
    E(c*.30,1.13,s*.30,.105,.18,.10,24,8,point);
   }for(let j=0;j<4;j++)tube([[.18,.45+j*.13,-.14,.021,.016],[.24,.49+j*.13,0,.025,.02],[.18,.51+j*.13,.14,.018,.014]],9,8);return true;
  }
  if(id==='glassqueen'){
   E(-.05,.045,0,.53,1.17,.64,25,18,[[0,.95],[.22,.84],[.45,.58],[.62,.50],[.82,.58],[1,.70]]);
   E(-.025,.83,0,.43,.56,.52,26,12,[[0,.55],[.22,.74],[.52,1],[.80,.72],[1,.42]]);
   E(.065,1.30,0,.34,.36,.33,26,10,[[0,.52],[.20,.76],[.54,1],[.82,.83],[1,.31]]);E(.245,1.44,0,.04,.095,.23,25,8);
   for(const k of [-1,1]){eye(.266,1.48,k*.075,.043,24);
    for(let j=0;j<4;j++){const y=.83+j*.21,z=.29+j*.045; tube([[-.08,y,k*.17,.052,.044],[-.19,y+.08,k*z,.060,.045],[-.28,y+.19,k*(z+.04),.038,.031],[-.22,y+.37+(j%2)*.025,k*(z+.06),.007,.008]],26,5);}
    tube([[.05,.87,k*.12,.024,.022],[.13,1.04,k*.17,.027,.02],[.06,1.23,k*.115,.013,.012]],19,8);
   }organicArms(26,.29,.08);crown(26,1.67,.16,7);E(.23,1.03,0,.10,.21,.13,24,8,point);return true;
  }
  E(-.05,.045,0,.42,1.22,.51,25,18,[[0,.90],[.24,.86],[.48,.61],[.72,.47],[1,.65]]);
  E(-.015,.96,0,.32,.38,.38,19,12,plate);E(-.035,1.28,0,.35,.49,.33,25,18,cloth);E(.065,1.34,0,.25,.30,.25,16,14);
  for(const k of [-1,1])eye(.218,1.46,k*.057,.036,24);organicArms(27,.21,.057);staff(-.22,19,1.75);
  for(let j=0;j<2;j++){const r=.20+j*.075,tilt=j?.25:-.23,points=Array.from({length:25},(_,i)=>{const a=i*2*Math.PI/24;return [-.14+Math.sin(a)*r*tilt,1.40+j*.055+Math.cos(a)*r,Math.sin(a)*r,.015,.013];}); // closed orbital tube; sweep welds the repeated endpoint without caps
   tube(points,19,8);for(let i=0;i<4;i++){const a=i*Math.PI/2+j*.6;E(-.14+Math.sin(a)*r*tilt,1.40+j*.055+Math.cos(a)*r-.035,Math.sin(a)*r,.063,.085,.065,24,8,point);}
  }for(const k of [-1,1])tube([[-.10,1.06,k*.13,.024,.019],[-.17,1.23,k*.17,.027,.021],[-.14,1.40,k*.19,.017,.016]],19,8);
  ring(.17,1.08,0,.09,19,12);return true;
 }

 switch(id){
 case 'abbot':{
  mantle(25,.73,1.14);core(27,.43,.48,.54,.88);E(-.06,1.24,0,.49,.59,.51,25,18,cloth);E(.18,1.29,0,.17,.34,.33,16,16);E(.275,1.40,0,.032,.12,.22,25,10);
  for(let i=0;i<5;i++){const z=-.105+i*.052;rod([.28,1.31,z],[.29,1.37,z+.012],.014,19);}
  arms(27,.16,1.13,.34);staff(-.46,19,1.74);for(let j=0;j<4;j++)B(.235,.74+j*.105,0,.045,.045,.13,19);
  for(const k of [-1,1])chain([[-.17,1.26,k*.19],[-.27,.95,k*.30],[-.29,.49,k*.31]],.058,27);break;}
 case 'saltking':{
  mantle(16,.81,.90);core(16,.55,.57,.67,.78);skull(16,1.25,.40,.37,.45);E(.245,1.39,0,.06,.10,.31,25,10);for(const k of [-1,1]){eye(.28,1.43,k*.085,.054);E(-.01,.92,k*.39,.36,.33,.32,16,8,plate);for(let j=0;j<3;j++)E(-.12,.98+j*.10,k*.36,.13,.25+j*.035,.12,26,5,point);}
  crown(16,1.57,.22,9);arms(16,.23,1.13,.39);ring(.25,1.01,0,.15,19,16);E(.27,.96,0,.08,.15,.13,24,8,point);break;}
 case 'rootmother':{
  E(-.05,.20,0,.63,.94,.59,28,18,[[0,.90],[.3,.80],[.72,1],[1,.52]]);E(.07,1.06,0,.35,.36,.37,16,14);for(const k of [-1,1])eye(.27,1.25,k*.086,.05,24);
  for(let j=0;j<6;j++){const a=j*Math.PI/3,c=Math.cos(a),s=Math.sin(a),v=Math.sin(phase+j)*blend;chain([[c*.14,.43,s*.14],[c*.31,.22,s*.31],[c*(.46+v*.04),.08,s*(.46+v*.04)],[c*.58,.045+Math.max(v,0)*.05,s*.58]],.13,28);chain([[c*.18,.75,s*.18],[c*.30,1.09,s*.30],[c*.39,1.37+reach,s*.39],[c*.28,1.65+(j%2)*.08,s*.28]],.115,28);E(c*.31,1.17,s*.31,.14,.23,.14,24,9,point);}
  for(let i=0;i<5;i++)rod([.21,.43+i*.115,-.16],[.27,.48+i*.115,.15],.045,9);break;}
 case 'colossus':{
  const thrust=reach*.35;
  legs(10,.20,.51);core(10,.44,.68,.49,.45);E(.065,1.09,0,.32,.34,.33,10,7,plate);eye(.235,1.26,0,.067);
  for(const k of [-1,1]){E(-.035,.85,k*.23,.31,.39,.27,10,6,plate);for(let j=0;j<3;j++)E(-.11,.86+j*.10,k*.23,.15,.25,.16,26,5,point);if(continuous)W([[0,.98,k*.23,.104,.094],[.04+thrust*.5,.85,k*.24,.108,.096],[.075+thrust,.70,k*.245,.079,.075],[.11+thrust,.56,k*.245,.091,.083],[.13+thrust,.43,k*.245,.083,.073]],10,7);else{rod([0,.98,k*.23],[.075+thrust,.70,k*.245],.22,10);rod([.075+thrust,.70,k*.245],[.13+thrust,.43,k*.245],.20,10);}E(.14+thrust,.29,k*.245,.27,.34,.25,10,6,plate);B(.277+thrust,.40,k*.245,.026,.10,.14,23);}
  for(let j=0;j<4;j++)rod([.205,.56+j*.12,-.07],[.215,.64+j*.12,.065],.025,23);break;}
 case 'drownedking':{
  mantle(29,.53,1.12);core(22,.36,.48,.43,.84);skull(16,1.26,.34,.37,.36);for(const k of [-1,1]){eye(.25,1.43,k*.073,.046,24);for(let j=0;j<4;j++)chain([[-.10,.80+j*.14,k*.16],[-.18,.90+j*.14,k*.22],[-.14,1.02+j*.14,k*.27]],.048,22);chain([[.13,1.34,k*.11],[.20,1.13,k*.14],[.16,.91,k*.19]],.046,22);}
  arms(22,.13,1.13,.205);staff(.245,16,1.76);crown(16,1.59,.16,7);for(let j=0;j<4;j++)ring(.17,.55+j*.14,-.19,.042,19,10);break;}
 case 'scribe':{
  mantle(27,.65,1.26);core(25,.40,.42,.49,1.03);E(-.035,1.29,0,.45,.47,.44,25,18,cloth);skull(16,1.33,.29,.33,.31);for(const k of [-1,1])eye(.24,1.49,k*.066,.041,24);
  arms(27,.14,1.20,.32);staff(.40,19,1.75);E(.35+reach,.80,-.36,.40,.075,.36,21,10,plate);B(.35+reach,.875,-.36,.37,.025,.32,27);for(let j=0;j<5;j++)B(.35+reach,.902,-.48+j*.055,.23,.008,.014,25);for(let j=0;j<4;j++)chain([[-.18,1.00,-.17+j*.11],[-.30,.63,-.19+j*.12],[-.27,.24,-.20+j*.12]],.055,27);break;}
 case 'fleshsaint':{
  legs(17,.24,.43);E(-.06,.35,0,.68,.80+breath,.68,17,18);E(.23,.71,0,.32,.32,.42,25,14);for(let j=-3;j<=3;j++){rod([.34,.74,j*.058],[.41,.84,j*.058],.039,16);rod([.35,1.00,j*.058],[.42,.90,j*.058],.039,16);}
  skull(17,1.12,.42,.38,.44);for(const k of [-1,1]){eye(.29,1.32,k*.11,.05);for(let j=0;j<4;j++)chain([[-.20,.48+j*.14,k*.17],[.01,.55+j*.14,k*.32],[.27,.61+j*.14,k*.19]],.055,16);E(-.03,.86,k*.37,.35,.30,.32,17,12,plate);if(continuous)W([[0,1.04,k*.38,.126,.112],[.07+reach*.5,.86,k*.43,.130,.105],[.13+reach,.68,k*.46,.088,.083],[.24+reach,.56,k*.46,.104,.090],[.36+reach,.44,k*.46,.073,.068]],17,12);else{rod([0,1.04,k*.38],[.13+reach,.68,k*.46],.27,17);rod([.13+reach,.68,k*.46],[.36+reach,.44,k*.46],.21,17);}for(let j=0;j<3;j++)rod([.36+reach,.50,k*.46+(j-1)*.05],[.52+reach,.35,k*.46+(j-1)*.06],.049,16);}
  ring(-.18,1.29,0,.29,19,18);break;}
 case 'boss':{
  E(-.10,.055,0,.84,.83,.88,25,20,plate);E(-.08,.61,0,.66,.82+breath,.79,17,18,plate);E(.24,.69,0,.31,.59,.56,25,16);
  for(let j=0;j<12;j++){const a=j*Math.PI/6,y=1.00+Math.sin(a)*(.25+reach*.35),z=Math.cos(a)*(.26+reach*.35);rod([.32,y,z],[.43,y-Math.sin(a)*.12,z-Math.cos(a)*.10],.072,16);rod([.24,y,z],[.19,1.00+Math.sin(a)*.12,Math.cos(a)*.13],.041,17);}
  for(const k of [-1,1]){eye(.29,1.36,k*.19,.062,24);for(let j=0;j<4;j++){const y=.37+j*.28,v=Math.sin(t*2.4+j+k)*.035;chain([[-.13,y,k*.28],[.01,y+.18,k*.45],[.13+reach,y+.36+v,k*.53],[.30+reach,y+.42+v,k*.49]],.12,25);}}break;}
 case 'eyeking':{
  mantle(25,.81,1.10);core(19,.52,.52,.65,.82);E(-.04,1.23,0,.50,.53,.52,25,18,cloth);skull(16,1.30,.35,.34,.38);crown(19,1.64,.22,9);arms(19,.20,1.12,.35);staff(-.46,19,1.76);
  for(let j=0;j<7;j++){const a=j*Math.PI*2/7;eye(.24,1.13+Math.sin(a)*.17,Math.cos(a)*.24,.058,24);eye(.23,1.47+Math.sin(a)*.10,Math.cos(a)*.18,.045,23);}for(const k of [-1,1])for(let j=0;j<3;j++)chain([[-.09,1.06+j*.12,k*.27],[-.23,1.17+j*.13,k*.39],[-.17,1.36+j*.12,k*.43]],.065,19);break;}
 case 'leviathan':{
  // Coil the segmented trunk vertically and fold the ten fins close to the ribs.
  // A tall, compressed silhouette retains the sea creature's identity in corridors.
  if(continuous){W(Array.from({length:7},(_,j)=>{const u=j/6;return [.12-.43*u,.42+.43*u,Math.sin(phase-u*3)*.035*blend,.155-.075*u,.178-.087*u];}),22,14);}for(let j=0;j<5;j++){const x=.08-j*.105,z=Math.sin(phase-j*.65)*.035*blend,y=.28+j*.10;if(!continuous)E(x,y,z,.32-j*.018,.49-j*.040,.40-j*.041,22,18,plate);E(x-.035,y+.37-j*.025,z,.115,.23-j*.014,.105,16,9,point);}
  E(.16,.50,0,.39,.61,.43,22,18);E(.31+reach*.35,.43,0,.23,.22,.33,17,16);for(const k of [-1,1]){eye(.32,.85,k*.145,.061,24);for(let j=0;j<6;j++)rod([.31+j*.015,.59,k*(.030+j*.019)],[.36+j*.015,.49,k*(.030+j*.019)],.026,16);
   for(let j=0;j<5;j++){const x=-.27+j*.105,v=Math.sin(phase-j*.7+(k<0?Math.PI:0))*blend,y=.39+j*.015;chain([[x,y,k*.15],[x-.025,y-.07+v*.025,k*.24],[x+.035,.18+Math.max(0,v)*.04,k*.30],[x+.105,.075,k*.31]],.095,22);}}break;}
 case 'glassqueen':{
  mantle(25,.66,1.18);core(26,.46,.49,.56,.90);skull(26,1.33,.35,.36,.37);E(.25,1.45,0,.05,.11,.26,25,8);for(const k of [-1,1]){eye(.28,1.49,k*.08,.046,24);for(let j=0;j<4;j++){const y=.86+j*.24;rod([-.10,y,k*.23],[-.28,y+.13,k*(.35+j*.05)],.075,26);E(-.29,y+.12,k*(.39+j*.048),.19,.33+j*.047,.17,26,5,point);}}arms(26,.16,1.15,.33);crown(26,1.72,.18,7);E(.26,1.10,0,.13,.24,.16,24,8,point);break;}
 case 'astronomer':{
  mantle(25,.52,1.25);core(19,.33,.41,.42,1.00);E(-.025,1.30,0,.38,.52,.36,25,18,cloth);skull(16,1.36,.25,.32,.27);for(const k of [-1,1])eye(.225,1.49,k*.064,.04,24);
  arms(27,.12,1.15,.21);staff(-.22,19,1.78);for(let j=0;j<2;j++){const r=.23+j*.085;ring(-.14,1.42+j*.06,0,r,19,24,j?.25:-.23);for(let i=0;i<4;i++){const a=i*Math.PI/2+t*.27+j*.6;E(-.14+Math.sin(a)*r*(j?.25:-.23),1.42+j*.06+Math.cos(a)*r-.045,Math.sin(a)*r,.085,.12,.085,24,8,point);}}ring(.185,1.10,0,.105,19,16);break;}
 
 }
 return true;
}
