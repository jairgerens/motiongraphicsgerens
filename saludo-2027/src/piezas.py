"""Piezas compartidas: madera, laca y mina con el mismo material; lápiz completo; sol y ventana."""
from lib import *
from scipy.interpolate import PchipInterpolator, CubicSpline
from scipy.ndimage import gaussian_filter
NAVY='#17263E'; GRAFITO=('#3B3C41','#212226','#85878D','#8A7B6C')
def hexr(t,ap,giro=0.):                              # hexágono de aristas redondeadas
    s=sum(np.maximum(np.cos(t-giro-i*np.pi/3),0)**26 for i in range(6)); return ap/s**(1/26)
def wob(x,seed,f=1.,n=5):
    r=np.random.default_rng(seed); return sum(r.uniform(.5,1)/(i+1)**.8*np.sin(x*f*(i+1)*r.uniform(.85,1.15)+r.uniform(0,6.28)) for i in range(n))/1.7
def lobe(ph):                                        # onda que deja cada cara del hexágono: 0 centro de cara, 1 arista
    w=np.abs((ph%1)-.5)*2; return 1-(np.sqrt((1-w)**2+.05)-.05**.5)/(1.05**.5-.05**.5)

def madera(LEAD,trans=.34,hem=.086):
    """Atributos: ang (arco, cm), sl (largo de veta, cm), hem (cm hasta el borde lacado), rad (radio del cono; >1 fuera de él), crack"""
    m=M('madera'); u,v,d,r,k=[m.attr(x) for x in('ang','sl','hem','rad','crack')]; X=lambda a,b,s=0.:m.xyz(m.math('MULTIPLY',u,a),m.math('MULTIPLY',v,b),s)
    g=m.noise(X(9.,.45),1.5,8,.66); por=m.noise(X(60.,1.5),1.4,4,.6); big=m.noise(X(1.8,.5,9.),1.3,3); chat=m.noise(X(1.5,19.),1.,3,.55)
    c=m.mix(m.ramp(g,.33,.70),srgb('#ECC99A'),srgb('#C48D53')); c=m.mix(m.math('MULTIPLY',m.ramp(big,.38,.68),.34),c,srgb('#CF9860'))
    c=m.mix(m.math('MULTIPLY',m.ramp(por,.56,.75),.42),c,srgb('#A3733F'))
    c=m.mix(m.math('MULTIPLY',m.ramp(m.math('ADD',r,m.math('MULTIPLY',m.math('SUBTRACT',g,.5),.10)),LEAD+.055,LEAD),.42),c,srgb(GRAFITO[3]))
    lg=m.noise(X(30.,3.),1.,6,.7); ls=m.noise(X(5.,60.),1.,4,.65)
    lead=m.mix(m.ramp(lg,.32,.70),srgb(GRAFITO[0]),srgb(GRAFITO[1])); lead=m.mix(m.math('MULTIPLY',m.ramp(ls,.55,.75),.22),lead,srgb(GRAFITO[2]))
    isl=m.ramp(m.math('ADD',r,m.math('MULTIPLY',m.math('SUBTRACT',por,.5),.012)),LEAD+.0018,LEAD-.0018); c=m.mix(isl,c,lead)
    dj=m.math('ADD',d,m.math('MULTIPLY',m.math('SUBTRACT',por,.5),.010)); prim=m.ramp(dj,hem+.011,hem+.008); pnt=m.ramp(dj,hem+.001,hem-.002)
    c=m.mix(prim,c,srgb('#EFE6D2')); c=m.mix(pnt,c,srgb(NAVY))
    h=m.math('ADD',m.math('MULTIPLY',por,.6),m.math('MULTIPLY',chat,.5)); h=m.mix(isl,h,ls)
    ro=m.mix(isl,(.74,)*3+(1,),(.36,)*3+(1,)); ro=m.mix(pnt,ro,(.42,)*3+(1,))
    b=m.n('ShaderNodeBsdfPrincipled',{'Base Color':c,'Roughness':ro,'Specular IOR Level':m.math('SUBTRACT',.5,m.math('MULTIPLY',pnt,.32)),'Normal':m.bump(h,m.math('SUBTRACT',.40,m.math('MULTIPLY',pnt,.32)),.018)})
    if not trans: return m.surf(b.outputs[0])
    op=m.math('MAXIMUM',isl,pnt); tr=m.n('ShaderNodeBsdfTranslucent',{'Color':c}); mx=m.n('ShaderNodeMixShader',{0:m.math('MULTIPLY',m.math('SUBTRACT',1.,op),trans)})
    m.t.links.new(b.outputs[0],mx.inputs[1]); m.t.links.new(tr.outputs[0],mx.inputs[2])
    tp=m.n('ShaderNodeBsdfTransparent'); mc=m.n('ShaderNodeMixShader',{0:m.math('GREATER_THAN',k,0.)})
    m.t.links.new(mx.outputs[0],mc.inputs[1]); m.t.links.new(tp.outputs[0],mc.inputs[2]); return m.surf(mc.outputs[0])

def lapiz(largo,ap=.35,tan=math.tan(math.radians(11.6)),lead=.15,giro=0.,seed=3):
    """Lápiz completo a lo largo de -Y, con la punta en el origen."""
    nt=720; th=np.linspace(0,2*np.pi,nt,endpoint=False); H=hexr(th,ap,giro); cut=(-.085+np.sqrt(.085**2+4*(H/tan)**2))/2; fin=cut.max()+.05
    ax=np.concatenate([np.linspace(0,.09,60,endpoint=False),np.linspace(.09,fin,800),np.linspace(fin+.02,largo-.03,60)]); T,A=np.meshgrid(th,ax,indexing='ij')
    cone=tan*np.sqrt(A*(A+.085))*(1+.012*wob(T,seed,2.)*np.clip(A/.4,0,1)); Hx=np.repeat(H[:,None],len(ax),1); rad=np.minimum(cone,Hx); rad[:,0]=0
    P=np.stack([rad*np.sin(T),-A,rad*np.cos(T)],-1); hem=(cut[:,None]-A)+.012*wob(T,seed+2,7.)
    o=grid('lapiz',P,{'ang':T*ap,'sl':A,'hem':hem+.0,'rad':np.where(cone<Hx,cone,1.),'crack':T*0-1},madera(lead,0,0.),closed_u=True)
    # culata: laca redondeada, como sale de fábrica
    e=np.linspace(0,1,24); E=np.meshgrid(th,e,indexing='ij')[1]; rr=np.repeat(H[:,None],24,1)*np.where(E<.3,1-.10*(1-np.sqrt(np.maximum(1-(E/.3)**2,0))),.90*(1-(E-.3)/.7))
    yy=-largo+.03-.05*np.minimum(E/.3,1)
    c=grid('culata',np.stack([rr*np.sin(T[:,:24]),yy,rr*np.cos(T[:,:24])],-1),{'ang':E,'sl':E,'hem':E*0-1,'rad':E*0+1,'crack':E*0-1},madera(lead,0,0.),closed_u=True); c.parent=o
    return o

def viruta(T=4.66,LEAD=.185,TAN=math.tan(math.radians(13)),nu=5200,nv=150):
    """Una sola viruta: la vuelta 0–1 es la punta maciza y desde t=1 la misma madera sigue como tira en espiral.
    Punta en el origen, eje hacia -Y. Devuelve puntos y atributos para madera()."""
    alow=PchipInterpolator([0,.5,1,1.5,2,2.5,3,3.5,4,4.5,5],[1.72,2.06,2.50,3.12,3.84,4.62,5.42,6.24,7.08,7.90,8.65])
    Rp=PchipInterpolator([1.3,1.5,1.7,2.06,3.12,4.62,6.24,7.90,9.6],[.3096,.3559,.4022,.50,1.02,1.56,2.03,2.38,2.55])
    R=lambda a:np.where(a<1.5,TAN*np.sqrt(np.maximum(a,0)*(np.maximum(a,0)+.085)),Rp(np.maximum(a,1.5)))
    sq=lambda a:PchipInterpolator([0,1.8,3.7,9.6],[1,.95,.74,.55])(a); tuck=PchipInterpolator([1,1.5,2.5,3.5,4.5,5],[.20,.26,.24,.14,.02,-.05])
    t=np.linspace(0,T,nu); v=np.linspace(0,1,nv); t_,v_=np.meshgrid(t,v,indexing='ij'); ph=2*np.pi*t+np.pi
    lob=np.cumsum(np.interp(t,[0,1,2,3,4,5],[6,7,8.5,10,11,12]))*(t[1]-t[0])+.15*wob(t,4,2.)
    amp=np.interp(t,[0,.9,1.5,5],[.24,.19,.18,.21])*(1+.25*wob(t,5,3.))
    lo=alow(t)+amp*(lobe(lob)-.45)+.05*wob(t,6,1.7)*np.clip(t-1,0,1); base=R(alow(t))
    up=np.where(t<1,0.,alow(np.maximum(t-1,0))-tuck(np.maximum(t,1)))
    end=np.clip((t-(T-.26))/.26,0,1); up=up+(lo-up)*.50*end**2.4                          # la cola se afina y se suelta
    rup=np.where(t<1,0.,R(up)*np.interp(t,[1,1.4,2.5,5],[1,.74,.70,.72])); a=up[:,None]*(1-v_)+lo[:,None]*v_
    r=np.where(t_<1,R(a),rup[:,None]+(base[:,None]-rup[:,None])*v_**1.05)*(1+.01*wob(ph,3,1.)[:,None])
    soft=np.clip((t_-.95)*2,0,1)                                                          # pliegues: la madera delgada se ondula hacia el borde
    r=r+soft*v_**1.4*(.055*np.cos(2*np.pi*lob)[:,None]*np.interp(t_,[1,5],[.5,1.7])+.055*wob(t,8,7.)[:,None]*np.interp(t_,[1,5],[.4,1.5]))
    r=r*(1+.05*end[:,None]**2); s=sq(a); zc=s*np.maximum(R(a),r)+.03
    x=r*np.sin(ph)[:,None]+.05*wob(a,12,.6)*np.clip(a-1.5,0,1); z=zc+s*r*np.cos(ph)[:,None]+.45*(end**2)[:,None]
    y=-a-.16*(end**2)[:,None]*v_
    arc=np.cumsum(np.maximum(R(alow(t))*.75,.3))*2*np.pi*(t[1]-t[0]); sl=np.sqrt((a-up[:,None])**2+(r-rup[:,None])**2)+up[:,None]
    rng=np.random.default_rng(2); kr=np.full_like(a,-1.)
    for tc in(3.42,):                                                             # rajaduras a favor de la veta
        ln=rng.uniform(.2,.36); kr=np.maximum(kr,rng.uniform(.0008,.0016)*np.clip((v_-(1-ln))/ln,0,1)-np.abs(t_-tc-.002*np.sin(v_*9))-1e-6)
    P=np.stack([x,y,z],-1)
    return P,{'ang':np.repeat(arc[:,None],nv,1),'sl':sl,'hem':np.linalg.norm(P[:,-1:]-P,axis=-1),'rad':np.where(t_<1,r,1.),'crack':kr}

def ventana(mira,pos=(-46,24,44),e=26000):
    from mathutils import Vector
    d=bpy.data.lights.new('ventana','AREA'); d.shape='RECTANGLE'; d.size=26; d.size_y=40; d.energy=e; d.color=(1,.97,.92)
    o=bpy.data.objects.new('ventana',d); bpy.context.scene.collection.objects.link(o); o.location=pos; o.rotation_euler=(Vector(pos)-Vector(mira)).to_track_quat('Z','Y').to_euler()

def recorte(sc,c):
    if c and c!='-':
        sc.render.use_border=sc.render.use_crop_to_border=True
        sc.render.border_min_x,sc.render.border_max_x,a0,a1=[float(v) for v in c.split(',')]; sc.render.border_min_y,sc.render.border_max_y=1-a1,1-a0
