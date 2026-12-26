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


/** An estimated first-flight path using the same launch, gravity, curve and damping
 * as the match. Collisions and keeper reactions still belong to Rapier. */
export function freeKickOrigin(attempt:number):FlightPosition{return {x:attempt%2?-3:2,y:ballRadius,z:Math.min(26,20+attempt*1.1)};}
export function previewFreeKick(start:FlightPosition,settings:ShotSettings){
 const p={...start},v=shotVelocity(start,settings),points:[number,number,number][]=[[p.x,p.y,p.z]];
 const dt=1/120,wallZ=start.z-9.15;
 let goal:FlightPosition|null=null,wallRisk=false,ground=false;
 for(let i=1;i<=420;i++){
  const prior={...p};v.x=(v.x+settings.curve*2.5*dt)/(1+.035*dt);v.y=(v.y-9.81*dt)/(1+.035*dt);v.z/=1+.035*dt;
  p.x+=v.x*dt;p.y+=v.y*dt;p.z+=v.z*dt;
  if(prior.z>wallZ&&p.z<=wallZ){const f=(prior.z-wallZ)/(prior.z-p.z),x=prior.x+(p.x-prior.x)*f,y=prior.y+(p.y-prior.y)*f;wallRisk=x>=-1.46&&x<=1.40&&y<2.18;}
  if(p.z<=0){const f=prior.z/(prior.z-p.z);goal={x:prior.x+(p.x-prior.x)*f,y:prior.y+(p.y-prior.y)*f,z:0};points.push([goal.x,goal.y,0]);break;}
  if(p.y<ballRadius&&i>5){ground=true;points.push([p.x,ballRadius,p.z]);break;}
  if(i%5===0)points.push([p.x,p.y,p.z]);
 }
 const onTarget=!!goal&&Math.abs(goal.x)<=goalWidth/2-ballRadius&&goal.y>=ballRadius&&goal.y<=goalHeight-ballRadius;
 return {points,goal,wallRisk,ground,onTarget};
}
/** Find a practical aim and elevation for a selected goal target at the user's
 * current power and curve. A numerical search also handles distant attempts. */
export function targetFreeKick(start:FlightPosition,settings:ShotSettings,x:number,y:number):ShotSettings{
 let best={...settings},error=Infinity;
 const score=(s:ShotSettings)=>{const v=shotVelocity(start,s),t=start.z/Math.max(.1,-v.z),gx=start.x+v.x*t+s.curve*1.25*t*t,gy=start.y+v.y*t-4.905*t*t;return (gx-x)**2+(gy-y)**2;};
 for(let e=5;e<=32;e++){for(let a=-33;a<=33;a+=2){const s={...settings,aim:a/10,elevation:e},d=score(s);if(d<error){error=d;best=s;}}}
 // Refine using the same damping-aware estimate displayed to the player.
 const coarse=best;error=Infinity;
 for(let e=Math.max(5,coarse.elevation-3);e<=Math.min(32,coarse.elevation+3);e++)for(let a=Math.max(-33,Math.round(coarse.aim*10)-4);a<=Math.min(33,Math.round(coarse.aim*10)+4);a++){
  const s={...settings,aim:a/10,elevation:e},p=previewFreeKick(start,s),g=p.goal,d=g?(g.x-x)**2+(g.y-y)**2:100+score(s);if(d<error){error=d;best=s;}
 }
 return best;
}
