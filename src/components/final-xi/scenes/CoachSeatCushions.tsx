"use client";
import {useEffect,useLayoutEffect,useMemo,useRef} from "react";
import {BufferGeometry, Float32BufferAttribute, InstancedMesh, Matrix4} from "three";
import {useSurface} from "./architecture";
type V=[number,number,number];
type Ring=[number,number,number,number]; // height, half width, half depth, centre z
// A lofted upholstery mesh with continuous curved profiles, UVs, and padded
// lumbar/shoulder surfaces. Each coach uses a single instanced mesh per part.
function loft(rings:Ring[],exponent:number,bolsters=0){
 const segments=64,pos:number[]=[],uv:number[]=[],indices:number[]=[];
 const signed=(v:number)=>Math.sign(v)*Math.pow(Math.abs(v),exponent);
 for(let j=0;j<rings.length;j++){
  const [y,w,d,z]=rings[j];
  for(let i=0;i<=segments;i++){
   const a=i/segments*Math.PI*2,x=signed(Math.cos(a)),depth=signed(Math.sin(a));
   const roll=depth<0?bolsters*Math.pow(Math.abs(x),3)*Math.sin(Math.PI*j/(rings.length-1)):0;
   pos.push(x*w,y,z+d*depth-roll);uv.push(i/segments,j/(rings.length-1));
   if(j<rings.length-1&&i<segments){const n=j*(segments+1)+i,m=n+segments+1;indices.push(n,m,n+1,n+1,m,m+1)}
  }
 }
 const g=new BufferGeometry();g.setAttribute("position",new Float32BufferAttribute(pos,3));g.setAttribute("uv",new Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();
 // Weld the normal directions of the UV seam without collapsing texture UVs.
 const normal=g.getAttribute("normal");for(let j=0;j<rings.length;j++){const a=j*(segments+1),b=a+segments;const x=normal.getX(a)+normal.getX(b),y=normal.getY(a)+normal.getY(b),z=normal.getZ(a)+normal.getZ(b),l=Math.hypot(x,y,z)||1;normal.setXYZ(a,x/l,y/l,z/l);normal.setXYZ(b,x/l,y/l,z/l)}normal.needsUpdate=true;g.computeBoundingSphere();return g;
}
const base:Ring[]=[[.42,.001,.001,-.08],[.435,.26,.34,-.08],[.47,.34,.425,-.08],[.51,.365,.44,-.08],[.57,.36,.425,-.09],[.61,.31,.38,-.08],[.632,.22,.28,-.07],[.64,.001,.001,-.07]];
const back:Ring[]=[[.61,.001,.001,.23],[.64,.21,.11,.23],[.69,.31,.135,.23],[.78,.35,.145,.25],[.94,.36,.145,.28],[1.08,.355,.13,.31],[1.24,.35,.13,.34],[1.34,.32,.13,.36],[1.41,.27,.11,.37],[1.46,.17,.075,.37],[1.48,.001,.001,.37]];
const head:Ring[]=[[1.47,.001,.001,.32],[1.49,.17,.08,.32],[1.53,.265,.115,.325],[1.63,.28,.138,.33],[1.71,.25,.12,.335],[1.76,.17,.08,.34],[1.78,.001,.001,.34]];
function Upholstery({positions,profile,exponent,color,bolsters=0}:{positions:V[];profile:Ring[];exponent:number;color:string;bolsters?:number}){
 const mesh=useRef<InstancedMesh>(null);
 const geometry=useMemo(()=>loft(profile,exponent,bolsters),[profile,exponent,bolsters]);
 const scan=useSurface("leather",[.8,1,.3]);
 useLayoutEffect(()=>{if(!mesh.current)return;const matrix=new Matrix4();positions.forEach(([x,y,z],i)=>{matrix.makeTranslation(x,y,z);mesh.current!.setMatrixAt(i,matrix)});mesh.current.instanceMatrix.needsUpdate=true;mesh.current.computeBoundingSphere()},[positions]);
 useEffect(()=>()=>geometry.dispose(),[geometry]);
 return <instancedMesh ref={mesh} args={[geometry,undefined,positions.length]} castShadow receiveShadow><meshPhysicalMaterial {...scan} color={color} metalness={0} roughness={.68} bumpScale={.00075} clearcoat={.11} clearcoatRoughness={.48}/></instancedMesh>
}
export default function CoachSeatCushions({positions}:{positions:V[]}){
 return <><Upholstery positions={positions} profile={base} exponent={.46} color="#625951" bolsters={.015}/><Upholstery positions={positions} profile={back} exponent={.56} color="#554d46" bolsters={.055}/><Upholstery positions={positions} profile={head} exponent={.58} color="#6c6459" bolsters={.009}/></>;
}
