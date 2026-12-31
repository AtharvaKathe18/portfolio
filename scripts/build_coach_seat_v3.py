import bpy, math, os
from mathutils import Vector
from math import sin,cos,pi,sqrt
D=os.environ.get('COACH_ASSET_DIR', '/tmp/xi-seat'); bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
# Dimensions follow coach ergonomics, in the same local coordinates as the existing bus.
def xyz(x,y,z): return (x,-z,y)
def mat(name,color,rough=.5,metal=0,tex=None,normal=False):
 m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);m.use_nodes=True; nodes=m.node_tree.nodes;links=m.node_tree.links; p=nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*color,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal;p.inputs['Specular IOR Level'].default_value=.24 if metal==0 else .5
 if tex:
  t=nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(D+'/'+tex,check_existing=True);links.new(t.outputs['Color'],p.inputs['Base Color'])
 if normal:
  t=nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(D+'/leather-normal.png',check_existing=True);t.image.colorspace_settings.name='Non-Color'; n=nodes.new('ShaderNodeNormalMap');n.inputs['Strength'].default_value=.65;links.new(t.outputs['Color'],n.inputs['Color']);links.new(n.outputs['Normal'],p.inputs['Normal'])
 return m
leather=mat('Saddle leather – scanned grain',(.16,.105,.065),.72,tex='saddle.jpg',normal=True)
bolster=mat('Side bolster leather',(.10,.065,.043),.73,tex='saddle-edge.jpg',normal=True)
head=mat('Head cushion leather',(.17,.11,.068),.69,tex='saddle-head.jpg',normal=True)
plastic=mat('Textured molded graphite ABS',(.028,.025,.023),.77)
trim=mat('Satin graphite edge trim',(.035,.031,.028),.72)
metal=mat('Brushed aluminium mount',(.21,.23,.24),.3,.72)
seam=mat('Piping and thread',(.24,.17,.12),.82)
black=mat('Recess / rubber',(.012,.014,.017),.83)
meshmat=mat('Woven seatback pocket',(.032,.039,.045),.92)
red=mat('Seat belt release',(.46,.035,.028),.45)
cream=mat('Small ivory safety label',(.68,.68,.62),.71)
M=[leather,bolster,head,plastic,trim,metal,seam,black,meshmat,red,cream]
parts=[]
def make(name,verts,faces,material,uvs=None,face_materials=None):
 me=bpy.data.meshes.new(name);me.from_pydata([xyz(*v) for v in verts],[],faces);me.update();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o)
 if isinstance(material,list):
  for m in material:me.materials.append(m)
 else:me.materials.append(material)
 for i,p in enumerate(me.polygons):p.use_smooth=True;p.material_index=face_materials[i] if face_materials else 0
 if uvs:
  layer=me.uv_layers.new(name='UVMap');
  for poly in me.polygons:
   for li in poly.loop_indices:layer.data[li].uv=uvs[me.loops[li].vertex_index]
 parts.append(o);return o
# Interpolate the design profile with monotonic cubic interpolation (no bulging caps).
def interp(rows,t):
 i=min(len(rows)-2,max(0,next((i for i in range(len(rows)-1) if rows[i][0]<=t<=rows[i+1][0]),len(rows)-2)))
 a,b=rows[i],rows[i+1];f=max(0,min(1,(t-a[0])/(b[0]-a[0])));out=[]
 for k in range(1,len(a)):
  p=rows[max(0,i-1)];q=rows[min(len(rows)-1,i+2)];d=b[0]-a[0];s1=(b[k]-p[k])/(b[0]-p[0])*d if b[0]!=p[0] else 0;s2=(q[k]-a[k])/(q[0]-a[0])*d if q[0]!=a[0] else 0
  v=(2*f**3-3*f*f+1)*a[k]+(f**3-2*f*f+f)*s1+(-2*f**3+3*f*f)*b[k]+(f**3-f*f)*s2;out.append(max(min(a[k],b[k]),min(max(a[k],b[k]),v)))
 return out
# Backrest shell: sculpted, upright seat with integrated headrest, a flatter back
# and forward-wrapped lumbar/shoulder bolsters. One continuous upholstered volume.
back_rows=[(.52,.012,.255,.265),(.55,.22,.12,.37),(.62,.323,.09,.405),(.78,.34,.065,.44),(.94,.338,.092,.457),(1.10,.351,.105,.48),(1.25,.365,.108,.49),(1.37,.345,.128,.49),(1.47,.298,.147,.492),(1.57,.285,.155,.493),(1.64,.257,.173,.47),(1.68,.17,.22,.405),(1.70,.012,.305,.31)]
def backpoint(y,a):
 w,f,r=interp(back_rows,y);c=cos(a);s=sin(a);e=.63;xn=math.copysign(abs(c)**e,c);zn=math.copysign(abs(s)**.64,s);mid=(r+f)/2;depth=(r-f)/2;z=mid+depth*zn
 if s<0:
  z-=.105*(abs(xn)**2.6)*abs(s)**.62*math.exp(-((y-1.03)/.52)**4)
  # central lumbar pad and headrest volume with no detached ball-shaped cushion
  z-=.024*math.exp(-((y-.80)/.16)**2)*abs(s)**2
  z-=.057*math.exp(-((y-1.53)/.115)**2)*abs(s)**2
  # faint upholstered compression across the lumbar seam
  z+=.008*math.exp(-((y-.98)/.022)**2)*abs(s)**2
 return (w*xn,y,z)
def build_back():
 verts=[];uv=[];faces=[];mats=[];n=64;ny=54
 for j in range(ny+1):
  y=.52+1.18*j/ny
  for i in range(n+1):
   a=2*pi*i/n;verts.append(backpoint(y,a));uv.append((i/n*2.3,j/ny*1.6))
 for j in range(ny):
  for i in range(n):
   a=(i+.5)*2*pi/n;y=.52+1.18*(j+.5)/ny;k=j*(n+1)+i;q=k+n+1;faces.append((k,q,q+1,k+1))
   s=sin(a);mats.append(2 if y>1.43 and s<-.35 else 0 if abs(s)>.36 else 1)
 return make('Integrated contoured backrest',verts,faces,[leather,bolster,head,plastic],uv,mats)
build_back()
# Continuous ergonomic seat squab: the top has shaped thigh supports, smooth side
# radii and a front waterfall. UVs follow the rings instead of the scan's old seam.
base_rows=[(.385,.01,.01,-.055),(.40,.25,.32,-.07),(.425,.333,.425,-.085),(.47,.365,.455,-.08),(.52,.368,.445,-.08),(.57,.35,.425,-.075),(.60,.32,.395,-.07),(.615,.24,.30,-.067),(.625,.01,.01,-.066)]
def basepoint(y,a):
 w,d,z=interp(base_rows,y);c=cos(a);s=sin(a);x=math.copysign(abs(c)**.53,c);zz=math.copysign(abs(s)**.58,s);top=max(0,min(1,(y-.49)/.11));return(w*x,y+top*(.023*abs(x)**2-.012*zz),z+d*zz)
def build_base():
 # Planar UVs on the sitting surface remove pinched grain at the cushion centre.
 profile=[(.001,.606),(.16,.606),(.36,.606),(.57,.605),(.76,.602),(.87,.595),(.94,.581),(.985,.557),(1,.525),(.987,.49),(.94,.455),(.87,.431),(.72,.414),(.40,.401),(.001,.398)]
 n=72;verts=[];uv=[];faces=[];mats=[]
 for j,(r,y) in enumerate(profile):
  for i in range(n+1):
   a=i/n*2*pi;c=cos(a);ss=sin(a);x=.367*r*math.copysign(abs(c)**.53,c);z=-.08+.45*r*math.copysign(abs(ss)**.58,ss);yy=y+max(0,min(1,(y-.49)/.105))*(.028*(abs(x)/.367)**3-.010*(z+.08)/.45)
   verts.append((x,yy,z));uv.append((.5+x*2.1,.5+(z+.08)*1.65))
 for j in range(len(profile)-1):
  for i in range(n):
   k=j*(n+1)+i;q=k+n+1;faces.append((k,k+1,q+1,q));mats.append(0 if j<8 else 1)
 # Caps have almost zero radius but are explicitly closed with their own UVs.
 for j in [0,len(profile)-1]:
  ix=len(verts);verts.append((0,profile[j][1],-.08));uv.append((.5,.5))
  for i in range(n):faces.append((ix,j*(n+1)+i,j*(n+1)+i+1));mats.append(0 if j==0 else 1)
 return make('Waterfall cushion',verts,faces,[leather,bolster],uv,mats)
build_base()
def rounded_box(name,pos,size,rad,ma,angle=0):
 bpy.ops.mesh.primitive_cube_add(size=1,location=xyz(*pos));o=bpy.context.object;o.name=name;o.dimensions=(size[0],size[2],size[1]);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.rotation_euler.x=angle;mb=o.modifiers.new('Molded edge radius','BEVEL');mb.width=rad;mb.segments=3;mb.limit_method='ANGLE';wn=o.modifiers.new('Weighted normals','WEIGHTED_NORMAL');wn.keep_sharp=True;o.data.materials.append(ma)
 for p in o.data.polygons:p.use_smooth=True
 parts.append(o);return o
def tube(name,points,radius,ma,cyclic=False):
 c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.resolution_u=1;c.bevel_depth=radius;c.bevel_resolution=2;s=c.splines.new('POLY');s.points.add(len(points)-1)
 for p,co in zip(s.points,points):p.co=(*xyz(*co),1)
 s.use_cyclic_u=cyclic;o=bpy.data.objects.new(name,c);bpy.context.collection.objects.link(o);c.materials.append(ma);parts.append(o);return o
# Subtle seam piping follows the actual front border of the shaped leather.
for side in [-1,1]:
 ang=pi+(.67 if side==-1 else pi-.67)
 pts=[]
 for j in range(36):
  y=.63+(1.61-.63)*j/35;x,yy,z=backpoint(y,ang);pts.append((x*1.005,yy,z-.003))
 tube('Parallel tailoring seam',pts,.0026,seam)
 # Individual two millimetre saddle stitches, not a giant contrasting stripe.
 for j in range(1,33):
  y=.64+j*.028; p1=backpoint(y,ang+.035*side);p2=backpoint(y+.011,ang+.035*side);tube('Short saddle stitch',[(p1[0],p1[1],p1[2]-.005),(p2[0],p2[1],p2[2]-.005)],.00125,seam)
# Tailored upholstered rear shell: contour seam remains visible from aisle.
for side in [-1,1]:
 a=.53 if side==1 else pi-.53
 points=[]
 for j in range(45):
  y=.65+j*.99/44;x,yy,z=backpoint(y,a);points.append((x*1.005,yy,z+.003))
 tube('Rear upholstery welt',points,.0032,seam)
 for j in range(34):
  y=.65+j*.028;p=backpoint(y,a+side*.035);q=backpoint(y+.01,a+side*.035);tube('Rear running stitch',[(p[0],p[1],p[2]+.004),(q[0],q[1],q[2]+.004)],.001,seam)
# Sculpted grab handle in the upper rear shoulder.
tube('Rear passenger grab handle',[(-.108,1.39,.484),(-.112,1.418,.506),(-.072,1.435,.514),(.072,1.435,.514),(.112,1.418,.506),(.108,1.39,.484)],.015,trim)
# Seam around the cushion front edge.
pts=[]
for i in range(64):
 a=i*2*pi/64;c=cos(a);ss=sin(a);x=.367*.985*math.copysign(abs(c)**.53,c);z=-.08+.45*.985*math.copysign(abs(ss)**.58,ss);y=.557+(.028*(abs(x)/.367)**3-.010*(z+.08)/.45)*(.067/.105);pts.append((x*1.005,y,z+(z+.08)*.006))
tube('Seat perimeter piping',pts,.0032,seam,True)
# Head cushion panel top stitching, ergonomically integrated into the backrest.
pts=[]
for i in range(27):
 a=pi+.38+(pi-.76)*i/26;x,y,z=backpoint(1.435+(.011*cos(a)),a);pts.append((x,y,z-.0035))
tube('Headrest horizontal seam',pts,.0023,seam)
# Stitched lumbar seam follows the actual padded front surface.
for yy in [.975]:
 points=[]
 for i in range(30):
  a=pi+.74+(pi-1.48)*i/29;x,y,z=backpoint(yy,a);points.append((x,y,z-.0028))
 tube('Lumbar tailoring seam',points,.0018,seam)
# Separate upholstered headrest inset with rounded, contoured boundary.
verts=[];uv=[];faces=[];n=48;levels=14
for j in range(levels+1):
 r=j/levels
 for i in range(n+1):
  t=i/n*2*pi;c=cos(t);ss=sin(t);xn=.69*r*math.copysign(abs(c)**.65,c);y=1.542+.121*r*math.copysign(abs(ss)**.64,ss);a=2*pi-math.acos(math.copysign(abs(xn)**(1/.63),xn));x,y,z=backpoint(y,a);z-=.002+.024*(1-r*r);verts.append((x,y,z));uv.append((.5+xn*.5,.5+(y-1.54)*3.2))
  if j<levels and i<n:k=j*(n+1)+i;faces.append((k,k+1,k+n+2,k+n+1))
make('Sewn headrest comfort panel',verts,faces,head,uv)
tube('Headrest perimeter topstitched edge',[(x,y,z-.001) for x,y,z in verts[levels*(n+1):levels*(n+1)+n]],.0022,seam,True)
# Seat underside and single floor-mounted bracket.
rounded_box('Base shell', (0,.397,-.065),(.66,.115,.77),.047,plastic)
for x in [-.21,.21]:
 rounded_box('Floor mounting shoe',(x,.035,.02),(.13,.055,.57),.017,metal)
 tube('Curved tubular seat support',[(x,.06,-.18),(x,.11,-.15),(x,.295,-.04),(x,.36,.075)],.046,trim)
 tube('Rear tubular seat support',[(x,.06,.21),(x,.12,.20),(x,.30,.16),(x,.36,.10)],.040,trim)
rounded_box('Seat rail crossmember',(0,.355,.07),(.56,.065,.47),.019,plastic)
# Actual rear surface details; consistent small hardware instead of stacked seat-sized blocks.
rounded_box('Recessed table surround',(0,1.055,.467),(.392,.268,.021),.025,black,angle=-.09)
rounded_box('Folded table graphite shell',(0,1.055,.501),(.367,.244,.022),.023,trim,angle=-.09)
rounded_box('Table inset',(0,1.055,.523),(.340,.217,.006),.012,plastic,angle=-.09)
rounded_box('Table release latch',(0,1.158,.53),(.09,.017,.009),.005,black)
for x in [-.133,.133]: rounded_box('Fold table hinge',(x,.939,.483),(.038,.027,.022),.01,trim)
# Fabric literature pocket has a shaped edge and interior opening.
verts=[(-.258,.63,.415),(.258,.63,.415),(.25,.82,.46),(-.25,.82,.46),(-.243,.64,.448),(.243,.64,.448),(.234,.78,.49),(-.234,.78,.49)]
make('Sewn literature pouch',verts,[(0,1,5,4),(4,5,6,7),(0,4,7,3),(1,2,6,5),(3,7,6,2)],meshmat)
tube('Pocket mouth',[(-.24,.79,.487),(-.12,.795,.495),(0,.797,.499),(.12,.795,.495),(.24,.79,.487)],.010,trim)
# Compact seat arms: two genuine padded arms with pivoting molded supports.
for side in [-1,1]:
 x=side*.354
 rounded_box('Armrest pivot housing',(x,.735,.21),(.083,.29,.12),.034,plastic)
 rounded_box('Armrest upper shell',(x,.783,-.035),(.103,.10,.52),.038,trim)
 rounded_box('Padded armrest',(x,.823,-.065),(.097,.065,.49),.029,bolster)
 rounded_box('Armrest pivot cap',(x,.728,.23),(.112,.092,.105),.027,plastic)
# Visible seat belt clasp, nylon belt and small trim pieces.
rounded_box('Buckle',(.245,.626,-.15),(.072,.105,.12),.018,plastic,angle=.25)
rounded_box('Buckle release',(.245,.677,-.169),(.045,.023,.064),.007,red,angle=.25)
rounded_box('Seat belt webbing',(-.235,.623,-.12),(.054,.018,.26),.006,meshmat)
rounded_box('Belt tongue',(-.235,.631,-.235),(.061,.017,.069),.008,metal)

# Convert curves and bevel modifiers, merge per geometry into one reusable mesh.
bpy.ops.object.select_all(action='DESELECT')
for o in parts:o.select_set(True)
bpy.context.view_layer.objects.active=parts[0];bpy.ops.object.convert(target='MESH');bpy.ops.object.join();seat=bpy.context.object;seat.name='CoachSeat | premium upholstered transport seat';bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
# Weld only exact duplicates. Recalculate normals outward and retain smooth shading.
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT')
# Export before adding the verification floor and studio lights.
bpy.ops.export_scene.gltf(filepath=D+'/coach-seat-v3.glb',export_format='GLB',use_selection=True,export_materials='EXPORT',export_image_format='AUTO',export_yup=True,export_apply=True)
print('SEAT:',len(seat.data.vertices),'vertices',len(seat.data.polygons),'faces',os.path.getsize(D+'/coach-seat-v3.glb'),'bytes')
# Render the authored asset from the same rear-facing perspective as the bus,
# and a second angle from the front to check upholstery, seams and armrests.
scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=24;scene.cycles.use_denoising=False;scene.render.resolution_percentage=100;scene.render.resolution_x=720;scene.render.resolution_y=720
scene.world.color=(.19,.19,.19);scene.view_settings.view_transform='AgX'
floor=mat('Studio grey',(.115,.118,.119),.68);bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.005));bpy.context.object.data.materials.append(floor)
def aim(o,loc):o.rotation_euler=(Vector(loc)-o.location).to_track_quat('-Z','Y').to_euler()
def light(name,loc,power,size,col):
 d=bpy.data.lights.new(name,'AREA');d.energy=power;d.shape='DISK';d.size=size;d.color=col;o=bpy.data.objects.new(name,d);bpy.context.collection.objects.link(o);o.location=loc;aim(o,(0,0,1));return o
light('Main softbox',(2,-3,4),420,3.5,(1,.91,.80));light('Fill',(-2,2,2.8),530,3,(.82,.9,1));light('Rim',(1,2,3.2),400,2.5,(1,1,1))
c=bpy.data.cameras.new('Camera');co=bpy.data.objects.new('Camera',c);bpy.context.collection.objects.link(co);scene.camera=co;c.lens=64
for name,loc in [('rear',(2.8,-3.9,2.05)),('front',(-2.5,3.8,2.0))]:
 co.location=loc;aim(co,(0,0,.86));scene.render.filepath=D+'/'+name+'.png';bpy.ops.render.render(write_still=True)
