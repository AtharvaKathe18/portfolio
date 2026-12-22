"""Read Rokoko FBX skeletal joint locations using Blender, for game-specific retargeting.
Usage: blender -b --python scripts/sample-soccer-fbx.py -- /path/to/Rokoko_Default /tmp/soccer-joints.json
The original FBX files are not redistributed.
"""
import bpy, json, sys, pathlib
directory, output = sys.argv[sys.argv.index("--")+1:]
names = ["Hips","Spine1","Spine2","Spine3","Spine4","Neck","Head"]
for side in ["Right","Left"]:
    names += [side+n for n in ["Arm","ForeArm","Hand","Finger3Proximal","Thigh","Shin","Foot","Toe"]]
clips={}
for path in sorted(pathlib.Path(directory).glob("*.fbx")):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.fbx(filepath=str(path))
    arm=next(o for o in bpy.data.objects if o.type=="ARMATURE")
    action=arm.animation_data.action
    begin,end=map(int,action.frame_range)
    frames=[]
    for frame in range(begin,end+1):
        bpy.context.scene.frame_set(frame)
        row={}
        for name in names:
            p=arm.matrix_world @ arm.pose.bones[name].head
            row[name]=[round(p.x,5),round(p.z,5),round(-p.y,5)]
        frames.append(row)
    clips[path.stem]={"fps":bpy.context.scene.render.fps,"frames":frames}
    print(path.stem,len(frames),bpy.context.scene.render.fps,flush=True)
with open(output,"w") as file: json.dump(clips,file,separators=(",",":"))
