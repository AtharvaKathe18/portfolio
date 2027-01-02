"use client";
// Small, original Foley clips are decoded only after the first user gesture.
// Web Audio gives us overlapping footsteps, low-latency impacts and a gapless crowd loop.
type Cue="step"|"stairs"|"door"|"locker"|"kick"|"net"|"save"|"cheer"|"crowd";
type Voice={source:AudioBufferSourceNode;gain:GainNode};
let context:AudioContext|null=null,master:GainNode|null=null,enabled=true,crowdLevel=0,crowd:Voice|null=null,crowdPending=false,epoch=0;
const buffers=new Map<Cue,Promise<AudioBuffer>>();
const playing=new Set<AudioBufferSourceNode>();
const effects:Cue[]=["step","stairs","door","locker","kick","net","save","cheer"];
function load(name:Cue){
 const found=buffers.get(name);if(found)return found;
 const ctx=context;if(!ctx)return Promise.reject(new Error("Audio unavailable"));
 const task=fetch("/matchday/sfx/"+name+".mp3").then(r=>{if(!r.ok)throw new Error("Sound unavailable");return r.arrayBuffer()}).then(data=>ctx.decodeAudioData(data));
 buffers.set(name,task);void task.catch(()=>{if(buffers.get(name)===task)buffers.delete(name)});
 return task;
}
function voice(buffer:AudioBuffer,level:number,rate=1,loop=false):Voice|null{
 const ctx=context;if(!ctx||!master||ctx.state!=="running"||!enabled||document.hidden)return null;
 const source=ctx.createBufferSource(),gain=ctx.createGain();source.buffer=buffer;source.loop=loop;source.playbackRate.value=rate;gain.gain.value=level;
 source.connect(gain);gain.connect(master);playing.add(source);
 source.onended=()=>{playing.delete(source);source.disconnect();gain.disconnect();};source.start();
 return {source,gain};
}
function syncCrowd(){
 const ctx=context;if(!ctx)return;
 if(crowd){
  if(!enabled||crowdLevel<=0||document.hidden){const old=crowd;crowd=null;old.gain.gain.setTargetAtTime(0,ctx.currentTime,.06);try{old.source.stop(ctx.currentTime+.24)}catch{/* Already ended */}}
  else crowd.gain.gain.setTargetAtTime(crowdLevel,ctx.currentTime,.15);
 }
 if(!enabled||crowdLevel<=0||crowd||crowdPending||ctx.state!=="running"||document.hidden)return;
 crowdPending=true;
 void load("crowd").then(buffer=>{crowdPending=false;if(enabled&&crowdLevel>0&&!crowd&&!document.hidden)crowd=voice(buffer,crowdLevel,1,true);}).catch(()=>{crowdPending=false});
}
export function unlockStadiumAudio(){
 if(!enabled||typeof window==="undefined"||context?.state==="running")return;
 try{
  if(!context){const Audio=window.AudioContext??(window as Window&{webkitAudioContext?:typeof AudioContext}).webkitAudioContext;if(!Audio)return;context=new Audio();master=context.createGain();master.gain.value=.82;master.connect(context.destination);}
  const ctx=context;void ctx.resume().then(()=>{for(const name of effects)void load(name).catch(()=>undefined);syncCrowd();}).catch(()=>undefined);
 }catch{/* Audio is optional, never interrupt navigation. */}
}
export function stopStadiumEffects(){
 epoch++;
 for(const source of playing){if(source===crowd?.source)continue;try{source.stop()}catch{/* Already ended */}}
}
export function setStadiumSound(next:boolean){
 enabled=next;if(!next){stopStadiumEffects();syncCrowd();}
 if(context&&master)master.gain.setTargetAtTime(next&&!document.hidden ? .82 : 0,context.currentTime,.04);
 if(next)syncCrowd();
}
export function setStadiumCrowd(level:number){crowdLevel=Math.max(0,Math.min(.65,level));syncCrowd();}
export function stadiumVisibility(){
 if(context&&master)master.gain.setTargetAtTime(enabled&&!document.hidden ? .82 : 0,context.currentTime,.04);
 if(document.hidden)stopStadiumEffects();syncCrowd();
}
export function playStadiumCue(name:Exclude<Cue,"crowd">,level=.6,rate=1){
 if(!enabled||!context||context.state!=="running"||document.hidden)return;
 const at=performance.now(),generation=epoch;
 void load(name).then(buffer=>{if(generation===epoch&&performance.now()-at<380)voice(buffer,level,rate);}).catch(()=>undefined);
}
export function matchImpact(outcome:string){
 if(outcome==="GOAL"){playStadiumCue("net",.72);playStadiumCue("cheer",.65);}
 else if(outcome==="SAVED")playStadiumCue("save",.56);
}
