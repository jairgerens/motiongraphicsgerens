"""El mismo lápiz en nueve momentos: arriba casi no queda, abajo está entero. Apilados son un árbol.
uso: gastado.py salida.png [escala%] [muestras] [post|story] [recorte]"""
from piezas import *
from mathutils import Matrix
out,scale,spp=args(); FMT=sys.argv[4] if len(sys.argv)>4 else 'post'; W,H_=(1080,1350) if FMT=='post' else (1080,1920); OY=0 if FMT=='post' else 260
sc=reset(W,H_,spp,scale); paper(); PX=90.
N=9; K=.66; ap=.35; y0,y1=530,1242; cx=785                       # px del primer y último lápiz; eje bajo el punto del titular
rng=np.random.default_rng(6); an=np.linspace(134,440,N)+np.array([0,3,-4,5,-4,4,-5,3,0]); th=ap*K
for i in range(N):
    y=y0+(y1-y0)*i/(N-1); d=1 if i%2==0 else -1; largo=an[i]/PX/K; jx,jr=rng.uniform(-5,5),rng.uniform(-1.3,1.3)
    if i in(0,N-1): jx=jr=0
    o=lapiz(largo,ap=ap,lead=.15,giro=0,seed=3+i)
    tipx=(cx+jx+d*an[i]/2-W/2)/PX; ty=(H_/2-y-OY)/PX
    o.matrix_world=Matrix.Translation((tipx,ty,th))@Matrix.Rotation(math.radians((-90 if d>0 else 90)+jr),4,'Z')@Matrix.Scale(K,4)
light(sun_elev=31,sun_az=152,sun=3.6,soft=2.6,fill=.60); ventana((0,-2,0)); camera((0,0,60),(0,0,0),36*60/(W/PX)); recorte(sc,sys.argv[5] if len(sys.argv)>5 else None); render(out)
