"use client";
import {useMemo,useEffect} from "react";
import {CatmullRomCurve3,LatheGeometry,Shape,TubeGeometry,Vector2,Vector3} from "three";
import {Bevel} from "./architecture";
import {DetailedFootball} from "@/components/game/MatchEquipment";
const metals=["#d9b769","#e3d7ac","#b4c5cf","#c18c51","#ead29a","#9ca9b5"];
const profiles=[
 [[.11,0],[.10,.11],[.15,.16],[.19,.19],[.24,.31],[.29,.47],[.31,.56],[.31,.59],[.285,.59],[.28,.56],[.265,.47],[.21,.31],[.16,.21],[.11,.18],[.045,.15],[0,.15]],
 [[.12,0],[.07,.08],[.073,.17],[.16,.22],[.24,.32],[.26,.45],[.22,.57],[.245,.61],[.22,.62],[.19,.57],[.23,.45],[.21,.34],[.14,.25],[0,.21]],
 [[.11,0],[.13,.09],[.10,.14],[.075,.28],[.12,.43],[.22,.59],[.25,.65],[.225,.66],[.20,.59],[.10,.43],[.06,.28],[0,.24]],
] as const;
function MetalCup({shape,color}:{shape:number;color:string}){
 const geo=useMemo(()=>new LatheGeometry(new CatmullRomCurve3(profiles[shape%profiles.length].map(([r,y])=>new Vector3(r,y,0)),false,"centripetal").getPoints(150).map(p=>new Vector2(Math.max(0,p.x),p.y)),112),[shape]);
 const handle=useMemo(()=>new TubeGeometry(new CatmullRomCurve3([new Vector3(.26,.50,0),new Vector3(.43,.57,0),new Vector3(.47,.43,0),new Vector3(.42,.29,0),new Vector3(.27,.24,0),new Vector3(.18,.20,0)]),36,.021,10,false),[]);
 useEffect(()=>()=>{geo.dispose();handle.dispose()},[geo,handle]);
 return <group position={[0,.29,0]}><mesh geometry={geo} castShadow receiveShadow><meshPhysicalMaterial color={color} metalness={.96} roughness={.22} clearcoat={.17} clearcoatRoughness={.18} side={2}/></mesh>
 {shape!==2&&[-1,1].map(s=><mesh key={s} geometry={handle} scale={[s,1,1]} castShadow><meshPhysicalMaterial color={color} metalness={.96} roughness={.20} clearcoat={.65}/></mesh>)}
 <mesh position={[0,.15,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.12,.015,16,72]}/><meshStandardMaterial color={color} metalness={.9} roughness={.26}/></mesh><mesh position={[0,shape===2?.65:shape===1?.615:.585,0]} rotation={[Math.PI/2,0,0]} castShadow><torusGeometry args={[shape===2?.238:shape===1?.23:.296,.012,16,100]}/><meshStandardMaterial color={color} metalness={.95} roughness={.20}/></mesh></group>;
}
function ShieldAward({color,star=false}:{color:string;star?:boolean}){
 const shape=useMemo(()=>{const s=new Shape();if(star){for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2?.16:.36,x=Math.cos(a)*r,y=Math.sin(a)*r;if(i===0)s.moveTo(x,y);else s.lineTo(x,y);}s.closePath();}
 else{s.moveTo(-.30,.34);s.lineTo(.30,.34);s.lineTo(.27,-.02);s.quadraticCurveTo(.22,-.23,0,-.36);s.quadraticCurveTo(-.22,-.23,-.27,-.02);s.closePath();}return s;},[star]);
 return <group position={[0,.64,0]}><mesh castShadow><extrudeGeometry args={[shape,{depth:.07,bevelEnabled:true,bevelThickness:.022,bevelSize:.022,bevelSegments:3,curveSegments:20}]}/><meshPhysicalMaterial color={color} metalness={.9} roughness={.20} clearcoat={.7}/></mesh><mesh scale={[.80,.80,.75]} position={[0,0,.088]}><extrudeGeometry args={[shape,{depth:.024,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2}]}/><meshStandardMaterial color={star?"#d9bd79":"#24384a"} metalness={.75} roughness={.30}/></mesh>{!star&&<mesh position={[0,.06,.125]}><ringGeometry args={[.11,.15,48]}/><meshStandardMaterial color={color} metalness={.85} roughness={.21} side={2}/></mesh>}</group>;
}
/** Six distinct, original award families. Variants have different metal finishes,
 * proportions and bases, so each certificate has an individual display. */
export default function TrophyModel({index,active}:{index:number;active:boolean}){
 const design=index%6,color=metals[(index+Math.floor(index/6))%metals.length],scale=.86+(index%3)*.055;
 return <group scale={scale}>
 <Bevel position={[0,.075,0]} size={[.60,.15,.48]} color="#282729" metal={.04} rough={.28} surface="stone" radius={.035}/>
 <Bevel position={[0,.17,0]} size={[.48,.075,.40]} color="#5b5247" metal={.12} rough={.34} surface="wood" radius={.018}/>
 <mesh position={[0,.23,0]} castShadow><cylinderGeometry args={[.14,.21,.10,48]}/><meshPhysicalMaterial color={color} metalness={.9} roughness={.19} clearcoat={.7}/></mesh>
 {design<3?<MetalCup shape={design} color={color}/>:design===3?<group><mesh position={[0,.43,0]}><cylinderGeometry args={[.10,.17,.32,48]}/><meshPhysicalMaterial color={color} metalness={.93} roughness={.2} clearcoat={.7}/></mesh><group position={[0,.74,0]} scale={2.15}><DetailedFootball/></group><mesh position={[0,.61,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.17,.02,12,48]}/><meshStandardMaterial color={color} metalness={.9} roughness={.18}/></mesh></group>:<group><mesh position={[0,.37,0]}><cylinderGeometry args={[.075,.14,.22,32]}/><meshStandardMaterial color={color} metalness={.9} roughness={.22}/></mesh><ShieldAward color={color} star={design===5}/></group>}
 <mesh position={[0,.10,.246]}><planeGeometry args={[.29,.065]}/><meshStandardMaterial color={active?"#f3d692":"#a99161"} metalness={.7} roughness={.35}/></mesh>
 </group>;
}
