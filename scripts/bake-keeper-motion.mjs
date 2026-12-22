/** Original goalkeeper animation, authored as anatomical full-body key poses.
 * Bake both dive directions into the same local skeletal space as penalty-motion.
 * Usage: node scripts/bake-keeper-motion.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";
import { Bone, Group, Quaternion, Vector3, Euler } from "three";
const glb=readFileSync("public/matchday/athlete.glb");
const rig=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12)));
const names=["pelvis","spine","head","upperR","foreR","handR","upperL","foreL","handL","thighR","shinR","footR","thighL","shinL","footL"];
const bones=new Map();
const objects=rig.nodes.map(n=>{const o=names.includes(n.name)?new Bone():new Group();o.name=n.name;if(n.translation)o.position.fromArray(n.translation);if(n.rotation)o.quaternion.fromArray(n.rotation);if(names.includes(n.name))bones.set(n.name,o);return o;});
rig.nodes.forEach((n,i)=>n.children?.forEach(c=>objects[i].add(objects[c])));
const model=objects[rig.scenes[rig.scene??0].nodes[0]];model.updateMatrixWorld(true);
const rest=Object.fromEntries(names.map(n=>[n,bones.get(n).getWorldQuaternion(new Quaternion())]));
const Y=new Vector3(0,1,0);
const v=(x,y,z)=>new Vector3(x,y,z);
function worldRot(name,q){const b=bones.get(name);b.quaternion.copy(b.parent.getWorldQuaternion(new Quaternion()).invert().multiply(q));b.updateMatrixWorld(true);}
function direct(name,dir){const b=bones.get(name),p=b.parent;const base=p.getWorldQuaternion(new Quaternion()).multiply((rest[p.name]??new Quaternion()).clone().invert()).multiply(rest[name]);worldRot(name,new Quaternion().setFromUnitVectors(Y.clone().applyQuaternion(base),dir.normalize()).multiply(base));}
// Pose vectors are in the athlete's body space; dive roll transforms the entire skeleton.
// t, travel, hip height, roll, forward lean, reach blend, leg bend, trailing-foot kick.
const keys=[
[0,0,.87,0,.19,0,.75,0],
[.08,0,.75,.07,.24,.12,1,0],
[.17,.19,.82,.43,.11,.40,.58,.2],
[.29,.62,1.03,.90,.03,.85,.23,.42],
[.42,1.20,1.07,1.31,-.04,1,.09,.58],
[.55,1.77,.83,1.52,-.03,1,.17,.52],
[.70,2.03,.47,1.57,-.03,.85,.43,.22],
[.88,2.12,.28,1.57,-.04,.35,.82,0],
[1.10,2.15,.25,1.57,-.03,.24,.88,0],
[1.40,2.16,.26,1.57,-.03,.24,.88,0]
];
function key(t){let i=keys.findIndex(k=>k[0]>=t);if(i<=0)return keys[Math.max(0,i)];const a=keys[i-1],b=keys[i];let u=(t-a[0])/(b[0]-a[0]);u=u*u*(3-2*u);return a.map((x,j)=>x+(b[j]-x)*u);}
const round=x=>Math.round(x*100000)/100000;
const blend=(a,b,u)=>a.lerp(b,u).normalize();
function frame(t,side){
  const [,x,y,roll,lean,reach,bend,trail]=key(t);
  const center=side===0, sign=side||1;
  const q=new Quaternion().setFromEuler(new Euler(lean,0,center?0:-sign*roll));
  const pelvis=bones.get("pelvis");
  pelvis.position.set(center?0:x*sign, center?Math.max(.85,y):y,.07);
  model.updateMatrixWorld(true);
  worldRot("pelvis",q.clone()); worldRot("spine",q.clone().multiply(new Quaternion().setFromEuler(new Euler(-.06,0,0))));
  direct("head",v(0,1,.07).applyQuaternion(q));
  for(const [s,k] of [[-1,"R"],[1,"L"]]){
    const lead=s===side;
    const reachDir=center?v(s*.44,.75,.54):v(lead?s*.18:-s*.13,.98,.22);
    const arm=blend(v(s*.56,-.66,.47),reachDir,reach);
    const fore=blend(v(s*.07,-.05,.99),center?v(s*.18,.76,.65):v(s*.08,.98,.18),reach);
    direct("upper"+k,arm.applyQuaternion(q));direct("fore"+k,fore.applyQuaternion(q));
    direct("hand"+k,blend(v(0,0,1),center?v(0,.75,.65):v(0,1,.08),reach).applyQuaternion(q));
    const legBend=center?(s===1?1.08:.50):bend;
    direct("thigh"+k,v(s*(.23+.17*legBend),-.94,.65*legBend+(lead?0:trail*.34)).applyQuaternion(q));
    direct("shin"+k,v(s*.07,-.93,-.68*legBend-(lead?0:trail*.25)).applyQuaternion(q));
    direct("foot"+k,v(0,-.20,1).applyQuaternion(q));
  }
  // Keep planted feet on the pitch during the push, not after take-off.
  if(t<.14||center){
    const bottom=Math.min(...["footR","footL"].map(n=>bones.get(n).getWorldPosition(new Vector3()).y-.064));
    pelvis.position.y-=bottom;
    model.updateMatrixWorld(true);
  }
  // When the keeper lands, lift the skinned body's extremities out of the turf.
  if(!center&&t>=.65){
    const radius={pelvis:.14,spine:.16,head:.13,upperR:.07,upperL:.07,foreR:.05,foreL:.05,handR:.08,handL:.08,thighR:.10,thighL:.10,shinR:.07,shinL:.07,footR:.07,footL:.07};
    const lowest=Math.min(...names.map(n=>bones.get(n).getWorldPosition(new Vector3()).y-radius[n]),...["footR","footL"].map(n=>v(0,.18,0).applyMatrix4(bones.get(n).matrixWorld).y-.06));
    pelvis.position.y+=Math.max(0,.025-lowest)*Math.min(1,(t-.65)/.12);
    model.updateMatrixWorld(true);
  }
  return {p:pelvis.position.toArray().map(round),q:names.flatMap(n=>bones.get(n).quaternion.toArray().map(round))};
}
const fps=60,duration=1.4;
const motions=Object.fromEntries([-1,0,1].map(s=>[s,Array.from({length:Math.round(fps*duration)+1},(_,i)=>frame(i/fps,s))]));
writeFileSync("src/components/game/keeper-motion.json",JSON.stringify({fps,duration,names,motions}));
