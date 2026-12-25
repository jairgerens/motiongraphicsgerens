"""El lápiz es el tronco, las virutas son las ramas, la mina roja es la estrella.
Medidas reales en cm: lápiz hexagonal de 7 mm entre caras, tajado a 23°, mina de 3 mm.
uso: lapiz.py salida.png [escala%] [muestras] [post|story] [recorte x0,x1,y0,y1 en fracción]"""
from lib import *
from scipy.ndimage import gaussian_filter, map_coordinates, maximum_filter
out,scale,spp=args(); FMT=sys.argv[4] if len(sys.argv)>4 else 'post'; CROP=sys.argv[5] if len(sys.argv)>5 else None
W,H_=(1080,1350) if FMT=='post' else (1080,1920)
sc=reset(W,H_,spp,scale); paper()
PX=90.                                             # px por cm
TIPPX={'post':(785,494),'story':(785,716)}[FMT]     # la punta queda justo bajo el punto final del titular
TX,TY=(TIPPX[0]-W/2)/PX,(H_/2-TIPPX[1])/PX
AP=.35; TAN=math.tan(math.radians(11.6)); LEAD=.150; L=17.

def hexr(t):                                       # hexágono de aristas redondeadas; una cara mira arriba
    s=sum(np.maximum(np.cos(t-i*np.pi/3),0)**26 for i in range(6)); return AP/s**(1/26)
def wob(x,seed,f=1.,n=5):
    r=np.random.default_rng(seed); return sum(r.uniform(.5,1)/(i+1)**.8*np.sin(x*f*(i+1)*r.uniform(.85,1.15)+r.uniform(0,6.28)) for i in range(n))/1.7

# ------------------------------------------------------------------ lápiz
NAVY='#17263E'
def pencil_mat():
    m=M('lapiz'); d=m.attr('paint'); r=m.attr('rad'); ax=m.attr('ax'); cx=m.attr('cx'); sx=m.attr('sx')
    vec=lambda a,b:m.xyz(m.math('MULTIPLY',cx,a),m.math('MULTIPLY',ax,b),m.math('MULTIPLY',sx,a))
    # madera: veta larga a lo largo del lápiz, poros finos y rayas de la cuchilla
    g=m.noise(vec(9.,.55),1.4,7,.62); pores=m.noise(vec(42.,1.6),1.,4,.6); knife=m.noise(vec(1.2,34.),1.,3,.6)
    wood=m.mix(m.ramp(g,.34,.70),srgb('#E8C294'),srgb('#C08A50'))
    wood=m.mix(m.math('MULTIPLY',m.ramp(pores,.56,.74),.5),wood,srgb('#9A6A3C'))
    # el polvo de la mina tiñe apenas la madera contigua
    stain=m.math('MULTIPLY',m.ramp(m.math('ADD',r,m.math('MULTIPLY',m.math('SUBTRACT',g,.5),.10)),.205,.150),.42)
    wood=m.mix(stain,wood,srgb('#C0563F'))
    # mina: cera pigmentada, con facetas y estrías del tajado
    lg=m.noise(vec(20.,3.),1.,6,.7); ls=m.noise(vec(5.,60.),1.,4,.65)
    lead=m.mix(m.ramp(lg,.32,.70),srgb('#A81C14'),srgb('#7C110D')); lead=m.mix(m.math('MULTIPLY',m.ramp(ls,.55,.75),.22),lead,srgb('#C23A2A'))
    isl=m.ramp(m.math('ADD',r,m.math('MULTIPLY',m.math('SUBTRACT',pores,.5),.012)),LEAD+.0018,LEAD-.0018)
    # laca: imprimación crema de un pelo entre la madera y el marino
    dj=m.math('ADD',d,m.math('MULTIPLY',m.math('SUBTRACT',pores,.5),.003))
    prim=m.ramp(dj,-.0006,.0006); pnt=m.ramp(dj,.0016,.0030)
    c=m.mix(isl,wood,lead); c=m.mix(prim,c,srgb('#EFE6D2')); c=m.mix(pnt,c,srgb(NAVY))
    ding=m.noise(vec(3.,2.),1.,5,.6)
    h=m.math('ADD',m.math('MULTIPLY',pores,.5),m.math('MULTIPLY',knife,.6)); h=m.mix(isl,h,ls); h=m.mix(pnt,h,m.math('MULTIPLY',ding,.35))
    ro=m.mix(isl,(.74,)*3+(1,),(.46,)*3+(1,)); ro=m.mix(pnt,ro,m.math('ADD',.30,m.math('MULTIPLY',ding,.16)))
    b=m.n('ShaderNodeBsdfPrincipled',{'Base Color':c,'Roughness':ro,'Normal':m.bump(h,.35,.016),'Specular IOR Level':m.math('SUBTRACT',.5,m.math('MULTIPLY',pnt,.28)),'Coat Weight':m.math('MULTIPLY',pnt,.10),'Coat Roughness':.12})
    return m.surf(b.outputs[0])
nt=720; th=np.linspace(0,2*np.pi,nt,endpoint=False)
ax=np.concatenate([np.linspace(0,.09,70,endpoint=False),np.linspace(.09,2.3,1100),np.linspace(2.32,L,60)]); T,A=np.meshgrid(th,ax,indexing='ij')
Hx=np.repeat(hexr(th)[:,None],len(ax),1)
cone=TAN*np.sqrt(A*(A+.085))                         # punta fina, apenas gastada: nunca una línea recta
cone=cone*(1+.012*wob(T,3,2.)*np.clip(A/.4,0,1)+.05*wob(T,8,1.)*np.exp(-A/.10))
ragged=.0028*wob(T,5,7.)+.0008*wob(T,6,31.)
rad=np.minimum(cone,Hx); rad[:,0]=0
P=np.stack([TX+rad*np.sin(T),TY-A,AP+rad*np.cos(T)],-1)
grid('lapiz',P,{'paint':cone-Hx+ragged,'rad':np.where(cone<Hx,cone,1.),'ax':A,'cx':np.cos(T),'sx':np.sin(T)},pencil_mat(),closed_u=True)

# ------------------------------------------------------------------ virutas
def shaving_mat(seed):
    m=M('viruta'); v=m.attr('sl'); u=m.attr('ang'); d=m.attr('hem'); k=m.attr('crack')
    s=seed*3.7
    g=m.noise(m.xyz(m.math('MULTIPLY',u,9.),m.math('MULTIPLY',v,.45),s),1.5,8,.66)
    pores=m.noise(m.xyz(m.math('MULTIPLY',u,60.),m.math('MULTIPLY',v,1.5),s),1.4,4,.6)
    big=m.noise(m.xyz(m.math('MULTIPLY',u,1.8),m.math('MULTIPLY',v,.5),s+9),1.3,3)
    chat=m.noise(m.xyz(m.math('MULTIPLY',u,1.5),m.math('MULTIPLY',v,19.),s),1.,3,.55)      # marcas de la cuchilla
    c=m.mix(m.ramp(g,.33,.70),srgb('#ECC99A'),srgb('#C48D53')); c=m.mix(m.math('MULTIPLY',m.ramp(big,.38,.68),.38),c,srgb('#CF9860'))
    c=m.mix(m.math('MULTIPLY',m.ramp(pores,.56,.75),.42),c,srgb('#A3733F'))
    dj=m.math('ADD',d,m.math('MULTIPLY',m.math('SUBTRACT',pores,.5),.012))
    prim=m.ramp(dj,.097,.094); pnt=m.ramp(dj,.087,.084)
    c=m.mix(prim,c,srgb('#EFE6D2')); c=m.mix(pnt,c,srgb(NAVY))
    n=m.bump(m.math('ADD',m.math('MULTIPLY',pores,.6),m.math('MULTIPLY',chat,.5)),m.math('SUBTRACT',.40,m.math('MULTIPLY',pnt,.34)),.02)
    b=m.n('ShaderNodeBsdfPrincipled',{'Base Color':c,'Roughness':m.math('SUBTRACT',.72,m.math('MULTIPLY',pnt,.20)),'Specular IOR Level':m.math('SUBTRACT',.5,m.math('MULTIPLY',pnt,.36)),'Normal':n})
    tr=m.n('ShaderNodeBsdfTranslucent',{'Color':c}); mx=m.n('ShaderNodeMixShader',{0:m.math('SUBTRACT',.36,m.math('MULTIPLY',pnt,.32))})
    m.t.links.new(b.outputs[0],mx.inputs[1]); m.t.links.new(tr.outputs[0],mx.inputs[2])
    tp=m.n('ShaderNodeBsdfTransparent'); mc=m.n('ShaderNodeMixShader',{0:m.math('GREATER_THAN',k,0.)})
    m.t.links.new(mx.outputs[0],mc.inputs[1]); m.t.links.new(tp.outputs[0],mc.inputs[2]); return m.surf(mc.outputs[0])

# mapa de alturas: cada viruta se apoya de verdad sobre lo que ya está en la mesa
q=.02; X0,Y0=TX-4,TY-11; HM=np.zeros((600,400))
gy,gx=np.mgrid[0:600,0:400]; dx=np.abs(X0+gx*q-TX); HM=np.where((dx<.40)&(Y0+gy*q<TY-1.6),AP+np.sqrt(np.maximum(.40**2-dx**2,0))*.88,0.)
def sample(x,y): return map_coordinates(HM,[(y-Y0)/q,(x-X0)/q],order=1,mode='nearest')
def deposit(P):
    global HM
    iy=np.clip(((P[...,1]-Y0)/q).round().astype(int),0,599).ravel(); ix=np.clip(((P[...,0]-X0)/q).round().astype(int),0,399).ravel()
    np.maximum.at(HM,(iy,ix),P[...,2].ravel()+.012)

def shaving(yc,S,Phi,n,seed,a=(-97,97),rot=0.,curl=(0.,0.),ruf=.09,air=.05,amp=.15,cracks=2,sx=0.):
    """Viruta: superficie reglada entre el cuello (que abraza el lápiz) y el borde lacado.
    S: largo desde el ápice; Phi: semiapertura; n: caras del hexágono que recorre; curl: rizo de cada extremo"""
    nu,nv=900,130; ps=np.radians(np.linspace(a[0],a[1],nu)); v=np.linspace(0,1,nv); PS,V_=np.meshgrid(ps,v,indexing='ij')
    U=np.repeat(np.linspace(0,1,nu)[:,None],nv,1); Ph=math.radians(Phi); r=np.random.default_rng(seed)
    rho=.455; ya=yc+rho/math.tan(Ph)                                            # ápice virtual
    # borde: cada cara del lápiz deja una onda; la arista llega más lejos que el centro de la cara
    ph=(U*n+.10*wob(U*6.28,seed+1,1.)+r.uniform(0,1)); w=np.abs(((ph%1)-.5)*2)            # 0 centro de cara, 1 arista
    arist=np.sqrt(np.maximum(1-w,0)**2+.035)-np.sqrt(.035); lobe=1-arist/(np.sqrt(1.035)-np.sqrt(.035))
    ang=Ph*np.sin(np.clip(PS,-np.pi/2,np.pi/2))+(np.abs(PS)>np.pi/2)*0
    Sh=S*(1+.030*wob(U*6.28,seed+2,1.))+amp*(lobe-.55)*(1+.35*wob(U*6.28,seed+3,1.6))+.006*wob(U*150,seed+4,1.)
    ia,ib=rho*np.sin(PS),0.                                                      # cuello
    ox,oy=Sh*np.sin(ang),ya-Sh*np.cos(ang)
    e=V_; inner_y=yc-.20*np.clip(np.cos(PS),0,1)**1.3-.035*wob(U*6.28,seed+6,2.)
    x=ia*(1-e)+ox*e; y=inner_y*(1-e)+oy*e
    xr=x*math.cos(math.radians(rot))-(y-yc)*math.sin(math.radians(rot)); y=yc+x*math.sin(math.radians(rot))+(y-yc)*math.cos(math.radians(rot)); x=xr+TX+sx
    zi=AP+rho*np.cos(PS); zo=.06+.80*np.clip(np.cos(PS),0,1)**.8
    z=zi*(1-e)+zo*e
    # la madera delgada se ondula hacia el borde siguiendo las caras
    z+=ruf*e**1.6*(.45*np.cos(2*np.pi*ph)+1.0*wob(U*6.28,seed+7,2.6))
    # extremos: se despegan y se enrollan sobre sí mismos
    for side,cu in ((U,curl[0]),(1-U,curl[1])):
        t=np.clip(1-side/.17,0,1); z+=abs(cu)*(.55*t**1.6)*(.35+.65*e); x+=(1 if side is U else -1)*cu*.42*t**2.4*(.3+.7*e)
    base=np.maximum(sample(x,y),0.)+.02
    lift=np.maximum(base-z,0); lift=gaussian_filter(maximum_filter(lift,(61,31),mode='nearest'),(38,16),mode='nearest'); z=z+lift; z=np.maximum(z,base)
    P=np.stack([x,y,z],-1); hem=(1-V_)*np.linalg.norm(P[:,-1:]-P[:,:1],axis=-1)
    kr=np.full_like(U,-1.)
    for i in range(cracks):                                                      # rajaduras a favor de la veta
        uc=r.uniform(.12,.88); ln=r.uniform(.18,.42); wd=r.uniform(.0016,.0034)
        kr=np.maximum(kr,wd*np.clip((V_-(1-ln))/ln,0,1)-np.abs(U-uc-.004*np.sin(V_*9+i))-1e-5)
    arc=ang/Ph if abs(a[1]-a[0])>150 else U*2
    grid('viruta',P,{'ang':arc*Ph*1.5+seed,'sl':V_*S,'hem':hem,'crack':kr},shaving_mat(seed),solid=.016); deposit(P)

B=TY
# de abajo hacia arriba, como se arma sobre la mesa. Cada piso: una viruta grande y, encima, un pedazo suelto que rompe la simetría
shaving(B-4.62,3.62,45,11, 5,rot=-1.5,curl=(.16,.08),ruf=.17,amp=.20,cracks=3)
shaving(B-4.36,3.20,42, 3,21,a=(24,92),rot=4,curl=(.12,.06),ruf=.03,amp=.17,cracks=0)
shaving(B-3.62,3.02,45, 9,13,rot=3.5,curl=(.08,.20),ruf=.16,amp=.19,cracks=2)
shaving(B-2.78,2.42,44, 7, 8,rot=-4,curl=(.18,.06),ruf=.14,amp=.18,cracks=2)
shaving(B-2.10,1.74,42, 5,17,rot=2.5,curl=(.05,.15),ruf=.10,amp=.16,cracks=1)

# ------------------------------------------------------------------ migas: pocas y cerca, donde caen al tajar
rng=np.random.default_rng(4)
def mat(col):
    m=M('miga'); b=m.n('ShaderNodeBsdfPrincipled',{'Base Color':srgb(col),'Roughness':.85}); return m.surf(b.outputs[0])
mw,mr,mn=mat('#D2A673'),mat('#A02018'),mat(NAVY)
for i in range(13):
    x=TX+rng.choice([-1,1])*(.62+abs(rng.normal(0,.42))); y=B-8.35-abs(rng.normal(0,.32)); s=rng.uniform(.014,.032)
    if abs(x-TX)<.5: continue
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=s,location=(x,y,s*.4)); o=bpy.context.object
    o.scale=(rng.uniform(1,3.2),rng.uniform(.4,1),.35); o.rotation_euler=(0,0,rng.uniform(0,3)); o.data.materials.append(mr if i%5==0 else mn if i%7==0 else mw)

light(sun_elev=31,sun_az=152,sun=3.6,soft=2.6,fill=.60)
# una ventana de verdad para que la laca tenga qué reflejar
d=bpy.data.lights.new('ventana','AREA'); d.shape='RECTANGLE'; d.size=26; d.size_y=40; d.energy=26000; d.color=(1,.97,.92)
o=bpy.data.objects.new('ventana',d); sc.collection.objects.link(o); o.location=(-46,24,44)
from mathutils import Vector
o.rotation_euler=(Vector((-46,24,44))-Vector((TX,-2,0))).to_track_quat('Z','Y').to_euler()
D=60; camera((0,0,D),(0,0,0),36*D/(W/PX),up='Y')
if CROP:
    sc.render.use_border=sc.render.use_crop_to_border=True
    sc.render.border_min_x,sc.render.border_max_x,a0,a1=[float(v) for v in CROP.split(',')]; sc.render.border_min_y,sc.render.border_max_y=1-a1,1-a0
render(out)
