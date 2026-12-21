/**
 * Retarget CMU Graphics Lab trial 10_03 (soccer kick) to the existing footballer.
 * Usage: node scripts/bake-penalty-motion.mjs /path/to/10_03.bvh
 * Motion data source: https://mocap.cs.cmu.edu/ ; BVH conversion from
 * https://github.com/una-dinosauria/cmu-mocap/blob/master/data/010/10_03.bvh
 */
import { readFileSync, writeFileSync } from "node:fs";
import { AnimationMixer, Bone, Group, Matrix4, Quaternion, Vector3 } from "three";
import { BVHLoader } from "three/addons/loaders/BVHLoader.js";

const motionFile = process.argv[2];
if (!motionFile) throw Error("Provide the CMU 10_03 BVH file.");
const rig = readFileSync("public/matchday/footballer.glb");
const json = JSON.parse(rig.subarray(20, 20 + rig.readUInt32LE(12)).toString());
const names = ["pelvis", "spine", "head", "upperR", "foreR", "handR", "upperL", "foreL", "handL", "thighR", "shinR", "footR", "thighL", "shinL", "footL"];
const joints = new Map();
const objects = json.nodes.map(n => { const o = names.includes(n.name) ? new Bone() : new Group(); o.name = n.name; if(n.translation)o.position.fromArray(n.translation); if(n.rotation)o.quaternion.fromArray(n.rotation); if(n.scale)o.scale.fromArray(n.scale); if(names.includes(n.name))joints.set(n.name,o); return o; });
json.nodes.forEach((n,i)=>n.children?.forEach(c=>objects[i].add(objects[c])));
const model=objects[16]; model.updateMatrixWorld(true);
const rest = Object.fromEntries(names.map(n=>[n,joints.get(n).getWorldQuaternion(new Quaternion())]));
const bvh = new BVHLoader().parse(readFileSync(motionFile,"utf8"));
const source=bvh.skeleton.bones[0], mixer=new AnimationMixer(source); mixer.clipAction(bvh.clip).play();
const axisY=new Vector3(0,1,0);
const world=(n)=>bvh.skeleton.getBoneByName(n).getWorldPosition(new Vector3());
const direction=(a,b)=>world(b).sub(world(a)).normalize();
const setWorld=(bone,q)=>{ const parent=bone.parent.getWorldQuaternion(new Quaternion()); bone.quaternion.copy(parent.invert().multiply(q)); bone.updateMatrixWorld(true); };
const basis=(up,right)=>{
  const y=up.clone().normalize(),x=right.clone().addScaledVector(y,-right.dot(y)).normalize(), z=x.clone().cross(y).normalize();
  return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x,y,z));
};
const boneDirection=(name,dir)=>{
  const bone=joints.get(name); const parent=bone.parent;
  const parentRest=rest[parent.name]??new Quaternion();
  const delta=parent.getWorldQuaternion(new Quaternion()).multiply(parentRest.clone().invert());
  const base=delta.multiply(rest[name].clone());
  const from=axisY.clone().applyQuaternion(base);
  setWorld(bone,new Quaternion().setFromUnitVectors(from,dir).multiply(base));
};
const FPS=60,start=.10,impact=1.15,end=2.22,scale=.054;
const frames=[];
const length=Math.ceil((end-start)*FPS)+1;
const leftFoot=()=>joints.get("footL").getWorldPosition(new Vector3());
const rightFoot=()=>joints.get("footR").getWorldPosition(new Vector3());
const toe=(side)=>new Vector3(0,.18,0).applyMatrix4(joints.get("foot"+side).matrixWorld);
let contactToe; let sourceBase;
for(let i=0;i<length;i++){
  const t=Math.min(end,start+i/FPS); mixer.setTime(t); source.updateMatrixWorld(true);
  const hip=world("Hips");
  if(!sourceBase)sourceBase=hip.clone();
  const pelvis=joints.get("pelvis");
  pelvis.position.set((hip.x-sourceBase.x)*scale, .96+(hip.y-sourceBase.y)*scale,(hip.z-sourceBase.z)*scale);
  model.updateMatrixWorld(true);
  setWorld(pelvis,basis(direction("Hips","LowerBack"),direction("RightUpLeg","LeftUpLeg")));
  setWorld(joints.get("spine"),basis(direction("LowerBack","Neck"),direction("RightArm","LeftArm")));
  boneDirection("head",direction("Neck1","Head"));
  for(const [side,src] of [["R","Right"],["L","Left"]]){
    boneDirection("upper"+side,direction(src+"Arm",src+"ForeArm"));
    boneDirection("fore"+side,direction(src+"ForeArm",src+"Hand"));
    boneDirection("hand"+side,direction(src+"Hand",src+"HandIndex1"));
    boneDirection("thigh"+side,direction(src+"UpLeg",src+"Leg"));
    boneDirection("shin"+side,direction(src+"Leg",src+"Foot"));
    boneDirection("foot"+side,direction(src+"Foot",src+"ToeBase"));
  }
  // Ground the planted sole using the retargeted feet rather than floating the rig.
  const low=Math.min(leftFoot().y-.065,rightFoot().y-.065,toe("L").y-.025,toe("R").y-.025);
  pelvis.position.y-=low; model.updateMatrixWorld(true);
  if(Math.abs(t-impact)<.5/FPS)contactToe=toe("R").clone();
  frames.push({p:pelvis.position.toArray(),q:names.flatMap(n=>joints.get(n).quaternion.toArray())});
}
if(!contactToe)throw Error("Contact frame not sampled");
// Match the physical ball's center to the kicking foot at the exact strike frame.
const rounded=v=>Math.round(v*100000)/100000;
const translation=contactToe.clone();translation.y=0;
for(const frame of frames){
  frame.p=[frame.p[0]-translation.x,frame.p[1],frame.p[2]-translation.z].map(rounded);
  frame.q=frame.q.map(rounded);
}
const asset={fps:FPS,contact:impact-start,duration:(length-1)/FPS,names,frames};
writeFileSync("src/components/game/penalty-motion.json",JSON.stringify(asset));
console.log("Motion baked:",length,"frames, impact",asset.contact,"toe",contactToe.toArray());
