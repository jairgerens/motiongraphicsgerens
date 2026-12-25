"""Ruta 3: una agenda sin estrenar envuelta como regalo. La cinta del lazo es la misma que marca la página."""
from lib import *
out,scale,spp=args()
reset(1080,1350,spp,scale); paper(size=400)
W,H,T=13.0,19.0,2.3      # ancho, alto, grosor
ROT=math.radians(-20); C=np.array([1.2,-1.6])
root=bpy.data.objects.new('root',None); bpy.context.collection.objects.link(root)
root.location=(C[0],C[1],0); root.rotation_euler=(0,0,ROT)

# ---- tapa: tela marino
m=M('tela'); p=m.pos()
wv=m.n('ShaderNodeTexWave',{'Vector':p,'Scale':9.,'Distortion':.6,'Detail':2.},bands_direction='X').outputs[1]
wh=m.n('ShaderNodeTexWave',{'Vector':p,'Scale':9.,'Distortion':.6,'Detail':2.},bands_direction='Y').outputs[1]
weave=m.math('MULTIPLY',wv,wh); n=m.noise(p,5,7,.7)
c=m.mix(m.ramp(n,.3,.72),srgb('#111C2E'),srgb('#1B2A42')); c=m.mix(m.math('MULTIPLY',weave,.25),c,srgb('#2C3E5A'))
b=m.n('ShaderNodeBsdfPrincipled',{'Base Color':c,'Roughness':.82,'Sheen Weight':.25,'Sheen Roughness':.4,'Normal':m.bump(m.math('ADD',weave,n),.5,.03)})
cloth=m.surf(b.outputs[0])
# ---- páginas
m=M('paginas'); p=m.pos(); sx=m.n('ShaderNodeSeparateXYZ'); m.set(sx,0,p)
ln=m.noise(m.xyz(m.math('MULTIPLY',sx.outputs[0],.05),m.math('MULTIPLY',sx.outputs[1],.05),m.math('MULTIPLY',sx.outputs[2],26.)),1.6,3,.7)
c=m.mix(m.ramp(ln,.36,.6),srgb('#CDBFA6'),srgb('#F6EFE1'))
b=m.n('ShaderNodeBsdfPrincipled',{'Base Color':c,'Roughness':.9,'Normal':m.bump(ln,.6,.03)}); pages=m.surf(b.outputs[0])

def rbox(w,h,t,z,mat,r,bev,x=0,y=0):
    """caja de esquinas redondeadas (r) con canto biselado"""
    pts=[]
    for cx,cy,a0 in ((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        for a in np.radians(np.linspace(a0,a0+90,14)): pts.append((cx+r*math.cos(a)+x,cy+r*math.sin(a)+y))
    n=len(pts); vs=[(a,b,z) for a,b in pts]+[(a,b,z+t) for a,b in pts]
    fs=[list(range(n))[::-1],list(range(n,2*n))]+[[i,(i+1)%n,(i+1)%n+n,i+n] for i in range(n)]
    me=bpy.data.meshes.new('b'); me.from_pydata(vs,[],fs); o=bpy.data.objects.new('b',me); bpy.context.collection.objects.link(o)
    me.materials.append(mat); md=o.modifiers.new('b','BEVEL'); md.width=bev; md.segments=4; md.limit_method='ANGLE'
    me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); md.harden_normals=True
    o.parent=root; return o
ct=.24
rbox(W,H,ct,.02,cloth,.7,.08); rbox(W,H,ct,T-ct,cloth,.7,.08)
rbox(W-.7,H-.6,T-2*ct,ct+.02,pages,.55,.02,x=.05)
# lomo
rbox(.55,H-.1,T-.04,.03,cloth,.22,.12,x=-W/2+.2)

# ---- cinta
m=M('cinta'); u=m.attr('u'); v=m.attr('v')
rib=m.n('ShaderNodeTexWave',{'Vector':m.xyz(u,0.,0.),'Scale':5.2,'Distortion':.25},bands_direction='X').outputs[1]
c=m.mix(m.math('MULTIPLY',rib,.4),srgb('#7E1712'),srgb('#9E241B'))
ed=m.ramp(m.math('ABSOLUTE',v),.90,.97); c=m.mix(ed,c,srgb('#6E130F'))
b=m.n('ShaderNodeBsdfPrincipled',{'Base Color':c,'Roughness':.55,'Sheen Weight':.3,'Normal':m.bump(rib,.4,.02)})
tr=m.n('ShaderNodeBsdfTranslucent',{'Color':c}); mx=m.n('ShaderNodeMixShader',{0:.16})
m.t.links.new(b.outputs[0],mx.inputs[1]); m.t.links.new(tr.outputs[0],mx.inputs[2]); red=m.surf(mx.outputs[0])

def catmull(pts,n):
    p=np.asarray(pts,float); q=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]); o=[]
    for i in range(1,len(q)-2):
        t=np.linspace(0,1,n,endpoint=False)[:,None]; a,b,c,d=q[i-1:i+3]
        o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t**2+(3*b-a-3*c+d)*t**3))
    return np.vstack(o+[p[-1:]])
def ribbon(ctrl,width,n=40,cup=.0,notch=False):
    """ctrl: x,y,z, wx,wy,wz (dirección del ancho), escala de ancho"""
    c=catmull(ctrl,n); P0=c[:,:3]; w=c[:,3:6]; T_=np.gradient(P0,axis=0); T_/=np.linalg.norm(T_,axis=1)[:,None]
    w=w-(w*T_).sum(1)[:,None]*T_; w/=np.linalg.norm(w,axis=1)[:,None]; N=np.cross(w,T_)
    L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(P0,axis=0),axis=1))])
    v=np.linspace(-1,1,25); W_=width/2*c[:,6]
    P=P0[:,None]+w[:,None]*(v[None,:,None]*W_[:,None,None])+N[:,None]*(cup*(1-v**2))[None,:,None]
    if notch:
        d=(1-np.abs(v))*width*.55; k=np.clip((L-(L[-1]-1.2))/1.2,0,1)
        P-=T_[:,None]*(d[None]*k[:,None])[...,None]
    o=grid('cinta',P,{'u':np.repeat(L[:,None],25,1),'v':np.repeat(v[None],len(L),0)},red,solid=.035); o.parent=root
bw=1.15; z=T+.06; by=1.6; X=.6
# banda: da la vuelta a la agenda, como en un regalo
pz=ct+(T-2*ct)*.62; e=H/2
ribbon([(X,e+.12,T*.5,1,0,0,1),(X,e+.08,T-.02,1,0,0,1),(X,e-.25,z,1,0,0,1),(X,by+3,z,1,0,0,1),(X,by,z,1,0,0,.8),(X,by-3,z,1,0,0,1),
        (X,-e+1.6,z,1,0,0,1),(X,-e+.2,z,1,0,0,1),(X,-e-.07,z-.10,1,0,0,1),(X,-e-.09,T*.5,1,0,0,1),(X,-e-.09,.08,1,0,0,1)],bw)
# separador: la misma cinta sale de entre las páginas y cae sobre el papel
B=3.7
ribbon([(B,-e+4,pz,1,0,0,1),(B,-e+1.2,pz,1,0,0,1),(B,-e+.1,pz,1,0,0,1),(B+.05,-e-.7,pz-.12,1,.02,0,1),(B+.18,-e-1.5,pz-.75,1,.08,.04,1),(B+.35,-e-2.2,.42,1,.12,.05,1),
        (B+.5,-e-3.2,.10,1,.10,0,1),(B+.45,-e-4.2,.30,1,-.05,-.04,1),(B+.2,-e-5.3,.07,1,-.12,0,1)],bw,notch=True)
# lazo
def loop(s,l,h,yaw,sk):
    c0,s0=math.cos(yaw),math.sin(yaw)
    raw=[(.0,0,.30,.55),(.9,0,.62,.72),(2.1,0,1.18*h,1),(3.2,0,1.42*h,1.05),(l,0,.92*h,1.05),(l-.35,0,.30,1.02),(2.3,0,.12,1),(1.0,0,.20,.75),(.0,0,.24,.55)]
    ct_=[]
    for i,(x,y,zz,w) in enumerate(raw):
        y=sk*math.sin(i/8*math.pi)
        xx=s*x; X_=xx*c0-y*s0; Y_=xx*s0+y*c0
        ct_.append((X+X_,by+Y_,z+zz,-s0*1.0,c0*1.0,.10*s*math.sin(i*.8),w))
    ribbon(ct_,bw,cup=.03)
loop(-1,4.05,1.0,math.radians(9),.12); loop(1,3.8,.93,math.radians(4),-.10)
# puntas
ribbon([(X,by,z+.26,.8,.5,0,.6),(X-.7,by-.9,z+.34,.85,-.5,.1,.85),(X-1.5,by-2.1,z+.10,.85,-.5,.0,1),(X-2.2,by-3.4,z+.30,.9,-.4,-.1,1),(X-2.75,by-4.7,z+.06,.92,-.36,0,1)],bw,notch=True)
ribbon([(X,by,z+.26,.8,-.5,0,.6),(X+.8,by-.8,z+.36,.8,.55,-.1,.85),(X+1.8,by-1.9,z+.10,.8,.55,.0,1),(X+2.7,by-2.9,z+.34,.75,.6,.1,1),(X+3.6,by-3.9,z+.06,.75,.62,0,1)],bw,notch=True)
# nudo
ribbon([(X,by+.62,z+.02,1,0,0,.72),(X,by+.60,z+.34,1,0,0,.74),(X,by+.30,z+.60,1,.04,0,.78),(X,by-.10,z+.64,1,.05,0,.80),(X,by-.48,z+.48,1,.02,0,.78),(X,by-.62,z+.06,1,0,0,.74)],bw,cup=.07)

light(sun_elev=34,sun_az=158,sun=3.6,soft=3.0,fill=.62)
camera((0,-50,60),(-.3,4.6,0),83,fstop=None,up='Y')
render(out)
