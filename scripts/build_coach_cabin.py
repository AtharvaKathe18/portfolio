"""Original coach interior. All measurements use the bus scene's local axes."""
import bpy, math, os
from mathutils import Vector
from pathlib import Path
D=Path(os.environ.get('COACH_ASSET_DIR','/tmp/xi-seat'))
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def xyz(x,y,z):return (x,-z,y)
def mat(name,c,rough=.75,metal=0,emission=None):
 m=bpy.data.materials.new(name);m.use_nodes=True;m.diffuse_color=(*c,1);p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal;p.inputs['Specular IOR Level'].default_value=.22 if not metal else .5
 if emission:p.inputs['Emission Color'].default_value=(*c,1);p.inputs['Emission Strength'].default_value=emission
 return m
ivory=mat('Warm ivory moulded ceiling',(.51,.47,.39),.79)
sand=mat('Luggage bin satin taupe',(.28,.24,.19),.72)
dark=mat('Warm anthracite moulded trim',(.057,.049,.042),.78)
wall=mat('Textured lower trim',(.13,.107,.087),.86)
rubber=mat('Transit rubber floor',(.037,.034,.03),.96)
carpet=mat('Woven dark aisle carpet',(.075,.063,.05),.98)
rail=mat('Anodised champagne rail',(.25,.20,.145),.51,.55)
gasket=mat('EPDM window gasket',(.013,.012,.011),.91)
light=mat('Warm diffused light strip',(.92,.67,.39),.8,emission=1.2)
maplight=mat('Reading lamp diffuser',(.94,.82,.63),.8,emission=.8)
latch=mat('Small black ABS handle',(.022,.02,.019),.74)
def box(name,pos,size,ma,rad=.015):
 bpy.ops.mesh.primitive_cube_add(size=1,location=xyz(*pos));o=bpy.context.object;o.name=name;o.dimensions=(size[0],size[2],size[1]);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(ma)
 if rad:
  b=o.modifiers.new('Moulded corner','BEVEL');b.width=rad;b.segments=3;b.limit_method='ANGLE';w=o.modifiers.new('Weighted face normals','WEIGHTED_NORMAL')
 for p in o.data.polygons:p.use_smooth=True
 return o
def profile(name,section,z0,z1,ma,closed=False):
 # Continuous extrusion with smoothed profile. Separate geometry is used at trim boundaries.
 v=[xyz(x,y,z) for z in [z0,z1] for x,y in section];n=len(section)
 f=[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n if closed else n-1)]
 if closed:f.extend([tuple(range(n-1,-1,-1)),tuple(range(n,n*2))])
 me=bpy.data.meshes.new(name);me.from_pydata(v,[],f);me.update();ob=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(ob);me.materials.append(ma)
 for p in me.polygons:p.use_smooth=True
 return ob
# Real coach: slightly vaulted roof, accent cove in the shoulder rather than suspended bars.
roof=[(-2.49,2.29),(-2.40,2.43),(-2.2,2.53),(-1.9,2.58),(-1.5,2.61),(-1.0,2.635),(-.5,2.65),(0,2.655),(.5,2.65),(1.0,2.635),(1.5,2.61),(1.9,2.58),(2.2,2.53),(2.4,2.43),(2.49,2.29)]
profile('Full-width vaulted roof liner',roof,-9.48,7.48,ivory)
box('Rubber subfloor',(0,-.042,-1),(4.99,.08,16.99),rubber,.008)
box('Recessed central textile runner',(0,.004,-1),(1.43,.013,16.9),carpet,.004)
for side in [-1,1]:
 box('Aisle carpet binding',(side*.716,.014,-1),(.018,.008,16.8),rail,.002)
 # continuous roof trim and cove: actual recessed, flush LED panel
 profile('Overhead soffit',[(side*1.27,2.57),(side*1.37,2.48),(side*1.49,2.44),(side*1.66,2.44),(side*1.79,2.50),(side*1.82,2.59)],-9.42,7.43,dark)
 box('Indirect warm cove',(side*1.41,2.474,-1),(.034,.018,16.78),light,.006)
 # shoulder trim continuity
 profile('Window header',[(side*2.47,2.43),(side*2.35,2.43),(side*2.29,2.35),(side*2.29,2.19),(side*2.48,2.19)],-9.42,7.45,dark,True)
 z0=-7.07 if side==1 else -9.45
 profile('Curved lower sidewall',[(side*2.49,.02),(side*2.31,.02),(side*2.29,.18),(side*2.30,.58),(side*2.25,.71),(side*2.26,.80),(side*2.47,.84)],z0,7.45,wall,True)
 box('Window sill',(side*2.33,.8,(z0+7.45)/2),(.20,.076,7.45-z0),dark,.024)
 for i in range(8):
  if side==1 and i==7:continue
  z=5.90-i*1.83
  # Skin of the overhead luggage door softly rolls into passenger ceiling.
  p=[(side*2.44,2.47),(side*2.34,2.55),(side*1.66,2.56),(side*1.52,2.48),(side*1.48,2.38),(side*1.49,2.25),(side*1.57,2.17),(side*1.73,2.145),(side*2.38,2.145),(side*2.45,2.23)]
  profile('Moulded luggage bin',p,z-.87,z+.87,sand,True)
  box('Flush luggage latch',(side*1.51,2.31,z),(.035,.063,.19),latch,.013)
  box('Passenger service panel',(side*1.94,2.127,z),(.54,.055,.69),dark,.030)
  for d in [-.18,.18]:
   box('Small flush reading lamp',(side*1.82,2.094,z+d),(.092,.013,.09),maplight,.015)
   box('Air outlet',(side*2.04,2.093,z+d),(.076,.015,.09),latch,.018)
  # window: moulded posts split the glazing into realistic coach-size panes
  box('Window structural mullion',(side*2.43,1.50,z+.88),(.19,1.42,.17),dark,.045)
  box('Window rubber edge',(side*2.35,1.50,z+.798),(.034,1.37,.045),gasket,.013)
  box('Window rubber edge',(side*2.35,1.50,z-.798),(.034,1.37,.045),gasket,.013)
  box('Window lower gasket',(side*2.35,.847,z),(.038,.038,1.61),gasket,.010)
  box('Window upper gasket',(side*2.35,2.158,z),(.038,.038,1.61),gasket,.010)
  # small folded curtain along each post, not a fake background panel
  for du in range(5):
   box('Folded curtain pleat',(side*(2.30-.012*(du%2)),1.49,z+.685+du*.026),(.060,1.31,.039),wall,.019)
# central air-conditioning grilles, integrated in roof rather than bright hanging panels
for z in [5.8,2.15,-1.50,-5.15,-8.7]:
 box('Ceiling ventilation surround',(0,2.61,z),(.54,.045,.46),sand,.04)
 for i in range(8):box('Ventilation louvre',(0,2.583,z-.16+i*.045),(.42,.018,.018),dark,.004)
# end walls, shaped as moulded panels to avoid conspicuous stone texture
for z in [-9.51,7.52]:
 box('End bulkhead',(0,1.32,z),(4.98,2.66,.15),dark,.055)
 box('End bulkhead inset',(0,1.25,z+(.088 if z<0 else -.088)),(4.65,2.17,.035),wall,.065)
# Join per-material geometry to minimize browser draw calls.
bpy.ops.object.select_all(action='SELECT');bpy.context.view_layer.objects.active=list(bpy.context.selected_objects)[0];bpy.ops.object.convert(target='MESH');bpy.ops.object.join();ob=bpy.context.object;ob.name='Coach cabin | moulded interior and physical fixtures'
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT')
# roof and all surfaces visible from interior: glTF double-sided defaults.
bpy.ops.export_scene.gltf(filepath=str(D/'coach-cabin-v1.glb'),export_format='GLB',use_selection=True,export_apply=True,export_yup=True)
print('CABIN',len(ob.data.vertices),len(ob.data.polygons),os.path.getsize(D/'coach-cabin-v1.glb'))
