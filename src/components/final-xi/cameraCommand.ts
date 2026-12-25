export type CameraCommand="in"|"out"|"reset"|"left"|"right"|"up"|"down";
export function cameraCommand(command:CameraCommand){window.dispatchEvent(new CustomEvent<CameraCommand>("xi-camera",{detail:command}));}
