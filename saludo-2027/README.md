# Saludo Navidad y Año Nuevo 2027

Pieza personal de Jair Barreto Prialé. En `final/` está la ruta recomendada (A) en post 1080 × 1350, historia 1080 × 1920 y cuadrado 1080 × 1080 para WhatsApp. En `rutas/`, las rutas del árbol (`arbol-a`, `arbol-b`, `arbol-c`) y las tres iniciales.

- `src/espiral.py` (A), `src/gastado.py` (B), `src/trazo.py` (C): escenas 3D (Blender como módulo: `pip install bpy pillow scipy`). Uso: `python espiral.py foto.png 100 40 post|story|cuadrado`. Las piezas comunes (lápiz, viruta, madera) están en `src/piezas.py`
- `src/papel.py`, `src/agenda.py`: rutas iniciales no elegidas
- `src/texto.js`: capa de texto (Playwright). Uso: `node texto.js lapiz texto.png post|story|cuadrado`
- `src/revelar.py`: une foto y texto, color y grano. Uso: `python revelar.py foto.png texto.png salida.png`
- `src/logo.py`: genera `logo/escalera_tinta.svg` con los valores del manual de logotipo. Si tienes el SVG maestro del paquete v2, reemplázalo con el mismo nombre (requiere `pip install fonttools brotli`).

Tipografía: Newsreader (SIL OFL 1.1, licencia en `fonts/`).
