# Versión en inglés (español · inglés)

El sitio se publica en dos idiomas. El español sigue siendo el principal y sus direcciones no cambian
(`/ideas/…`, `/musica/`, `/sobre-mi/`). La versión en inglés vive bajo `/en/`.

## Cómo está armado

| Qué | Dónde |
|---|---|
| Páginas en inglés | carpeta `en/` (`en/index.html`, `en/about/`, `en/music/`, `en/ideas/`…) |
| Artículos en inglés | `en/_posts/` (la URL queda `/en/ideas/titulo/`) |
| Textos de la interfaz (menú, botones, avisos, fechas) | `_data/i18n.yml`, con un bloque `es:` y otro `en:` |
| Menú y tarjetas de portada en inglés | `_data/en/navegacion.yml` y `_data/en/areas.yml` |
| Texto alternativo de las imágenes en inglés | `alt_en:` en `_data/fotos.yml` |
| Nombre y página de cada colección en inglés | `titulo_en:` y `url_en:` en `_data/colecciones.yml` |
| Feeds RSS | `/feed.xml` (solo español) y `/feed/en.xml` (solo inglés) |

Todo lo que está dentro de `en/` recibe `lang: en` automáticamente (`_config.yml`). Con eso la página sale con
`<html lang="en">`, el menú y los textos en inglés, y las listas muestran solo artículos en inglés.

## Cómo se enlazan las dos versiones: `ref`

Una página y su traducción llevan la **misma** `ref` en el encabezado:

```yaml
# sobre-mi/index.md               # en/about/index.md
title: Sobre mí                   title: About
ref: sobre-mi                     ref: sobre-mi
```

Con eso el botón **ES · EN** del encabezado lleva de una a la otra, y Google recibe las etiquetas `hreflang`.
Si una página no tiene traducción todavía, el botón lleva a la portada del otro idioma. Nada se rompe.

## Publicar un artículo en inglés

1. Publica el artículo en español como siempre (`_posts/`), con `ref: titulo-corto` en el encabezado.
2. Crea su traducción en `en/_posts/` con la misma fecha, un nombre en inglés y **la misma `ref`**:
   `en/_posts/2026-11-29-the-two-hiding-places.md`.
3. Mantén `category:`, `coleccion:` e `ilustracion:` iguales; traduce `title`, `subtitulo`, `resumen`,
   `description` y `tags`.

## Agregar una página nueva bilingüe (por ejemplo, la guía para huéspedes)

1. Página en español: `mi-pagina/index.md` con `ref: mi-pagina`.
2. Página en inglés: `en/my-page/index.md` con `ref: mi-pagina`.
3. Ambas usan los mismos layouts (`pagina`, `seccion`…); el idioma se toma de la carpeta.
4. Dentro de una plantilla, `{% include idioma.html %}` deja disponibles `idioma` (`es`/`en`) y `t`
   (los textos de `_data/i18n.yml`). Un texto nuevo de interfaz se agrega en los dos bloques de ese archivo.
