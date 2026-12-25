"""Ruta 2: solo papel y la luz de una ventana. La tipografía se imprime encima."""
from lib import *
out,scale,spp=args()
reset(1080,1350,spp,scale); paper()
D=light(sun_elev=38,sun_az=148,sun=3.0,soft=3.4,fill=.8)
m=M('marco'); b=m.n('ShaderNodeBsdfPrincipled',{'Base Color':(.8,.8,.8,1)}); mat=m.surf(b.outputs[0])
# ventana: marco lejos del papel -> sombra de borde muy suave
c=D*26
SK=math.radians(-24)
def bar(x,y,w,h):
    X=x*math.cos(SK)-y*math.sin(SK); Y=x*math.sin(SK)+y*math.cos(SK)
    bpy.ops.mesh.primitive_cube_add(size=1,location=(c[0]+X,c[1]+Y,c[2])); o=bpy.context.object
    o.scale=(w,h,.3); o.rotation_euler=(0,0,SK); o.data.materials.append(mat); o.visible_camera=False
# paño de luz inclinado; los parteluces quedan cerca de los bordes para no formar una cruz
bar(-15.2,0,20,80); bar(5.9,0,.5,80); bar(14,0,9,80); bar(0,-15.5,80,16)
camera((0,0,60),(0,0,0),36*60/12,up='Y')
render(out)
