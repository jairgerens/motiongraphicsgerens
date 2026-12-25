"""El árbol es un solo trazo de grafito: nace en el punto del titular y termina en la punta del lápiz.
uso: trazo.py salida.png [escala%] [muestras] [post|story] [recorte]"""
from piezas import *
from PIL import Image
out,scale,spp=args(); FMT=sys.argv[4] if len(sys.argv)>4 else 'post'; W,H_=(1080,1350) if FMT=='post' else (1080,1920); OY=0 if FMT=='post' else 260
sc=reset(W,H_,spp,scale); PX=90.; K=2
# recorrido del trazo en px del post: una sola línea, sin levantar la mano
pts=np.array([(785,482),(776,520),(748,556),(722,590),(748,598),(806,582),(838,590),(812,622),(742,660),(692,694),(712,708),(790,688),(872,680),(884,700),(826,742),(730,790),(648,838),(668,856),(780,826),(900,806),(930,826),(866,880),(740,938),(612,1000),(634,1018),(780,978),(930,946),(978,962),(904,1024),(738,1092),(560,1160)],float)
cs=CubicSpline(np.r_[0,np.cumsum(np.hypot(*np.diff(pts,axis=0).T)**.62)],pts); q=np.linspace(0,cs.x[-1],9000); c=cs(q); d=np.r_[0,np.cumsum(np.hypot(*np.diff(c,axis=0).T))]; s=np.arange(0,d[-1],.25/K); X,Y=[np.interp(s,d,c[:,i]) for i in(0,1)]
u=s/s[-1]; X=X+2.2*wob(s/60,1,1.); Y=Y+2.2*wob(s/60,2,1.)
ang=np.abs(np.gradient(np.unwrap(np.arctan2(np.gradient(Y),np.gradient(X))))); ang=gaussian_filter(ang,60); ang/=ang.max()
pres=np.clip(.56+.26*u+.14*wob(s/110,4,1.)+.30*ang,.34,1.)
w=(3.0+5.2*pres)*K                                                                   # semiancho en px de máscara
rng=np.random.default_rng(3); g=gaussian_filter(rng.normal(size=(H_*K,W*K)),0.75); g=g/g.std(); g2=gaussian_filter(rng.normal(size=(H_*K,W*K)),1.7); g2/=g2.std(); diente=.62*g+.42*g2
Mx=np.zeros((H_*K,W*K),np.float32)
for i in range(0,len(s),3):
    x,y=X[i]*K,(Y[i]+OY)*K; R=int(w[i]+3); x0,y0=int(x)-R,int(y)-R
    if x0<0 or y0<0 or x0+2*R+1>W*K or y0+2*R+1>H_*K: continue
    yy,xx=np.ogrid[y0:y0+2*R+1,x0:x0+2*R+1]; dd=np.sqrt((xx-x)**2+(yy-y)**2)/w[i]; b=np.clip((1-dd)*1.9,0,1)*pres[i]
    Mx[y0:y0+2*R+1,x0:x0+2*R+1]=np.maximum(Mx[y0:y0+2*R+1,x0:x0+2*R+1],b)
A=1/(1+np.exp(-(Mx*5.2-1.75+diente*.62)*2.6))*np.clip(Mx*7,0,1)*(.80+.20*Mx); A=gaussian_filter(A,.55)
p=out+'.trazo.png'; Image.fromarray((np.clip(A,0,1)*255).astype('uint8')).save(p)
o=paper(); m=o.data.materials[0]; t=m.node_tree; n=t.nodes; bs=next(x for x in n if x.type=='BSDF_PRINCIPLED')
img=bpy.data.images.load(p); img.colorspace_settings.name='Non-Color'; ti=n.new('ShaderNodeTexImage'); ti.image=img; ti.extension='CLIP'
tc=n.new('ShaderNodeTexCoord'); mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(PX/W,PX/H_,1); mp.inputs['Location'].default_value=(.5,.5,0); t.links.new(tc.outputs['Object'],mp.inputs[0]); t.links.new(mp.outputs[0],ti.inputs[0])
for sock,val in(('Base Color',srgb('#2E2F34')),('Roughness',(.45,)*3+(1,))):
    src=bs.inputs[sock]; mx=n.new('ShaderNodeMix'); mx.data_type='RGBA'; t.links.new(ti.outputs[0],mx.inputs[0]); mx.inputs[7].default_value=val
    if src.is_linked: t.links.new(src.links[0].from_socket,mx.inputs[6])
    else: mx.inputs[6].default_value=(src.default_value,)*3+(1,)
    t.links.new(mx.outputs[2],src)
# lápiz: la punta está exactamente donde termina la línea
tipx,tipy=(pts[-1][0]-W/2)/PX,(H_/2-pts[-1][1]-OY)/PX; ap=.42; L=16
o=lapiz(L,ap=ap,lead=.17,tan=math.tan(math.radians(12.2)),giro=.0)
from mathutils import Matrix
incl=math.asin((ap)/L)+.012; o.matrix_world=Matrix.Translation((tipx,tipy,.03))@Matrix.Rotation(math.radians(76),4,'Z')@Matrix.Rotation(-incl,4,'X')
light(sun_elev=31,sun_az=152,sun=3.6,soft=2.6,fill=.60); ventana((tipx,-2,0)); camera((0,0,60),(0,0,0),36*60/(W/PX)); recorte(sc,sys.argv[5] if len(sys.argv)>5 else None); render(out)
