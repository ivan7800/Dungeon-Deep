import assert from 'node:assert/strict';
import {DungeonAudio,weaponSound,acousticWet,footstepSound,THEMES,BOSS_MOTIFS,normalizeAudio,spatial,mood,hz} from './audio.mjs';
import {create} from './world.mjs';
let n=0;function test(name,fn){fn();console.log(`ok ${++n} - ${name}`);}
class Param{value=0;setTargetAtTime(v){this.value=v;}setValueAtTime(v){this.value=v;}linearRampToValueAtTime(v){this.value=v;}exponentialRampToValueAtTime(v){assert(v>0);this.value=v;}}
class Node{gain=new Param();frequency=new Param();pan=new Param();links=[];connect(to){this.links.push(to);return to;}disconnect(){this.links=[];}start(t){assert(Number.isFinite(t));this.started=t;}stop(t){assert(Number.isFinite(t));this.stopped=t;}}
class Context{state='suspended';currentTime=0;sampleRate=8000;destination=new Node();async resume(){this.state='running';}createGain(){return new Node();}createConvolver(){return new Node();}createOscillator(){return new Node();}createBiquadFilter(){return new Node();}createStereoPanner(){return new Node();}createBufferSource(){return new Node();}createBuffer(ch,n){const data=Array.from({length:ch},()=>new Float32Array(n));return {getChannelData:i=>data[i]};}}
const s=create();const ctx=new Context(),audio=new DungeonAudio(undefined,()=>ctx);let calls=[];const orig=audio.voice.bind(audio);audio.voice=(...args)=>{calls.push(args);return orig(...args);};
test('12 temas y 12 motivos diferenciados',()=>{assert.equal(THEMES.length,12);assert.equal(BOSS_MOTIFS.length,12);assert.equal(new Set(THEMES.map(x=>JSON.stringify(x.notes))).size,12);assert.equal(new Set(BOSS_MOTIFS.map(JSON.stringify)).size,12);});
test('frecuencia MIDI',()=>assert.equal(hz(69),440));
test('preferencias inválidas y límites',()=>assert.deepEqual(normalizeAudio({master:150,music:-1,ambience:NaN,effects:'3',muted:1}),{master:100,music:0,ambience:70,effects:80,muted:false}));
test('sin contexto hasta gesto',()=>{audio.update(s,.016);assert.equal(audio.ctx,null);audio.setActive(false);});
assert(await audio.unlock());
test('grafo y canales independientes',()=>{assert(audio.music.links.includes(audio.reverb));assert(audio.ambience.links.includes(audio.reverb));assert(audio.effects.links.includes(audio.reverb));audio.configure({master:50,music:0,ambience:20,effects:90});assert.equal(audio.master.gain.value,.5);assert.equal(audio.music.gain.value,0);assert.equal(audio.effects.gain.value,.9);});
test('silencio maestro',()=>{audio.configure({muted:true});assert.equal(audio.master.gain.value,0);audio.configure({muted:false});});
test('estéreo y oclusión',()=>{const p={map:['#####','#...#','#.#.#','#...#','#####'],x:1.5,y:1.5,a:0};assert(spatial(p,{x:1.5,y:2.5}).pan>.99);assert.equal(spatial(p,{x:3.5,y:3.5}).cutoff,550);assert.equal(spatial(p,{x:2.5,y:1.5}).cutoff,8500);assert.equal(spatial(p,{x:20,y:20}).gain,0);});
test('música por estados',()=>{const enemy=s.objects.find(o=>o.type==='m'),boss=s.objects.find(o=>o.type==='b');assert.equal(mood(s),'explore');enemy.x=s.x+1;enemy.y=s.y;enemy.mode='chase';assert.equal(mood(s),'combat');boss.x=s.x+2;boss.y=s.y;boss.mode='windup';assert.equal(mood(s),'boss');boss.alive=false;enemy.alive=false;assert.equal(mood(s),'explore');});
test('composición y ambiente programados',()=>{audio.update(s,.016,true);assert.equal(audio.region,0);assert(calls.some(v=>v[0]===audio.music));ctx.currentTime=1;audio.update(s,.016,true);assert(calls.some(v=>v[0]===audio.ambience));});
test('cambio de región y reverberación',()=>{const prev=audio.reverb.buffer;audio.update(create(3),.016,true);assert.equal(audio.region,3);assert.notEqual(audio.reverb.buffer,prev);});
test('pausa detiene programación y voces',()=>{audio.setActive(false);const before=calls.length;ctx.currentTime+=3;audio.update(s,.016,false);assert.equal(calls.length,before);assert.equal(audio.world.gain.value,0);assert([...audio.voices].every(v=>Number.isFinite(v.stopped)));});
test('reanudar no acumula notas atrasadas',()=>{const before=calls.length;ctx.currentTime+=300;audio.update(s,.016,true);assert(calls.length-before<10);});
test('límite de voces y liberación',()=>{for(let i=0;i<100;i++)audio.event('attack');assert(audio.voices.size<=48);for(const v of [...audio.voices])v.onended();assert.equal(audio.voices.size,0);});
test('audio no disponible no bloquea juego',()=>{assert.equal(new DungeonAudio(undefined,()=>{throw Error('sin audio')}).ctx,null);});
const unavailable=new DungeonAudio(undefined,()=>{throw Error('sin audio');});assert.equal(await unavailable.unlock(),false);unavailable.update(s,.05,true);
test('familias y golpes fuertes tienen envolventes distintas',()=>{assert.notDeepEqual(weaponSound({family:'dagger',cost:9}),weaponSound({family:'hammer',cost:34}));assert(weaponSound({family:'sword',cost:15},true)[2]>weaponSound({family:'sword',cost:15})[2]);});
test('acústica de sala mayor que pasillo y pasos según el suelo',()=>{const hall={level:0,map:['#######','#.....#','#.....#','#.....#','#.....#','#.....#','#######'],x:3.5,y:3.5},corridor={...hall,map:['#######','###.###','###.###','###.###','###.###','###.###','#######']};assert(acousticWet(hall)>acousticWet(corridor));assert.notDeepEqual(footstepSound(create(0)),footstepSound(create(5)));assert(acousticWet(hall)<.33);});
console.log(`${n} pruebas de audio superadas (contexto simulado; no salida acústica).`);
