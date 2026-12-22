"""Build a game-ready athlete from MakeHuman's CC0 body, rig weights and system asset pack.
Usage: blender -b --python scripts/build-athletic-footballer.py -- /path/to/makehuman/data /path/to/system-assets public/matchday/athlete.glb
The shirt/shorts are adapted from casualsuit06; the original source archive is not committed.
"""
import bpy, sys, json, math, os
from pathlib import Path
from mathutils import Vector
from collections import defaultdict
D,A,OUT=map(Path,sys.argv[sys.argv.index('--')+1:])
bpy.ops.wm.read_factory_settings(use_empty=True)
def obj(path):
    v=[];uv=[];faces=[];g='body'
    for l in path.read_text().splitlines():
        t=l.split()
        if not t:continue
        if t[0]=='v':v.append(Vector(tuple(map(float,t[1:4]))))
        elif t[0]=='vt':uv.append(tuple(map(float,t[1:3])))
        elif t[0]=='g':g=t[1]
        elif t[0]=='f':
            fields=[s.split('/') for s in t[1:]]
            faces.append((g,[int(s[0])-1 for s in fields],[int(s[1])-1 for s in fields]))
    return v,uv,faces
base,baseuv,basefaces=obj(D/'3dobjs/base.obj')
for n,w in [('caucasian-male-young',.82),('asian-male-young',.18),('universal-male-young-averagemuscle-averageweight',.55),('universal-male-young-maxmuscle-averageweight',.45)]:
    for l in (D/'targets/macrodetails'/f'{n}.target').read_text().splitlines():
        if not l.strip() or l.startswith('#'):continue
        i,x,y,z=l.split();base[int(i)]+=Vector((float(x),float(y),float(z)))*w
ground=min(v.y for v in base); scale=1.84/(max(v.y for v in base)-ground)
def coord(v):return Vector((v.x*scale,-v.z*scale,(v.y-ground)*scale))
rig=json.loads((D/'rigs/default.mhskel').read_text()); joints=rig['joints'];bones=rig['bones']
def point(n,which='head'):
    vs=joints[bones[n][which]]
    return sum((base[i] for i in vs),Vector())/len(vs)
hip=(point('upperleg01.L')+point('upperleg01.R'))/2
# Use a symmetric anatomical hierarchy; every limb axis is aligned to its actual joint centers.
arm=bpy.data.armatures.new('AthleteSkeleton'); rigob=bpy.data.objects.new('AthleteRig',arm);bpy.context.collection.objects.link(rigob)
bpy.context.view_layer.objects.active=rigob;rigob.select_set(True);bpy.ops.object.mode_set(mode='EDIT')
def bone(n,h,t,p=None):
    b=arm.edit_bones.new(n);b.head=coord(h);b.tail=coord(t);b.roll=0
    if p:b.parent=arm.edit_bones[p]
    return b
sp=point('spine03'); neck=point('neck01')
bone('pelvis',hip,sp);bone('spine',sp,neck,'pelvis');bone('head',neck,point('head','tail'),'spine')
for s in ['L','R']:
    def pt(n,end='head'):return point(n+'.'+s,end)
    bone('upper'+s,pt('upperarm01'),pt('lowerarm01'),'spine')
    bone('fore'+s,pt('lowerarm01'),pt('wrist'),'upper'+s)
    bone('hand'+s,pt('wrist'),pt('finger3-1','tail'),'fore'+s)
    bone('thigh'+s,pt('upperleg01'),pt('lowerleg01'),'pelvis')
    bone('shin'+s,pt('lowerleg01'),pt('foot'),'thigh'+s)
    bone('foot'+s,pt('foot'),pt('toe2-1','tail'),'shin'+s)
bpy.ops.object.mode_set(mode='OBJECT')
# Consolidate MakeHuman's detailed CC0 weights into the 15 gameplay bones.
def mapbone(n):
    s=n[-1:] if n.endswith(('.L','.R')) else ''
    if n.startswith('upperarm'):return 'upper'+s
    if n.startswith('lowerarm'):return 'fore'+s
    if n.startswith(('wrist','finger','metacarpal')):return 'hand'+s
    if n.startswith('upperleg'):return 'thigh'+s
    if n.startswith('lowerleg'):return 'shin'+s
    if n.startswith(('foot','toe')):return 'foot'+s
    if n.startswith(('root','pelvis','spine05','spine04')):return 'pelvis'
    if n.startswith(('spine','breast','shoulder','clavicle','special')):return 'spine'
    return 'head'
bw=[defaultdict(float) for _ in base]
for name,items in json.loads((D/'rigs/default_weights.mhw').read_text())['weights'].items():
    for i,w in items:bw[i][mapbone(name)]+=w
def material(n,color,tex=None,normal=None,rough=.68,alpha=False):
    m=bpy.data.materials.new(n);m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*color,1);p.inputs['Roughness'].default_value=rough
    def image(path):
        t=m.node_tree.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(str(path),check_existing=True);return t
    if tex:
        t=image(tex);m.node_tree.links.new(t.outputs['Color'],p.inputs['Base Color'])
        if alpha:
            m.node_tree.links.new(t.outputs['Alpha'],p.inputs['Alpha']);m.surface_render_method='DITHERED'
    if normal:
        t=image(normal);t.image.colorspace_settings.name='Non-Color';nm=m.node_tree.nodes.new('ShaderNodeNormalMap');nm.inputs['Strength'].default_value=.55;m.node_tree.links.new(t.outputs['Color'],nm.inputs['Color']);m.node_tree.links.new(nm.outputs['Normal'],p.inputs['Normal'])
    return m
skin=material('Skin',(0.55,.33,.22),A/'skins/young_caucasian_male/young_lightskinned_male_diffuse.png',rough=.69)
hair=material('Hair',(.035,.025,.018),A/'hair/short04/short04_diffuse.png',rough=.84,alpha=True)
eyemat=material('Eyes',(.5,.4,.25),A/'eyes/materials/brown_eye.png',rough=.38)
brow=material('Eyebrows',(.08,.04,.02),A/'eyebrows/eyebrow001/eyebrow001.png',alpha=True)
clothpath=A/'clothes/male_casualsuit06'
shirt=material('MatchShirt',(.87,.87,.82),normal=clothpath/'male_casualsuit06_normal.png',rough=.85)
shorts=material('MatchShorts',(.81,.83,.79),rough=.88)
shoe_path=A/'clothes/shoes06'; shoetex=next(shoe_path.glob('*diffuse.png'))
boots=material('BootsAndSocks',(.18,.21,.25),shoetex,rough=.69)
def mesh(name,v,uv,fs,weights,mat):
    use=sorted(set(i for _,f,_ in fs for i in f));index={i:j for j,i in enumerate(use)}
    m=bpy.data.meshes.new(name);m.from_pydata([coord(v[i]) for i in use],[],[[index[i] for i in f] for _,f,_ in fs]);m.update()
    o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o);o.data.materials.append(mat)
    layer=m.uv_layers.new(name='UVMap')
    for poly,(_,_,us) in zip(m.polygons,fs):
        poly.use_smooth=True
        for loop,u in zip(poly.loop_indices,us):layer.data[loop].uv=uv[u]
    groups={b.name:o.vertex_groups.new(name=b.name) for b in arm.bones}
    for i in use:
        w=sorted(weights[i].items(),key=lambda x:-x[1])[:4];total=sum(max(0,x) for _,x in w)
        if not total:groups['head'].add([index[i]],1,'REPLACE')
        else:
            for n,x in w:
                if x>0:groups[n].add([index[i]],x/total,'REPLACE')
    mod=o.modifiers.new('Skinning','ARMATURE');mod.object=rigob;o.parent=rigob
    return o
def proxy(path):
    f=next(path.glob('*.mhclo'));txt=f.read_text().splitlines();sc=Vector((1,1,1));rows=[];mode=False;delete=set()
    for l in txt:
        tok=l.split()
        if not tok or tok[0].startswith('#'):continue
        k=tok[0]
        if k in ('x_scale','y_scale','z_scale'):
            a='xyz'.index(k[0]);sc[a]=abs(base[int(tok[1])][a]-base[int(tok[2])][a])/float(tok[3])
        elif k=='verts':mode=True
        elif k=='delete_verts':mode=False;deleting=True
        elif mode and k.lstrip('-').isdigit():
            if len(tok)==1:rows.append(([int(tok[0])],[1],Vector()))
            elif len(tok)==9:rows.append((list(map(int,tok[:3])),list(map(float,tok[3:6])),Vector(tuple(map(float,tok[6:9])))))
        elif 'deleting' in locals() and deleting and k.isdigit():
            # Expand MakeHuman's inclusive delete ranges.
            j=0
            while j<len(tok):
                if j+2<len(tok) and tok[j+1]=='-':
                    delete.update(range(int(tok[j]),int(tok[j+2])+1));j+=3
                else:delete.add(int(tok[j]));j+=1
    _,uv,fs=obj(next(path.glob('*.obj')));v=[];w=[]
    for inds,ws,off in rows:
        x=sum((base[i]*q for i,q in zip(inds,ws)),Vector())+Vector(tuple(off[i]*sc[i] for i in range(3)));v.append(x)
        ww=defaultdict(float)
        for i,q in zip(inds,ws):
            for n,a in bw[i].items():ww[n]+=a*max(0,q)
        w.append(ww)
    assert len(v)==len(obj(next(path.glob('*.obj')))[0]),path
    return v,uv,fs,w,delete
v,uv,fs,w,deleted=proxy(clothpath)
# Connected garment islands let us retain the tailored T-shirt and adapt the pants to athletic shorts.
adj=defaultdict(set)
for _,f,_ in fs:
    for i in f:adj[i].update(f)
rem=set(adj);parts=[]
while rem:
    todo=[rem.pop()];part=set(todo)
    while todo:
        a=adj[todo.pop()]&rem;rem-=a;part|=a;todo.extend(a)
    parts.append(part)
parts.sort(key=lambda x:len(x),reverse=True);top,bottom=parts[:2]
mesh('Jersey',v,uv,[f for f in fs if f[1][0] in top],w,shirt)
# Adapt MakeHuman's fitted garment helper to football shorts so the hems follow the thighs.
# It avoids the old approach of squeezing a full pair of jeans, which caused skin clipping.
hem=-2.15
shortfaces=[f for f in basefaces if f[0]=='helper-tights' and all(hem-.22<base[i].y<2.1 for i in f[1])]
shortidx=set(i for _,f,_ in shortfaces for i in f)
svt=[v.copy() for v in base]
edges=defaultdict(int)
for _,f,_ in shortfaces:
    for i,j in zip(f,f[1:]+f[:1]):edges[tuple(sorted((i,j)))]+=1
boundary={i for e,n in edges.items() if n==1 for i in e}
for i in shortidx:
    x=svt[i]
    if x.y<-.3:
        cx=1.3 if x.x>0 else -1.3
        x.x=cx+(x.x-cx)*1.10
        x.z=.30+(x.z-.30)*1.11
        if i in boundary and x.y<-1.2:x.y=hem
    else:
        x.x*=1.035;x.z*=1.04
mesh('Shorts',svt,baseuv,shortfaces,bw,shorts)
sv,suv,sfs,sw,sd=proxy(shoe_path)
mesh('BootsAndSocks',sv,suv,sfs,sw,boots)
# The lower-leg sock layer uses the anatomical mesh itself for a clean, fitted
# silhouette. Keep all other exposed leg geometry, including the back of the calf.
sockmat=material('MatchSocks',(.73,.77,.77),rough=.91)
sockfaces=[f for f in basefaces if f[0]=='body' and -6.1 < sum(base[i].y for i in f[1])/len(f[1]) < -3.65]
mesh('MatchSocks',base,baseuv,sockfaces,bw,sockmat)
sockkeys={tuple(f[1]) for f in sockfaces}
def covered(i):
    x=base[i]
    return (-1.58 < x.y < 1.6 and abs(x.x)<2.35) or (i in deleted and x.y>=1.6) or (i in sd and x.y<-6.0)
visible=[f for f in basefaces if f[0]=='body' and tuple(f[1]) not in sockkeys and not all(covered(i) for i in f[1])]
mesh('HumanSkin',base,baseuv,visible,bw,skin)
# Fit goalkeeper gloves to the real finger topology, not spheres.
glove=material('KeeperGlove',(.79,.86,.81),rough=.73)
for side in ['L','R']:
    hand='hand'+side
    fs=[f for f in visible if all(bw[i].get(hand,0)>.50 for i in f[1])]
    center=point('wrist.'+side)
    vv=[center+(v-center)*1.035 for v in base]
    mesh('KeeperGlove'+side,vv,baseuv,fs,bw,glove)
for name,path,mat in [('Hair',A/'hair/short04',hair),('Eyebrows',A/'eyebrows/eyebrow001',brow),('Eyes',A/'eyes/high-poly',eyemat)]:
    pv,pu,pf,pw,_=proxy(path)
    if name=='Eyes':
        # Project the actual brown iris texture onto the front of each eyeball.
        # The proxy's old UV layout was incompatible with this diffuse image.
        pu=[(0,0)]*len(pv)
        for sign in [-1,1]:
            ids=[i for i,x in enumerate(pv) if x.x*sign>0]
            xs=[pv[i].x for i in ids];ys=[pv[i].y for i in ids]
            cx=(min(xs)+max(xs))/2;cy=(min(ys)+max(ys))/2
            rx=(max(xs)-min(xs))/2;ry=(max(ys)-min(ys))/2
            u0,v0=(.70,.70) if sign>0 else (.29,.29)
            for i in ids:
                x=pv[i]
                pu[i]=(u0+.24*(x.x-cx)/rx,v0+.24*(x.y-cy)/ry)
        pf=[(g,f,f.copy()) for g,f,_ in pf]
    mesh(name,pv,pu,pf,[{'head':1.} for _ in pv],mat)
# Optimize source images for browsers without changing UVs.
for im in bpy.data.images:
    if im.source=='FILE' and max(im.size)>1024:
        ratio=1024/max(im.size);im.scale(max(1,round(im.size[0]*ratio)),max(1,round(im.size[1]*ratio)));im.pack()
bpy.ops.export_scene.gltf(filepath=str(OUT),export_format='GLB',export_yup=True,export_apply=False,export_materials='EXPORT',export_image_format='JPEG',export_jpeg_quality=87,export_animations=False,export_all_influences=False)
print('EXPORTED',OUT)
