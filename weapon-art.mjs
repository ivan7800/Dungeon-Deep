import {WEAPONS} from './arsenal.mjs';
// Original first-person weapon artwork, resolution-independent pixel-edged vector drawing.
const palettes=[['#292923','#7d7760','#c8bda0','#8a5438'],['#202d31','#748c90','#e2e5cf','#b99a5d'],['#201a33','#535676','#c1b9e2','#70c4a9']];
export function weaponShape(id){if(id>=3&&id<WEAPONS.length)return extraShapes[id-3];return [
 [[-11,-79],[-14,-176],[-9,-202],[0,-224],[13,-193],[10,-79]],
 [[-13,-79],[-15,-190],[0,-252],[15,-190],[13,-79]],
 [[-15,-79],[-20,-117],[-12,-142],[-22,-185],[-11,-219],[0,-264],[11,-219],[22,-185],[12,-142],[20,-117],[15,-79]]
 ][id]||weaponShape(0);}
const extraShapes=[
 [[-10,-79],[-15,-135],[0,-170],[15,-135],[10,-79]],
 [[-5,-79],[-6,-235],[0,-276],[6,-235],[5,-79]],
 [[-6,-79],[-6,-205],[-17,-224],[0,-285],[17,-224],[6,-205],[6,-79]],
 [[-7,-79],[-7,-208],[-39,-202],[-46,-247],[-14,-255],[8,-232],[8,-79]],
 [[-8,-79],[-8,-188],[-23,-198],[-30,-238],[-12,-260],[12,-260],[30,-238],[23,-198],[8,-188],[8,-79]],
 [[-6,-79],[-6,-202],[-31,-220],[-45,-245],[-33,-266],[-35,-238],[-10,-225],[14,-222],[7,-202],[7,-79]],
 [[-9,-79],[-9,-198],[-40,-198],[-40,-250],[40,-250],[40,-198],[9,-198],[9,-79]],
 [[-6,-79],[-6,-220],[-27,-220],[-31,-263],[-22,-278],[-15,-235],[-5,-235],[0,-295],[5,-235],[15,-235],[22,-278],[31,-263],[27,-220],[6,-220],[6,-79]],
 [[-8,-79],[-8,-165],[-18,-167],[-23,-206],[4,-192],[18,-160],[9,-147],[9,-79]],
 [[-6,-79],[-6,-240],[-37,-232],[-65,-249],[-77,-276],[-48,-260],[10,-258],[7,-79]],
 [[-24,-79],[-26,-232],[0,-298],[26,-232],[24,-79]],
 [[-8,-79],[-8,-217],[-21,-235],[-17,-257],[0,-271],[17,-257],[21,-235],[8,-217],[8,-79]],
 [[-10,-79],[-15,-142],[-38,-181],[-31,-228],[-12,-215],[0,-249],[15,-213],[34,-226],[39,-180],[12,-142],[10,-79]],
 [[-7,-79],[-8,-205],[-28,-227],[-12,-249],[0,-290],[12,-249],[28,-227],[8,-205],[7,-79]],
 [[-6,-79],[-7,-205],[-20,-230],[-9,-256],[16,-290],[11,-250],[20,-228],[7,-205],[6,-79]],
 [[-16,-79],[-17,-153],[-32,-181],[-14,-204],[-25,-235],[0,-300],[25,-235],[14,-204],[32,-181],[17,-153],[16,-79]]
];
export function drawWeapon(g,id,time,swing,guard,recoil=0,evade=0,reduced=false){id=Number.isInteger(id)&&id>=0&&id<WEAPONS.length?id:0;const [dark,mid,edge,accent]=(id>=15?['#251b32','#716080','#f6df9b','#d5ad62']:palettes[id%3]);const shape=weaponShape(id),family=WEAPONS[id].family,pole=['spear','trident','scythe','staff'].includes(family),haft=pole||['axe','mace','hammer','sickle'].includes(family);const poly=(pts,fill,stroke)=>{g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=1.5;g.stroke();}};
 const gradient=(x0,y0,x1,y1,stops,fallback)=>{const a=g.createLinearGradient?.(x0,y0,x1,y1);if(!a?.addColorStop)return fallback;for(const [v,c] of stops)a.addColorStop(v,c);return a;};
 const thrust=['dagger','rapier','spear','trident','knife'].includes(family),kick=Math.max(0,Math.min(1,recoil||0))*(reduced?.2:1),dip=Math.max(0,Math.min(1,evade||0))*(reduced?.2:1);g.save();g.translate(624-(thrust&&!guard?swing*47:0),490+Math.sin(time*4)*2+kick*9+dip*20-(thrust&&!guard?swing*24:0));g.rotate(guard?-1.17+kick*.08:-.23-swing*(thrust?.22:haft?1.32:1.1)+kick*.10);g.lineJoin='bevel';
 poly(shape,gradient(-45,-140,45,-140,[[0,'#11191e'],[.28,mid],[.52,dark],[.78,edge],[1,dark]],dark),'#121719');g.save();g.clip();const tip=Math.min(...shape.map(p=>p[1]));poly([[-80,-78],[-80,tip],[0,tip],[0,-78]],gradient(-16,tip,8,-78,[[0,edge],[.35,mid],[.62,dark],[1,mid]],mid));poly([[0,-78],[0,tip],[4,tip+16],[4,-78]],edge);for(let y=-92;y>tip+15;y-=17){g.fillStyle=id===0?'#63422c':id===1?'#334d4d':'#332c50';g.fillRect(-9,y,5,2);if(id===2){g.fillStyle=accent;g.fillRect(6,y,3,6);g.fillRect(3,y+2,9,2);}}g.restore();
 if(haft){const neck=family==='sickle'?-207:family==='axe'?-222:family==='mace'?-195:family==='hammer'?-198:family==='scythe'?-242:family==='staff'?-214:family==='trident'?-219:-205;poly([[-6,-78],[-6,neck],[6,neck],[6,-78]],gradient(-6,0,6,0,[[0,'#2c2019'],[.46,'#96734b'],[1,'#37261c']],'#6c4a32'),'#211a16');for(let y=-89;y>neck;y-=19){poly([[-7,y],[-7,y-4],[7,y-7],[7,y-3]],accent);}}
 const guardShape=id===0?[[-30,-83],[-24,-73],[24,-73],[30,-82],[17,-79],[-17,-79]]:id===1?[[-39,-89],[-30,-73],[-12,-77],[12,-77],[30,-73],[39,-89],[26,-85],[-26,-85]]:[[-40,-99],[-32,-80],[-14,-74],[14,-74],[32,-80],[40,-99],[23,-87],[0,-83],[-23,-87]];
 const fitting=haft?[[-12,-92],[-15,-85],[-11,-73],[11,-73],[15,-85],[12,-92]]:family==='rapier'?[[-28,-91],[-35,-77],[-19,-68],[19,-68],[35,-77],[28,-91],[20,-81],[-20,-81]]:family==='dagger'||family==='knife'?[[-23,-84],[-19,-74],[19,-74],[23,-84],[11,-79],[-11,-79]]:guardShape;
 poly(fitting,gradient(0,-100,0,-72,[[0,'#f3d9a1'],[.38,accent],[.72,'#3e2f26'],[1,accent]],accent),'#1c2323');poly([[-9,-73],[9,-73],[10,-8],[-10,-8]],'#3f3026','#211b18');for(let y=-65;y<-8;y+=7){poly([[-9,y],[9,y-3],[9,y],[-9,y+3]],'#a18359');}poly([[-12,-9],[-17,-2],[-12,10],[12,10],[17,-2],[12,-9]],accent,'#242320');
 poly([[-23,-34],[13,-41],[25,-25],[38,26],[-34,26]],gradient(-30,-25,30,20,[[0,'#171c1d'],[.32,'#6a665b'],[.72,'#373d3e'],[1,'#15191b']],'#453e35'),'#201d1a');for(let i=0;i<4;i++)poly([[-20+i*9,-34-i*1.5],[-13+i*9,-36-i*1.5],[-9+i*9,-16],[-18+i*9,-14]],'#797565','#32332c');g.restore();
}
