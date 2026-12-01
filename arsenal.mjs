// Original equipment catalogue. IDs 0–2 are the stable legacy tiers.
const w=(name,damage,reach,cost,cooldown,family,price)=>({name,damage,reach,cost,cooldown,family,price});
export const WEAPONS=[w('Hoja oxidada',19,1.65,15,.55,'sword'),w('Hoja reforzada',30,1.78,20,.65,'sword'),w('Hoja de mineral negro',40,1.9,25,.82,'sword'),
 w('Daga del sacristán',18,1.32,9,.32,'dagger',{ore:1,wood:1}),w('Estoque de sal',26,2.12,16,.57,'rapier',{ore:2,salt:1}),w('Lanza de peregrino',28,2.65,20,.72,'spear',{wood:3,ore:1}),w('Hacha del minero',38,1.65,26,.85,'axe',{wood:2,ore:2}),w('Maza de los votos',34,1.6,22,.76,'mace',{ore:2,salt:2}),w('Hoz del vivero',27,1.95,17,.56,'sickle',{wood:2,herb:2,ore:1}),w('Martillo de obsidiana',48,1.72,34,1.05,'hammer',{ore:4,wood:2}),w('Tridente de marea',31,2.55,22,.78,'trident',{ore:3,salt:2}),w('Cuchilla del copista',24,1.48,11,.42,'knife',{ore:2,herb:1}),w('Guadaña de carne',42,2.2,30,.93,'scythe',{ore:3,food:2}),w('Espadón del umbral',49,2.1,33,1.08,'greatsword',{ore:5,wood:2}),w('Bastón de ecos',25,2.35,14,.64,'staff',{wood:4,mushroom:2}),
 w('Mandíbula de la forja',46,1.85,27,.86,'legendary'),w('Luz de la garganta',38,2.55,22,.72,'legendary'),w('Colmillo del Leviatán',37,2.8,19,.68,'legendary'),w('Meridiano roto',53,2.25,33,1.08,'legendary')];
export const ARMOR_DATA=[['Sin armadura',0],['Jubón de cuero',.15],['Cota de sal negra',.30],['Túnica de ceniza',.08,{wood:1,herb:2}],['Coraza de minero',.36,{ore:4,wood:2}],['Manto de raíces',.20,{wood:3,herb:2}],['Cota de marea',.25,{ore:2,salt:3}],['Placas del umbral',.42,{ore:5,salt:2}]];
export const maxGear=slot=>slot==='weapon'?WEAPONS.length-1:ARMOR_DATA.length-1;
export const gearOwned=(s,slot,id)=>Number.isInteger(id)&&id>=0&&(id<=2?id<=s.owned[slot]:(s.arsenal?.[slot]||[]).includes(id));
export const gearIds=(s,slot)=>[...Array.from({length:s.owned[slot]+1},(_,i)=>i),...(s.arsenal?.[slot]||[])];
export const armorProtection=id=>ARMOR_DATA[id]?.[1]??0;
export const EXTRA_FOOD=[
 ['saltbroth','Caldo de los votos','Comida',{salt:1,food:1,wood:1},{heal:12,feed:48}],
 ['rootbread','Pan de raíces','Comida',{herb:1,mushroom:1,wood:1},{feed:42,vigor:18}],
 ['minersoup','Sopa del minero','Comida',{food:1,mushroom:1,wood:1},{heal:25,feed:45}],
 ['tidecake','Torta de marea','Comida',{food:2,salt:1},{feed:65}],
 ['inktonic','Tónico del copista','Poción',{herb:1,mushroom:2},{mana:35}],
 ['ironbrew','Brebaje de hierro','Poción',{ore:1,herb:1},{stamina:45,ward:15}],
 ['rootserum','Suero de raíces','Poción',{herb:2,mushroom:1},{cleanse:true,regen:25}],
 ['fleshbalm','Bálsamo de carne','Poción',{food:1,herb:2},{heal:55}],
 ['echoelixir','Elixir de ecos','Poción',{salt:2,mushroom:2},{mana:45,vigor:25}]
];
const descEffects={heal:'vida',feed:'saciedad',mana:'maná',stamina:'resistencia',regen:'s regeneración',vigor:'s vigor',ward:'s protección',cleanse:'Elimina veneno'};
export const effectDescription=effects=>Object.entries(effects).map(([k,v])=>k==='cleanse'?descEffects[k]:`+${v} ${descEffects[k]}`).join(' · ');
export const EXTRA_RECIPES=[...WEAPONS.flatMap((x,i)=>i<3||!x.price?[]:[{id:'weapon'+i,name:x.name,kind:'Forja',cost:x.price,gear:'weapon',tier:i,requires:'ore',desc:`${x.damage} daño · ${x.reach} alcance · ${x.cost} resistencia · ${x.cooldown} s`}]),...ARMOR_DATA.flatMap((x,i)=>i<3?[]:[{id:'armor'+i,name:x[0],kind:'Forja',cost:x[2],gear:'armor',tier:i,requires:Object.keys(x[2]).find(k=>k!=='wood'),desc:`${Math.round(x[1]*100)} % protección`}]),...EXTRA_FOOD.map(([id,name,category,cost,effects])=>({id,name,kind:category==='Comida'?'Cocina':'Alquimia',cost,output:id,requires:Object.keys(cost).find(k=>!['food','wood'].includes(k)),desc:effectDescription(effects)}))];

// Shared visual envelope: immediate initial motion, fast impact, longer recovery.
export function swingEnvelope(remaining,family,heavy=false,reduced=false){const p=Math.max(0,Math.min(1,Number.isFinite(remaining)?remaining:0));const peak=['axe','mace','hammer','greatsword','scythe','sickle','staff'].includes(family)?.72:.83;const wave=p<=peak?(p/peak)**1.35:1-.55*(p-peak)/(1-peak);return wave*(heavy?1.18:1)*(reduced?.40:1);}
