export type TouchMovement={x:number;z:number;sprint:boolean};
export const neutralTouch=():TouchMovement=>({x:0,z:0,sprint:false});

/** Stick displacement is clamped to a circle and rescaled beyond a dead zone. */
export function joystickVector(dx:number,dy:number,radius:number){
 const distance=Math.hypot(dx,dy);
 if(!Number.isFinite(distance)||radius<=0||distance===0)return {x:0,z:0,knobX:0,knobY:0};
 const magnitude=Math.min(1,distance/radius),dead=.13;
 const speed=Math.max(0,(magnitude-dead)/(1-dead));
 return {x:dx/distance*speed,z:dy/distance*speed,knobX:dx/distance*magnitude*radius,knobY:dy/distance*magnitude*radius};
}
export function combineMovement(keys:Set<string>,touch:TouchMovement){
 const x=Number(keys.has("d")||keys.has("arrowright"))-Number(keys.has("a")||keys.has("arrowleft"))+touch.x;
 const z=Number(keys.has("s")||keys.has("arrowdown"))-Number(keys.has("w")||keys.has("arrowup"))+touch.z;
 const length=Math.max(1,Math.hypot(x,z));
 return {x:x/length,z:z/length,sprint:keys.has("shift")||touch.sprint};
}
