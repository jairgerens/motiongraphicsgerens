"""Ruta 1: el lápiz es el tronco, las virutas son las ramas, la mina es la estrella."""
from lib import *
out,scale,spp=args()
rng=np.random.default_rng(27)
reset(1080,1350,spp,scale); paper()
R=.40; TIP=np.array([1.80,1.55]); L=14.

# ---------- lápiz
def pencil_mat():
    m=M('lapiz'); d=m.attr('paint'); r=m.attr('rad'); ax=m.attr('ax'); th=m.attr('th')
    g=m.noise(m.xyz(m.math('MULTIPLY',th,2.2),m.math('MULTIPLY',ax,.35),0.),6,6,.6)
    wood=m.mix(m.ramp(g,.35,.68),srgb('#DDB384'),srgb('#B98450'))
    lead=m.mix(m.ramp(g,.3,.7),srgb('#C2281F'),srgb('#A81F18'))
    navy=srgb('#1D2E47')
    isl=m.ramp(r,.118,.112); isp=m.ramp(d,-.002,.002)
    c=m.mix(isl,wood,lead); c=m.mix(isp,c,navy)
    n=m.bump(m.noise(m.xyz(m.math('MULTIPLY',th,3.),m.math('MULTIPLY',ax,3.),0.),9,5),.25,.02)
    rough=m.math('SUBTRACT',.72,m.math('MULTIPLY',isp,.42))
    b=m.n('ShaderNodeBsdfPrincipled',{'Base Color':c,'Roughness':rough,'Normal':n,'Coat Weight':m.math('MULTIPLY',isp,.35),'Coat Roughness':.18})
    return m.surf(b.outputs[0])
nt,na=480,1500
th=np.linspace(0,2*np.pi,nt,endpoint=False); ax=np.concatenate([np.linspace(0,3.4,1100),np.linspace(3.42,L,na-1100)])
k=np.mod(th,np.pi/3)-np.pi/6; hexr=np.minimum(R*.93/np.cos(k),R*1.0)
cone=.022+ax*(R*1.02/1.95)+.004*np.sin(ax*9)
T,A=np.meshgrid(th,ax,indexing='ij'); H=np.repeat(hexr[:,None],na,1); C=np.repeat(cone[None],nt,0)
rad=np.minimum(H,C); rad[:,0]=.0
P=np.stack([TIP[0]+rad*np.sin(T),TIP[1]-A,R*.93+rad*np.cos(T)],-1)
# el lápiz descansa: la punta queda en el eje
grid('lapiz',P,{'paint':C-H,'rad':rad,'ax':A,'th':T},pencil_mat(),closed_u=True)

# ---------- virutas
def shaving_mat(seed):
    m=M('viruta'); v=m.attr('v'); u=m.attr('u'); e=m.attr('rim')
    g=m.noise(m.xyz(m.math('MULTIPLY',u,26.),m.math('MULTIPLY',v,1.3),seed*3.1),1.6,8,.68)
    g2=m.noise(m.xyz(m.math('MULTIPLY',u,90.),m.math('MULTIPLY',v,2.),seed*1.7),1.5,4,.6)
    c=m.mix(m.ramp(g,.32,.7),srgb('#EBC79C'),srgb('#C08B55'))
    c=m.mix(m.math('MULTIPLY',m.ramp(g2,.5,.72),.45),c,srgb('#A87342'))
    paint=m.ramp(e,-.004,.004); c=m.mix(paint,c,srgb('#1D2E47'))
    n=m.bump(m.math('ADD',g2,g),.5,.03)
    b=m.n('ShaderNodeBsdfPrincipled',{'Base Color':c,'Roughness':m.math('SUBTRACT',.7,m.math('MULTIPLY',paint,.35)),'Normal':n})
    tr=m.n('ShaderNodeBsdfTranslucent',{'Color':c})
    mx=m.n('ShaderNodeMixShader',{0:.42}); m.t.links.new(b.outputs[0],mx.inputs[1]); m.t.links.new(tr.outputs[0],mx.inputs[2])
    return m.surf(mx.outputs[0])

def smooth_noise(x,seed,f):
    r=np.random.default_rng(seed); return sum(r.uniform(.4,1)/(i+1)*np.sin(x*f*(i+1)*r.uniform(.8,1.2)+r.uniform(0,6.28)) for i in range(4))/1.6

def shaving(cx,cy,r0,r1,spread,rot,z0,lift,seed,psi=(-112,118),ruf=.10,scal=9,drape=True):
    """Cono aplanado de madera: ápice arriba, borde pintado y festoneado abajo."""
    nu,nv=700,110
    ps=np.radians(np.linspace(psi[0],psi[1],nu)); v=np.linspace(0,1,nv)
    PS,V=np.meshgrid(ps,v,indexing='ij'); U=(PS-ps[0])/(ps[-1]-ps[0])
    arc=np.radians(spread)*np.sin(PS)*(1+.05*smooth_noise(V*2,seed+5,1.5))
    s=(U+.018*smooth_noise(U*6.28,seed+9,1.7))*scal*np.pi+seed
    sc=np.abs(np.sin(s+.35*np.sin(U*9+seed)))            # arcos del canto hexagonal
    r1e=r1*(1+.05*sc+.055*smooth_noise(U*6.28,seed,1.3)-.10*np.clip((np.abs(U-.5)-.40)/.1,0,1)**2*3)
    RR=r0+(r1e-r0)*V
    # borde de pintura que ondula con cada cara del lápiz
    rim=(V-1)*(r1e-r0)+ .055+.10*(1-sc)*(1+.5*smooth_noise(U*12,seed+3,1.))+.012*smooth_noise(U*60,seed+1,1.)
    # rajaduras finas que nacen en el borde
    q=np.random.default_rng(seed+40)
    for _ in range(q.integers(2,4)):
        uc=q.uniform(.2,.8); dep=q.uniform(.12,.34); w=q.uniform(.0025,.005)
        cut=np.clip((V-(1-dep))/dep,0,1); arc=arc+np.sign(U-uc)*w*7*cut*np.exp(-np.abs(U-uc)/.03)
    phi=arc+math.radians(rot)
    x=RR*np.sin(phi); y=-RR*np.cos(phi)
    thick=(.10+.34*V**1.2)*r1*.36
    z=thick*np.cos(PS)+ruf*r1*V**1.8*(np.sin(U*scal*np.pi*1.0+seed*2)+.6*smooth_noise(U*6.28,seed+2,3.))*.5
    y+= -.05*r1*np.cos(PS)*V
    if drape:  # cae sobre el lápiz y toca el papel a los lados
        dx=np.abs(x+cx-TIP[0]); z+=.80*np.exp(-(dx/1.15)**2)
    z=z+z0+lift*V
    P=np.stack([x+cx,y+cy,z],-1)
    zmin=P[...,2].min(); 
    if zmin<.02: P[...,2]=np.where(P[...,2]<.25,.02+(P[...,2]-zmin)*(.23/(.25-zmin)),P[...,2])
    grid('viruta',P,{'u':U+seed,'v':V,'rim':rim},shaving_mat(seed),solid=.022)

tx,ty=TIP
#        cy     r0   r1   spread rot  z0  lift seed scal
tiers=[(-1.95,.30,1.50,40,  4, .66,.16, 3, 6),
       (-2.62,.30,2.05,41, -5, .46,.16,11, 8),
       (-3.50,.35,2.62,46,  4, .27,.17, 7,10),
       (-4.52,.40,3.15,48, -3, .06,.16,19,12)]
for dy,r0,r1,sp,rot,z0,lf,sd,sc in tiers:
    shaving(tx+rng.uniform(-.05,.05),ty+dy+.35,r0,r1,sp,rot,z0,lf,sd,scal=sc,ruf=.17,psi=(-112+rng.uniform(-6,10),118+rng.uniform(-8,8)))
# polvo de mina y astillas
m=M('polvo'); b=m.n('ShaderNodeBsdfPrincipled',{'Base Color':srgb('#A9231B'),'Roughness':.9}); red=m.surf(b.outputs[0])
m=M('astilla'); b=m.n('ShaderNodeBsdfPrincipled',{'Base Color':srgb('#CFA06C'),'Roughness':.8}); wd=m.surf(b.outputs[0])
for i in range(46):
    a=rng.uniform(0,6.28); d=abs(rng.normal(0,1.5)); x=tx+d*math.cos(a)*1.5; y=ty-6.3+d*math.sin(a)*.9
    s=rng.uniform(.012,.034)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=s,location=(x,y,s*.6)); o=bpy.context.object
    o.scale=(1,rng.uniform(.5,2.2),.6); o.rotation_euler=(0,0,rng.uniform(0,3)); o.data.materials.append(red if i%3==0 else wd)

light(sun_elev=30,sun_az=152,sun=3.6,soft=3.0,fill=.62)
# 12 cm de ancho de encuadre
D=60; camera((0,0,D),(0,0,0),36*D/12,up='Y',fstop=None)
render(out)
