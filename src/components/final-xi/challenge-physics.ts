export type ShotSettings={aim:number;power:number;elevation:number;curve:number;technique?:"volley"|"header"};
export type FlightPosition={x:number;y:number;z:number};
export const goalWidth=7.32,goalHeight=2.44,ballRadius=.11;
export function shotVelocity(start:FlightPosition,settings:ShotSettings){
 const speed=settings.technique==="header"?11+settings.power*.10:15+settings.power*.16,angle=settings.elevation*Math.PI/180,toward=Math.atan2(settings.aim-start.x,Math.max(1,start.z));
 return {x:Math.sin(toward)*Math.cos(angle)*speed,y:Math.sin(angle)*speed,z:-Math.cos(toward)*Math.cos(angle)*speed};
}
export function crossedGoal(previous:FlightPosition,current:FlightPosition):boolean|null{
 if(previous.z<=0||current.z>0)return null;
 const t=previous.z/(previous.z-current.z),x=previous.x+(current.x-previous.x)*t,y=previous.y+(current.y-previous.y)*t;
 return Math.abs(x)<=goalWidth/2-ballRadius&&y>=ballRadius-.02&&y<=goalHeight-ballRadius;
}
export function canFinish(mode:"freekick"|"breakaway"|"final",ball:FlightPosition,player:FlightPosition,technique?:"volley"|"header"){
 if(mode==="freekick")return true;
 if(mode==="breakaway")return player.z<=13;
 const reachable=Math.hypot(ball.x-player.x,ball.z-player.z)<1.65;
 return reachable&&(technique==="header"?ball.y>=1.35&&ball.y<2.25:technique==="volley"?ball.y>=.25&&ball.y<1.45:ball.y<2.25);
}
