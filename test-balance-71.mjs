import assert from 'node:assert/strict';
import {create,action} from './world.mjs';
import {initEnemy,TYPES,combatTiming,combatFeedback} from './combat.mjs';
import {WEAPONS} from './arsenal.mjs';
const rows=[];
for(const [id,w] of WEAPONS.entries())for(const heavy of [false,true])for(const recovery of [false,true]){
 const s=create();s.map=['########','#......#','#......#','#......#','#......#','########'];s.x=2.5;s.y=2.5;s.a=0;s.weapon=id;s.attributes.might=0;
 const e=initEnemy({type:'m',x:3.5,y:2.5,alive:true},'sentinel');e.hp=1000;e.mode=recovery?'recover':'chase';s.objects=[e];
 const damage=Math.round(w.damage*(heavy?1.55:1)*(recovery?1.25:1)),cost=w.cost+(heavy?14:0);
 action(s,heavy?'heavy':'attack');assert.equal(e.hp,1000-damage);assert.equal(s.stamina,100-cost);assert.equal(s.cooldown,w.cooldown+(heavy?.30:0));assert.equal(combatFeedback(s).damage,damage);
 action(s,'attack');assert.equal(e.hp,1000-damage);
 rows.push({id,heavy,recovery,damage,cost});
}
for(const kind of Object.keys(TYPES)){const e=initEnemy({type:'m',x:3.5,y:2.5,alive:true},kind);for(const phase of [1,2]){e.phase=phase;const normal=combatTiming({difficulty:'pilgrim'},e),hard=combatTiming({difficulty:'abyss'},e);assert(normal.windup>0&&normal.recovery>0&&hard.windup<normal.windup&&hard.recovery<normal.recovery,kind);}}
console.log('PASS '+rows.length+' weapon scenarios; 64 enemy phase/difficulty comparisons');
