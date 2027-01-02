"use client";
import {useEffect,useLayoutEffect,useMemo,useRef} from "react";
import {useGLTF} from "@react-three/drei";
import {InstancedMesh,Matrix4,Mesh,MeshStandardMaterial,type BufferGeometry,type Material} from "three";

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
 const {parts,finishes,trimGeometries}=useMemo(()=>{
  scene.updateMatrixWorld(true);
  const list:SeatPart[]=[],finishes=new Map<Material,Material>(),trimGeometries:BufferGeometry[]=[];
  const finish=(source:Material)=>{
   if(!(source instanceof MeshStandardMaterial)||!source.name.toLowerCase().includes("leather"))return source;
   const previous=finishes.get(source);if(previous)return previous;
   // Keep the original scanned grain and saddle pigmentation, with a more
   // realistic satin leather highlight under the coach's diffused lighting.
   const material=source.clone();material.roughness=.69;
   // Dark charcoal leather with subtle cool undertones. Preserve the
   // original leather grain while replacing the baked saddle hue.
   material.color.set("#303b43");
   if(material.map){
    material.color.set("#ffffff");
    material.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace("#include <map_fragment>","#include <map_fragment>\n float xiLeatherGrain=clamp(dot(diffuseColor.rgb,vec3(.2126,.7152,.0722)),0.0,1.0);\n diffuseColor.rgb=vec3(.040,.060,.075)*mix(.70,1.35,xiLeatherGrain);");};
    material.customProgramCacheKey=()=>"xi-graphite-seat-grain";
   }
   material.normalScale.multiplyScalar(1.15);finishes.set(source,material);
   return material;
  };
  scene.traverse(node=>{if(node instanceof Mesh){
   const material=Array.isArray(node.material)?node.material.map(finish):finish(node.material);
   let geometry=node.geometry;
   // The authored seatback grab handle is a disconnected component of the
   // satin graphite trim (y 1.381–1.449, z .472–.528). Keep armrests and mounts.
   if(!Array.isArray(node.material)&&node.material.name==="Satin graphite edge trim"&&geometry.index){
    const pos=geometry.getAttribute("position"),index=geometry.index,keep:number[]=[];
    const grab=(v:number)=>Math.abs(pos.getX(v))<.13&&pos.getY(v)>1.37&&pos.getY(v)<1.46&&pos.getZ(v)>.46;
    for(let i=0;i<index.count;i+=3){const a=index.getX(i),b=index.getX(i+1),d=index.getX(i+2);if(!(grab(a)&&grab(b)&&grab(d)))keep.push(a,b,d);}
    geometry=geometry.clone();geometry.setIndex(keep);trimGeometries.push(geometry);
   }
   list.push({geometry,material,local:node.matrixWorld.clone(),key:node.uuid});
  }});
  return {parts:list,finishes,trimGeometries};
 },[scene]);
 useEffect(()=>()=>{finishes.forEach(material=>material.dispose());trimGeometries.forEach(geometry=>geometry.dispose());},[finishes,trimGeometries]);
 return <group dispose={null}>{parts.map(part=><SeatInstances key={part.key} part={part} positions={positions}/>)}</group>
}
