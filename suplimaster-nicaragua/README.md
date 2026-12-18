# SUPLIMASTER Nicaragua · Catálogo

Catálogo web de accesorios tecnológicos (power banks, cargadores, cables, soportes para auto y pulseras). El cliente arma su pedido y lo envía por WhatsApp.

## Características

- Catálogo por categorías y subcategorías (filtros por tipo) con carrito y total en córdobas
- Pedido por WhatsApp con mensaje armado automáticamente
- Buscador de productos por marca, categoría y presupuesto
- Visor 3D de productos y galería de fotos
- Fondo animado con WebGL
- Modo claro y oscuro
- Diseño responsivo: celular, tablet y PC

## Tecnologías

HTML, CSS, JavaScript, React 18 (por CDN) y WebGL. No requiere instalación ni compilación.

## Estructura

```
├── index.html
├── css/
│   ├── base.css          Estilos generales y componentes
│   ├── tema.css          Colores del modo oscuro y fondo
│   ├── categorias.css    Paneles de categorías y cuadrícula de productos
│   ├── explorador.css    Explorador 3D por capítulos
│   ├── resenas.css       Sección de reseñas
│   └── responsive.css    Adaptación a celular, tablet y PC
├── js/
│   ├── config.js         Número de WhatsApp
│   ├── imagenes.js       Rutas de las fotos por producto
│   ├── productos.js      Productos, precios, categorías y subcategorías
│   ├── fondo-hero.js     Portada animada
│   ├── efectos-ui.js     Botones, tema claro/oscuro
│   ├── catalogo.js       Paneles por categoría, filtros y cuadrícula
│   ├── buscador.js       Buscador
│   ├── visor3d.js        Visor 3D y galería
│   ├── app.js            Carrito y pedido por WhatsApp
│   ├── resenas.js        Muro de reseñas
│   ├── explorador3d.js   Explorador 3D por capítulos
│   └── fondo-global.js   Fondo de luces
└── img/productos/        Fotos de los productos
```

## Categorías y subcategorías

Todo se define en `js/productos.js`:

- **Categoría nueva:** agrega un objeto a la lista `CATEGORIAS` (nombre, descripción, `tipos` y colores). Aparece como un panel nuevo.
- **Subcategoría nueva:** usa un tipo nuevo en el 2.º campo de un producto y agrégalo a los `tipos` de su categoría. El filtro se crea solo.
- Si quieres otro nombre en pantalla para un tipo, ponlo en `ETIQUETA_TIPO`.
- La animación de la portada muestra las 3 primeras categorías; las demás se agregan al catálogo sin problema.
