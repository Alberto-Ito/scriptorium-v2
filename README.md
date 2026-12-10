# Scriptorium

Reconstrucción estática de `scriptorium.com.ar` a partir de capturas HTML y de un mirror del WordPress original. Los archivos de referencia se preservan fuera de este repositorio y no forman parte del despliegue.

## Stack y arquitectura

- Astro con salida SSG para páginas, rutas, layouts y HTML.
- Tailwind CSS 4 como sistema principal de estilos y design tokens en `src/styles/global.css`.
- TypeScript estricto para contenido y componentes.
- React sólo en la isla interactiva de filtrado de publicaciones (`FilterGrid.tsx`).
- Artículos, publicaciones y reseñas editables como Markdown mediante Astro Content Collections en `src/content/`.
- Imágenes y PDF originales referenciados en `https://scriptorium.com.ar/wp-content/uploads/`; no se copian al repositorio.

```text
src/
  components/    cabecera, pie, héroes, grillas e isla React
  content/       artículos, publicaciones y reseñas en Markdown
  data/          tipo compartido de las tarjetas
  lib/           orden y armado de tarjetas
  layouts/       HTML, SEO y estructura compartida
  pages/         rutas estáticas
  styles/        tokens y estilos globales
../original/     capturas y mirror de referencia, fuera del repositorio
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

| Ruta | Contenido |
| --- | --- |
| `/` | Portada editorial |
| `/quienes-somos/` | Institucional |
| `/publicaciones/` y `/publicaciones/[slug]/` | Galería filtrable y detalle |
| `/category/articulos/` y `/category/articulos/page/28/` | Archivo de artículos |
| `/articulos/[slug]/` | Artículo |
| `/libros/` y `/libros/[slug]/` | Reseñas de libros |
| `/peliculas/` | Archivo de reseñas de series y películas |
| `/<slug>/` | Reseña audiovisual individual con su URL heredada de WordPress |
| `/callforpapers/` | Página editorial |
| `/contacto/` | Enlaces a correo, WhatsApp, Instagram y Facebook |
| `/la-edad-media-seleccion-de-cronologias/` | Artículo individual (ruta heredada) |
| `/buscar/` | Búsqueda avanzada |

Componentes compartidos: `BaseLayout`, `EditorialLayout`, `Header`, `Footer`, `PageHero`, `CardGrid`, `FilterGrid` y `LanguageTabs`.

## Edición de contenido

Las personas editoras sólo necesitan crear o modificar archivos `.md`. La guía completa, los campos disponibles y un ejemplo están en [`docs/EDICION-DE-CONTENIDO.md`](docs/EDICION-DE-CONTENIDO.md).

## Migración desde la copia de WordPress

El script `scripts/migrate-wordpress.ts` lee el mirror en
`../original/site-mirror/scriptorium.com.ar` (JSON de la API de WordPress) y genera
Markdown. Los archivos del mirror no se modifican. Sin `--force` nunca sobrescribe
un Markdown existente; con `--stdout` no escribe nada.

### Publicaciones

Recupera metadatos, taxonomías, portada, PDF y cantidad de páginas.

```bash
npm run migrate:publications -- --stdout scriptorium43   # revisar
npm run migrate:publications -- scriptorium35            # convertir una
npm run migrate:publications -- --all --force            # convertir y reemplazar todas
```

### Artículos

Convierte las entradas de la categoría `Artículos` de WordPress.

```bash
npm run migrate:articles -- --stdout isabel-de-castilla  # revisar (slug de WordPress o nombre de archivo)
npm run migrate:articles -- --all                        # crear los que falten
npm run migrate:articles -- --all --force                # regenerar todos
```

- No copia archivos: la imagen destacada y las del cuerpo quedan referenciadas en
  `wp-content/uploads`. Los enlaces a las versiones ampliadas se descartan.
- Conserva las notas al pie y repone los `id` que WordPress había perdido.
- Al reemplazar un archivo conserva `order`, `author`, `featured`, `draft` y
  `legacyPage`. El resto, incluido el cuerpo, se regenera: **las ediciones manuales
  se pierden**.
- No incluye las entradas que están solo en las subcategorías (reseñas de libros,
  reseñas de películas y entrevistas).

### Reseñas de películas y series

Convierte las 32 entradas de la categoría original `Reseñas de Películas` y las
guarda en `src/content/peliculas`. Conserva el cuerpo completo, metadatos, notas al
pie, tags e imagen destacada, y mantiene los medios como URLs de `wp-content/uploads`.

```bash
npm run migrate:peliculas -- --stdout the-kings-letters  # revisar una entrada
npm run migrate:peliculas -- the-kings-letters           # convertir una entrada
npm run migrate:peliculas -- --all                        # convertir las que falten
npm run migrate:peliculas -- --all --force                # regenerar todas
```

Sin `--force`, el comando no sobrescribe archivos Markdown existentes.

### Reseñas de libros

Convierte las entradas de la categoría original `Reseñas de Libros` y las guarda
en `src/content/resenas`. Conserva el cuerpo completo, metadatos, notas al pie,
tags e imagen destacada, y mantiene los medios como URLs de `wp-content/uploads`.

```bash
npm run migrate:books -- --stdout los-reyes-taumaturgos-de-marc-bloch  # revisar una entrada
npm run migrate:books -- los-reyes-taumaturgos-de-marc-bloch           # convertir una entrada
npm run migrate:books -- --all                                         # convertir las que falten
npm run migrate:books -- --all --force                                 # regenerar todas
```

Los siete archivos creados previamente conservan sus nombres y, por lo tanto,
sus URLs. Sin `--force`, el comando no sobrescribe archivos Markdown existentes.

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
- La navegación mobile usa JavaScript nativo mínimo. React se hidrata sólo en las páginas con filtro (`/publicaciones/`) o pestañas de idioma (`/callforpapers/`).
- Se preservan títulos, descriptions y canonical de las capturas disponibles; se añadieron metadatos Open Graph equivalentes.
- Colores, tipografías y espaciados están centralizados como tokens Tailwind.

## Limitaciones conocidas

- Las imágenes y los PDF dependen de `scriptorium.com.ar/wp-content/uploads/`. Si
  este sitio reemplaza al WordPress, **hay que conservar esa carpeta en el servidor**.
  Se ven rotos en desarrollo o previews si el sitio actual no responde.
- `/category/articulos/` muestra todos los artículos en una sola página; el enlace
  a la página 28 es un resabio de la paginación original.
- El campo `author` no se completa al migrar: la firma queda dentro del texto.
- No hay formulario de contacto, CMS, persistencia, analítica ni CI/CD.

## Pendientes

Paginar el archivo de artículos y definir hosting y CI/CD.
