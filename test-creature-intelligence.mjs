import assert from 'node:assert/strict';
import {create} from './world.mjs';
import {TYPES,TACTICAL_IDS,enemyTactics,preferredMinimum,flankAngles,initEnemy,combatTick,attackProfile,attackContains,clearBody} from './combat.mjs';
assert.deepEqual([...TACTICAL_IDS].sort(),Object.keys(TYPES).sort());
assert.equal(new Set(TACTICAL_IDS.map(id=>JSON.stringify(enemyTactics(id)))).size,32);
function arena(kind,d=1){const s=create();s.map=['#########','#.......#','#.......#','#.......#','#.......#','#.......#','#########'];s.x=3.5;s.y=3.5;s.objects=[initEnemy({type:['saltking','drownedking'].includes(kind)?'b':'m',x:3.5+d,y:3.5,alive:true},kind)];s.objects[0].facing=Math.PI;return [s,s.objects[0]];}
for(const kind of TACTICAL_IDS){const t=enemyTactics(kind);assert(t.memory>=3&&t.memory<=5&&t.scan>0&&t.flank>=0&&t.flank<Math.PI/2);const p=TYPES[kind];assert(preferredMinimum(p,t)>=0&&preferredMinimum(p,t)<p.range);}
for(const kind of ['saltking','drownedking']){const [s,o]=arena(kind,.65);o.phase=2;o.hp=TYPES[kind].hp*.49;const p=attackProfile(o);assert(!attackContains(s,o,p));for(let i=0;i<200&&o.mode!=='windup';i++)combatTick(s,.04);assert.equal(o.mode,'windup');assert(attackContains(s,o,p));assert(clearBody(s,o,o));assert.equal(s.hp,100);}
for(const kind of ['whisperer','drownedoracle','prism','astrologer']){const [s,o]=arena(kind,.8);const before=o.x;combatTick(s,.12);assert(o.x>before);assert.equal(o.mode,'chase');assert.equal(s.hp,100);}
for(const kind of ['stalker','eyehound','eel','shardling','starlarva','eclipse']){const [s,o]=arena(kind,2);o.mode='chase';const a=flankAngles(o,Math.PI,enemyTactics(kind));assert(Math.abs(a[0]-Math.PI)>0);combatTick(s,.12);assert(Math.abs(o.y-3.5)>.001);assert(o.x<5.5);assert(clearBody(s,o,o));}
{const [s,o]=arena('blindguard',1);s.map[3]='#..#....#';s.x=2.5;o.x=4.5;o.lastX=o.x;o.lastY=o.y;o.memory=2;o.mode='chase';const f=o.facing;combatTick(s,.1);assert.equal(o.mode,'search');assert.notEqual(o.facing,f);assert.equal(o.lastX,4.5);assert.equal(o.lastY,3.5);}
console.log('PASS 32 tactical identities; ring positioning, 4 ranged retreats, 6 flank policies, occluded search');
