"use client";
import {useEffect,useMemo,type MutableRefObject} from "react";
import {useFrame} from "@react-three/fiber";
import {BufferGeometry,Float32BufferAttribute,IcosahedronGeometry,Vector3,Color} from "three";
const WIDTH=7.32,HEIGHT=2.44,RADIUS=.11;
// Same original, full-depth net and recessed 32-panel ball used in the penalty match.
export function DetailedGoal({impact}:{impact:MutableRefObject<{position:{x:number;y:number;z:number};age:number}|null>}) {
  const geo = useMemo(() => {
    const vertices: number[] = [];
    const line = (a: number[], b: number[]) => {
      const steps=Math.max(1,Math.ceil(Math.hypot(...a.map((v,i)=>v-b[i]))/.14));
      for(let i=0;i<steps;i++)for(const f of [i/steps,(i+1)/steps])vertices.push(...a.map((v,j)=>v+(b[j]-v)*f));
    };
    const zAt = (y: number) => -2.15 + y / HEIGHT * .68;
    const w = WIDTH / 2;
    for (let i=0; i<=52; i++) {
      const x = -w + WIDTH*i/52;
      line([x,0,-2.15],[x,HEIGHT,-1.47]);
      line([x,HEIGHT,0],[x,HEIGHT,-1.47]);
    }
    for (let j=0;j<=18;j++) {
      const y=HEIGHT*j/18, z=zAt(y);
      line([-w,y,z],[w,y,z]);
      for (const side of [-1,1]) line([side*w,y,0],[side*w,y,z]);
    }
    for(let i=0;i<=14;i++){
      const z=-1.47*i/14; line([-w,HEIGHT,z],[w,HEIGHT,z]);
      for(const side of [-1,1]) line([side*w,0,-2.15*i/14],[side*w,HEIGHT,z]);
    }
    const g=new BufferGeometry(); g.setAttribute("position",new Float32BufferAttribute(vertices,3)); return g;
  },[]);
  useEffect(()=>()=>geo.dispose(),[geo]);
  const rest=useMemo(()=>Float32Array.from(geo.attributes.position.array),[geo]);
  useFrame(()=>{
    const s=impact.current, pos=geo.attributes.position;
    if(s&&s.age>.065){
      const t=s.age-.065;
      for(let i=0;i<pos.count;i++){
        const j=i*3,x=rest[j],y=rest[j+1],z=rest[j+2];
        const weight=Math.exp(-((x-s.position.x)**2+(y-s.position.y)**2)*1.15)*Math.min(1,Math.abs(z)/1.5);
        const ripple=Math.sin(t*16-Math.hypot(x-s.position.x,y-s.position.y)*2.2)*Math.exp(-t*4)*.45;
        pos.setXYZ(i,x,y,z-weight*ripple);
      }pos.needsUpdate=true;
    }
  });
  return <group>
    <group>
      <lineSegments geometry={geo}><lineBasicMaterial color="#eef5ef" transparent opacity={.52}/></lineSegments>
    </group>
    {[-1,1].map(side=><group key={side}>
      <mesh position={[side*WIDTH/2,HEIGHT/2,0]} castShadow>
        <cylinderGeometry args={[.055,.055,HEIGHT,24]}/><meshStandardMaterial color="#fffdf4" roughness={.32} metalness={.12}/>
      </mesh>
      <mesh position={[side*WIDTH/2,HEIGHT/2,-2]} rotation={[-.27,0,0]}>
        <cylinderGeometry args={[.027,.027,2.45,10]}/><meshStandardMaterial color="#a7b6bf" metalness={.4}/>
      </mesh>
      <mesh position={[side*WIDTH/2,.035,-1.05]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.026,.026,2.1,12]}/><meshStandardMaterial color="#d3d8d5" metalness={.28} roughness={.51}/></mesh>
    </group>)}
    <mesh position={[0,.035,-2.1]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.025,.025,WIDTH,16]}/><meshStandardMaterial color="#d3d8d5" roughness={.5}/></mesh>
    <mesh position={[0,HEIGHT,0]} rotation={[0,0,Math.PI/2]} castShadow>
      <cylinderGeometry args={[.055,.055,WIDTH+.11,24]}/><meshStandardMaterial color="#fffdf4" roughness={.28} metalness={.12}/>
    </mesh>
  </group>;
}

export function DetailedFootball() {
  // Genuine 32-panel football geometry. Truncate the icosahedron into
  // twelve pentagons and twenty hexagons, then project each inset panel
  // onto the sphere with recessed physical seams.
  const panels=useMemo(()=>{
    const ico=new IcosahedronGeometry(1,0),raw=ico.attributes.position,vertices:Vector3[]=[],faces:number[][]=[];
    const lookup=new Map<string,number>();
    for(let i=0;i<raw.count;i+=3){
      const face:number[]=[];
      for(let j=0;j<3;j++){
        const p=new Vector3().fromBufferAttribute(raw,i+j),key=p.toArray().map(n=>n.toFixed(5)).join("/");
        if(!lookup.has(key)){lookup.set(key,vertices.length);vertices.push(p);}
        face.push(lookup.get(key)!);
      }faces.push(face);
    }ico.dispose();
    const neighbours=vertices.map(()=>new Set<number>());
    faces.forEach(([a,b,c])=>{neighbours[a].add(b).add(c);neighbours[b].add(a).add(c);neighbours[c].add(a).add(b)});
    const edge=(a:number,b:number)=>vertices[a].clone().lerp(vertices[b],1/3);
    const polygons:{p:Vector3[];color:Color}[]=[];
    faces.forEach(([a,b,c],i)=>polygons.push({p:[edge(a,b),edge(b,a),edge(b,c),edge(c,b),edge(c,a),edge(a,c)],color:new Color(i%5===0?"#ceac62":"#eeeae3")}));
    vertices.forEach((v,i)=>{
      const n=v.clone().normalize(),u=new Vector3(0,1,0).cross(n).normalize();if(u.lengthSq()<.01)u.set(1,0,0);
      const w=n.clone().cross(u);const p=[...neighbours[i]].map(j=>edge(i,j));
      p.sort((a,b)=>Math.atan2(a.dot(w),a.dot(u))-Math.atan2(b.dot(w),b.dot(u)));
      polygons.push({p,color:new Color("#162d49")});
    });
    const points:number[]=[],normals:number[]=[],colors:number[]=[];
    for(const poly of polygons){
      const centre=poly.p.reduce((a,b)=>a.add(b),new Vector3()).multiplyScalar(1/poly.p.length);
      const emit=(a:Vector3,b:Vector3,c:Vector3)=>{
        const normal=a.clone().normalize();if(b.clone().sub(a).cross(c.clone().sub(a)).dot(normal)<0)[b,c]=[c,b];
        for(const x of [a,b,c]){const n=x.clone().normalize();points.push(...n.clone().multiplyScalar(RADIUS).toArray());normals.push(...n.toArray());colors.push(poly.color.r,poly.color.g,poly.color.b);}
      };
      for(let k=0;k<poly.p.length;k++){
        const a=centre,b=poly.p[k].clone().lerp(centre,.018),c=poly.p[(k+1)%poly.p.length].clone().lerp(centre,.018);
        const p=(i:number,j:number)=>a.clone().multiplyScalar(1-(i+j)/5).addScaledVector(b,i/5).addScaledVector(c,j/5);
        for(let i=0;i<5;i++)for(let j=0;j<5-i;j++){
          emit(p(i,j),p(i+1,j),p(i,j+1));if(i+j<4)emit(p(i+1,j),p(i+1,j+1),p(i,j+1));
        }
      }
    }
    const g=new BufferGeometry();g.setAttribute("position",new Float32BufferAttribute(points,3));g.setAttribute("normal",new Float32BufferAttribute(normals,3));g.setAttribute("color",new Float32BufferAttribute(colors,3));return g;
  },[]);
  useEffect(()=>()=>panels.dispose(),[panels]);
  return <group><mesh castShadow><sphereGeometry args={[RADIUS*.985,36,24]}/><meshStandardMaterial color="#293441" roughness={.7}/></mesh><mesh geometry={panels} castShadow><meshStandardMaterial vertexColors roughness={.43} metalness={.015}/></mesh></group>;
}

