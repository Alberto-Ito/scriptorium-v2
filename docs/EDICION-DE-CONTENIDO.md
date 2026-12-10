# Cómo editar contenido

No es necesario modificar componentes ni archivos TypeScript. Cada contenido es un archivo Markdown (`.md`) dentro de una de estas carpetas:

- `src/content/articulos/`
- `src/content/publicaciones/`
- `src/content/resenas/`

## Crear un contenido

1. Duplicar un archivo de la carpeta correspondiente.
2. Cambiar el nombre del archivo. Ese nombre se convierte en la URL: `mi-articulo.md` genera `/articulos/mi-articulo/`.
3. Editar los datos entre las líneas `---`.
4. Escribir el contenido debajo del segundo `---` usando Markdown.
5. Guardar y subir el archivo al repositorio. Netlify reconstruirá el sitio automáticamente.

Ejemplo:

```md
---
title: "Título del artículo"
description: "Resumen breve para listados y buscadores."
image: "https://scriptorium.com.ar/wp-content/uploads/2026/01/nombre-de-la-imagen.jpg"
imageAlt: "Descripción accesible de la imagen"
order: 10
category: "Artículos"
author: "Nombre de la persona autora"
featured: false
draft: false
---

Primer párrafo del artículo.

## Un subtítulo

Otro párrafo con **negrita** y un [enlace](https://ejemplo.com).
```

## Campos

| Campo | Uso |
| --- | --- |
| `title` | Título visible y SEO. |
| `description` | Resumen opcional. |
| `image` | URL de la imagen en `wp-content/uploads`, o ruta `/assets/images/...` si es nueva. |
| `imageAlt` | Descripción de la imagen para accesibilidad. |
| `order` | Orden editorial; los números mayores aparecen primero. |
| `year` | Año conocido de una publicación, sin inventar día o mes. |
| `category` | Categoría mostrada y usada por el filtro. |
| `author` | Autoría opcional. |
| `featured` | `true` para destacar el contenido. |
| `draft` | `true` para excluirlo del sitio publicado. |

Si la imagen o el PDF ya está en el sitio (`wp-content/uploads`), no la copies al repositorio: usá su URL (`https://scriptorium.com.ar/wp-content/uploads/...`). Solo los archivos nuevos se suben a `public/assets/images/` o `public/assets/pdfs/`, con nombres simples, descriptivos y sin espacios.
