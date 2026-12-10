# Scriptorium

Reconstrucción estática de `scriptorium.com.ar` basada exclusivamente en nueve capturas HTML y sus recursos. Los archivos WordPress de referencia se preservan fuera de este repositorio y no forman parte del despliegue.

## Stack y arquitectura

- Astro con salida SSG para páginas, rutas, layouts y HTML.
- Tailwind CSS 4 como sistema principal de estilos y design tokens en `src/styles/global.css`.
- TypeScript estricto para contenido y componentes.
- React sólo en la isla interactiva de filtrado de publicaciones (`FilterGrid.tsx`).
- Artículos, publicaciones y reseñas editables como Markdown mediante Astro Content Collections en `src/content/`.
- Medios originales servidos localmente desde `public/assets/images/`.

```text
src/
  components/    cabecera, pie, héroes, grillas e isla React
  content/       artículos, publicaciones y reseñas en Markdown
  data/          datos históricos legados sin fuente Markdown completa
  layouts/       HTML, SEO y estructura compartida
  pages/         rutas estáticas
  styles/        tokens y estilos globales
public/assets/   recursos multimedia locales
original/        capturas de referencia locales, no versionadas
```

## Instalación y ejecución

Requiere Node.js 22 o posterior.

```bash
npm install
npm run dev
npm run check
npm run build
npm run preview
```

El build de producción se genera en `dist/`.

## Inventario de páginas

| Ruta | Template |
| --- | --- |
| `/` | Portada editorial |
| `/quienes-somos/` | Institucional |
| `/publicaciones/` | Galería filtrable |
| `/category/articulos/` | Archivo de artículos |
| `/category/articulos/page/28/` | Archivo paginado |
| `/libros/` | Archivo de reseñas |
| `/callforpapers/` | Página editorial |
| `/contacto/` | Formulario |
| `/la-edad-media-seleccion-de-cronologias/` | Artículo individual |

Componentes compartidos: `BaseLayout`, `Header`, `Footer`, `PageHero`, `CardGrid` y `FilterGrid`.

## Edición de contenido

Las personas editoras sólo necesitan crear o modificar archivos `.md`. La guía completa, los campos disponibles y un ejemplo están en [`docs/EDICION-DE-CONTENIDO.md`](docs/EDICION-DE-CONTENIDO.md).

## Migración desde la copia de WordPress

El script `scripts/migrate-wordpress.ts` convierte publicaciones descargadas en
`../original/site-mirror/scriptorium.com.ar` al formato de la colección Markdown.
Lee el JSON público guardado por WordPress, recupera metadatos, taxonomías, portada,
PDF y cantidad de páginas, y transforma el cuerpo HTML a Markdown.

```bash
# Revisar el resultado sin escribir archivos
npm run migrate:publications -- --stdout scriptorium43

# Convertir una publicación
npm run migrate:publications -- scriptorium35

# Convertir una tanda
npm run migrate:publications -- scriptorium34 scriptorium-n33 scriptorium-n32

# Reemplazar archivos Markdown existentes
npm run migrate:publications -- --force scriptorium43

# Convertir todas las publicaciones descargadas
npm run migrate:publications -- --all --force
```

Sin `--force`, el script nunca sobrescribe un Markdown existente. Las imágenes
destacadas se copian desde el mirror a `public/assets/images`; los archivos
originales descargados no se modifican.

## Buscador

El build genera un índice estático con Pagefind. El buscador está disponible en
`/buscar/` y no requiere servidor ni base de datos. Comienza a buscar a partir de
3 caracteres, después de una pausa de 400 ms, y descarta las coincidencias
aproximadas que no contengan realmente los términos escritos. La búsqueda avanzada
permite combinar tipos de contenido —publicaciones, artículos, reseñas y páginas—
con las partes título, autor, categoría, etiquetas y contenido completo.

Pagefind indexa el contenido renderizado dentro de `<main>`. El encabezado, el menú
y el pie quedan fuera del índice. En las páginas editoriales, `tipo`, `categoría` y
`tag` se registran como filtros. El header incluye además un acceso directo que
envía la consulta a la vista avanzada.

## Decisiones técnicas

- Se descartaron el HTML, CSS y JavaScript generados por WordPress, Elementor y plugins; sólo se usaron como referencia.
- Las rutas descargadas se reconstruyeron como páginas SSG y los patrones repetidos se convirtieron en componentes.
- La navegación mobile usa JavaScript nativo mínimo. El filtrado usa una isla React hidratada sólo en la página que lo necesita.
- Se preservan títulos, descriptions y canonical de las capturas disponibles; se añadieron metadatos Open Graph equivalentes.
- Colores, tipografías y espaciados están centralizados como tokens Tailwind.

## Limitaciones y diferencias documentadas

- El material descargado contiene sólo nueve HTML. Muchos enlaces de listados apuntan a entradas no incluidas; no se inventaron esas páginas ni su contenido.
- Algunas capturas contienen contenido duplicado por carruseles de WordPress. La reconstrucción muestra una sola instancia semántica de cada elemento.
- No se descargaron todos los PDF/flipbooks enlazados remotamente. Las portadas locales se conservan, pero los visores requieren una integración futura.
- El buscador del pie conserva su interfaz, sin backend ni índice en esta etapa.
- El formulario conserva campos, validación e interfaz; el envío queda pendiente de un proveedor o backend.
- No hay CMS, persistencia, analítica, hosting ni CI/CD, conforme al alcance.

## Integraciones pendientes

En una etapa posterior deberán definirse: destino de formularios, buscador, PDFs/flipbooks, CMS o fuente de contenido, hosting y pipeline CI/CD.
