// Run with node tools/test-adaptive.mjs. Use the same timestamps for each
// callback in a frame, just as requestAnimationFrame does in a browser.
import assert from 'node:assert/strict';
import {createBudget} from '../adaptive.mjs';

function simulate(options={}){
  const changes=[];
  const budget=createBudget({...options,change:level=>changes.push(level)});
  let time=0;
  function run(hz,ms){
    const count=Math.round(hz*ms/1000);
    for(let i=0;i<count;i++){
      time+=1000/hz;
      budget.sample(time);
      budget.sample(time);
    }
  }
  return {budget,changes,run};
}

for(const hz of [60,90,120]){
  const {budget,changes,run}=simulate();
  run(hz,1000);
  run(5,200); // A single stall is not a trend.
  run(hz,1000);
  assert.deepEqual(changes,[]);
  run(hz/2,1600);
  assert.deepEqual(changes,[1,2]);
  run(hz,3200);
  assert.equal(budget.level,2);
  run(hz,1600);
  assert.equal(budget.level,1);
  run(hz,5000);
  assert.deepEqual(changes,[1,2,1,0]);
}
const low=simulate({constrained:true});
assert.equal(low.budget.level,1);
low.run(60,5000);
assert.equal(low.budget.level,0);
low.budget.setSaveData(true);
low.run(90,10000);
assert.equal(low.budget.level,2);
low.budget.setSaveData(false);
low.run(90,10000);
assert.equal(low.budget.level,0);
const hidden=simulate();
hidden.run(120,2500);
hidden.budget.reset();
hidden.run(60,4000);
assert.deepEqual(hidden.changes,[]);
const mixed=simulate();
mixed.run(60,650);
mixed.run(15,1600);
assert.equal(mixed.budget.level,2);
for(let n=0;n<5;n++){
  mixed.run(60,2400);
  mixed.run(15,800);
}
assert.deepEqual(mixed.changes,[1,2]);
console.log('Passed 60, 90, 120 Hz, isolated stalls, sustained pressure, recovery, device hints, Data Saver and visibility reset.');
