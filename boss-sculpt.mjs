// Boss Nightmare 7.7.3. Shared original sculptures; +X is forward, +Y up.
// Dimensions are local; renderer applies existing boss scale and combat facing.
import {footContact} from './enemy-motion.mjs';
export const NIGHTMARE_IDS=['abbot','saltking','rootmother','colossus','drownedking','scribe','fleshsaint','boss','eyeking','leviathan','glassqueen','astronomer'];
export function nightmareBoss(e,t,B,S,J,motion=null){
 if(!NIGHTMARE_IDS.includes(e.kind))return false;
 const id=e.kind,phase=motion?.phase??0,blend=motion?.blend??0,wave=motion?.strideWave??0;
 const wind=e.mode==='windup',reach=motion?.attackAmount!==undefined?.18*motion.attackAmount:wind?.13:e.mode==='recover'?-.06:0,breath=.016*Math.sin(t*2.2);
 const oval=[[0,.08],[.14,.66],[.38,1],[.66,.94],[.88,.60],[1,.08]],plate=[[0,.65],[.14,1],[.68,.92],[1,.45]],point=[[0,.75],[.35,1],[.74,.44],[1,.02]],cloth=[[0,1],[.22,.92],[.54,.70],[.82,.54],[1,.69]];
 const E=(x,y,z,w,h,d,m,n=12,p=oval)=>S(x,y,z,w,h,d,m,0,p,n);
 const rod=(a,b,w,m=16)=>J(a,b,w,w*.87,m);
 const chain=(ps,w,m)=>{for(let i=1;i<ps.length;i++)rod(ps[i-1],ps[i],w*(1-.55*(i-1)/ps.length),m);};
 const eye=(x,y,z,r=.06,m=23)=>{E(x-.018,y-r*.60,z,r*1.5,r*1.65,r*1.9,25,10);E(x+r*.36,y-r*.28,z,r*.65,r*.90,r*1.12,m,10);};
 const ring=(x,y,z,r,mat=19,n=18,tilt=0)=>{for(let i=0;i<n;i++){const a=i*Math.PI*2/n,b=(i+1)*Math.PI*2/n,P=q=>[x+Math.sin(q)*r*tilt,y+Math.cos(q)*r,z+Math.sin(q)*r];rod(P(a),P(b),.036,mat);}};
 const mantle=(m,w=.78,h=1.15)=>{E(-.06,.045,0,w*.78,h,w,m,20,cloth);for(let i=0;i<10;i++){const a=i*Math.PI/5;chain([[Math.cos(a)*w*.19,.88,Math.sin(a)*w*.26],[Math.cos(a)*w*.29,.37,Math.sin(a)*w*.41],[Math.cos(a)*w*.38,.075+(i%3)*.035,Math.sin(a)*w*.47]],.048,i%3===0?21:m);}};
 const core=(m,w=.48,h=.55,d=.59,y=.84)=>E(-.025,y,0,w,h,d,m,14,plate);
 const skull=(m,y=1.27,w=.37,h=.37,d=.39)=>E(.065,y,0,w,h,d,m,16,oval);
 const arms=(m,w=.19,y=1.15,z=.35)=>{const f=['drownedking','astronomer'].includes(id)?.72:1;for(const k of [-1,1]){const a=[-.02*f,y,k*z],b=[(.08+reach-wave*k*.055)*f,y-.30,k*(z+.07)],c=[(.27+reach-wave*k*.08)*f,y-.55,k*(z+.06)];rod(a,b,w,m);E(b[0],b[1]-.07,b[2],w*1.1,.14,w*1.1,16,10);rod(b,c,w*.81,m);E(c[0],c[1]-.085,c[2],w,.17,w,m,10);for(let j=0;j<3;j++)rod([c[0]+.045*f,c[1]+.015,c[2]+(j-1)*.039],[c[0]+.13*f,c[1]-.065,c[2]+(j-1)*.043],.033,16);}};
 const legs=(m,w=.24,h=.52)=>{for(const k of [-1,1]){const v=wave*k,f=footContact(motion,k<0?0:.5,.14,.06),a=[-.015,h,k*.19],b=[.07+(f?.x??v*.14)*.57,h*.49,k*.21+(f?.z??0)*.26],c=[f?.x??v*.14,.12+(f?.y??Math.max(0,v)*.055),k*.22+(f?.z??0)*.55];rod(a,b,w,m);E(b[0],b[1]-.07,b[2],w*1.16,.16,w*1.1,m,10,plate);rod(b,c,w*.8,m);E(c[0]+.06,c[1]-.10,c[2],.34,.16,w*1.1,m,10,plate);}};
 const staff=(z,m=19,h=1.70)=>{const f=['drownedking','astronomer'].includes(id)?.74:1;rod([.31*f,.10,z],[.31*f,h,z],.072,21);ring(.32*f,h-.04,z,.13*f,m,12);E(.35*f,h-.13,z,.16*f,.22,.16*f,24,8,point);};
 const crown=(m,y,r,count=7)=>{for(let i=0;i<count;i++){const a=i*Math.PI*2/count,x=Math.cos(a)*r,z=Math.sin(a)*r;E(x,y-.05,z,.12,.13,.12,m,8,plate);rod([x,y,z],[x*1.22,y+.18+(i%3)*.075,z*1.20],.08,m);}};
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
  for(const k of [-1,1]){E(-.035,.85,k*.23,.31,.39,.27,10,6,plate);for(let j=0;j<3;j++)E(-.11,.86+j*.10,k*.23,.15,.25,.16,26,5,point);rod([0,.98,k*.23],[.075+thrust,.70,k*.245],.22,10);rod([.075+thrust,.70,k*.245],[.13+thrust,.43,k*.245],.20,10);E(.14+thrust,.29,k*.245,.27,.34,.25,10,6,plate);B(.277+thrust,.40,k*.245,.026,.10,.14,23);}
  for(let j=0;j<4;j++)rod([.205,.56+j*.12,-.07],[.215,.64+j*.12,.065],.025,23);break;}
 case 'drownedking':{
  mantle(29,.53,1.12);core(22,.36,.48,.43,.84);skull(16,1.26,.34,.37,.36);for(const k of [-1,1]){eye(.25,1.43,k*.073,.046,24);for(let j=0;j<4;j++)chain([[-.10,.80+j*.14,k*.16],[-.18,.90+j*.14,k*.22],[-.14,1.02+j*.14,k*.27]],.048,22);chain([[.13,1.34,k*.11],[.20,1.13,k*.14],[.16,.91,k*.19]],.046,22);}
  arms(22,.13,1.13,.205);staff(.245,16,1.76);crown(16,1.59,.16,7);for(let j=0;j<4;j++)ring(.17,.55+j*.14,-.19,.042,19,10);break;}
 case 'scribe':{
  mantle(27,.65,1.26);core(25,.40,.42,.49,1.03);E(-.035,1.29,0,.45,.47,.44,25,18,cloth);skull(16,1.33,.29,.33,.31);for(const k of [-1,1])eye(.24,1.49,k*.066,.041,24);
  arms(27,.14,1.20,.32);staff(.40,19,1.75);E(.35+reach,.80,-.36,.40,.075,.36,21,10,plate);B(.35+reach,.875,-.36,.37,.025,.32,27);for(let j=0;j<5;j++)B(.35+reach,.902,-.48+j*.055,.23,.008,.014,25);for(let j=0;j<4;j++)chain([[-.18,1.00,-.17+j*.11],[-.30,.63,-.19+j*.12],[-.27,.24,-.20+j*.12]],.055,27);break;}
 case 'fleshsaint':{
  legs(17,.24,.43);E(-.06,.35,0,.68,.80+breath,.68,17,18);E(.23,.71,0,.32,.32,.42,25,14);for(let j=-3;j<=3;j++){rod([.34,.74,j*.058],[.41,.84,j*.058],.039,16);rod([.35,1.00,j*.058],[.42,.90,j*.058],.039,16);}
  skull(17,1.12,.42,.38,.44);for(const k of [-1,1]){eye(.29,1.32,k*.11,.05);for(let j=0;j<4;j++)chain([[-.20,.48+j*.14,k*.17],[.01,.55+j*.14,k*.32],[.27,.61+j*.14,k*.19]],.055,16);E(-.03,.86,k*.37,.35,.30,.32,17,12,plate);rod([0,1.04,k*.38],[.13+reach,.68,k*.46],.27,17);rod([.13+reach,.68,k*.46],[.36+reach,.44,k*.46],.21,17);for(let j=0;j<3;j++)rod([.36+reach,.50,k*.46+(j-1)*.05],[.52+reach,.35,k*.46+(j-1)*.06],.049,16);}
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
  for(let j=0;j<5;j++){const x=.08-j*.105,z=Math.sin(phase-j*.65)*.035*blend,y=.28+j*.10;E(x,y,z,.32-j*.018,.49-j*.040,.40-j*.041,22,18,plate);E(x-.035,y+.37-j*.025,z,.115,.23-j*.014,.105,16,9,point);}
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
