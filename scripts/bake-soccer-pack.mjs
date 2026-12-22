/** Retarget selected Anderson Rohr Soccer pack motions to the game-specific footballer.
 * First run sample-soccer-fbx.py in Blender; then node scripts/bake-soccer-pack.mjs /tmp/soccer-joints.json.
 * Original FBX pack is not included or redistributed.
 */
import { readFileSync,writeFileSync } from "node:fs";
import { Bone,Group,Matrix4,Quaternion,Vector3 } from "three";
const source=JSON.parse(readFileSync(process.argv[2],"utf8"));
const rig=readFileSync("public/matchday/athlete.glb");
const json=JSON.parse(rig.subarray(20,20+rig.readUInt32LE(12)).toString());
const names=["pelvis","spine","head","upperR","foreR","handR","upperL","foreL","handL","thighR","shinR","footR","thighL","shinL","footL"];
const joints=new Map();
const objects=json.nodes.map(n=>{const o=names.includes(n.name)?new Bone():new Group();o.name=n.name;if(n.translation)o.position.fromArray(n.translation);if(n.rotation)o.quaternion.fromArray(n.rotation);if(n.scale)o.scale.fromArray(n.scale);if(names.includes(n.name))joints.set(n.name,o);return o;});
json.nodes.forEach((n,i)=>n.children?.forEach(c=>objects[i].add(objects[c])));
const model=objects[json.scenes[json.scene??0].nodes[0]];model.updateMatrixWorld(true);
const rest=Object.fromEntries(names.map(n=>[n,joints.get(n).getWorldQuaternion(new Quaternion())]));
const Y=new Vector3(0,1,0);
const setWorld=(name,q)=>{const b=joints.get(name);b.quaternion.copy(b.parent.getWorldQuaternion(new Quaternion()).invert().multiply(q));b.updateMatrixWorld(true);};
const basis=(up,right)=>{
  const y=up.clone().normalize(),x=right.clone().addScaledVector(y,-right.dot(y)).normalize(),z=x.clone().cross(y).normalize();
  return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x,y,z));
};
function direct(name,dir){const b=joints.get(name),p=b.parent;const base=p.getWorldQuaternion(new Quaternion()).multiply((rest[p.name]??new Quaternion()).clone().invert()).multiply(rest[name]);setWorld(name,new Quaternion().setFromUnitVectors(Y.clone().applyQuaternion(base),dir.normalize()).multiply(base));}
const round=v=>Math.round(v*10000)/10000;
const toe=side=>new Vector3(0,.16,0).applyMatrix4(joints.get("foot"+side).matrixWorld);
function bake(name,start,end,{contact,mirror=false,rootX=1,rootZ=1,rotation=0}={}){
  const clip=source[name];if(!clip||clip.fps!==60)throw Error("Missing or unexpected FBX clip "+name);
  const q=new Quaternion().setFromAxisAngle(Y,rotation);
  const point=(f,n)=>{const key=mirror?n.replace(/^Right/,"Left").replace(n.startsWith("Left")?/^Left/: /^$/,"Right"):n;const p=new Vector3().fromArray(f[key]);if(mirror)p.x*=-1;return p.applyQuaternion(q);};
  const frames=[];const base=point(clip.frames[start],"Hips");
  let contactToe;
  for(let i=start;i<=end;i++){
    const f=clip.frames[i],pos=n=>point(f,n),dir=(a,b)=>pos(b).sub(pos(a)).normalize();
    const pelvis=joints.get("pelvis");
    const hip=pos("Hips");
    pelvis.position.set((hip.x-base.x)*rootX, .96+hip.y-base.y,(hip.z-base.z)*rootZ);
    model.updateMatrixWorld(true);
    setWorld("pelvis",basis(dir("Hips","Spine2"),dir("RightThigh","LeftThigh")));
    setWorld("spine",basis(dir("Spine2","Neck"),dir("RightArm","LeftArm")));
    direct("head",dir("Neck","Head"));
    for(const [side,s] of [["R","Right"],["L","Left"]]){
      direct("upper"+side,dir(s+"Arm",s+"ForeArm"));
      direct("fore"+side,dir(s+"ForeArm",s+"Hand"));
      direct("hand"+side,dir(s+"Hand",s+"Finger3Proximal"));
      direct("thigh"+side,dir(s+"Thigh",s+"Shin"));
      direct("shin"+side,dir(s+"Shin",s+"Foot"));
      direct("foot"+side,dir(s+"Foot",s+"Toe"));
    }
    // Correct vertical placement against the retargeted boot soles, preserving recorded airborne height.
    const floor=Math.min(...["L","R"].flatMap(s=>[joints.get("foot"+s).getWorldPosition(new Vector3()).y-.065,toe(s).y-.025]));
    const originalFloor=Math.max(0,Math.min(pos("LeftToe").y,pos("RightToe").y)-.018);
    pelvis.position.y+=originalFloor-floor;
    model.updateMatrixWorld(true);
    if(i===contact)contactToe=toe("R").clone();
    frames.push({p:pelvis.position.toArray(),q:names.flatMap(n=>joints.get(n).quaternion.toArray())});
  }
  // Align the physical ball to the kicking boot at contact; for saves the first pose is the goal center.
  if(contact!==undefined&&!contactToe)throw new Error("No strike frame");
  const origin=contactToe??new Vector3();
  for(const f of frames){f.p=[f.p[0]-origin.x,f.p[1],f.p[2]-origin.z].map(round);f.q=f.q.map(round);}
  console.log(name,mirror?"mirrored":"",frames.length,"contact",contactToe?.toArray());
  return {fps:60,duration:(frames.length-1)/60,...(contact!==undefined?{contact:(contact-start)/60}:{}),frames};
}
const data={names,
  kicks:[
    bake("10_Penalty_Kick_01",310,474,{contact:391}),
    bake("11_Penalty_Kick_02",240,366,{contact:292}),
  ],
  saves:{
    left:bake("15_Goalkeeper_Save_01",283,367,{mirror:true,rootX:1.40,rootZ:.18}),
    right:bake("15_Goalkeeper_Save_01",283,367,{rootX:1.40,rootZ:.18}),
    lowLeft:bake("17_Goalkeeper_Save_03",392,466,{rootX:1.35,rootZ:.25}),
    lowRight:bake("17_Goalkeeper_Save_03",392,466,{mirror:true,rootX:1.35,rootZ:.25}),
    centre:bake("16_Goalkeeper_Save_02",180,243,{rootX:.28,rootZ:.10}),
  },
  celebration:bake("13_Goal_Celebration_02",12,192,{rootX:.65,rootZ:.65,rotation:Math.PI}),
};
writeFileSync("src/components/game/soccer-pack-motion.json",JSON.stringify(data));
