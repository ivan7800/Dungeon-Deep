// Export actual runtime geometry/shaders for independent headless GLES QA.
import {writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {create} from './world.mjs';
import {shortcut} from './doors.mjs';
import {world,objects,livingMesh,visibleLamps,VS,FS,roomLandmark,realmMood} from './renderer.mjs';
import {atlasRGBA,ATLAS_WIDTH,ATLAS_HEIGHT} from './reborn-materials.mjs';
import {themeFor} from './regions.mjs';
import {clear} from './combat.mjs';
const dir=process.argv[2];if(!dir)throw Error('Directorio de salida obligatorio');mkdirSync(dir,{recursive:true});
writeFileSync(join(dir,'vertex.glsl'),VS);writeFileSync(join(dir,'fragment.glsl'),FS);
writeFileSync(join(dir,'atlas.rgba'),atlasRGBA());writeFileSync(join(dir,'atlas.json'),JSON.stringify([ATLAS_WIDTH,ATLAS_HEIGHT]));
const scenes=[];function scene(name,s){const f=s.objects.find(o=>o.type==='c'),lamps=visibleLamps(s);const parts=[world(s),objects(s),livingMesh(s)];const count=parts.reduce((sum,p)=>sum+p.length,0);const data=new Float32Array(count);let i=0;for(const p of parts){data.set(p,i);i+=p.length;}writeFileSync(join(dir,name+'.bin'),new Uint8Array(data.buffer));scenes.push({name,count:count/9,camera:[s.x,1.05,s.y],direction:[Math.cos(s.a),Math.sin(s.a)],fire:[f?.x??-100,.4,f?.y??-100],time:s.time,tint:themeFor(s).tint,realmLamp:realmMood(s).lamp,realmFog:realmMood(s).fog,realmDensity:realmMood(s).density,lamps:[0,1].map(i=>lamps[i]?[lamps[i].x,lamps[i].y,lamps[i].z]:[-100,0,-100])});}
for(const open of [false,true]){const s=create(),d=shortcut(s);if(open)s.living={0:{stage:2,claimed:false,broken:false}};s.x=d.x+.5;s.y=d.y-.5;s.a=Math.PI/2;if(s.map[d.y-2]?.[d.x]==='.')s.y-=1;s.time=1;scene(open?'door-open':'door-closed',s);}
for(let i=8;i<12;i++){const s=create(i),b=s.objects.find(o=>o.type==='b');s.objects=s.objects.filter(o=>!o.kind||o===b);const candidates=[];for(let y=1;y<s.map.length-1;y++)for(let x=1;x<s.map[y].length-1;x++){const q={x:x+.5,y:y+.5},dist=Math.hypot(q.x-b.x,q.y-b.y);if(s.map[y][x]==='.'&&dist>=1.8&&dist<=4.2&&clear(s,q,b))candidates.push({...q,score:Math.abs(dist-3.4)});}candidates.sort((a,b)=>a.score-b.score);if(!candidates.length)throw Error('Sin cámara válida para '+b.kind);s.x=candidates[0].x;s.y=candidates[0].y;s.a=Math.atan2(b.y-s.y,b.x-s.x);b.facing=s.a+Math.PI;b.mode='windup';s.time=1.2;scene('boss-'+i,s);}
for(let i=0;i<12;i++){const s=create(i),r=roomLandmark(s);if(!r)throw Error('Falta sala '+i);s.x=r.x+.5;s.y=r.z+.5;s.a=Math.atan2(r.d-1,r.w-1);s.time=1.5;for(const e of s.objects)if(e.kind)e.alive=false;scene('realm-'+String(i+1).padStart(2,'0'),s);}
writeFileSync(join(dir,'scenes.json'),JSON.stringify(scenes));
