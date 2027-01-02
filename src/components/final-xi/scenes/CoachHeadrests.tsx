"use client";

import {useEffect,useLayoutEffect,useMemo,useRef} from "react";
import {
 BufferGeometry, CanvasTexture, DoubleSide, Float32BufferAttribute, InstancedMesh,
 Matrix4, MeshStandardMaterial, SRGBColorSpace,
} from "three";

type V=[number,number,number];
// Measured from the original coach-seat-v3 Blender profile. The slipcover
// follows the existing upholstered shell instead of floating in front of it.
const profile=[
 [1.10,.351,.105,.48],[1.25,.365,.108,.49],[1.37,.345,.128,.49],
 [1.47,.298,.147,.492],[1.57,.285,.155,.493],[1.64,.257,.173,.47],
 [1.68,.17,.22,.405],[1.70,.012,.305,.31],
];
function sample(y:number){
 const i=y>=profile[profile.length-1][0]?profile.length-2:Math.max(0,profile.findIndex((r,j)=>j<profile.length-1&&y>=r[0]&&y<=profile[j+1][0]));
 const a=profile[i],b=profile[i+1],p=profile[Math.max(0,i-1)],q=profile[Math.min(profile.length-1,i+2)];
 const t=Math.min(1,Math.max(0,(y-a[0])/(b[0]-a[0]))),d=b[0]-a[0];
 return [1,2,3].map(k=>{
  const m=(b[k]-p[k])/(b[0]-p[0])*d,n=(q[k]-a[k])/(q[0]-a[0])*d;
  const v=(2*t*t*t-3*t*t+1)*a[k]+(t*t*t-2*t*t+t)*m+(-2*t*t*t+3*t*t)*b[k]+(t*t*t-t*t)*n;
  return Math.max(Math.min(a[k],b[k]),Math.min(Math.max(a[k],b[k]),v));
 });
}
export function makeCoverGeometry(){
 const vertices:number[]=[],uv:number[]=[],indices:number[]=[];
 const around=40,vertical=16;
 for(let j=0;j<=vertical;j++){
  const v=j/vertical;
  for(let i=0;i<=around;i++){
   const u=i/around,a=u*Math.PI*2,c=Math.cos(a),s=Math.sin(a);
   // Longer drape at the rear, short enough at the front to leave the lumbar padding exposed.
   const bottom=1.43-.105*Math.max(0,s)+.035*Math.max(0,-s);
   const y=bottom+(1.70-bottom)*v;
   const [w,f,r]=sample(y);
   const xn=Math.sign(c)*Math.pow(Math.abs(c),.63),zn=Math.sign(s)*Math.pow(Math.abs(s),.64);
   let z=(r+f)/2+(r-f)/2*zn;
   if(s<0){
    z-=.105*Math.pow(Math.abs(xn),2.6)*Math.pow(Math.abs(s),.62)*Math.exp(-Math.pow((y-1.03)/.52,4));
    z-=.024*Math.exp(-Math.pow((y-.80)/.16,2))*s*s;
    z-=.057*Math.exp(-Math.pow((y-1.53)/.115,2))*s*s;
    // Clear the original sewn headrest comfort panel.
    z-=.029*Math.pow(Math.max(0,-s),3);
   }
   // Thin cloth with a folded hem, curved over the top seam.
   const hem=.005*Math.exp(-Math.pow((v-.035)/.04,2));
   const inset=v>.95?(1-v)/.05:1;
   vertices.push(w*xn+(.016+hem)*c*inset,y+.011*v,z+(.017+hem)*s*inset);
   uv.push(u,v);
   if(i<around&&j<vertical){const k=j*(around+1)+i;indices.push(k,k+around+2,k+1,k,k+around+1,k+around+2);}
  }
 }
 const geo=new BufferGeometry();
 geo.setAttribute("position",new Float32BufferAttribute(vertices,3));
 geo.setAttribute("uv",new Float32BufferAttribute(uv,2));
 geo.setIndex(indices);geo.computeVertexNormals();geo.computeBoundingSphere();
 return geo;
}
function makeCoverTexture(){
 const c=document.createElement("canvas");c.width=1024;c.height=384;
 const ctx=c.getContext("2d");if(!ctx)throw new Error("Coach upholstery canvas unavailable");
 // Original woven textile pattern at fabric scale; no photographic billboards.
 ctx.fillStyle="#cbb18a";ctx.fillRect(0,0,c.width,c.height);
 for(let x=0;x<c.width;x+=4){ctx.fillStyle=x%8===0?"#bda37d":"#d8c09b";ctx.fillRect(x,0,1,c.height);}
 for(let y=0;y<c.height;y+=4){ctx.fillStyle=y%8===0?"rgba(134,117,88,.11)":"rgba(255,255,255,.22)";ctx.fillRect(0,y,c.width,1);}
 // Welted lower edge and fine double stitching, repeated around the actual cover.
 ctx.fillStyle="#a28b68";ctx.fillRect(0,365,c.width,3);
 ctx.strokeStyle="#8c775b";ctx.lineWidth=1.5;ctx.setLineDash([3,3]);
 for(const y of [353,374]){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(c.width,y);ctx.stroke();}
 ctx.setLineDash([]);
 // Small original team monogram, visible on both front and rear upholstery.
 for(const x of [256,768]){
  ctx.strokeStyle="#796145";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-20,169);ctx.lineTo(x+20,169);ctx.stroke();
  ctx.font="600 41px Georgia";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle="#243845";ctx.fillText("XI",x,140);
 }
 const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;t.anisotropy=8;
 return t;
}
/** Tailored camel headrest fabric, instanced for every existing model seat. */
export default function CoachHeadrests({positions}:{positions:V[]}){
 const ref=useRef<InstancedMesh>(null);
 const resources=useMemo(()=>{
  const geometry=makeCoverGeometry(),map=makeCoverTexture();
  const material=new MeshStandardMaterial({map,roughness:.94,metalness:0,side:DoubleSide});
  return {geometry,map,material};
 },[]);
 useLayoutEffect(()=>{
  const mesh=ref.current;if(!mesh)return;
  const mat=new Matrix4(),width=new Matrix4().makeScale(.96,1,1);
  positions.forEach(([x,y,z],i)=>{mat.makeTranslation(x,y,z).multiply(width);mesh.setMatrixAt(i,mat);});
  mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();
 },[positions]);
 useEffect(()=>()=>{resources.geometry.dispose();resources.map.dispose();resources.material.dispose();},[resources]);
 return <instancedMesh ref={ref} args={[resources.geometry,resources.material,positions.length]} castShadow receiveShadow dispose={null}/>;
}
