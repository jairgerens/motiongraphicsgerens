# Saludo Navidad y Año Nuevo 2027

Pieza personal de Jair Barreto Prialé. Piezas finales en `final/` (post 1080 × 1350 e historia 1080 × 1920). Las tres rutas iniciales están en `rutas/`.

- `src/lapiz.py`, `src/papel.py`, `src/agenda.py`: escenas 3D (Blender como módulo: `pip install bpy pillow scipy`). Uso: `python lapiz.py foto.png 100 44 story` (el post es el recorte 0,260 – 1080,1610 de esa misma imagen; el último argumento opcional es el color de la mina: grafito, marino, verde o rojo)
- `src/texto.js`: capa de texto (Playwright). Uso: `node texto.js lapiz texto.png post|story`
- `src/revelar.py`: une foto y texto, color y grano. Uso: `python revelar.py foto.png texto.png salida.png`
- `src/logo.py`: genera `logo/escalera_tinta.svg` con los valores del manual de logotipo. Si tienes el SVG maestro del paquete v2, reemplázalo con el mismo nombre (requiere `pip install fonttools brotli`).

Tipografía: Newsreader (SIL OFL 1.1, licencia en `fonts/`).
