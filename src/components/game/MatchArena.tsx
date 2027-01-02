"use client";

import { useEffect, useMemo,Component,type ReactNode } from "react";

import { Environment, Lightformer, useTexture,useKTX2 } from "@react-three/drei";
import {
  BoxGeometry, BufferGeometry, CanvasTexture, Color, DoubleSide, Float32BufferAttribute,
  InstancedMesh, Matrix4, MeshBasicMaterial, MeshStandardMaterial, Quaternion, RepeatWrapping,
  SRGBColorSpace, Vector2, Vector3,type Texture,
} from "three";

const rnd = (n:number) => { const r=Math.sin(n*12.9898+78.233)*43758.5453123;return r-Math.floor(r); };
const pitchMark=(x:number,z:number)=>{
  const h=(y:number,half:number)=>Math.abs(z-y)<.055&&Math.abs(x)<half;
  const v=(half:number,lo:number,hi:number)=>Math.abs(Math.abs(x)-half)<.055&&z>lo&&z<hi;
  const d=Math.hypot(x,z-11);
  return h(0,34)||h(16.5,20.16)||h(5.5,9.16)||v(34,0,100)||v(20.16,0,16.5)||v(9.16,0,5.5)||d<.11||(z>16.5&&Math.abs(d-9.15)<.055);
};

const webpTurf=["/matchday/turf-color.webp","/matchday/turf-normal.webp","/matchday/turf-roughness.webp"];
const ktxTurf=["/matchday/turf-color-v1.ktx2","/matchday/turf-normal-v1.ktx2","/matchday/turf-roughness-v1.ktx2"];
type PitchOptions={high:boolean;preview?:boolean;extended?:boolean};
class TextureFallback extends Component<{children:ReactNode;fallback:ReactNode},{failed:boolean}>{
 state={failed:false};static getDerivedStateFromError(){return {failed:true};}
 render(){return this.state.failed?this.props.fallback:this.props.children;}
}
function WebpPitch(props:PitchOptions){const maps=useTexture(webpTurf);return <PitchSurface {...props} maps={maps}/>;}
function KtxPitch(props:PitchOptions){const maps=useKTX2(ktxTurf,"/matchday/basis-v1/");return <PitchSurface {...props} maps={maps}/>;}
export function Pitch(props:PitchOptions){
 // Keep original full-resolution maps for Ultra. Balanced uses GPU-compressed
 // mipmaps, with a standard WebP fallback for unsupported/failed transcodes.
 return props.high?<WebpPitch {...props}/>:<TextureFallback fallback={<WebpPitch {...props}/>}><KtxPitch {...props}/></TextureFallback>;
}
function PitchSurface({high,preview=false,extended=false,maps:[diffuse,normal,roughness]}:PitchOptions & {maps:Texture[]}) {
  const turf=useMemo(()=>{
    const maps=[diffuse,normal,roughness].map((source,i)=>{
      const t=source.clone();t.wrapS=t.wrapT=RepeatWrapping;t.repeat.set(78/1.05,114/1.05);t.anisotropy=high?12:4;
      if(i===0)t.colorSpace=SRGBColorSpace;return t;
    });
    const mat=new MeshStandardMaterial({map:maps[0],normalMap:maps[1],roughnessMap:maps[2],normalScale:new Vector2(.55,.55),roughness:.95,color:"#a9ca9a",emissive:"#27451b",emissiveIntensity:.08});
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
        float stripe=mix(.93,1.045,smoothstep(-.16,.16,mower));
        float wear=.98+.018*sin(x*.55+z*.47)+.012*sin(x*1.8-z*.37);
        diffuseColor.rgb*=stripe*wear;
        float paint=max(horizontal(x,z,0.0,34.0),max(horizontal(x,z,16.5,20.16),horizontal(x,z,5.5,9.16)));
        paint=max(paint,max(vertical(x,z,34.0,0.0,100.0),max(vertical(x,z,20.16,0.0,16.5),vertical(x,z,9.16,0.0,5.5))));
        paint=max(paint,1.0-smoothstep(.095,.12,d));
        paint=max(paint,horizontal(x,z,50.0,34.0));
        paint=max(paint,1.0-smoothstep(.04,.066,abs(length(vec2(x,z-50.0))-9.15)));
        paint=max(paint,1.0-smoothstep(.095,.12,length(vec2(x,z-50.0))));
        paint=max(paint,max(horizontal(x,z,100.0,34.0),max(horizontal(x,z,83.5,20.16),horizontal(x,z,94.5,9.16))));
        paint=max(paint,max(vertical(x,z,20.16,83.5,100.0),vertical(x,z,9.16,94.5,100.0)));
        float farD=length(vec2(x,z-89.0));
        paint=max(paint,1.0-smoothstep(.095,.12,farD));
        paint=max(paint,(1.0-smoothstep(83.46,83.51,z))*(1.0-smoothstep(.04,.066,abs(farD-9.15))));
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
    const mat=new MeshStandardMaterial({color:"#e2e4db",side:DoubleSide,roughness:.91,emissive:"#273e21",emissiveIntensity:.025,vertexColors:false});
    const count=preview?3500:high?(extended?36000:24000):(extended?9000:6500),m=new InstancedMesh(g,mat,count),mx=new Matrix4(),q=new Quaternion(),pos=new Vector3(),scale=new Vector3();
    const palette=["#4f7442","#64834e","#5d7945","#45643a","#768956"].map(c=>new Color(c));
    const white=new Color("#cbd0ad");
    for(let i=0;i<count;i++){
      const x=(rnd(i*7+1)-.5)*22,z=rnd(i*7+2)*(extended?33:20)-1;
      pos.set(x,-.005,z);q.setFromAxisAngle(new Vector3(0,1,0),rnd(i*7+3)*Math.PI*2);
      const s=.62+rnd(i*7+4)*.76;scale.set(s,s,s);mx.compose(pos,q,scale);m.setMatrixAt(i,mx);
      m.setColorAt(i,pitchMark(x,z)?white:palette[Math.floor(rnd(i*7+5)*palette.length)]);
    }
    m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;
    m.receiveShadow=false;m.computeBoundingSphere();return m;
  },[high,preview,extended]);
  useEffect(()=>()=>{blades.geometry.dispose();(blades.material as MeshStandardMaterial).dispose();blades.dispose();},[blades]);
  return <group><mesh rotation={[-Math.PI/2,0,0]} position={[0,-.02,48]}><planeGeometry args={[78,114]}/><meshBasicMaterial color="#477437"/></mesh><mesh rotation={[-Math.PI/2,0,0]} position={[0,0,48]} receiveShadow material={turf.mat}><planeGeometry args={[78,114]}/></mesh><primitive object={blades}/></group>;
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
  const quad=(i:number,from:number,to:number)=>{
    const j=pos.length/3;
    for(const t of [from,to]){
      pos.push(a[i][0]+(a[i+1][0]-a[i][0])*t,y1,a[i][1]+(a[i+1][1]-a[i][1])*t,b[i][0]+(b[i+1][0]-b[i][0])*t,y2,b[i][1]+(b[i+1][1]-b[i][1])*t);
      const u=(cum[i]+(cum[i+1]-cum[i])*t)/cum[a.length-1]*repeats;uv.push(u,v1,u,v2);
    }
    indices.push(j,j+1,j+2,j+1,j+3,j+2);
  };
  for(let i=0;i<a.length-1;i++){
    // Opening through the west lower bowl, centered on the actual player
    // tunnel at midfield. No opaque fascia or tier crosses the doorway.
    const z0=a[i][1],z1=a[i+1][1];
    if(y1<6.8&&y2<7.0&&a[i][0]<-38&&a[i+1][0]<-38&&Math.min(z0,z1)<46&&Math.max(z0,z1)>54){
      const f=(46-z0)/(z1-z0),t=(54-z0)/(z1-z0);
      quad(i,0,Math.min(f,t));quad(i,Math.max(f,t),1);
    }else quad(i,0,1);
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
  const photo=useTexture("/matchday/real-match-photograph.jpg");
  const stadium=useMemo(()=>{
    const tex=photo.clone();tex.wrapS=RepeatWrapping;tex.colorSpace=SRGBColorSpace;tex.anisotropy=8;
    const dark=new MeshStandardMaterial({color:"#202935",roughness:.94,side:DoubleSide});
    const concrete=new MeshStandardMaterial({color:"#444c53",roughness:.9,side:DoubleSide});
    const steel=new MeshStandardMaterial({color:"#5c6570",metalness:.5,roughness:.48,side:DoubleSide});
    const fascia=new MeshStandardMaterial({color:"#102441",metalness:.14,roughness:.58,side:DoubleSide});
    // Real crowd photography; the UVs sample only the seating bands.
    const crowd=new MeshStandardMaterial({map:tex,color:"#b5b8b2",roughness:1,metalness:0,side:DoubleSide,emissiveMap:tex,emissive:"#50524f",emissiveIntensity:.32});
    const lamps=new MeshBasicMaterial({color:new Color().setRGB(4.8,4.6,4.25),toneMapped:false});
    const warmLamps=new MeshBasicMaterial({color:new Color().setRGB(1.7,1.17,.62),toneMapped:false});
    const parts:Strip[]=[];const add=(a:number,b:number,c:number,d:number,mat:Strip["mat"],v1=0,v2=1,rep=1)=>parts.push({g:ribbon(a,b,c,d,v1,v2,rep),mat});
    const tiers=[{o:0,y:1.3,end:7.9,h:6.7,v1:.66,v2:.775},{o:9.1,y:8.0,end:16.4,h:14.1,v1:.88,v2:.985},{o:17.7,y:15.3,end:25.7,h:23.6,v1:.68,v2:.775}];
    // Front walls, concourse balconies, separate seating decks.
    add(0,0,0,1.3,fascia);add(0,1.3,.18,1.3,steel);
    const rail:BeamSpec[]=[],rafters:BeamSpec[]=[],lightbars:BeamSpec[]=[],warmbars:BeamSpec[]=[],steps:BeamSpec[]=[];
    tiers.forEach((t,k)=>{
      add(t.o,t.y,t.end,t.h,crowd,t.v1,t.v2,4+k);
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
        const portal=k===0&&a.x<-38&&b.x<-38&&Math.min(a.z,b.z)<46&&Math.max(a.z,b.z)>54;
        if(portal){const f=(46-a.z)/(b.z-a.z),t=(54-a.z)/(b.z-a.z);rail.push({a,b:a.clone().lerp(b,Math.min(f,t)),width:.045},{a:a.clone().lerp(b,Math.max(f,t)),b,width:.045});}else rail.push({a,b,width:.045});
        const length=a.distanceTo(b),n=Math.ceil(length/1.6);
        for(let j=0;j<n;j++){const p=a.clone().lerp(b,j/n);if(portal&&p.z>46&&p.z<54)continue;rail.push({a:p.clone().add(new Vector3(0,-.7,0)),b:p,width:.045})}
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
    // Model the near goal-end seating in geometry instead of relying entirely on the crowd ribbon.
    // Instancing keeps the hundreds of individual seats to just two extra draw calls.
    const seatMaterial=new MeshStandardMaterial({color:"#ffffff",roughness:.68,metalness:.05});
    const rows=6,columns=88,seatBase=new InstancedMesh(new BoxGeometry(.49,.1,.46),seatMaterial,rows*columns),seatBack=new InstancedMesh(new BoxGeometry(.49,.39,.11),seatMaterial,rows*columns);
    const seatMatrix=new Matrix4(),seatColors=["#25394d","#384c61","#182c40","#4a5c70","#23394b"].map(c=>new Color(c));
    for(let row=0;row<rows;row++)for(let col=0;col<columns;col++){
      const i=row*columns+col,x=(col-(columns-1)/2)*.62,y=1.55+row*.61,z=-10.38-row*.91;
      // Leave the centre and side access stairs open.
      const skip=[-23,-12,0,12,23].some(n=>Math.abs(x-n)<.75);
      const c=seatColors[Math.floor(rnd(i+89)*seatColors.length)];
      seatMatrix.makeTranslation(x,skip?-50:y,z);seatBase.setMatrixAt(i,seatMatrix);seatBase.setColorAt(i,c);
      seatMatrix.makeTranslation(x,skip?-50:y+.24,z-.20);seatBack.setMatrixAt(i,seatMatrix);seatBack.setColorAt(i,c);
    }
    for(const m of [seatBase,seatBack]){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;m.computeBoundingSphere();}
    const meshes=[beams(rail,steel),beams(rafters,steel),beams(lightbars,lamps),beams(warmbars,warmLamps),beams(steps,concrete),seatBase,seatBack];
    const leds=[makeLED("ATHARVA KATHE  •  FOOTBALL PORTFOLIO"),makeLED("ROAD TO THE TOP   /   NO. 7"),makeLED("AK 07   •   MATCHDAY")];
    return {parts,meshes,materials:[dark,concrete,steel,fascia,crowd,lamps,warmLamps,seatMaterial],tex,leds};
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
    {[-1,1].map(side=><group key={side} position={[side*36.8,.60,37]} rotation={[0,-side*Math.PI/2,0]}>{Array.from({length:7},(_,i)=>side===-1&&i===2?null:<mesh key={i} position={[(i-3)*12,0,0]}><planeGeometry args={[11.94,1.06]}/><meshBasicMaterial map={stadium.leds[i%3]} toneMapped={false}/></mesh>)}</group>)}
  </group>;
}

export function MatchLighting({high,wide=false}:{high:boolean;wide?:boolean}){
  return <>
    <color attach="background" args={["#13191e"]}/>
    <fogExp2 attach="fog" args={["#20262a",.0028]}/>
    <Environment resolution={128} frames={1} environmentIntensity={.48}>
      <Lightformer form="rect" color="#e8f0ff" intensity={4} position={[-8,8,4]} scale={[8,3]} target={[0,0,0]}/>
      <Lightformer form="rect" color="#fff3db" intensity={3} position={[8,7,-5]} scale={[7,3]} target={[0,0,0]}/>
      <Lightformer form="rect" color="#527b42" intensity={.55} position={[0,-4,0]} scale={[15,15]} target={[0,0,0]}/>
    </Environment>
    <hemisphereLight args={["#e5e8e9","#656c58",.38]}/>
    <directionalLight position={[-9,18,9]} intensity={2.35} color="#f8f7f1" castShadow
      shadow-mapSize-width={high?3072:1024} shadow-mapSize-height={high?3072:1024}
      shadow-camera-left={wide?-22:-8} shadow-camera-right={wide?22:8} shadow-camera-top={wide?24:12} shadow-camera-bottom={wide?-25:-11}
      shadow-camera-near={.5} shadow-camera-far={wide?85:55} shadow-bias={-.00008} shadow-normalBias={.006} shadow-radius={2.1}/>
    <directionalLight position={[13,19,-13]} intensity={1.12} color="#e6e9ef"/>
    <directionalLight position={[0,8,18]} intensity={.24} color="#e9ecef"/>
  </>;
}

// GPU HDR render pipeline: scene, high-intensity lamp bloom, subtle photographic
// finishing, anti-aliasing and display transform. One render per animation frame.
export {MatchPost} from "./MatchPost";
