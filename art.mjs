// Original authored art direction. Render-only: no changes to combat or collision state.
import {LOST_ENEMIES,LOST_BOSSES} from './lost.mjs';
export const MATERIALS=[
 ['sillar',[94,101,93]],['losas',[70,78,74]],['bóveda',[52,60,61]],['roble',[105,72,45]],['hierro',[76,92,91]],['latón',[151,123,76]],['carne seca',[100,48,49]],['ascua',[255,154,63]],['sal y hueso',[170,166,143]],['raíces',[73,101,57]],['obsidiana',[48,52,72]],['agua',[39,88,103]],['pergamino',[138,98,59]],['carne viva',[122,48,65]],['piedra abisal',[67,48,100]],['lumen',[95,225,162]]
];
const clamp=(x)=>Math.max(0,Math.min(255,Math.round(x)));
const hash=(x,y,k)=>{let n=Math.imul(x+91,374761393)^Math.imul(y+17,668265263)^Math.imul(k+5,1274126177);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;};
const wave=(x,y)=>Math.sin(x*.21+y*.12+Math.sin(y*.27)*1.8);
export function materialPixel(k,x,y){
 const base=MATERIALS[k][1], grain=(hash(x,y,k)-.5)*16+(hash(x>>2,y>>2,k)-.5)*21;let light=1,detail=grain;
 const bx=(x+(Math.floor(y/16)%2)*16)%32,by=y%16;
 const bevel=(a,b,w,h)=>a<2||b<2?.35:a===2||b===2?1.33:a>=w-2||b>=h-2?.67:1;
 switch(k){
 case 0: light=bevel(bx,by,32,16);detail+=wave(x,y)*11; if(Math.abs(bx-15-Math.sin(by*.65)*2)<.7&&by>5&&hash(x>>5,y>>4,k)>.5)light*=.53;break;
 case 1:case 2:light=bevel(x%32,y%32,32,32);detail+=wave(x*1.4,y)*12;if(k===1&&((x+2*y)%47===0))light*=.62;break;
 case 3:light=x%16<2?.38:x%16===2?1.25:1;detail+=Math.sin(x*1.7+Math.sin(y*.14)*2)*12+Math.sin(x*.55+y*.025)*10; if((y===4||y===59)&&x%16===5)light=.25;break;
 case 4:detail+=Math.sin((x+y)*.65)*6;light=(x%16===0||y%32===0)?.47:1;if(x%16===3&&(y%32===3||y%32===29))light=1.7;break;
 case 5:light=bevel(x%16,y%16,16,16);detail+=wave(x,y)*9; if(x%16===8||y%16===8)detail+=12;break;
 case 6:case 13:{const vein=Math.abs(Math.sin(x*.20+Math.sin(y*.18)*2.4));light=vein<.13?.45:vein<.29?1.23:1;detail+=Math.sin(y*.55+x*.16)*13;break;}
 case 7:light=.76+.23*Math.sin(x*.31+y*.27);detail+=25;break;
 case 8:light=bevel(bx,by,32,16);detail+=Math.sin(x*.83+y*.37)*10;if(hash(x,y,k)>.96)detail+=38;break;
 case 9:{const bark=Math.sin(x*.58+Math.sin(y*.11)*2);light=bark<-.65?.48:bark>.8?1.27:1;detail+=wave(x,y)*11;break;}
 case 10:light=.65+.35*hash(x>>3,y>>3,k);if(Math.abs(Math.sin(x*.19+y*.31))<.09)light=1.65;break;
 case 11:detail+=Math.sin(y*.75+Math.sin(x*.19)*2)*16;light=.85+.15*Math.sin(y*.26-x*.13);break;
 case 12:light=x%16<2?.54:y%21<2?.4:1;detail+=wave(x,y)*12;if(y%21===5&&x%16>4&&x%16<13)light=1.5;break;
 case 14:light=.78+.24*wave(x,y);if(Math.abs(Math.sin((x+2*y)*.15))<.10)light=1.7;break;
 case 15:light=.8+.2*Math.sin(x*.33+y*.42);break;
 }
 return base.map((v,i)=>clamp(v*light+detail*(i===2?.8:1)));
}
export function paintAtlas(g){for(let k=0;k<16;k++)for(let y=0;y<64;y++)for(let x=0;x<64;x++){g.fillStyle=`rgb(${materialPixel(k,x,y).join(',')})`;g.fillRect(k%4*64+x,Math.floor(k/4)*64+y,1,1);}}
// Distinct silhouettes: every model uses a local coordinate frame, x forward, z lateral.
const extraArt={...LOST_ENEMIES,...Object.fromEntries(LOST_BOSSES.map(b=>[b.id,b]))};
export const CREATURE_IDS=['sentinel','stalker','brute','abbot','saltking','rootmother','colossus','drownedking','scribe','fleshsaint','boss',...Object.keys(extraArt)];
export function creatureArt(e,t,B,S,J,motion=null){
 const active=['chase','patrol','search'].includes(e.mode),stride=motion?motion.strideWave:active?Math.sin(t*(e.kind==='stalker'?10:6)+e.x):0;
 const wind=e.mode==='windup',recover=e.mode==='recover',lift=wind?.28:recover?-.09:0,breath=Math.sin(t*2.7+e.x)*.025,hit=e.hitFlash>0;
 const body=(x,y,z,w,h,d,m,p,side=8)=>S(x,y,z,w,h,d,hit?7:m,0,p,side);
 const point=[[0,1],[.35,.76],[1,.04]], hood=[[0,1],[.45,.84],[1,.06]], skull=[[0,.68],[.22,1],[.70,.95],[1,.42]], torso=[[0,.62],[.36,.75],[.82,1],[1,.58]];
 const eyes=(x,y,z=.095,m=7)=>{for(const k of [-1,1]){S(x-.008,y-.018,k*z,.070,.060,.086,16,0,[[0,.38],[.5,1],[1,.38]],8);S(x+.024,y-.006,k*z,.035,.032,.048,m,0,[[0,.18],[.5,1],[1,.18]],8);}};
 const legs=(w=.17,h=.53,m=4)=>{for(const k of [-1,1]){const x=stride*k*.14,foot=[x,.10+Math.max(0,stride*k)*.06,k*.16],knee=[x*.45+.06,h*.48,k*.16],hip=[0,h,k*.16];J(foot,knee,w*.84,.18,m);J(knee,hip,w,.20,m);B(x+.085,foot[1]-.10,k*.16,.30,.10,.22,4);}};
 const arm=(k,x,y,z,m,w=.20,h=.54)=>{if(motion&&active)x-=stride*k*.09;const shoulder=[0,y+h,z*k],elbow=[x-.045,y+h*.54,z*k+.03*k],hand=[x+.06,y+.02,z*k];J(hand,elbow,w*.85,.19,m);J(elbow,shoulder,w,.22,m);body(hand[0],y-.07,hand[2],.18,.16,.17,m,skull,6);};
 const robe=(m,h=1.02,w=.68)=>{body(-.035,.04,0,w*.80,h,w,m,[[0,1],[.25,.92],[.74,.53],[1,.65]],10);for(let i=-2;i<=2;i++)B(.26,.14,i*w*.15,.055,h*.64,.045,i===0?5:m);};
 const staff=(z,m=5)=>{B(.28,.08,z,.075,1.62,.075,3);body(.28,1.67,z,.20,.24,.20,m,point,6);};
 switch(e.kind){
 case 'sentinel':legs();body(0,.49,0,.40,.59,.55,4,torso);body(0,1.11,0,.35,.39,.39,8,skull);B(.18,1.21,0,.055,.09,.27,4);eyes(.22,1.25);for(const k of [-1,1]){body(0,.91,k*.31,.34,.22,.30,5,hood);arm(k,.09+lift,.43+lift,.32,4);}B(.22,.52,-.41,.14,.48,.36,4);B(.30,.66,-.41,.04,.05,.34,5);B(.23,.43+lift,.44,.10,.76,.095,8);B(.23,.52+lift,.44,.26,.08,.12,5);break;
 case 'stalker':for(const k of [-1,1]){body(-.20+stride*k*.09,0,k*.23,.25,.43,.18,6,torso,6);body(.34-stride*k*.09,.02,k*.31,.22,.46,.15,6,torso,6);B(.46-stride*k*.09,.02,k*.31,.29,.07,.16,8);for(let j=0;j<3;j++)B(.63,.08+j*.025,k*(.24+j*.065),.15,.04,.035,8);}body(0,.38,0,.79,.43+breath,.43,6,torso);body(.38,.53,0,.33,.32,.32,8,skull);eyes(.57,.68,.10);for(let j=0;j<4;j++)body(-.32+j*.15,.74,0,.13,.22,.16,8,point,5);break;
 case 'brute':legs(.28,.55,9);body(0,.45,0,.60,.68,.68,9,torso);body(.07,1.02,0,.38,.39,.39,8,skull);eyes(.30,1.20);for(const k of [-1,1]){body(0,.90,k*.39,.45,.28,.36,3,hood);arm(k,.06+lift,.43+lift,.38,9,.31,.58);for(let i=0;i<3;i++)body(-.12,.95+i*.15,k*.31,.14,.26,.15,15,point,5);}break;
 case 'abbot':robe(12,1.17,.75);body(0,.91,0,.44,.39,.56,12,torso);body(-.02,1.21,0,.43,.60,.48,3,hood);body(.17,1.25,0,.12,.30,.30,8,[[0,.6],[.4,1],[1,.72]]);B(.24,1.36,0,.035,.025,.23,6);arm(1,.11+lift,.60+lift,.34,12);arm(-1,.12,.60,.34,12);staff(.47,7);break;
 case 'saltking':robe(8,.83,.84);body(0,.78,0,.48,.55,.62,8,torso);body(.03,1.23,0,.37,.35,.41,8,skull);eyes(.25,1.40);for(let j=0;j<7;j++){let a=j*Math.PI*2/7;body(Math.cos(a)*.19,1.51,Math.sin(a)*.21,.12,.20+(j%2)*.14,.12,5,point,5);}for(const k of [-1,1]){arm(k,.10+lift,.54+lift,.39,8,.25);body(-.03,.99,k*.4,.28,.29,.31,8,point,5);}break;
 case 'rootmother':body(0,.19,0,.65,.96,.57,9,[[0,.85],[.38,.72],[.83,1],[1,.4]],10);body(.12,1.05,0,.34,.38,.36,3,skull);eyes(.31,1.25,.08,15);for(let j=0;j<6;j++){let a=j*Math.PI/3;B(Math.cos(a)*.31,.015,Math.sin(a)*.31,.67,.16,.17,3,a);body(Math.cos(a)*.29,.70,Math.sin(a)*.29,.17,.72+Math.sin(t*3+j)*.09,.18,9,point,6);}for(const k of [-1,1])body(-.06,1.36,k*.19,.20,.42,.20,15,point,6);break;
 case 'colossus':legs(.32,.53,10);body(0,.43,0,.63,.67,.73,10,torso,6);body(.06,1.07,0,.32,.31,.34,10,skull,6);eyes(.27,1.22,.08);for(const k of [-1,1]){body(0,.82,k*.43,.46,.35,.40,10,hood,6);arm(k,.13+lift,.39+lift,.44,10,.37,.52);B(.30,.36+lift,k*.44,.38,.30,.34,10);B(.32,.48+lift,k*.44,.04,.08,.25,7);}B(.35,.63,0,.05,.24,.09,7);break;
 case 'drownedking':robe(11,.95,.58);body(0,.82,0,.39,.48,.48,11,torso);body(.04,1.22,0,.34,.40,.42,8,skull);eyes(.25,1.40,.09,15);for(const k of [-1,1]){arm(k,.13+lift,.56+lift,.32,11);for(let j=0;j<3;j++)B(-.23,.31+j*.28,k*(.25+j*.045),.48,.17,.07,11,k*.3);body(-.13,1.27,k*.23,.16,.40,.15,11,point,6);}staff(.44,15);break;
 case 'scribe':robe(12,1.22,.62);body(-.03,1.07,0,.38,.31,.46,12,torso);body(.03,1.32,0,.36,.37,.39,3,hood);body(.19,1.33,0,.09,.22,.23,8,skull);eyes(.25,1.46,.07,15);staff(.40,15);arm(-1,.15,.76,.35,12);B(.35,.86,-.35,.28,.13,.35,3);B(.35,1.00,-.35,.26,.035,.34,8);for(let j=0;j<4;j++)B(.35,1.04,-.46+j*.07,.19,.008,.014,6);break;
 case 'fleshsaint':legs(.25,.42,13);body(0,.38,0,.66,.73+breath,.67,13,torso,10);body(.20,.78,0,.42,.35,.48,6,skull);for(let j=-2;j<=2;j++){body(.43,.82,j*.08,.10,.12,.06,8,point,5);body(.43,1.04,j*.08,.10,.12,.06,8,point,5);}body(-.03,1.14,0,.45,.38,.43,13,skull);eyes(.26,1.35,.12);for(const k of [-1,1]){arm(k,.22+lift,.48+lift,.42,13,.30);body(-.14,1.04,k*.36,.22,.39,.20,8,point,6);}break;
 case 'boss':body(-.02,.04,0,.76,.85,.85,14,[[0,.91],[.45,1],[1,.64]],10);body(-.07,.72,0,.62,.74+breath,.76,14,[[0,.8],[.5,1],[1,.7]],10);B(.30,.86,0,.08,.44,.51,6);for(let j=0;j<10;j++){const a=j*Math.PI/5;body(.36,1.01+Math.sin(a)*.22,Math.cos(a)*.25,.13,.15,.11,8,point,5);}for(const k of [-1,1]){for(let j=0;j<3;j++)body(-.1+j*.13,.46+j*.28,k*(.39+j*.045),.22,.55+lift,.20,14,point,6);B(.28,1.36,k*.17,.08,.10,.10,15);}break;
 case 'eyeking':robe(8,1.08,.87);body(0,.82,0,.60,.48,.69,5,torso);body(.02,1.25,0,.44,.42,.49,8,skull);for(let j=0;j<7;j++){const a=j*Math.PI*2/7;body(Math.cos(a)*.25,1.54,Math.sin(a)*.27,.13,.36+(j%2)*.10,.13,5,point,6);B(.32,1.31+Math.sin(a)*.14,Math.cos(a)*.19,.06,.055,.07,15);}for(const k of [-1,1]){arm(k,.16+lift,.55+lift,.44,8,.24);body(.10,.99,k*.43,.37,.31,.33,5,hood);}staff(.52,15);break;
 case 'leviathan':body(-.05,.26,0,1.05,.63,.66,11,torso,10);body(.37,.45,0,.55,.44,.56,11,skull,10);eyes(.68,.69,.15,15);B(.64,.44,0,.14,.12,.43,6);for(let j=-2;j<=2;j++)body(.72,.37,j*.078,.10,.13,.05,8,point,5);for(const k of [-1,1]){for(let j=0;j<3;j++){const a=[-.25+j*.20,.40,k*.25],b=[-.30+j*.25,.20+Math.abs(Math.sin(t*3+j))*.12,k*.62],c=[-.40+j*.26,.08,k*.83];J(a,b,.19,.16,11);J(b,c,.12,.12,8);}body(-.22,.75,k*.21,.19,.43+lift,.15,11,point,6);}for(let j=0;j<4;j++)body(-.40+j*.17,.77,0,.15,.25,.19,15,point,5);break;
 case 'glassqueen':robe(10,1.02,.64);body(0,.91,0,.49,.42,.60,15,torso,6);body(.10,1.33,0,.34,.36,.38,15,skull,6);eyes(.32,1.48,.10,7);for(let j=0;j<6;j++){const a=j*Math.PI/3;body(Math.cos(a)*.19,1.58,Math.sin(a)*.21,.17,.37+(j%2)*.13,.14,15,point,5);}for(const k of [-1,1]){arm(k,.11+lift,.65+lift,.34,10,.21);for(let j=0;j<3;j++){const x=.02+Math.cos(t*2+j)*.11;body(x,.81+j*.24,k*(.43+.06*Math.sin(t*3+j)),.18,.34,.17,j%2?10:15,point,5);}}break;
 case 'astronomer':robe(14,1.20,.76);body(0,1.01,0,.42,.38,.53,5,torso);body(.01,1.37,0,.36,.43,.43,14,hood);B(.20,1.42,0,.08,.19,.22,8);eyes(.25,1.49,.08,15);for(const k of [-1,1])arm(k,.17+lift,.73+lift,.39,14);for(let j=0;j<12;j++){const a=j*Math.PI/6+t*.55;body(-.12+Math.cos(a)*.49,1.20+Math.sin(a)*.37,Math.sin(a)*.42,.09,.13,.09,j%3?5:15,point,5);}staff(.52,15);break;
 default:{const p=extraArt[e.kind];if(!p)break;const m=p.material;
 const rib=(a,b,w=.07,mat=8)=>J(a,b,w,w,mat);
 const spike=(x,y,z,h,mat=m)=>body(x,y,z,.12,h,.13,mat,point,6);
 const mask=(y,mat=8,blind=false)=>{body(.12,y,0,.32,.34,.36,mat,skull,10);if(!blind)eyes(.31,y+.16,.095,15);};
 const fins=(x,y,z,mat=m)=>{for(const k of [-1,1])rib([x,y,k*z],[x-.23,y+.23,k*(z+.23)],.11,mat);};
 switch(e.kind){
 case 'blindguard':legs(.19,.57,8);body(0,.52,0,.38,.54,.52,8,torso,10);mask(1.09,8,true);B(.30,1.25,0,.05,.09,.33,4);for(const k of [-1,1]){arm(k,.12+lift,.45+lift,.32,4);body(0,.96,k*.32,.28,.18,.27,5,hood,8);}B(.27,.40,-.43,.09,.72,.35,4);break;
 case 'whisperer':robe(25,1.18,.52);body(-.03,1.05,0,.36,.38,.45,25,torso,10);body(.02,1.32,0,.30,.42,.34,12,hood,10);for(const k of [-1,1]){rib([0,1.16,k*.17],[.20+lift,.87,k*.36],.09,12);rib([.20+lift,.87,k*.36],[.35+lift,.78,k*.44],.07,8);}for(let j=0;j<5;j++)B(.19,1.40+j*.04,0,.035,.018,.17,6);break;
 case 'eyehound':body(0,.35,0,.82,.39,.45,13,torso,10);body(.38,.48,0,.36,.34,.33,8,skull,10);for(const k of [-1,1]){for(const a of [-.26,.28]){const gait=motion?stride*(a<0?-1:1):stride;const f=[a+gait*k*.10,.05+(motion?Math.max(0,gait*k)*.045:0),k*.29];rib([a,.46,k*.17],[a-.13,.24,k*.30],.13,13);rib([a-.13,.24,k*.30],f,.10,8);}for(let j=0;j<3;j++)B(.51,.58+j*.06,k*(.08+j*.025),.06,.045,.055,15);}break;
 case 'bellkeeper':robe(8,.79,.78);body(0,.71,0,.53,.42,.65,5,torso,10);body(.03,1.08,0,.44,.49,.48,5,[[0,1],[.18,.90],[.78,.57],[1,.34]],12);B(.27,1.15,0,.06,.22,.21,4);for(const k of [-1,1]){arm(k,.08+lift,.40+lift,.39,8,.22);rib([0,.96,k*.34],[-.16,1.34,k*.40],.09,5);}break;
 case 'reefwalker':legs(.22,.51,11);body(0,.46,0,.51,.63,.61,11,torso,10);mask(1.04,11);for(const k of [-1,1]){arm(k,.14+lift,.43+lift,.36,11,.24);for(let j=0;j<4;j++)spike(-.17,.83+j*.11,k*(.28+j*.02),.24,8);}break;
 case 'eel':for(let j=0;j<6;j++){const a=j/5;body(-.55+j*.14,.12+a*.19,Math.sin((motion?motion.phase:t*5)+j*.7)*.13*(motion?(.18+.82*motion.blend):1),.27,.25+a*.12,.25,11,skull,10);}body(.36,.34,0,.42,.30,.29,11,skull,10);eyes(.57,.48,.09,15);for(let j=0;j<5;j++)spike(-.35+j*.13,.43+j*.025,0,.16,8);break;
 case 'drownedoracle':robe(11,1.12,.66);body(0,.95,0,.39,.40,.48,11,torso);mask(1.28,8);fins(-.06,1.12,.18,11);for(const k of [-1,1]){arm(k,.17+lift,.62+lift,.35,11);for(let j=0;j<3;j++)rib([0,.52+j*.25,k*.29],[-.27,.65+j*.25,k*.36],.065,8);}staff(.43,15);break;
 case 'shellback':body(-.14,.28,0,.92,.72,.78,8,[[0,.64],[.23,1],[.72,.88],[1,.18]],12);body(.38,.35,0,.39,.32,.39,11,skull);eyes(.60,.52,.11,15);for(const k of [-1,1])for(let j=0;j<3;j++){const x=-.32+j*.29;rib([x,.43,k*.26],[x-.08,.21,k*.46],.15,8);const step=motion?Math.sin(motion.phase+j*Math.PI*2/3+(k<0?Math.PI:0))*motion.blend:0;rib([x-.08,.21,k*.46],[x+.09+step*.075,.045+Math.max(0,step)*.04,k*.53],.12,11);}for(let j=0;j<5;j++)spike(-.35+j*.16,.85,0,.16,11);break;
 case 'glassknight':legs(.18,.58,10);body(0,.50,0,.42,.60,.54,26,torso,6);mask(1.11,26);for(const k of [-1,1]){arm(k,.09+lift,.47+lift,.34,10);spike(0,.92,k*.34,.38,26);}B(.22,.42+lift,.44,.10,.89,.075,26);break;
 case 'shardling':body(0,.12,0,.42,.52,.40,26,[[0,.72],[.48,1],[1,.06]],6);for(let j=0;j<6;j++){const a=j*Math.PI/3;rib([Math.cos(a)*.12,.34,Math.sin(a)*.12],[Math.cos(a)*.39,.06+Math.max(0,Math.sin(t*9+j))*.10,Math.sin(a)*.39],.085,10);}eyes(.20,.39,.07,7);break;
 case 'prism':body(0,.25+breath,0,.48,.92,.48,26,[[0,.04],[.48,1],[1,.04]],6);for(let j=0;j<5;j++){const a=j*2*Math.PI/5+t*.9;body(Math.cos(a)*.37,.64,Math.sin(a)*.37,.11,.26,.11,10,point,5);}B(.24,.70,0,.04,.11,.11,7);break;
 case 'ossuary':legs(.23,.48,8);body(-.03,.39,0,.55,.72,.61,8,torso,10);for(let j=0;j<4;j++)for(const k of [-1,1])rib([-.12,.49+j*.13,k*.27],[.24,.55+j*.13,k*.14],.065,8);mask(1.12);for(const k of [-1,1]){arm(k,.16+lift,.38+lift,.39,8,.25);spike(-.05,.95,k*.37,.28,15);}break;
 case 'clockhand':legs(.13,.64,5);body(0,.60,0,.31,.52,.40,5,torso,8);mask(1.13,5);for(let j=0;j<8;j++){const a=j*Math.PI/4;rib([-.18,.91+Math.cos(a)*.18,Math.sin(a)*.18],[-.18,.91+Math.cos(a+.6)*.18,Math.sin(a+.6)*.18],.055,4);}arm(-1,.11,.54,.27,5,.13);rib([0,1.03,.27],[.45+lift,.52+lift,.44],.075,5);spike(.46+lift,.53+lift,.44,.36,8);break;
 case 'starlarva':for(let j=0;j<6;j++){body(-.46+j*.16,.15+Math.sin(j*.55)*.17,Math.sin((motion?motion.phase:t*4)+j)*.10*(motion?(.2+.8*motion.blend):1),.29,.34,.31,14,skull,10);for(const k of [-1,1])rib([-.46+j*.16,.27,k*.12],[-.46+j*.16,.05,k*.29],.065,8);}body(.45,.32,0,.32,.29,.35,14,skull);eyes(.62,.44,.09,15);break;
 case 'astrologer':robe(14,1.17,.58);body(0,.99,0,.35,.37,.45,12,torso);body(.02,1.30,0,.37,.43,.38,14,hood,10);eyes(.23,1.43,.075,15);for(const k of [-1,1])arm(k,.17+lift,.65+lift,.32,12,.16);for(let j=0;j<6;j++){const a=j*Math.PI/3+t*.6;body(.16+Math.cos(a)*.36,1.24,Math.sin(a)*.36,.09,.13,.09,15,point,5);}break;
 case 'orbitguard':legs(.24,.54,10);body(0,.49,0,.50,.61,.58,10,torso,8);mask(1.13,10);for(const k of [-1,1])arm(k,.10+lift,.43+lift,.38,10,.23);for(let j=0;j<12;j++){const a=j*Math.PI/6+t*.4,b=a+Math.PI/6;rib([-.16,.86+Math.cos(a)*.42,Math.sin(a)*.42],[-.16,.86+Math.cos(b)*.42,Math.sin(b)*.42],.06,5);}break;
 case 'eclipse':robe(25,1.30,.72);body(-.04,1.12,0,.48,.48,.55,14,hood,10);eyes(.24,1.34,.10,15);for(const k of [-1,1]){rib([0,1.20,k*.24],[.24+lift,.82,k*.46],.13,14);rib([.24+lift,.82,k*.46],[.40+lift,.54,k*.56],.09,25);for(let j=0;j<3;j++)spike(.40+lift,.47,k*(.48+j*.055),.20,8);}break;
 }
 break;}
 }
}
