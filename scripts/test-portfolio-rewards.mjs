// Run: node scripts/test-portfolio-rewards.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import {createRequire} from "node:module";
import ts from "typescript";
const require=createRequire(import.meta.url);
const storage=new Map();
const localStorage={getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,value),removeItem:key=>storage.delete(key)};
function load(path,override={}){
 const exports={};
 const source=fs.readFileSync(new URL(path,import.meta.url),"utf8");
 const compiled=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;
 vm.runInNewContext(compiled,{exports,localStorage,require:name=>override[name]??require(name)});
 return exports;
}
const rewards=load("../src/components/final-xi/portfolio-rewards.ts");
const routes=load("../src/components/final-xi/portfolio-routes.ts");
const {awardPortfolioGoal,portfolioRewardIds}=rewards;
let earned=[];
for(const miss of ["SAVED","MISSED","POST","BLOCKED","TACKLED","TIMING"]){
 const result=awardPortfolioGoal(earned,miss);
 assert.equal(result.reward,null);
 assert.equal(result.earned,earned);
}
for(const id of portfolioRewardIds){
 const result=awardPortfolioGoal(earned,"GOAL");
 assert.equal(result.reward,id);
 earned=result.earned;
 assert.equal(routes.portfolioHref(id),"/portfolio/"+id);
}
assert.equal(awardPortfolioGoal(earned,"GOAL").reward,null);
assert.equal(earned.length,3);

const loadStore=()=>load("../src/components/final-xi/store.ts",{"./portfolio-rewards":rewards}).useJourney;
localStorage.setItem("the-final-xi-v1",JSON.stringify({state:{completed:["penalty"],quality:"balanced",discovered:["cert-1"]},version:0}));
const store=loadStore();
assert.equal(store.getState().completed[0],"penalty");
assert.equal(store.getState().earnedRewards.length,0);
assert.equal(store.getState().recordGoal(),"projects");
assert.equal(store.getState().recordGoal(),"certifications");
const reopened=loadStore();
assert.deepEqual(Array.from(reopened.getState().earnedRewards),["projects","certifications"]);
assert.equal(reopened.getState().recordGoal(),"experience");
assert.equal(reopened.getState().recordGoal(),null);
assert.equal(reopened.getState().earnedRewards.length,3);
assert.equal(reopened.getState().completed[0],"penalty");
assert.equal(reopened.getState().quality,"balanced");
console.log("PASS: exact three-goal order, no unlock on misses, capped rewards, portfolio links, persist/reload and pre-existing challenge progress.");
