// Dependency-free assertions beyond the project's existing TypeScript tooling.
// Run: node scripts/test-touch-movement.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import ts from "typescript";

function load(relativePath) {
  const source=fs.readFileSync(new URL(relativePath,import.meta.url),"utf8");
  const exports={};
  vm.runInNewContext(ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,{exports,Math,Number,Infinity});
  return exports;
}
const {joystickVector,neutralTouch,combineMovement}=load("../src/components/final-xi/touch-movement.ts");
assert.equal(joystickVector(0,0,40).x,0);
assert.equal(joystickVector(3,0,40).x,0);
assert.equal(joystickVector(0,-80,40).z,-1);
assert.equal(joystickVector(0,-80,40).knobY,-40);
const diagonal=joystickVector(40,-40,40);
assert.ok(diagonal.x>0&&diagonal.z<0);
assert.ok(Math.abs(Math.hypot(diagonal.x,diagonal.z)-1)<1e-9);
const half=joystickVector(20,0,40);
assert.ok(half.x>0&&half.x<.5);
const keyboard=combineMovement(new Set(["w","d","shift"]),neutralTouch());
assert.ok(keyboard.sprint&&keyboard.x>0&&keyboard.z<0);
assert.ok(Math.abs(Math.hypot(keyboard.x,keyboard.z)-1)<1e-9);
const combined=combineMovement(new Set(["a"]),{x:1,z:0,sprint:true});
assert.equal(combined.x,0);assert.equal(combined.sprint,true);
assert.equal(combineMovement(new Set(),neutralTouch()).z,0);

// Estimate the incoming cross using the same 60 Hz gravity and damping;
// both technique windows must be physically reachable by the player.
const {canFinish}=load("../src/components/final-xi/challenge-physics.ts");
let x=-8,y=1.65,z=10,vx=8.6,vy=4.1,vz=-.25;
const dt=1/60,player={x:0,y:0,z:10.65};
let headers=0,volleys=0;
for(let i=0;i<150;i++){
  const p={x,y,z};
  headers+=Number(canFinish("final",p,player,"header"));
  volleys+=Number(canFinish("final",p,player,"volley"));
  vy-=9.81*dt;vx/=1+.035*dt;vy/=1+.035*dt;vz/=1+.035*dt;
  x+=vx*dt;y+=vy*dt;z+=vz*dt;
}
assert.ok(headers>0&&volleys>0);
assert.equal(canFinish("final",{x:-8,y:1.65,z:10},player,"header"),false);
console.log("PASS: joystick dead zone, analog movement, diagonals, keyboard compatibility, sprint, neutral reset, and final finishing windows.");
