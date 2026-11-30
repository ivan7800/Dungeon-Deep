// Authored shortcuts: one wall cell per region, unlocked by its existing puzzle.
// Original map remains immutable for v7 saves; collision/rendering share this projection.
import {levels} from './regions.mjs';
const DOORS=[[13,11,'z'],[13,11,'z'],[13,12,'z'],[13,12,'z'],[13,12,'z'],[13,12,'z'],[13,12,'z'],[13,13,'z'],[13,4,'x'],[7,7,'z'],[10,4,'x'],[10,4,'x']];
const LORE=[
'El abad clausuró la galería del claustro para ocultar el sonido de las campanas.',
'Los sepultureros comunicaban las criptas por este paso para evitar el altar.',
'Las raíces esconden un corredor que los monjes utilizaban para transportar semillas.',
'La fundición tenía un conducto de servicio para sacar el mineral sin cruzar las galerías.',
'Antes de la inundación, esta puerta conectaba el desagüe con los baños.',
'Los copistas entraban en el archivo por un corredor que no figuraba en los planos.',
'Una novicia selló la sacristía desde dentro. El mecanismo aún responde.',
'El testigo marcó este camino para regresar sin volver a oír los ecos.',
'Las dos campanas accionaban la puerta reservada a los custodios del trono.',
'El paso de mantenimiento de las válvulas evitaba atravesar las pozas.',
'El tributo de los funerarios liberaba la entrada de la cámara de vidrio.',
'El meridiano de los nombres abría una puerta entre los corredores de observación.'
];
export const shortcutLore=s=>shortcut(s)?LORE[s.level]:null;
export function shortcut(s){const d=DOORS[s.level],m=s.map;if(!d||!m||m.length!==levels[s.level].map.length)return null;const [x,y,axis]=d;if(m[y]?.[x]!=='#')return null;const dx=axis==='x'?1:0,dy=axis==='z'?1:0;if(m[y-dy]?.[x-dx]!=='.'||m[y+dy]?.[x+dx]!=='.')return null;return {x,y,axis,open:s.living?.[s.level]?.stage===2};}
// Fixed secondary passages: preserve the historical map in saves, project its new architecture.
const ARCHES=[[10,4,'x'],[6,3,'x'],[11,7,'z'],[10,2,'x'],[7,8,'z'],[9,3,'x'],[7,6,'x'],[7,9,'x'],[4,5,'x'],[9,2,'x'],[8,5,'z'],[7,8,'x']];
export function permanentArch(s){const p=ARCHES[s.level],m=s.map,plan=levels[s.level]?.map;if(!p||!m||m.length!==plan?.length||m[0]?.length!==plan[0].length)return null;const [x,y,axis]=p,dx=axis==='x'?1:0,dy=axis==='z'?1:0;if(m[y]?.[x]!=='#'||m[y-dy]?.[x-dx]!=='.'||m[y+dy]?.[x+dx]!=='.'||m[y-dx]?.[x-dy]!=='#'||m[y+dx]?.[x+dy]!=='#')return null;return {x,y,axis,open:true,kind:'arch'};}
const cache=new WeakMap();
export function effectiveMap(s){const d=shortcut(s),a=permanentArch(s);if(!a&&!d?.open)return s.map;let entry=cache.get(s.map);if(!entry||entry.level!==s.level){entry={level:s.level,closed:null,open:null};cache.set(s.map,entry);}const key=d?.open?'open':'closed';if(!entry[key]){const map=s.map.slice();for(const p of [a,d?.open?d:null])if(p)map[p.y]=map[p.y].slice(0,p.x)+'.'+map[p.y].slice(p.x+1);entry[key]=map;}return entry[key];}
export function solidAt(s,x,y){const ix=Math.floor(x),iy=Math.floor(y);if(s.map[iy]?.[ix]==='.')return false;const a=permanentArch(s);if(a&&a.x===ix&&a.y===iy)return false;if(s.living?.[s.level]?.stage!==2)return true;const d=shortcut(s);return !(d?.open&&d.x===ix&&d.y===iy);}
