// Original articulated sculptures for the four final rulers. Local x is forward.
export function rebornBoss(e,t,B,S,J){
 const wind=e.mode==='windup',pulse=wind?.16:0,breath=.018*Math.sin(t*2.1),skull=[[0,.60],[.16,.85],[.43,1],[.72,.92],[1,.50]],oval=[[0,.05],[.16,.70],[.5,1],[.84,.70],[1,.05]],cone=[[0,1],[.32,.82],[.72,.4],[1,.04]];
 const sphere=(x,y,z,w,h,d,m)=>S(x,y,z,w,h,d,m,0,oval,14);
 const tooth=(x,y,z,w,h,d,m=8)=>S(x,y,z,w,h,d,m,0,cone,9);
 const eye=(x,y,z,w=.10,m=15)=>{sphere(x-.008,y-.015,z,.095,w*1.50,w*1.34,14);sphere(x+.034,y+w*.18,z,.048,w*.62,w*.60,m);};
 const skullface=(x,y,w,d,m)=>{S(x,y,0,w,.35,d,m,0,skull,16);S(x+w*.36,y+.008,0,.15,.105,d*.55,m,0,[[0,.55],[.55,1],[1,.83]],10);for(const k of [-1,1]){eye(x+w*.47,y+.19,k*d*.25,.07,7);J([x+w*.37,y+.20,k*d*.34],[x+w*.48,y+.11,k*d*.16],.055,.052,m);}tooth(x+w*.49,y+.105,0,.08,.105,.08,m);for(let j=-2;j<=2;j++)B(x+w*.50,y+.047,j*d*.085,.027,.030,.023,8);};
 const cloth=(m,w=.73,h=1.13)=>{S(-.05,.025,0,w*.74,h,w,m,0,[[0,1],[.12,.96],[.42,.78],[.72,.52],[1,.73]],20);for(let j=0;j<10;j++){let a=j*Math.PI/5;J([Math.cos(a)*w*.19,.68,Math.sin(a)*w*.26],[Math.cos(a)*w*.38,.065,Math.sin(a)*w*.48],.035,.035,m);}};
 const arm=(side,y,z,m,w=.19)=>{const a=[-.02,y,z*side],b=[.15,y-.31,z*side+.09*side],c=[.35+pulse,y-.47+pulse,z*side+.035*side];J(a,b,w,.21,m);J(b,c,w*.74,.15,m);sphere(...c,.15,.13,.16,8);for(let j=0;j<4;j++)J([c[0]+.04,c[1]+.05,c[2]+(j-1.5)*.035],[c[0]+.14,c[1]-.015,c[2]+(j-1.5)*.039],.036,.037,8);};
 switch(e.kind){
 case 'eyeking':{
  cloth(14,.79,1.08);S(0,.82,0,.49,.52,.62,5,0,[[0,.54],[.25,.78],[.75,1],[1,.58]],16);
  // Hooded death mask, overlapping plate segments, a corroded crown of blades.
  S(-.04,1.23,0,.48,.53,.49,14,0,[[0,.94],[.30,1],[.70,.81],[1,.42]],18);
  S(.17,1.29,0,.20,.31,.34,8,0,[[0,.30],[.22,.62],[.68,1],[1,.65]],14);
  for(const k of [-1,1]){eye(.263,1.43,k*.088,.053,7);J([.245,1.49,k*.12],[.28,1.46,k*.035],.044,.045,5);J([.22,1.33,k*.125],[.26,1.30,k*.028],.044,.044,8);}
  for(let j=0;j<7;j++){let a=j*Math.PI*2/7;const z=Math.sin(a)*.215,x=Math.cos(a)*.19;J([x,1.62,z],[x*1.27,1.89+.10*Math.cos(a*2),z*1.22],.074,.042,5);eye(x+.05,1.69,z,.042,15);}
  for(const side of [-1,1]){S(-.045,1.02,side*.33,.37,.31,.32,5,0,[[0,.60],[.30,1],[.72,.8],[1,.14]],12);arm(side,1.10,.34,4,.21);for(let j=0;j<3;j++){J([-.08,1.15+j*.06,side*(.29+j*.056)],[-.16,1.34+j*.085,side*(.41+j*.045)],.06,.057,5);J([.24,.85+j*.10,side*.06],[.24,.96+j*.11,side*.24],.035,.035,5);}}
  for(let j=-1;j<=1;j++)eye(.275,1.12-Math.abs(j)*.10,j*.125,.042,15);
  J([.34,.08,-.46],[.34,1.58,-.46],.052,.052,3);S(.34,1.58,-.46,.21,.34,.21,5,0,cone,12);eye(.45,1.67,-.46,.085,15);return true;}
 case 'leviathan':{
  const nodes=[[-.82,.31,0],[-.47,.36,0],[-.07,.46,0],[.30,.51,0]];for(let i=0;i<nodes.length-1;i++){J(nodes[i],nodes[i+1],.48+i*.09,.53+i*.06,11);}S(.34,.42,0,.64,.65,.68,11,0,[[0,.64],[.25,1],[.70,.96],[1,.54]],18);sphere(.63,.48,0,.32,.24,.53,6);for(let j=-3;j<=3;j++){tooth(.77,.43,j*.075,.075,.16,.055);J([.75,.41,j*.073],[.82,.32,j*.075],.056,.048,8);}for(const side of [-1,1]){eye(.60,.82,side*.25,.14,15);for(let i=0;i<5;i++){let p=[-.48+i*.19,.46,side*.24];for(let j=1;j<=6;j++){let q=[p[0]-.06+.032*j,.32-.030*j+.035*Math.sin(t*3+i+j),side*(.24+j*.10)];J(p,q,.145*(1-j/8),.13*(1-j/8),j>4?8:11);p=q;}}}for(let j=0;j<7;j++)tooth(-.71+j*.18,.64+Math.sin(j*.5)*.2,0,.20,.27+.08*Math.sin(j),.13,15);return true;}
 case 'glassqueen':{
  cloth(14,.74,1.17);S(0,.93,0,.42,.45,.57,10,0,[[0,.52],[.35,.72],[.8,1],[1,.50]],10);skullface(.05,1.34,.34,.36,10);for(const side of [-1,1]){arm(side,1.16,.34,10,.17);for(let j=0;j<4;j++){let a=[-.10,.78+j*.26,side*.28],b=[-.30,.88+j*.29,side*(.49+j*.025)];J(a,b,.12,.13,10);tooth(b[0],b[1],b[2],.16,.40+.04*j,.14,15);}}for(let j=0;j<7;j++){let a=j*Math.PI*2/7;tooth(Math.cos(a)*.16,1.67,Math.sin(a)*.19,.13,.34+(j%2)*.10,.13,15);}sphere(.26,1.13,0,.14,.19,.15,15);return true;}
 case 'astronomer':{
  cloth(14,.77,1.22);S(0,1.00,0,.38,.35,.48,5,0,skull,16);S(-.03,1.27,0,.45,.57,.45,14,0,[[0,1],[.28,.94],[.78,.65],[1,.08]],18);skullface(.11,1.29,.22,.28,8);for(const side of [-1,1]){arm(side,1.13,.37,14,.18);for(let j=0;j<3;j++)sphere(-.10,.75+j*.24,side*.37,.12,.12,.13,5);}const center=[-.27,1.33,0];for(let ring=0;ring<2;ring++){const r=.49+ring*.16;let previous;for(let i=0;i<=36;i++){let a=i*Math.PI/18;let p=[center[0]+Math.cos(a)*.07*(ring?1:-1),center[1]+Math.sin(a)*r,Math.cos(a)*r];if(previous)J(previous,p,.035,.035,5);if(i%9===0)sphere(...p,.095,.095,.095,15);previous=p;}}J([.36,.1,-.52],[.36,1.59,-.52],.055,.055,3);sphere(.36,1.68,-.52,.23,.23,.23,15);return true;}
 default:return false;
 }
}
