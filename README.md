# FERREX

Vitrina web estática para el catálogo de productos y servicios de FERREX. Está construida con HTML, CSS y JavaScript, sin proceso de compilación ni dependencias de terceros.

## Vista previa local

Desde la raíz del proyecto, inicia un servidor HTTP:

```bash
python3 -m http.server 8096
```

Abre <http://localhost:8096> en el navegador.

## Estructura

- `index.html`: contenido y estructura de la página.
- `css/styles.css`: estilos y diseño adaptable.
- `js/main.js`: interacciones de la página.
- `js/products.js`: categorías, productos y precios referenciales.
- `assets/`: imágenes, iconos y fuentes.

## Publicación

El proyecto no requiere compilación. Publica el contenido de este directorio en un servicio de alojamiento estático y configura `index.html` como página de inicio. Mantén las carpetas `assets/`, `css/` y `js/` junto a `index.html` para que las rutas de recursos sigan funcionando.
