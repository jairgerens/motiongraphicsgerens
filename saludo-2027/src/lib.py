"""Utilidades comunes de escena (Blender/Cycles). 1 unidad = 1 cm."""
import bpy, math, sys
import numpy as np

def srgb(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple((x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c)+(1,)

def reset(w,h,samples,scale):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'
    s.cycles.samples=samples; s.cycles.use_denoising=True; s.cycles.adaptive_threshold=.015
    s.render.resolution_x=w; s.render.resolution_y=h; s.render.resolution_percentage=scale
    s.view_settings.view_transform='AgX'; s.view_settings.look='None'
    s.render.image_settings.file_format='PNG'; s.render.image_settings.color_depth='16'
    s.cycles.max_bounces=8
    return s

class M:
    """Constructor corto de materiales con nodos."""
    def __init__(s,name):
        s.m=bpy.data.materials.new(name); s.m.use_nodes=True; s.t=s.m.node_tree
        s.t.nodes.clear(); s.out=s.n('ShaderNodeOutputMaterial')
    def n(s,typ,inp=None,**kw):
        x=s.t.nodes.new(typ)
        for k,v in kw.items(): setattr(x,k,v)
        for k,v in (inp or {}).items(): s.set(x,k,v)
        return x
    def set(s,x,k,v):
        i=x.inputs[k]
        if isinstance(v,bpy.types.NodeSocket): s.t.links.new(v,i)
        else: i.default_value=v
    def math(s,op,a,b=0.,c=None):
        x=s.n('ShaderNodeMath',operation=op); s.set(x,0,a); s.set(x,1,b)
        if c is not None: s.set(x,2,c)
        return x.outputs[0]
    def attr(s,name): return s.n('ShaderNodeAttribute',attribute_name=name).outputs['Fac']
    def mix(s,f,a,b,mode='MIX'):
        x=s.n('ShaderNodeMix',data_type='RGBA',blend_type=mode)
        s.set(x,0,f); s.set(x,6,a); s.set(x,7,b); return x.outputs[2]
    def noise(s,vec,scale,detail=4,rough=.55):
        x=s.n('ShaderNodeTexNoise'); s.set(x,'Vector',vec); s.set(x,'Scale',scale)
        s.set(x,'Detail',detail); s.set(x,'Roughness',rough); return x.outputs[0]
    def ramp(s,f,a,b):
        x=s.n('ShaderNodeMapRange',clamp=True); s.set(x,0,f); s.set(x,1,a); s.set(x,2,b); return x.outputs[0]
    def xyz(s,a,b,c):
        x=s.n('ShaderNodeCombineXYZ'); s.set(x,0,a); s.set(x,1,b); s.set(x,2,c); return x.outputs[0]
    def pos(s): return s.n('ShaderNodeTexCoord').outputs['Object']
    def bump(s,h,strength,dist):
        x=s.n('ShaderNodeBump'); s.set(x,'Height',h); s.set(x,'Strength',strength); s.set(x,'Distance',dist); return x.outputs[0]
    def surf(s,sh): s.t.links.new(sh,s.out.inputs[0]); return s.m

def grid(name,P,attrs,mat,closed_u=False,solid=0,smooth=True):
    """P: (nu,nv,3) -> malla."""
    nu,nv=P.shape[:2]; idx=np.arange(nu*nv).reshape(nu,nv)
    a=idx if not closed_u else np.vstack([idx,idx[:1]])
    f=np.stack([a[:-1,:-1],a[1:,:-1],a[1:,1:],a[:-1,1:]],-1).reshape(-1,4)
    me=bpy.data.meshes.new(name); me.from_pydata(P.reshape(-1,3).tolist(),[],f.tolist())
    for k,v in attrs.items():
        at=me.attributes.new(k,'FLOAT','POINT'); at.data.foreach_set('value',np.asarray(v,dtype=np.float32).ravel())
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o); me.materials.append(mat)
    if solid:
        md=o.modifiers.new('s','SOLIDIFY'); md.thickness=solid; md.offset=0
    return o

def paper(color='#EFEAE0',size=120,z=0.):
    m=M('papel'); p=m.pos()
    fine=m.noise(p,14,8,.7); fib=m.noise(p,3.2,6,.65); big=m.noise(p,.35,3)
    col=m.mix(m.ramp(big,.3,.7),srgb(color),srgb('#EAE4D9'))
    col=m.mix(m.math('MULTIPLY',m.ramp(fine,.58,.8),.18),col,srgb('#CFC6B6'))
    h=m.math('ADD',m.math('MULTIPLY',fine,.6),fib)
    b=m.n('ShaderNodeBsdfPrincipled',{'Base Color':col,'Roughness':.92,'Normal':m.bump(h,.55,.05)})
    m.surf(b.outputs[0])
    bpy.ops.mesh.primitive_plane_add(size=size,location=(0,0,z)); o=bpy.context.object; o.data.materials.append(m.m); return o

def light(sun_elev=32,sun_az=140,sun=3.2,soft=2.2,fill=.55,gobo=None):
    """Sol suave entrando por una ventana + rebote de la habitación."""
    s=bpy.context.scene; w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True
    bg=w.node_tree.nodes['Background']; bg.inputs[0].default_value=(.86,.92,1,1); bg.inputs[1].default_value=fill
    d=bpy.data.lights.new('sol','SUN'); d.energy=sun; d.angle=math.radians(soft); d.color=(1,.925,.82)
    o=bpy.data.objects.new('sol',d); s.collection.objects.link(o)
    e,a=math.radians(sun_elev),math.radians(sun_az)
    from mathutils import Vector
    D=Vector((math.cos(e)*math.cos(a),math.cos(e)*math.sin(a),math.sin(e)))
    o.rotation_euler=D.to_track_quat('Z','Y').to_euler()
    return D

def camera(loc,target,lens,fstop=None,focus=None,up='Y'):
    from mathutils import Vector
    c=bpy.data.cameras.new('c'); c.lens=lens; c.sensor_fit='HORIZONTAL'; c.sensor_width=36
    o=bpy.data.objects.new('c',c); s=bpy.context.scene; s.collection.objects.link(o); s.camera=o
    o.location=loc; o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z',up).to_euler()
    c.clip_end=1000
    if fstop:
        # escala: 1 u = 1 cm, así que el diámetro de apertura se corrige
        c.dof.use_dof=True; c.dof.aperture_fstop=fstop
        c.dof.focus_distance=focus or (Vector(target)-Vector(loc)).length
    return o

def render(path):
    bpy.context.scene.render.filepath=path; bpy.ops.render.render(write_still=True)

def args():
    a=sys.argv[1:]; return a[0],int(a[1]) if len(a)>1 else 50,int(a[2]) if len(a)>2 else 64
