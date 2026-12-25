import type {SceneId} from "./content";
export const sceneLoaders={
 bus:()=>import("./scenes/Bus"),entrance:()=>import("./scenes/Entrance"),museum:()=>import("./scenes/Museum"),locker:()=>import("./scenes/LockerRoom"),tunnel:()=>import("./scenes/Tunnel"),pitch:()=>import("./scenes/PitchVista")
};
const preloaded=new Set<SceneId>();
export function preloadScene(scene:SceneId){
 const connection=(navigator as Navigator & {connection?:{saveData?:boolean;effectiveType?:string}}).connection;
 if(connection?.saveData||connection?.effectiveType==="2g"||connection?.effectiveType==="slow-2g"||preloaded.has(scene))return;
 preloaded.add(scene);void sceneLoaders[scene]().catch(()=>preloaded.delete(scene));
}
