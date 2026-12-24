import test from "node:test";
import assert from "node:assert/strict";
import {shotVelocity,crossedGoal,canFinish} from "../src/components/final-xi/challenge-physics.ts";
test("shot velocity aims toward goal with adjustable elevation and power",()=>{
 const start={x:0,y:.11,z:20};
 const a=shotVelocity(start,{aim:2,power:40,elevation:20,curve:0});
 const b=shotVelocity(start,{aim:-2,power:80,elevation:30,curve:0});
 assert.ok(a.x>0&&b.x<0&&a.z<0&&b.z<0&&b.y>a.y);
});
test("swept crossing scores only between posts and below bar",()=>{
 assert.equal(crossedGoal({x:1,y:1,z:.5},{x:1,y:1,z:-.5}),true);
 assert.equal(crossedGoal({x:4,y:1,z:.5},{x:4,y:1,z:-.5}),false);
 assert.equal(crossedGoal({x:1,y:3,z:.5},{x:1,y:3,z:-.5}),false);
 assert.equal(crossedGoal({x:0,y:1,z:2},{x:0,y:1,z:1}),null);
});
test("dribbling must enter shooting zone and cross must be within reach",()=>{
 assert.equal(canFinish("breakaway",{x:0,y:.11,z:23},{x:0,y:0,z:24}),false);
 assert.equal(canFinish("breakaway",{x:0,y:.11,z:11},{x:0,y:0,z:12}),true);
 assert.equal(canFinish("final",{x:-6,y:1,z:10},{x:0,y:0,z:10}),false);
 assert.equal(canFinish("final",{x:.5,y:1,z:10},{x:0,y:0,z:10}),true);
 assert.equal(canFinish("final",{x:.5,y:1.8,z:10},{x:0,y:0,z:10},"header"),true);
 assert.equal(canFinish("final",{x:.5,y:1.8,z:10},{x:0,y:0,z:10},"volley"),false);
});
