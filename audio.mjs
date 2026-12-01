// Original procedural score and sound design. No external samples or network.
import {clear,isEnemy,combatEvents,WEAPONS,combatTiming,combatCue,TYPES} from './combat.mjs';
import {terrainAt,themeFor} from './regions.mjs';
import {solidAt} from './doors.mjs';
import {gaitProfile} from './enemy-motion.mjs';
export const THEMES=[
 {root:50,notes:[0,7,3,10,0,5,3,7],beat:.86,texture:700,decay:2.1,accent:'bell'},
 {root:45,notes:[0,1,7,8,3,1,10,7],beat:1.02,texture:430,decay:2.7,accent:'grain'},
 {root:53,notes:[0,5,2,9,7,2,5,0],beat:.74,texture:1600,decay:1.6,accent:'whisper'},
 {root:43,notes:[0,6,3,1,0,8,6,3],beat:.69,texture:950,decay:1.3,accent:'metal'},
 {root:48,notes:[0,2,7,3,10,5,2,0],beat:1.15,texture:350,decay:2.9,accent:'drip'},
 {root:55,notes:[0,3,8,5,1,7,3,8],beat:.91,texture:1250,decay:1.1,accent:'paper'},
 {root:41,notes:[0,1,6,7,0,3,1,6],beat:.62,texture:260,decay:2.3,accent:'pulse'},
 {root:38,notes:[0,6,1,9,3,8,1,6],beat:1.21,texture:550,decay:3.4,accent:'void'}
];
THEMES.push({root:47,notes:[0,2,6,9,2,7],beat:.95,texture:850,decay:2.3,accent:'bell'},{root:40,notes:[0,5,1,8,5,2],beat:1.1,texture:320,decay:3,accent:'drip'},{root:58,notes:[0,4,6,11,2,6],beat:.8,texture:1500,decay:2.8,accent:'metal'},{root:36,notes:[0,7,1,6,11,3],beat:1.2,texture:600,decay:3.2,accent:'void'});
export const BOSS_MOTIFS=[[0,7,6,3],[0,1,8,1],[0,5,6,2],[0,6,0,1],[0,2,9,3],[0,3,1,8],[0,1,0,6],[0,6,1,0],[0,2,6,1],[0,5,1,8],[0,4,6,11],[0,7,1,6]];
export const DEFAULT_AUDIO=Object.freeze({master:75,music:65,ambience:70,effects:80,muted:false});
export function normalizeAudio(value){const out={...DEFAULT_AUDIO};for(const k of ['master','music','ambience','effects'])if(typeof value?.[k]==='number'&&Number.isFinite(value[k]))out[k]=Math.round(Math.max(0,Math.min(100,value[k])));if(typeof value?.muted==='boolean')out.muted=value.muted;return out;}
export const hz=n=>440*2**((n-69)/12);
export function spatial(s,o){const d=Math.hypot(o.x-s.x,o.y-s.y),angle=Math.atan2(o.y-s.y,o.x-s.x)-s.a,occluded=!clear(s,s,o),rear=Math.max(0,-Math.cos(angle));return {pan:Math.sin(angle),gain:Math.max(0,1-d/9)**1.6*(occluded?.30:1)*(1-.18*rear),cutoff:occluded?550:Math.round(8500-4000*rear)};}
export function mood(s){const active=s.objects.filter(o=>o.alive&&isEnemy(o)&&['chase','windup','recover','stagger'].includes(o.mode)&&Math.hypot(o.x-s.x,o.y-s.y)<9);return active.some(o=>o.type==='b')?'boss':active.length?'combat':'explore';}
const SFX={attack:[175,65,.18,.12,'triangle'],heavy:[100,35,.30,.18,'sawtooth'],hit:[140,45,.13,.16,'triangle'],kill:[95,32,.35,.13,'triangle'],bossKill:[196,49,.8,.15,'sine'],dodge:[230,65,.18,.10,'noise'],block:[950,240,.19,.13,'triangle'],hurt:[105,38,.24,.17,'sawtooth'],guardbreak:[350,60,.32,.17,'noise'],spark:[350,850,.32,.13,'sine'],mend:[330,660,.55,.10,'sine'],bind:[90,170,.45,.14,'triangle'],pickup:[480,660,.13,.08,'sine'],craft:[660,330,.25,.10,'triangle'],seal:[130,260,.85,.13,'sine'],death:[75,32,1,.12,'sine'],victory:[220,440,1.2,.12,'sine'],step:[180,75,.10,.10,'noise'],water:[700,160,.17,.12,'noise'],toxic:[450,95,.16,.10,'noise'],fire:[800,300,.13,.07,'noise'],bell:[440,435,.8,.06,'sine'],grain:[550,160,.28,.07,'noise'],whisper:[900,200,.65,.09,'noise'],metal:[780,190,.48,.09,'triangle'],drip:[1100,380,.24,.065,'sine'],paper:[1400,450,.25,.07,'noise'],pulse:[85,40,.35,.10,'sine'],void:[58,53,1.2,.08,'triangle']};
// Match swing envelopes to equipment family and stamina cost.
export function weaponSound(weapon,heavy=false){const family=weapon?.family??'sword',weight=weapon?.cost??15;const blunt=['mace','hammer','staff'].includes(family),thrust=['rapier','spear','trident','dagger','knife'].includes(family);const f=blunt?115:thrust?265:185;return [f*(heavy?.72:1),blunt?42:thrust?105:65,Math.min(.46,.10+weight*.005+(heavy?.10:0)),heavy?.16:.11,blunt?'triangle':'noise'];}
// Estimate local enclosure with eight short rays. A small corridor has less wet gain than a hall.
export function impactSound(weapon,heavy=false){const family=weapon?.family??'sword',blunt=['mace','hammer','staff'].includes(family),thrust=['rapier','spear','trident','dagger','knife'].includes(family);return [blunt?95:thrust?510:280,blunt?34:thrust?105:65,heavy?.25:blunt?.20:.13,heavy?.18:.13,blunt?'triangle':'noise'];}
export function acousticWet(s){let sum=0;for(let i=0;i<8;i++){const a=i*Math.PI/4;let d=.25;for(;d<4;d+=.25)if(solidAt(s,s.x+Math.cos(a)*d,s.y+Math.sin(a)*d))break;sum+=d;}return .08+.24*Math.min(1,sum/32);}
export function footstepSound(s){const tile=terrainAt(s);if(tile==='~')return SFX.water;if(tile==='^')return SFX.toxic;const mat=themeFor(s).floor;return ({1:[190,80,.11,.10,'noise'],3:[320,105,.13,.09,'noise'],4:[110,44,.16,.09,'noise'],5:[460,160,.12,.08,'noise'],6:[95,35,.18,.10,'noise'],10:[530,125,.13,.10,'noise'],11:[280,90,.16,.10,'noise']})[mat]??SFX.step;}
// Creature voices are authored individually: breath frequency, tail, duration, level,
// timbre, cadence and gait. All sound is synthesized; no third-party recordings.
const CREATURE_VOICES={
 sentinel:[460,160,.42,.085,'noise',2.4,.65],stalker:[1240,210,.48,.10,'noise',1.8,.46],brute:[110,42,.75,.115,'triangle',2.8,.85],
 blindguard:[330,95,.55,.09,'noise',2.5,.70],whisperer:[1900,320,.82,.075,'noise',3.3,.68],eyehound:[185,70,.36,.105,'sawtooth',1.7,.48],
 bellkeeper:[290,286,1.15,.095,'sine',3.2,.92],reefwalker:[570,130,.64,.095,'noise',2.3,.70],eel:[1550,400,.35,.08,'noise',1.55,.50],
 drownedoracle:[133,88,.95,.085,'triangle',3.1,.78],shellback:[82,33,.52,.11,'triangle',2.8,.98],glassknight:[680,410,.48,.08,'triangle',2.4,.70],
 shardling:[1080,620,.23,.075,'sine',1.5,.42],prism:[390,585,.9,.075,'sine',3.1,.72],ossuary:[235,72,.72,.10,'noise',2.7,.88],
 clockhand:[760,190,.18,.085,'triangle',1.4,.51],starlarva:[920,180,.46,.085,'noise',1.9,.45],astrologer:[196,147,1.05,.08,'sine',3.6,.80],
 orbitguard:[260,130,.62,.095,'triangle',2.9,.88],eclipse:[95,55,.98,.08,'sine',3.4,.65],
 abbot:[155,78,.95,.115,'triangle',2.8,.82],saltking:[310,155,.90,.10,'sine',3.0,.86],rootmother:[730,120,1.1,.10,'noise',3.0,.95],
 colossus:[62,28,1.1,.14,'triangle',3.3,1.0],drownedking:[145,45,1.15,.11,'triangle',2.7,.88],scribe:[440,220,.94,.085,'sine',3.5,.76],
 fleshsaint:[105,36,.88,.13,'sawtooth',2.2,.82],boss:[73,26,1.25,.13,'triangle',3.0,.92],eyeking:[175,117,1.1,.10,'sine',3.2,.90],
 leviathan:[55,24,1.3,.14,'sine',2.9,1.0],glassqueen:[880,440,1.2,.095,'sine',3.4,.83],astronomer:[98,196,1.3,.10,'triangle',3.7,.85]
};
// Surface-specific synthesized layers, sharing stride with visual locomotion.
const BODY_GROUPS={
 metal:['sentinel','blindguard','bellkeeper','clockhand','orbitguard','abbot','eyeking','astronomer'],
 crystal:['glassknight','shardling','prism','glassqueen'],bone:['ossuary','saltking','scribe'],
 hide:['stalker','eyehound','fleshsaint','boss','eclipse'],bark:['brute','rootmother'],rock:['colossus'],
 water:['reefwalker','eel','drownedoracle','drownedking','leviathan'],chitin:['shellback','starlarva'],cloth:['whisperer','astrologer']
};
const CONTACT={
 metal:[940,210,.17,.065,'triangle'],crystal:[1580,720,.16,.052,'sine'],bone:[550,120,.16,.065,'noise'],
 hide:[220,58,.15,.077,'noise'],bark:[380,90,.18,.067,'noise'],rock:[115,32,.24,.084,'triangle'],
 water:[590,150,.19,.075,'noise'],chitin:[820,190,.12,.064,'noise'],cloth:[760,230,.16,.045,'noise']
};
export function creatureBody(kind){return Object.keys(BODY_GROUPS).find(k=>BODY_GROUPS[k].includes(kind))??'hide';}
export function creatureContact(kind,role='step'){const body=creatureBody(kind),g=gaitProfile(kind),v=CONTACT[body].slice(),hover=g.family==='hover',gait=g.stride/(hover||g.family==='serpent'?1:2);
 if(role==='step'&&hover){v[0]*=.8;v[1]*=.85;v[2]*=1.35;v[3]*=.55;}
 if(role==='impact'){v[0]*=1.35;v[2]*=1.15;v[3]*=.9;}
 if(role==='strike'){v[0]*=.78;v[1]*=.67;v[2]*=1.5;v[3]*=1.10;}
 if(role==='death'){v[0]*=.62;v[1]*=.65;v[2]*=2.2;v[3]*=.85;}
 return {body,gait,voice:v};}

export const AUDIO_CREATURE_IDS=Object.freeze(Object.keys(CREATURE_VOICES));
export function creatureSound(kind,role='presence',phase=1){
 const [f0,f1,duration,volume,type,cadence,gait]=CREATURE_VOICES[kind]??CREATURE_VOICES.sentinel;
 if(role==='windup'){const ratio=phase===2?1.18:1;return {voice:[f0*ratio,Math.max(25,f1*.85),Math.min(.85,duration*.8),Math.min(.17,volume*1.35),type],cadence,gait};}
 if(role==='step'){const c=creatureContact(kind);return {voice:c.voice,cadence,gait:c.gait};}
 return {voice:[f0,f1,duration,volume,type],cadence,gait};
}
// Realm-specific environmental emitters: chosen from traversable cells beside walls.
// Coordinates are derived from the authored map, not random phantom enemies.
const REALM_CUES=[
 ['bell','grain'],['grain','drip'],['whisper','grain'],['metal','grain'],
 ['drip','void'],['paper','whisper'],['pulse','whisper'],['void','pulse'],
 ['bell','metal'],['drip','void'],['metal','bell'],['void','bell']
];
export function ambientSite(s,index=0){
 const sites=[],px=Math.floor(s.x),py=Math.floor(s.y);
 for(let y=py-4;y<=py+4;y++)for(let x=px-4;x<=px+4;x++){
  const p={x:x+.5,y:y+.5},dist=Math.hypot(p.x-s.x,p.y-s.y);
  if(dist<1.6||dist>5.2||solidAt(s,p.x,p.y))continue;
  if([[1,0],[0,1],[-1,0],[0,-1]].some(([dx,dy])=>solidAt(s,p.x+dx,p.y+dy)))sites.push(p);
 }
 if(!sites.length)return null;
 const n=Math.max(0,Math.floor(Number.isFinite(index)?index:0)),p=sites[(n*7+(s.level??0)*3)%sites.length];
 return {...p,cue:(REALM_CUES[s.level]??REALM_CUES[0])[n%2]};
}
export function scoreStep(level,mode,n,phase=1){
 const theme=THEMES[level]??THEMES[0],motif=mode==='boss'?(BOSS_MOTIFS[level]??BOSS_MOTIFS[0]):theme.notes;
 const beat=theme.beat*(mode==='boss'?(phase===2?.43:.49):mode==='combat'?.67:1);
 return {beat,f:hz(theme.root+motif[n%motif.length]),bass:hz(theme.root-12),rest:mode==='explore'&&n%8>=6,accent:mode==='boss'&&phase===2};
}
// A bounded continuous tension curve, derived only from actual live actors.
export function tensionAt(s){
 let peak=0;for(const o of s.objects){if(!o.alive||!isEnemy(o))continue;const d=Math.hypot(s.x-o.x,s.y-o.y);if(d>=8)continue;
 const alert=['chase','windup','recover','stagger'].includes(o.mode),visible=clear(s,s,o);
 const weight=alert?o.type==='b'?1:.82:.26;
 peak=Math.max(peak,Math.max(0,1-d/8)*weight*(visible?1:.40));
 }
 return Math.max(0,Math.min(1,peak));
}
export function audioMix(tension,warning=false){
 const v=Math.max(0,Math.min(1,Number.isFinite(tension)?tension:0));
 return {music:1-.26*v-(warning?.28:0),ambience:1-.30*v-(warning?.30:0)};
}
// Distinct authored phase transition signatures, one per guardian.
const PHASE_VOICES={
 abbot:[155,78,.78,.095,'triangle'],saltking:[465,155,.91,.085,'sine'],rootmother:[950,120,1.05,.085,'noise'],
 colossus:[82,27,.95,.12,'triangle'],drownedking:[180,45,1.02,.105,'sine'],scribe:[523,131,.92,.08,'sine'],
 fleshsaint:[135,36,.72,.10,'sawtooth'],boss:[65,25,1.18,.12,'triangle'],eyeking:[262,117,.96,.09,'sine'],
 leviathan:[70,24,1.20,.12,'sine'],glassqueen:[1175,440,1.06,.08,'sine'],astronomer:[147,294,1.17,.085,'triangle']
};
export function bossPhaseVoice(kind){return (PHASE_VOICES[kind]??PHASE_VOICES.boss).slice();}
export function dangerVoice(style){return style==='crush'?[85,32,.23,.095,'triangle']:style==='mark'?[660,990,.19,.075,'sine']:style==='ring'?[290,145,.24,.075,'triangle']:null;}

export class DungeonAudio {
 constructor(settings=DEFAULT_AUDIO,contextFactory=()=>new (globalThis.AudioContext||globalThis.webkitAudioContext)()){this.settings=normalizeAudio(settings);this.factory=contextFactory;this.ctx=null;this.running=false;this.voices=new Set();this.reset();}
 reset(){this.region=-1;this.mode='';this.note=0;this.nextMusic=0;this.nextAmbient=0;this.nextCamp=0;this.nextBreath=0;this.nextAcoustic=0;this.tension=0;this.nextTension=0;this.nextMix=0;this.warning=false;this.lastMap=null;this.steps=0;this.prev=null;this.enemyState=new Map();this.ambientIndex=0;this.presenceIndex=0;}
 async unlock(){try{if(!this.ctx){const c=this.ctx=this.factory();this.master=c.createGain();this.world=c.createGain();this.music=c.createGain();this.ambience=c.createGain();this.effects=c.createGain();this.master.connect(c.destination);this.world.connect(this.master);for(const b of [this.music,this.ambience,this.effects])b.connect(this.world);this.world.gain.value=this.running?1:0;this.master.gain.value=0;
 const n=Math.floor(c.sampleRate*2),noise=c.createBuffer(1,n,c.sampleRate),data=noise.getChannelData(0);let seed=1947;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296*2-1;};for(let i=0;i<n;i++)data[i]=rand();this.noise=noise;
 this.reverb=c.createConvolver();this.reverbGain=c.createGain();this.reverbGain.gain.value=.16;this.reverb.connect(this.reverbGain).connect(this.world);for(const b of [this.music,this.ambience,this.effects])b.connect(this.reverb);this.setReverb(0);this.apply();}if(this.ctx.state!=='running')await this.ctx.resume();return this.ctx.state==='running';}catch{try{await this.ctx?.close();}catch{}this.ctx=null;return false;}}
 setReverb(region){const c=this.ctx,t=THEMES[region]||THEMES[0],n=Math.floor(c.sampleRate*t.decay),b=c.createBuffer(2,n,c.sampleRate);for(let ch=0;ch<2;ch++){const a=b.getChannelData(ch);let seed=region*193+ch*765+37;for(let i=0;i<n;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;a[i]=(seed/4294967296*2-1)*Math.pow(1-i/n,3)*.32;} // Early reflections precede the diffuse tail.
 for(const [delay,gain] of [[.031,.22],[.067,.14],[.113,.09]]){const at=Math.round(c.sampleRate*(delay+ch*.004+region*.001));if(at<n)a[at]+=gain;}}this.reverb.buffer=b;}
 // Duck whole buses, including sustained notes and reverb input, not only new voices.
 applyMix(){if(!this.ctx||!this.music||!this.ambience)return;const t=this.ctx.currentTime,mix=this.running?audioMix(this.tension,this.warning):audioMix(0);this.music.gain.setTargetAtTime(this.settings.music/100*mix.music,t,.085);this.ambience.gain.setTargetAtTime(this.settings.ambience/100*mix.ambience,t,.085);}
 apply(){if(!this.ctx||!this.master)return;const t=this.ctx.currentTime;this.master.gain.setTargetAtTime(this.settings.muted?0:this.settings.master/100,t,.045);this.effects.gain.setTargetAtTime(this.settings.effects/100,t,.045);this.applyMix();}
 configure(settings){this.settings=normalizeAudio(settings);this.apply();return this.settings;}
 setActive(on){on=!!on;if(this.running===on)return;this.running=on;if(this.ctx&&this.world)this.world.gain.setTargetAtTime(on?1:0,this.ctx.currentTime,.06);if(!on){this.prev=null;this.enemyState.clear();this.steps=0;this.stopVoices();this.nextMusic=this.nextAmbient=this.nextCamp=this.nextBreath=this.nextTension=0;this.warning=false;this.tension=0;this.nextMix=0;this.applyMix();} }
 stopVoices(){if(!this.ctx)return;for(const v of this.voices){try{v.stop(this.ctx.currentTime+.12);}catch{}}}
 voice(bus,f0,f1,duration,volume,type='sine',pos={pan:0,gain:1,cutoff:8500},delay=0){const c=this.ctx;if(!c||c.state!=='running'||!this.running||!pos.gain||this.voices.size>=(bus===this.ambience?36:bus===this.music?40:48)||this.settings.muted||!this.settings.master)return;const t=c.currentTime+delay;const src=type==='noise'?c.createBufferSource():c.createOscillator();if(type==='noise')src.buffer=this.noise;else{src.type=type;src.frequency.setValueAtTime(Math.max(20,f0),t);src.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+duration*.85);}const env=c.createGain(),f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=Math.min(pos.cutoff,type==='noise'?Math.max(150,f0):8500);if(type==='noise')f.frequency.setTargetAtTime(Math.min(pos.cutoff,Math.max(90,f1)),t+duration*.2,.06);const peak=Math.max(.0002,volume*pos.gain);env.gain.setValueAtTime(.0001,t);env.gain.linearRampToValueAtTime(peak,t+Math.min(.07,duration*.22));env.gain.exponentialRampToValueAtTime(.0001,t+duration);src.connect(f).connect(env);const pan=c.createStereoPanner?.();const end=pan||env;if(pan){env.connect(pan);pan.pan.value=pos.pan;}end.connect(bus);this.voices.add(src);src.onended=()=>{this.voices.delete(src);for(const n of [src,f,env,pan])n?.disconnect();};src.start(t);src.stop(t+duration+.025);}
 play(id,s=null,o=null,bus='effects'){const p=SFX[id];if(!p||!this.ctx)return;this.voice(this[bus],...p,s&&o?spatial(s,o):undefined);}
 event(id,s=null,o=null){this.play(id,s,o);}
 weaponSwing(weapon,heavy=false){if(!this.ctx)return;this.voice(this.effects,...weaponSound(weapon,heavy));}
 update(s,dt,active=true){this.setActive(active);if(!active||!this.ctx||this.ctx.state!=='running')return;const t=this.ctx.currentTime,theme=THEMES[s.level],mode=mood(s);if(!theme)return;if(this.region!==s.level||this.lastMap!==s.map){this.stopVoices();this.reset();this.region=s.level;this.lastMap=s.map;this.setReverb(s.level);this.nextMusic=t;this.nextAmbient=t+.3;}
 const targetTension=tensionAt(s),elapsed=Math.max(0,Math.min(.25,Number.isFinite(dt)?dt:0));this.tension+=(targetTension-this.tension)*(1-Math.exp(-elapsed*(targetTension>this.tension?8:2)));this.warning=s.objects.some(o=>{const c=combatCue(s,o);return c?.threat&&c.remaining<=.65;});
 if(t>=this.nextMix){this.applyMix();this.nextMix=t+.08;}
 if(t>=this.nextAcoustic){this.reverbGain.gain.setTargetAtTime(acousticWet(s),t,.18);this.nextAcoustic=t+.25;}
 if(this.mode!==mode){this.mode=mode;this.note=0;this.nextMusic=t;}
 if(t>=this.nextMusic){const n=this.note++,phase=mode==='boss'&&s.objects.some(o=>o.alive&&o.type==='b'&&o.phase===2&&Math.hypot(o.x-s.x,o.y-s.y)<9)?2:1,step=scoreStep(s.level,mode,n,phase),{beat,f,bass}=step;
  if(!step.rest){this.voice(this.music,f,f*.999,beat*1.65,.085,mode==='explore'?'sine':'triangle');
   if(n%2===0)this.voice(this.music,bass,bass,beat*2,.075,'triangle');
   if(mode!=='explore')this.voice(this.music,step.accent?89:75,32,.19,.10,'sine');
   if(mode==='boss'&&n%4===0)this.voice(this.music,f*.5,f*.499,beat*2.1,.035,'sine');
   else if(n%4===0)this.voice(this.music,f*2,f*2,beat*1.8,.035,'sine');
  }this.nextMusic=t+beat;
 }
 if(t>=this.nextAmbient){const n=this.ambientIndex++,site=ambientSite(s,n);
  // Leave every fourth ambience interval empty during exploration.
  const silence=mode==='explore'&&n%4===3;if(!silence){this.voice(this.ambience,theme.texture,theme.texture*.58,1.6,mode==='explore'?.065:.040,'noise');if(site)this.play(site.cue,s,site,'ambience');}
  this.nextAmbient=t+2.7+(s.level%3)*.6+(n%3)*.45+(silence?1.4:0);
 }
 if(this.tension>.36&&t>=this.nextTension){this.voice(this.ambience,52,36,.18,.042*this.tension,'sine');this.nextTension=t+1.25-.52*this.tension;}
 const camp=s.objects.find(o=>o.type==='c'&&o.alive&&Math.hypot(o.x-s.x,o.y-s.y)<5);if(camp&&t>=this.nextCamp){this.play('fire',s,camp,'ambience');this.nextCamp=t+.38;}
 if(this.prev){const d=Math.hypot(s.x-this.prev.x,s.y-this.prev.y);if(d<1)this.steps+=d;if(this.steps>=.68){this.steps%=.68;this.voice(this.effects,...footstepSound(s));}if(s.hp<this.prev.hp-.04&&s.damageFlash>0){this.play(s.guardLock>0?'guardbreak':s.guard?'block':'hurt');}}
 this.prev={x:s.x,y:s.y,hp:s.hp,won:s.won};const nearby=[],footsteps=[];for(const o of s.objects){if(!isEnemy(o))continue;const prev=this.enemyState.get(o);if(prev){if(prev.alive&&!o.alive){const f=combatEvents(s).filter(e=>e.target===o&&e.kind==='kill').at(-1);if(f&&Number.isInteger(f.weapon))this.voice(this.effects,...impactSound(WEAPONS[f.weapon],f.heavy),spatial(s,o));this.play(o.type==='b'?'bossKill':'kill',s,o);this.voice(this.effects,...creatureContact(o.kind,'death').voice,spatial(s,o));}else if(o.alive&&o.hp<prev.hp){const f=combatEvents(s).filter(e=>e.target===o&&['hit','heavy','magic'].includes(e.kind)).at(-1);if(f&&['hit','heavy'].includes(f.kind))this.voice(this.effects,...impactSound(WEAPONS[f.weapon],f.heavy),spatial(s,o));else this.play('hit',s,o);this.voice(this.effects,...creatureContact(o.kind,'impact').voice,spatial(s,o));}if(o.alive&&prev.alive&&prev.mode==='windup'&&o.mode==='recover')this.voice(this.effects,...creatureContact(o.kind,'strike').voice,spatial(s,o));if(o.alive&&prev.alive&&o.type==='b'&&prev.phase!==2&&o.phase===2)this.voice(this.effects,...bossPhaseVoice(o.kind),spatial(s,o));}
  if(o.alive&&o.mode==='windup'&&(!prev||prev.mode!=='windup')){const v=creatureSound(o.kind,'windup',o.phase).voice.slice(),remaining=Number.isFinite(o.timer)&&o.timer>0?o.timer:combatTiming(s,o).windup;v[2]=Math.min(v[2],remaining);if(v[2]>=.04)this.voice(this.effects,...v,spatial(s,o));const cue=combatCue(s,o),danger=dangerVoice(cue?.style);if(danger&&remaining>=.04){danger[2]=Math.min(danger[2],remaining);this.voice(this.effects,...danger,spatial(s,o));}}
  let steps=prev?.steps??0;const moved=prev?Math.hypot(o.x-prev.x,o.y-prev.y):0,d=Math.hypot(s.x-o.x,s.y-o.y);
  if(o.alive&&prev?.alive&&moved<1&&!['windup','recover','stagger'].includes(o.mode))steps+=moved;else if(moved>=1||!prev?.alive)steps=0;const gait=creatureSound(o.kind,'step').gait;
  if(steps>=gait){steps%=gait;if(o.alive&&d<6)footsteps.push({o,d});}
  this.enemyState.set(o,{alive:o.alive,hp:o.hp,mode:o.mode,phase:o.phase,x:o.x,y:o.y,steps});if(o.alive&&d<8)nearby.push({o,d});
 }
 // Limit movement cues and rotate between the two closest actual creatures.
 footsteps.sort((a,b)=>a.d-b.d);for(const {o} of footsteps.slice(0,2))this.voice(this.effects,...creatureSound(o.kind,'step').voice,spatial(s,o));
 nearby.sort((a,b)=>a.d-b.d);if(nearby.length&&t>=this.nextBreath){const {o}=nearby[this.presenceIndex++%Math.min(2,nearby.length)],p=creatureSound(o.kind,'presence',o.phase);
  this.voice(this.ambience,...p.voice,spatial(s,o));this.nextBreath=t+p.cadence;
 }
 }
}
