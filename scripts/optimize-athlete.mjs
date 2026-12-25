// Lossless EXT_meshopt_compression of glTF geometry. Original names, materials,
// image bytes, rig, and all accessor values are preserved. Run with meshoptimizer
// installed, or pass the path to its ESM entry via MESHOPT_MODULE.
import {readFileSync,writeFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
const {MeshoptEncoder,MeshoptDecoder}=await import(process.env.MESHOPT_MODULE?pathToFileURL(process.env.MESHOPT_MODULE).href:"meshoptimizer");
await Promise.all([MeshoptEncoder.ready,MeshoptDecoder.ready]);
const [input="public/matchday/athlete.glb",output="public/matchday/athlete-opt-v1.glb"]=process.argv.slice(2);
const source=readFileSync(input),jsonLength=source.readUInt32LE(12),g=JSON.parse(source.subarray(20,20+jsonLength)),bin=source.subarray(28+jsonLength);
const extension="EXT_meshopt_compression",parts=[];let offset=0,fallback=0;
const append=(data)=>{const pad=(4-offset%4)%4;if(pad){parts.push(Buffer.alloc(pad));offset+=pad;}const start=offset;parts.push(Buffer.from(data));offset+=data.length;return start;};
for(let i=0;i<g.bufferViews.length;i++){
 const v=g.bufferViews[i],src=bin.subarray(v.byteOffset??0,(v.byteOffset??0)+v.byteLength),a=g.accessors.find(a=>a.bufferView===i);
 if(!a||!v.target){v.byteOffset=append(src);continue;}
 const stride=v.byteLength/a.count,mode=v.target===34963?"INDICES":"ATTRIBUTES";
 if(!Number.isInteger(stride)||stride%4!==0&&mode==="ATTRIBUTES"){v.byteOffset=append(src);continue;}
 const compressed=MeshoptEncoder.encodeGltfBuffer(src,a.count,stride,mode,0);
 if(compressed.length>=src.length){v.byteOffset=append(src);continue;}
 const decoded=new Uint8Array(src.length);MeshoptDecoder.decodeGltfBuffer(decoded,a.count,stride,compressed,mode);
 if(!Buffer.from(decoded).equals(src))throw new Error("Lossless verification failed for buffer view "+i);
 v.extensions={[extension]:{buffer:0,byteOffset:append(compressed),byteLength:compressed.length,byteStride:stride,count:a.count,mode}};
 fallback=Math.ceil(fallback/4)*4;v.buffer=1;v.byteOffset=fallback;fallback+=v.byteLength;
}
g.extensionsUsed=[...(g.extensionsUsed??[]),extension];g.extensionsRequired=[...(g.extensionsRequired??[]),extension];
const pad=(4-offset%4)%4;if(pad){parts.push(Buffer.alloc(pad));offset+=pad;}
g.buffers=[{byteLength:offset},{byteLength:fallback,extensions:{[extension]:{fallback:true}}}];
const js=Buffer.from(JSON.stringify(g)),jpad=Buffer.alloc((4-js.length%4)%4,32),json=Buffer.concat([js,jpad]),header=Buffer.alloc(28);
header.writeUInt32LE(0x46546c67,0);header.writeUInt32LE(2,4);header.writeUInt32LE(28+json.length+offset,8);header.writeUInt32LE(json.length,12);header.writeUInt32LE(0x4e4f534a,16);header.writeUInt32LE(offset,20);header.writeUInt32LE(0x004e4942,24);
const result=Buffer.concat([header.subarray(0,20),json,header.subarray(20),...parts]);writeFileSync(output,result);
console.log(input,source.length,"=>",output,result.length, "bytes; all compressed buffer views verified bit-for-bit");
