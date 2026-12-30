"use client";
import {useEffect,useMemo} from "react";
import {useFrame,useThree} from "@react-three/fiber";
import {Vector2} from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { SMAAPass } from "three/addons/postprocessing/SMAAPass.js";
export function MatchPost({high,interior=false}:{high:boolean;interior?:boolean}){
  const {gl,scene,camera,size,viewport}=useThree();
  const post=useMemo(()=>{
    const composer=new EffectComposer(gl);const render=new RenderPass(scene,camera);composer.addPass(render);
    const bloom=high?new UnrealBloomPass(new Vector2(1,1),interior?.018:.045,interior?.15:.22,interior?2.6:2.35):null;if(bloom)composer.addPass(bloom);
    const style=new ShaderPass({
      uniforms:{tDiffuse:{value:null}},
      vertexShader:"varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
      fragmentShader:`uniform sampler2D tDiffuse;varying vec2 vUv;
      void main(){vec4 c=texture2D(tDiffuse,vUv);vec2 p=vUv-.5;float vignette=1.0-.018*smoothstep(.26,.72,length(p));c.rgb*=vignette;gl_FragColor=c;}`
    });composer.addPass(style);
    const output=new OutputPass();composer.addPass(output);
    const aa=high?new SMAAPass():null;if(aa)composer.addPass(aa);
    // Edge-aware detail enhancement after tone mapping and AA. Keep highlights
    // and strong silhouettes free of the halos produced by an aggressive filter.
    const sharpen=high?new ShaderPass({
      uniforms:{tDiffuse:{value:null},pixel:{value:new Vector2(1,1)}},
      vertexShader:"varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
      fragmentShader:`uniform sampler2D tDiffuse; uniform vec2 pixel; varying vec2 vUv;
      void main(){
        vec4 c=texture2D(tDiffuse,vUv);
        vec3 a=texture2D(tDiffuse,vUv+vec2(pixel.x,0.)).rgb,b=texture2D(tDiffuse,vUv-vec2(pixel.x,0.)).rgb;
        vec3 d=texture2D(tDiffuse,vUv+vec2(0.,pixel.y)).rgb,e=texture2D(tDiffuse,vUv-vec2(0.,pixel.y)).rgb;
        vec3 lo=min(c.rgb,min(min(a,b),min(d,e))),hi=max(c.rgb,max(max(a,b),max(d,e)));
        float contrast=max(hi.r-lo.r,max(hi.g-lo.g,hi.b-lo.b));
        vec3 detail=(c.rgb-(a+b+d+e)*.25)*.035*(1.-smoothstep(.15,.6,contrast));
        gl_FragColor=vec4(clamp(c.rgb+detail,lo-.015,hi+.015),c.a);
      }`
    }):null;if(sharpen)composer.addPass(sharpen);
    return {composer,render,bloom,style,output,aa,sharpen};
  },[gl,scene,camera,high,interior]);
  useEffect(()=>{const dpr=Math.min(viewport.dpr,high?2:1.25);post.composer.setPixelRatio(dpr);post.composer.setSize(size.width,size.height);post.sharpen?.uniforms.pixel.value.set(1/Math.max(1,size.width*dpr),1/Math.max(1,size.height*dpr));},[post,viewport.dpr,size.width,size.height,high]);
  useEffect(()=>()=>{post.composer.dispose();post.render.dispose();post.bloom?.dispose();post.style.dispose();post.output.dispose();post.aa?.dispose();post.sharpen?.dispose();},[post]);
  useFrame((_,dt)=>post.composer.render(dt),1);
  return null;
}

