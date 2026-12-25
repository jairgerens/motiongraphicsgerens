"""Une foto + texto y 'revela': exposición, calidez, halo y grano analógico. uso: revelar.py foto.png texto.png salida.png [semilla]"""
import sys,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G
foto,texto,out=sys.argv[1:4]; rng=np.random.default_rng(int(sys.argv[4]) if len(sys.argv)>4 else 7)
t=Image.open(texto).convert('RGBA'); w,h=t.size
im=np.asarray(Image.open(foto).convert('RGB').resize((w,h),Image.LANCZOS),float)/255
lin=im**2.2
# el papel iluminado va a un hueso un poco más claro que #F2EEE6
top=lin[:int(h*.35)]; ref=np.percentile(top.reshape(-1,3),60,axis=0)
tgt=(np.array([241,236,226])/255)**2.2
x=lin*(tgt/ref)
x=np.where(x>.80,.80+(1-np.exp(-(x-.80)/.2))*.2,x)          # hombro suave
s=np.clip(x,0,1)**(1/2.2)
s=s+.05*np.sin((s-.5)*2*np.pi)                                 # curva S leve
s=np.clip(s,0,1)
# tinta impresa: multiplica sobre el papel, con bordes apenas absorbidos
a=np.asarray(t,float)/255; al=G(a[...,3],.45)[...,None]; ink=a[...,:3]
ink=np.where(a[...,3:]>0,ink,np.array([29,43,64])/255)
press=1-.05*np.clip(G(rng.normal(size=(h,w)),1.1)*3,-1,1)[...,None]
lum=(s/ (np.array([241,236,226])/255)); s=s*(1-al*press)+(ink*np.clip(lum,.6,1.05)+.02)*al*press
# halo cálido en altas luces
hi=np.clip(s-.86,0,1); s=s+np.stack([G(hi[...,i],14)*k for i,k in enumerate((.16,.09,.04))],-1)
# negros levantados y levemente azules
s=s*.965+np.array([.024,.025,.030])
# grano: dos tamaños, más fuerte en medios tonos
L=s.mean(-1,keepdims=True); amp=.011+.017*np.clip(4*L*(1-L),0,1)
g=G(rng.normal(size=(h,w)),.55); g/=g.std(); g2=G(rng.normal(size=(h,w)),1.3); g2/=g2.std()
c=np.stack([G(rng.normal(size=(h,w)),.8) for _ in range(3)],-1); c/=c.std()
s=s+amp*((.85*g+.25*g2)[...,None]+.22*c)
yy,xx=np.mgrid[0:h,0:w]; r=((xx/w-.42)**2+(yy/h-.42)**2); s*=(1-.09*r)[...,None]
Image.fromarray((np.clip(s,0,1)*255+.5).astype('uint8')).save(out,optimize=True)
