"use client";
import {useEffect,useMemo} from "react";
import {useGLTF} from "@react-three/drei";
import {Bone,BufferGeometry,CanvasTexture,MathUtils,Mesh,MeshStandardMaterial,RepeatWrapping,SRGBColorSpace} from "three";
import {clone} from "three/addons/utils/SkeletonUtils.js";
const seed = (n: number) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453123; return v - Math.floor(v); };

function texture(draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void, w = 512, h = 512) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const ctx = c.getContext("2d");
  if (ctx) draw(ctx, w, h);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8;
  return t;
}

function refineFace(source:BufferGeometry,keeper:boolean){
  const g=source.clone(),p=g.getAttribute("position");
  const smooth=(a:number,b:number,v:number)=>MathUtils.smoothstep(v,a,b);
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    if(y<1.575||y>1.74||Math.abs(x)>.092)continue;
    const side=smooth(.026,.058,Math.abs(x)),front=smooth(.015,.085,z);
    const jaw=smooth(1.58,1.621,y)*(1-smooth(1.652,1.685,y))*side*front;
    const cheek=smooth(1.661,1.685,y)*(1-smooth(1.700,1.716,y))*side*front;
    const nose=smooth(1.662,1.688,y)*(1-smooth(1.705,1.728,y))*(1-smooth(.014,.027,Math.abs(x)))*smooth(.122,.159,z);
    const strength=keeper?.52:1;
    p.setXYZ(i,x*(1+strength*(jaw*.085+cheek*.032)),y,z+strength*(cheek*.0018+nose*.0015));
  }
  p.needsUpdate=true;g.computeBoundingBox();g.computeBoundingSphere();return g;
}

export type ActorRole="keeper"|"defender"|"player";
export function useDetailedAthlete(role:ActorRole,number:number){
 const {scene}=useGLTF("/matchday/athlete-opt-v1.glb",false,true);
  const shirtMark=useMemo(()=>texture((ctx,w,h)=>{
    ctx.clearRect(0,0,w,h);ctx.fillStyle="#182d51";ctx.font="bold 31px Arial";ctx.textAlign="center";
    ctx.fillText(role==="player"?"KATHE":role==="keeper"?"KEEPER":"FINAL XI",w/2,48,w-18);ctx.font="bold 164px Arial";ctx.fillText(String(number),w/2,207);
  },256,256),[role,number]);
  const microSkin=useMemo(()=>{
    const t=texture((ctx,w,h)=>{
      const im=ctx.createImageData(w,h);
      for(let i=0;i<w*h;i++){const n=128+Math.round((seed(i*19+11)-.5)*62);im.data[i*4]=n;im.data[i*4+1]=n;im.data[i*4+2]=n;im.data[i*4+3]=255;}
      ctx.putImageData(im,0,0);
    },256,256);
    t.colorSpace="";t.wrapS=t.wrapT=RepeatWrapping;t.repeat.set(9,9);return t;
  },[]);
  useEffect(()=>()=>{shirtMark.dispose();microSkin.dispose();},[shirtMark,microSkin]);
  const actor=useMemo(()=>{
    const keeper=role==="keeper";
      const model=clone(scene); const bones:Record<string,Bone>={};
      model.traverse(object=>{
        if(object instanceof Bone)bones[object.name]=object;
        if(object instanceof Mesh){
          object.castShadow=true;object.receiveShadow=true;object.frustumCulled=false;
          if(object.name.startsWith("KeeperGlove"))object.visible=keeper;
          if(object.material instanceof MeshStandardMaterial){
            const mat=object.material.clone();
            const name=mat.name;
            mat.metalness=0;
            if(name==="Skin"){
              object.geometry=refineFace(object.geometry,keeper);
              // Retain skin albedo texture when supplied instead of tinting it twice.
              mat.roughness=.72;mat.color.set(mat.map?"#ffffff":keeper?"#bb9378":"#d2ad90");
              if(!mat.normalMap&&!mat.bumpMap){mat.bumpMap=microSkin;mat.bumpScale=.00012;}
              mat.onBeforeCompile=shader=>{
                shader.vertexShader=shader.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 facialPosition;").replace("#include <begin_vertex>","#include <begin_vertex>\nfacialPosition=position;");
                shader.fragmentShader=shader.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 facialPosition;").replace("#include <map_fragment>",`#include <map_fragment>
                  float cheek=exp(-pow(abs(abs(facialPosition.x)-.047)/.027,2.0)-pow(abs(facialPosition.y-1.681)/.026,2.0))*smoothstep(.07,.12,facialPosition.z);
                  float jaw=exp(-pow(abs(facialPosition.y-1.616)/.032,2.0))*smoothstep(.065,.12,facialPosition.z);
                  diffuseColor.rgb*=mix(vec3(1.0),vec3(1.055,.91,.86),cheek*.24);
                  diffuseColor.rgb*=mix(vec3(1.0),vec3(.89,.91,.94),jaw*.22);
                `).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
                  float tzone=exp(-pow(abs(facialPosition.x)/.032,2.0)-pow(abs(facialPosition.y-1.723)/.057,2.0))*smoothstep(.10,.15,facialPosition.z);
                  roughnessFactor=mix(roughnessFactor,.63,tzone*.22);
                `);
              };
              mat.customProgramCacheKey=()=>"athlete-skin-detail-v1";
            }
            if(name==="Hair"||name==="Eyebrows"){mat.alphaTest=.32;mat.transparent=false;mat.depthWrite=true;mat.color.set(name==="Hair"?"#4a3528":"#5c473b");mat.roughness=.69;}
            if(name==="Eyes"){mat.roughness=.43;if(!mat.map)mat.color.set("#d9d7cc");}
            if(name==="MatchShorts")mat.color.set(keeper?"#123b31":role==="defender"?"#392d30":"#eaebe1");
            if(name==="MatchSocks")mat.color.set(keeper?"#145944":role==="defender"?"#aa725d":"#e3e6e4");
            if(name==="MatchShirt"){
              mat.roughness=Math.max(.78,mat.roughness);
              mat.color.set(keeper?"#208667":role==="defender"?"#a74836":"#f1f0e8");
              mat.onBeforeCompile=shader=>{
                shader.uniforms.shirtMark={value:shirtMark};
                shader.vertexShader=shader.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 bindP; varying vec3 bindN;").replace("#include <begin_vertex>", "#include <begin_vertex>\nbindP=position; bindN=normal;");
                shader.fragmentShader=shader.fragmentShader.replace("#include <common>", "#include <common>\nuniform sampler2D shirtMark; varying vec3 bindP; varying vec3 bindN;");
                shader.fragmentShader=shader.fragmentShader.replace("#include <map_fragment>",`#include <map_fragment>
                  float edge=smoothstep(.208,.222,abs(bindP.x))*smoothstep(1.18,1.34,bindP.y);
                  float seam=(1.0-smoothstep(.006,.014,abs(abs(bindP.x)-.16)))*smoothstep(1.12,1.23,bindP.y);
                  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(${keeper?".035,.13,.12":".12,.20,.34"}),edge*.65+seam*.45);
                  ${keeper?"":`vec2 labelUV=vec2(-bindP.x/.30+.5,(bindP.y-1.16)/.39);
                  if(all(greaterThanEqual(labelUV,vec2(0.0)))&&all(lessThanEqual(labelUV,vec2(1.0)))){
                    float marking=texture2D(shirtMark,labelUV).a*smoothstep(.25,.65,-bindN.z);
                    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(${role==="defender"?".95,.86,.75":".025,.055,.13"}),marking);
                  }`}`);
              };
              mat.customProgramCacheKey=()=>"challenge-kit-"+role;
            }
            object.material=mat;
          }
        }
      });
      return {model,bones};

  },[scene,shirtMark,microSkin,role]);
  useEffect(()=>()=>actor.model.traverse(o=>{if(o instanceof Mesh&&o.material instanceof MeshStandardMaterial){if(o.material.name==="Skin")o.geometry.dispose();o.material.dispose();}}),[actor]);
  return actor;
}
