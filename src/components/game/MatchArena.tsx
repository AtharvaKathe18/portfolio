"use client";

import { useEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, useTexture } from "@react-three/drei";
import {
  BoxGeometry, BufferGeometry, CanvasTexture, Color, DoubleSide, Float32BufferAttribute,
  InstancedMesh, Matrix4, MeshBasicMaterial, MeshStandardMaterial, Quaternion, RepeatWrapping,
  SRGBColorSpace, Vector2, Vector3,
} from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { SMAAPass } from "three/addons/postprocessing/SMAAPass.js";

const rnd = (n:number) => { const r=Math.sin(n*12.9898+78.233)*43758.5453123;return r-Math.floor(r); };
const pitchMark=(x:number,z:number)=>{
  const h=(y:number,half:number)=>Math.abs(z-y)<.055&&Math.abs(x)<half;
  const v=(half:number,lo:number,hi:number)=>Math.abs(Math.abs(x)-half)<.055&&z>lo&&z<hi;
  const d=Math.hypot(x,z-11);
  return h(0,34)||h(16.5,20.16)||h(5.5,9.16)||v(34,0,100)||v(20.16,0,16.5)||v(9.16,0,5.5)||d<.11||(z>16.5&&Math.abs(d-9.15)<.055);
};

export function Pitch({high}:{high:boolean}) {
  const [diffuse,normal,roughness]=useTexture(["/matchday/turf-color.webp","/matchday/turf-normal.webp","/matchday/turf-roughness.webp"]);
  const turf=useMemo(()=>{
    const maps=[diffuse,normal,roughness].map((source,i)=>{
      const t=source.clone();t.wrapS=t.wrapT=RepeatWrapping;t.repeat.set(78/1.05,114/1.05);t.anisotropy=high?12:4;
      if(i===0)t.colorSpace=SRGBColorSpace;return t;
    });
    const mat=new MeshStandardMaterial({map:maps[0],normalMap:maps[1],roughnessMap:maps[2],normalScale:new Vector2(.85,.85),roughness:.95,color:"#b6c2ae"});
    mat.onBeforeCompile=shader=>{
      shader.vertexShader=shader.vertexShader.replace("#include <common>","#include <common>\nvarying vec2 matchPitch;").replace("#include <begin_vertex>","#include <begin_vertex>\nmatchPitch=vec2(position.x,48.0-position.y);");
      shader.fragmentShader=shader.fragmentShader.replace("#include <common>",`#include <common>
        varying vec2 matchPitch;
        float horizontal(float x,float z,float y,float hw){return (1.0-smoothstep(.039,.067,abs(z-y)))*(1.0-smoothstep(hw,hw+.04,abs(x)));}
        float vertical(float x,float z,float hw,float lo,float hi){return (1.0-smoothstep(.039,.067,abs(abs(x)-hw)))*smoothstep(lo-.03,lo+.03,z)*(1.0-smoothstep(hi-.03,hi+.03,z));}
      `).replace("#include <map_fragment>",`#include <map_fragment>
        float x=matchPitch.x,z=matchPitch.y;
        float d=length(vec2(x,z-11.0));
        float mower=sin(z*3.14159265/6.3);
        float stripe=mix(.86,1.08,smoothstep(-.10,.10,mower));
        float wear=.96+.035*sin(x*.55+z*.47)+.025*sin(x*1.8-z*.37);
        diffuseColor.rgb*=stripe*wear;
        float paint=max(horizontal(x,z,0.0,34.0),max(horizontal(x,z,16.5,20.16),horizontal(x,z,5.5,9.16)));
        paint=max(paint,max(vertical(x,z,34.0,0.0,100.0),max(vertical(x,z,20.16,0.0,16.5),vertical(x,z,9.16,0.0,5.5))));
        paint=max(paint,1.0-smoothstep(.095,.12,d));
        paint=max(paint,smoothstep(16.49,16.54,z)*(1.0-smoothstep(.04,.066,abs(d-9.15))));
        float grain=clamp(dot(diffuseColor.rgb,vec3(.299,.587,.114))*.7+.62,.68,.94);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.82,.86,.78)*grain,paint*.96);
      `);
    };mat.customProgramCacheKey=()=>"physically-painted-pitch";
    return {mat,maps};
  },[diffuse,normal,roughness,high]);
  useEffect(()=>()=>{turf.mat.dispose();turf.maps.forEach(t=>t.dispose());},[turf]);
  // Actual short grass blades, restricted to the camera's playable foreground and goalmouth.
  const blades=useMemo(()=>{
    const positions:number[]=[];
    for(let i=0;i<3;i++){
      const angle=i*Math.PI/3,dx=Math.cos(angle)*.006,dz=Math.sin(angle)*.006;
      positions.push(-dx,0,-dz,dx,0,dz,dx*.18,.025,dz*.18);
      positions.push(-dx*.45,0,-dz*.45,dx*.18,.025,dz*.18,-dx*.27,.014,-dz*.27);
    }
    const g=new BufferGeometry();g.setAttribute("position",new Float32BufferAttribute(positions,3));g.computeVertexNormals();
    const mat=new MeshStandardMaterial({color:"#ffffff",side:DoubleSide,roughness:.88,emissive:"#41612c",emissiveIntensity:.38,vertexColors:false});
    const count=high?24000:6500,m=new InstancedMesh(g,mat,count),mx=new Matrix4(),q=new Quaternion(),pos=new Vector3(),scale=new Vector3();
    const palette=["#5b8637","#729a43","#638f39","#507f35","#83a748"].map(c=>new Color(c));
    const white=new Color("#cbd0ad");
    for(let i=0;i<count;i++){
      const x=(rnd(i*7+1)-.5)*22,z=rnd(i*7+2)*20-1;
      pos.set(x,-.005,z);q.setFromAxisAngle(new Vector3(0,1,0),rnd(i*7+3)*Math.PI*2);
      const s=.62+rnd(i*7+4)*.76;scale.set(s,s,s);mx.compose(pos,q,scale);m.setMatrixAt(i,mx);
      m.setColorAt(i,pitchMark(x,z)?white:palette[Math.floor(rnd(i*7+5)*palette.length)]);
    }
    m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;
    m.receiveShadow=false;m.computeBoundingSphere();return m;
  },[high]);
  useEffect(()=>()=>{blades.geometry.dispose();(blades.material as MeshStandardMaterial).dispose();blades.dispose();},[blades]);
  return <group><mesh rotation={[-Math.PI/2,0,0]} position={[0,0,48]} receiveShadow material={turf.mat}><planeGeometry args={[78,114]}/></mesh><primitive object={blades}/></group>;
}

// Stadium bowl: a true rounded-rectangle section with separate raked tiers, concrete
// fascia, roof and concourses. The photo supplies spectator detail, not geometry.
type Ring = [number,number][];
const STEPS=16;
function ring(offset:number):Ring {
  const out:Ring=[];const r=11.5+offset;
  for(let quadrant=0;quadrant<4;quadrant++){
    const sx=quadrant===0||quadrant===3?1:-1,sz=quadrant<2?1:-1;
    for(let i=0;i<=STEPS;i++){
      const a=(quadrant+i/STEPS)*Math.PI/2;out.push([sx*27.5+Math.cos(a)*r,48+sz*46.5+Math.sin(a)*r]);
    }
  }
  out.push(out[0]);return out;
}
function ribbon(o1:number,y1:number,o2:number,y2:number,v1=0,v2=1,repeats=1) {
  const a=ring(o1),b=ring(o2),pos:number[]=[],uv:number[]=[],indices:number[]=[];
  const cum=[0];for(let i=1;i<a.length;i++)cum.push(cum[i-1]+Math.hypot(a[i][0]-a[i-1][0],a[i][1]-a[i-1][1]));
  for(let i=0;i<a.length;i++){
    pos.push(a[i][0],y1,a[i][1],b[i][0],y2,b[i][1]);
    const u=cum[i]/cum[cum.length-1]*repeats;uv.push(u,v1,u,v2);
    if(i<a.length-1){const j=i*2;indices.push(j,j+1,j+2,j+1,j+3,j+2);}
  }
  const g=new BufferGeometry();g.setAttribute("position",new Float32BufferAttribute(pos,3));g.setAttribute("uv",new Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();return g;
}
type Strip={g:BufferGeometry;mat:MeshStandardMaterial|MeshBasicMaterial};
type BeamSpec={a:Vector3;b:Vector3;width:number;depth?:number};
function beams(spec:BeamSpec[],material:MeshStandardMaterial|MeshBasicMaterial){
  const m=new InstancedMesh(new BoxGeometry(1,1,1),material,spec.length);
  const q=new Quaternion(),p=new Vector3(),scale=new Vector3(),mt=new Matrix4(),axis=new Vector3(0,1,0),dir=new Vector3();
  spec.forEach(({a,b,width,depth},i)=>{dir.subVectors(b,a);q.setFromUnitVectors(axis,dir.clone().normalize());p.copy(a).add(b).multiplyScalar(.5);scale.set(width,dir.length(),depth??width);mt.compose(p,q,scale);m.setMatrixAt(i,mt)});
  m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();return m;
}
function makeLED(label:string){
  const c=document.createElement("canvas");c.width=1024;c.height=96;const ctx=c.getContext("2d")!;
  const grad=ctx.createLinearGradient(0,0,1024,96);grad.addColorStop(0,"#07132b");grad.addColorStop(.48,"#1c2d50");grad.addColorStop(1,"#07132b");
  ctx.fillStyle=grad;ctx.fillRect(0,0,1024,96);ctx.fillStyle="#deb771";ctx.fillRect(0,0,1024,3);ctx.fillRect(0,93,1024,3);
  ctx.fillStyle="#f2eee5";ctx.font="600 43px Arial";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(label,512,49,960);
  for(let y=1;y<96;y+=3){ctx.fillStyle="rgba(4,8,20,.13)";ctx.fillRect(0,y,1024,1);}
  const tex=new CanvasTexture(c);tex.colorSpace=SRGBColorSpace;tex.anisotropy=8;return tex;
}
export function Stadium(){
  const photo=useTexture("/matchday/night-arena.webp");
  const stadium=useMemo(()=>{
    const tex=photo.clone();tex.wrapS=RepeatWrapping;tex.colorSpace=SRGBColorSpace;tex.anisotropy=8;
    const dark=new MeshStandardMaterial({color:"#202935",roughness:.94,side:DoubleSide});
    const concrete=new MeshStandardMaterial({color:"#444c53",roughness:.9,side:DoubleSide});
    const steel=new MeshStandardMaterial({color:"#5c6570",metalness:.5,roughness:.48,side:DoubleSide});
    const fascia=new MeshStandardMaterial({color:"#102441",metalness:.14,roughness:.58,side:DoubleSide});
    const crowd=new MeshBasicMaterial({map:tex,color:"#b5c1c5",side:DoubleSide,toneMapped:false});
    const lamps=new MeshBasicMaterial({color:new Color().setRGB(4.8,4.6,4.25),toneMapped:false});
    const warmLamps=new MeshBasicMaterial({color:new Color().setRGB(1.7,1.17,.62),toneMapped:false});
    const parts:Strip[]=[];const add=(a:number,b:number,c:number,d:number,mat:Strip["mat"],v1=0,v2=1,rep=1)=>parts.push({g:ribbon(a,b,c,d,v1,v2,rep),mat});
    const tiers=[{o:0,y:1.3,end:7.9,h:6.7,v1:.038,v2:.132},{o:9.1,y:8.0,end:16.4,h:14.1,v1:.164,v2:.277},{o:17.7,y:15.3,end:25.7,h:23.6,v1:.338,v2:.472}];
    // Front walls, concourse balconies, separate seating decks.
    add(0,0,0,1.3,fascia);add(0,1.3,.18,1.3,steel);
    const rail:BeamSpec[]=[],rafters:BeamSpec[]=[],lightbars:BeamSpec[]=[],warmbars:BeamSpec[]=[],steps:BeamSpec[]=[];
    tiers.forEach((t,k)=>{
      add(t.o,t.y,t.end,t.h,crowd,t.v1,t.v2,2+k*.35);
      add(t.end,t.h,t.end+.9,t.h,concrete);
      add(t.end+.9,t.h,t.end+.9,t.h+.44,fascia);
      const next=tiers[k+1];
      if(next){
        add(t.end+.9,t.h+.44,next.o,next.y-.25,dark);
        add(next.o,next.y-.25,next.o,next.y,fascia);
      }
      // Balcony rail follows the full 3D circumference.
      const rr=ring(t.o-.03);
      for(let i=0;i<rr.length-1;i++){
        const a=new Vector3(rr[i][0],t.y+.70,rr[i][1]),b=new Vector3(rr[i+1][0],t.y+.70,rr[i+1][1]);
        rail.push({a,b,width:.045});
        const length=a.distanceTo(b),n=Math.ceil(length/1.6);
        for(let j=0;j<n;j++){const p=a.clone().lerp(b,j/n);rail.push({a:p.clone().add(new Vector3(0,-.7,0)),b:p,width:.045})}
      }
      // Real stair openings at each end of the field; stepped geometry breaks up the crowd.
      for(const x of [-23,-12,0,12,23]){
        for(let row=0;row<12;row++){
          const f=row/12,fo=(row+1)/12;
          const z=-10-t.o-(t.end-t.o)*f,y=t.y+(t.h-t.y)*f+.01;
          const z2=-10-t.o-(t.end-t.o)*fo;
          steps.push({a:new Vector3(x,y,z),b:new Vector3(x,y,z2),width:1.05,depth:.13});
          rail.push({a:new Vector3(x-.57,y+.8,z),b:new Vector3(x-.57,t.y+(t.h-t.y)*fo+.8,z2),width:.038});
          rail.push({a:new Vector3(x+.57,y+.8,z),b:new Vector3(x+.57,t.y+(t.h-t.y)*fo+.8,z2),width:.038});
        }
      }
      if(k<2){const r=ring(t.end+.45);for(let i=0;i<r.length-1;i++){
        const a=new Vector3(r[i][0],t.h+.24,r[i][1]),b=new Vector3(r[i+1][0],t.h+.24,r[i+1][1]);
        const n=Math.max(1,Math.floor(a.distanceTo(b)/5));for(let j=0;j<n;j++){const p=a.clone().lerp(b,(j+.30)/n);warmbars.push({a:p,b:p.clone().add(new Vector3(0,.05,0)),width:.38,depth:.25});}
      }}
    });
    // Roof: structural steel skin, catwalk and truss members in actual 3D.
    add(25.7,23.6,26.5,25.5,dark);add(26.5,25.5,9.5,26.8,steel);add(9.5,26.8,9.5,26.22,fascia);
    const outer=ring(26.5),inner=ring(9.5);
    for(let i=0;i<outer.length-1;i+=2){
      const a=new Vector3(outer[i][0],25.15,outer[i][1]),b=new Vector3(inner[i][0],26.2,inner[i][1]);
      rafters.push({a,b,width:.20},{a:a.clone().add(new Vector3(0,-2.0,0)),b,width:.14});
      const p=a.clone().lerp(b,.45);rafters.push({a:p,b:p.clone().add(new Vector3(0,-1.1,0)),width:.13});
      // Bright individual stadium floodlights, not baked flat highlights.
      const c=b.clone().add(new Vector3(0,-.65,0));const d=new Vector3(inner[(i+1)%inner.length][0],25.55,inner[(i+1)%inner.length][1]);
      lightbars.push({a:c,b:d,width:.36,depth:.50});
    }
    const meshes=[beams(rail,steel),beams(rafters,steel),beams(lightbars,lamps),beams(warmbars,warmLamps),beams(steps,concrete)];
    const leds=[makeLED("ATHARVA KATHE  •  FOOTBALL PORTFOLIO"),makeLED("ROAD TO THE TOP   /   NO. 7"),makeLED("AK 07   •   MATCHDAY")];
    return {parts,meshes,materials:[dark,concrete,steel,fascia,crowd,lamps,warmLamps],tex,leds};
  },[photo]);
  useEffect(()=>()=>{stadium.parts.forEach(p=>p.g.dispose());stadium.meshes.forEach(m=>{m.geometry.dispose();m.dispose()});stadium.materials.forEach(m=>m.dispose());stadium.tex.dispose();stadium.leds.forEach(t=>t.dispose());},[stadium]);
  return <group>
    <mesh position={[0,-.35,48]}><boxGeometry args={[145,.6,160]}/><meshStandardMaterial color="#30373c" roughness={.95}/></mesh>
    {stadium.parts.map((p,i)=><mesh key={i} geometry={p.g} material={p.mat}/>)}
    {stadium.meshes.map((m,i)=><primitive key={i} object={m}/>)}
    {Array.from({length:7},(_,i)=><group key={i} position={[(i-3)*9.8,.60,-7.8]}>
      <mesh><boxGeometry args={[9.78,1.06,.17]}/><meshStandardMaterial color="#111927" metalness={.3} roughness={.54}/></mesh>
      <mesh position={[0,0,.09]}><planeGeometry args={[9.7,1.00]}/><meshBasicMaterial map={stadium.leds[i%3]} color="#d2d9e8" toneMapped={false}/></mesh>
    </group>)}
    {[-1,1].map(side=><group key={side} position={[side*36.8,.60,37]} rotation={[0,-side*Math.PI/2,0]}>{Array.from({length:7},(_,i)=><mesh key={i} position={[(i-3)*12,0,0]}><planeGeometry args={[11.94,1.06]}/><meshBasicMaterial map={stadium.leds[i%3]} toneMapped={false}/></mesh>)}</group>)}
  </group>;
}

export function MatchLighting({high}:{high:boolean}){
  return <>
    <color attach="background" args={["#080e19"]}/>
    <fogExp2 attach="fog" args={["#17202c",.0038]}/>
    <Environment resolution={128} frames={1} environmentIntensity={.44}>
      <Lightformer form="rect" color="#e8f0ff" intensity={4} position={[-8,8,4]} scale={[8,3]} target={[0,0,0]}/>
      <Lightformer form="rect" color="#fff3db" intensity={3} position={[8,7,-5]} scale={[7,3]} target={[0,0,0]}/>
      <Lightformer form="rect" color="#527b42" intensity={.55} position={[0,-4,0]} scale={[15,15]} target={[0,0,0]}/>
    </Environment>
    <hemisphereLight args={["#c0d8ff","#526846",.70]}/>
    <directionalLight position={[-9,18,9]} intensity={2.65} color="#fff1d7" castShadow
      shadow-mapSize-width={high?3072:1024} shadow-mapSize-height={high?3072:1024}
      shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={12} shadow-camera-bottom={-11}
      shadow-camera-near={.5} shadow-camera-far={55} shadow-bias={-.00008} shadow-normalBias={.012} shadow-radius={3}/>
    <directionalLight position={[13,19,-13]} intensity={1.85} color="#c4dcff"/>
    <directionalLight position={[0,8,18]} intensity={.62} color="#e4eeff"/>
  </>;
}

// GPU HDR render pipeline: scene, high-intensity lamp bloom, subtle photographic
// finishing, anti-aliasing and display transform. One render per animation frame.
export function MatchPost({high}:{high:boolean}){
  const {gl,scene,camera,size,viewport}=useThree();
  const post=useMemo(()=>{
    const composer=new EffectComposer(gl);const render=new RenderPass(scene,camera);composer.addPass(render);
    const bloom=new UnrealBloomPass(new Vector2(1,1),.24,.45,1.15);if(high)composer.addPass(bloom);
    const style=new ShaderPass({
      uniforms:{tDiffuse:{value:null}},
      vertexShader:"varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
      fragmentShader:`uniform sampler2D tDiffuse;varying vec2 vUv;
      void main(){vec4 c=texture2D(tDiffuse,vUv);vec2 p=vUv-.5;float vignette=1.0-.12*smoothstep(.26,.72,length(p));c.rgb*=vignette;gl_FragColor=c;}`
    });composer.addPass(style);
    const output=new OutputPass();composer.addPass(output);
    const aa=new SMAAPass();if(high)composer.addPass(aa);
    // Edge-aware detail enhancement after tone mapping and AA. Keep highlights
    // and strong silhouettes free of the halos produced by an aggressive filter.
    const sharpen=new ShaderPass({
      uniforms:{tDiffuse:{value:null},pixel:{value:new Vector2(1,1)}},
      vertexShader:"varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
      fragmentShader:`uniform sampler2D tDiffuse; uniform vec2 pixel; varying vec2 vUv;
      void main(){
        vec4 c=texture2D(tDiffuse,vUv);
        vec3 a=texture2D(tDiffuse,vUv+vec2(pixel.x,0.)).rgb,b=texture2D(tDiffuse,vUv-vec2(pixel.x,0.)).rgb;
        vec3 d=texture2D(tDiffuse,vUv+vec2(0.,pixel.y)).rgb,e=texture2D(tDiffuse,vUv-vec2(0.,pixel.y)).rgb;
        vec3 lo=min(c.rgb,min(min(a,b),min(d,e))),hi=max(c.rgb,max(max(a,b),max(d,e)));
        float contrast=max(hi.r-lo.r,max(hi.g-lo.g,hi.b-lo.b));
        vec3 detail=(c.rgb-(a+b+d+e)*.25)*.35*(1.-smoothstep(.15,.6,contrast));
        gl_FragColor=vec4(clamp(c.rgb+detail,lo-.015,hi+.015),c.a);
      }`
    });if(high)composer.addPass(sharpen);
    return {composer,render,bloom,style,output,aa,sharpen};
  },[gl,scene,camera,high]);
  useEffect(()=>{const dpr=Math.min(viewport.dpr,high?2:1.25);post.composer.setPixelRatio(dpr);post.composer.setSize(size.width,size.height);post.sharpen.uniforms.pixel.value.set(1/Math.max(1,size.width*dpr),1/Math.max(1,size.height*dpr));},[post,viewport.dpr,size.width,size.height,high]);
  useEffect(()=>()=>{post.composer.dispose();post.render.dispose();post.bloom.dispose();post.style.dispose();post.output.dispose();post.aa.dispose();post.sharpen.dispose();},[post]);
  useFrame((_,dt)=>post.composer.render(dt),1);
  return null;
}

