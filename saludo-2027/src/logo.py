"""Escalera del logotipo en curvas, con los valores exactos del «Manual de logotipo» (Construcción y Espaciado común).
Si se tiene a mano escalera_tinta.svg del paquete v2, usar ese archivo en lugar de este."""
import os
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
A=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
def inst(w,o): return instantiateVariableFont(TTFont(A+'/fonts/newsreader-latin-standard-normal.woff2'),{'wght':w,'opsz':o})
# kerning nativo de Newsreader en cada peso (GPOS, milésimas de em); el del manual se suma a este
NAT={'Jair':(-33.5,0,0),'barreto':(0,0,0,-18.5,-1,-8),'prialé.':(0,)*6}
def word(f,txt,track,kern,scale,x,y,pen,bp):
    gs=f.getGlyphSet(); cm=f.getBestCmap(); u=1000/f['head'].unitsPerEm; n=NAT.get(txt,())
    for i,c in enumerate(txt):
        g=gs[cm[ord(c)]]; t=(u*scale,0,0,-u*scale,x,y); rec=DecomposingRecordingPen(gs); g.draw(rec)
        rec.replay(TransformPen(pen,t)); rec.replay(TransformPen(bp,t))
        x+=(g.width*u+track+(kern[i] if i<len(kern) else 0)+(n[i] if i<len(n) else 0))*scale
    return x
def build():
    J,b,p=inst(350,30),inst(500,72),inst(800,72); pen=SVGPathPen(None,ntos=lambda v:f'{v:.2f}'.rstrip('0').rstrip('.')); bp=BoundsPen(None)
    word(J,'Jair',6,(-47,-5,-5),.74,0,-451,pen,bp); right=bp.bounds[2]
    bb=BoundsPen(None); word(b,'b',0,(),1,0,0,SVGPathPen(None),bb)
    x=word(b,'barreto',-8,(-21,-15,3,-38,-32,-34),1,right+50-bb.bounds[0],0,pen,bp)-5      # o|p −5
    word(p,'prialé.',-14,(1,23,-1,-5,-3,-6),1,x,0,pen,bp)
    return pen.getCommands(),bp.bounds
if __name__=='__main__':
    d,(x0,y0,x1,y1)=build()
    open(A+'/logo/escalera_tinta.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x0:.1f} {y0:.1f} {x1-x0:.1f} {y1-y0:.1f}"><path fill="#141414" d="{d}"/></svg>')
    print('ancho/alto',round((x1-x0)/(y1-y0),4))
