"""Una sola viruta: la punta del lápiz se desenrolla en espiral y esa tira, de una pieza, es el árbol.
uso: espiral.py salida.png [escala%] [muestras] [post|story|cuadrado] [recorte]"""
from piezas import *
out,scale,spp=args(); FMT=sys.argv[4] if len(sys.argv)>4 else 'post'; W,H_={'post':(1080,1350),'story':(1080,1920),'cuadrado':(1080,1080)}[FMT]
sc=reset(W,H_,spp,scale); paper(); PX=66.5 if FMT=='cuadrado' else 90.
tip={'post':(785,484),'story':(785,744),'cuadrado':(727,438)}[FMT]; TX,TY=(tip[0]-W/2)/PX,(H_/2-tip[1])/PX
P,A=viruta(); P=P+np.array([TX,TY,0]); print('px',[round(float(f(P[...,k]))*PX*sg+o) for k,sg,o in((0,1,W/2),(1,-1,H_/2)) for f in(np.min,np.max)])
grid('viruta',P,A,madera(.185),solid=.016)
light(sun_elev=31,sun_az=152,sun=3.6,soft=2.6,fill=.60); ventana((TX,-2,0)); camera((0,0,60),(0,0,0),36*60/(W/PX)); recorte(sc,sys.argv[5] if len(sys.argv)>5 else None); render(out)
