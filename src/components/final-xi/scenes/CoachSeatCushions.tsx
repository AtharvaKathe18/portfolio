"use client";
import {useLayoutEffect,useMemo,useRef} from "react";
import {useGLTF} from "@react-three/drei";
import {InstancedMesh,Matrix4,Mesh,type BufferGeometry,type Material} from "three";

type V=[number,number,number];
type SeatPart={geometry:BufferGeometry;material:Material|Material[];local:Matrix4;key:string};
const SEAT_MODEL="/matchday/coach-seat-v3.glb";
function SeatInstances({part,positions}:{part:SeatPart;positions:V[]}){
 const ref=useRef<InstancedMesh>(null);
 useLayoutEffect(()=>{
  const mesh=ref.current;if(!mesh)return;
  const matrix=new Matrix4(),width=new Matrix4().makeScale(.96,1,1);
  positions.forEach(([x,y,z],i)=>{matrix.makeTranslation(x,y,z).multiply(width).multiply(part.local);mesh.setMatrixAt(i,matrix)});
  mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();
 },[part,positions]);
 return <instancedMesh ref={ref} args={[part.geometry,part.material,positions.length]} castShadow receiveShadow dispose={null}/>;
}
/** Original Blender-authored coach seat. Instancing keeps all 30 seats on the
 * same GPU geometry/texture allocations; it is not a photograph or a sprite. */
export default function CoachSeatCushions({positions}:{positions:V[]}){
 const {scene}=useGLTF(SEAT_MODEL,false,false);
 const parts=useMemo(()=>{
  scene.updateMatrixWorld(true);
  const list:SeatPart[]=[];scene.traverse(node=>{if(node instanceof Mesh){list.push({geometry:node.geometry,material:node.material,local:node.matrixWorld.clone(),key:node.uuid})}});
  return list;
 },[scene]);
 return <group dispose={null}>{parts.map(part=><SeatInstances key={part.key} part={part} positions={positions}/>)}</group>
}
