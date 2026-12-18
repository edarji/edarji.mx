# Guías para huéspedes de Airbnb

Páginas bilingües con lugares y eventos cerca de cada propiedad:

| Página | Español | English |
|---|---|---|
| Índice | `/huespedes/` | `/en/guests/` |
| Vitant (Xoco) | `/huespedes/vitant/` | `/en/guests/vitant/` |
| BE GRAND Reforma | `/huespedes/be-grand-reforma/` | `/en/guests/be-grand-reforma/` |

No están en el menú, no se indexan en buscadores (`noindex`) ni aparecen en el sitemap: el huésped llega por la postal con QR o por el mensaje de Airbnb.
**Aun así son públicas**: nunca escribir direcciones exactas, números de departamento, claves, wifi ni teléfonos personales.

## Dónde está cada cosa

- `_data/propiedades.yml`: todo el contenido de cada propiedad (textos ES/EN, colores, ilustración, lugares, eventos, agendas). **Es el único archivo que hay que editar en el día a día.**
- `_data/huespedes.yml`: textos fijos de la interfaz en los dos idiomas.
- `_layouts/huespedes.html` y `_layouts/huespedes-indice.html`: plantillas.
- `huespedes/<clave>/index.md` y `en/guests/<clave>/index.md`: una página por idioma y propiedad (solo front matter).
- Estilos: bloque «Guías para huéspedes» al final de `assets/css/main.css`.
- `docs/postales/`: códigos QR de cada propiedad (apuntan a la versión en español, que tiene el botón «Read in English» arriba).

## Mapa de cada lugar

El enlace «Ver en el mapa» busca en Google Maps `nombre, zona de la propiedad`. Si el lugar está en otra zona
(p. ej. la Casa Azul para Vitant, que está en Xoco), agregar `mapa: "Nombre, colonia, Ciudad de México"` al lugar.

## Agregar un evento

En `_data/propiedades.yml`, dentro de la propiedad:

```yaml
  eventos:
    - fecha: 2027-01-15
      hasta: 2027-01-20          # opcional
      nombre: "Festival de jazz en la Fonoteca"
      lugar: "Fonoteca Nacional"
      texto: { es: "Entrada libre.", en: "Free entry." }
      enlace: https://...
```

Los eventos vencidos se ocultan solos: al reconstruir el sitio y, además, en el navegador del huésped
(con la fecha de Ciudad de México). Los cuatro primeros vigentes se ven como tarjetas; el resto, en lista.
Si no se conoce el inicio de una exposición, omitir `fecha` y poner solo `hasta` («Hasta el …»).
Campos opcionales: `etiquetas: [{ es: "Entrada libre", en: "Free entry" }]` (solo si está comprobado) y `ruta`.
Al revisar la cartelera, actualizar `eventos_revisado: AAAA-MM-DD` de la propiedad.
Si no hay eventos, la página muestra las agendas de la sección `agendas`.

## Secciones de la guía (v4)

- **A unos pasos**: lugares con `destacado: true` (3 o 4 por casa).
- **Explorar**: el resto, separado en «A pie» y «Vale el trayecto en auto» según `ruta.modo`.
- **Comer y beber**: categorías `comida` y `cafe`.
- **Qué pasa en la ciudad**: eventos y agendas.
- **Lo esencial**: aviso de Airbnb, «En el edificio» y lugares de categoría `servicios`.

## Distancias

- `ruta: { d: "530 m", min: 6, modo: pie }` o `modo: auto`. La página escribe «530 m · 6 min a pie aprox.» o
  «3.6 km · ~11 min en auto, según el tráfico» (y su versión en inglés).
- `cerca: { es: "Junto a la casa", en: "Next door" }` cuando la cercanía la confirmó Lalo y no hay ruta fiable
  (Mítikah y Hotaru desde Vitant).
- Método (18-dic-2026): ChatGPT calculó rutas con el motor de Mapbox (a pie o en auto) desde el edificio hasta el
  punto del destino, y las redondeó. No son líneas rectas. El tiempo en auto no considera el tráfico.
- Nunca publicar la dirección del edificio, sus coordenadas ni un enlace de mapa con el origen prellenado:
  «Ver en el mapa» solo lleva al destino. Las búsquedas genéricas (farmacias, supermercados) no llevan distancia.

## Agregar una propiedad

1. Copiar el bloque `vitant:` en `_data/propiedades.yml` con una clave nueva (minúsculas, guiones).
2. Copiar `huespedes/vitant/index.md` y `en/guests/vitant/index.md` a carpetas con la clave nueva y cambiar `propiedad`, `title`, `otra_url` y `description`.
3. Elegir colores (`identidad`) y `estilo` (`industrial` o `art-deco`; se pueden crear más en el CSS).
4. Generar el QR: `python3 -c "import segno; segno.make('https://edarji.mx/huespedes/<clave>/', error='q').save('docs/postales/qr-<clave>.svg', scale=10, border=4)"`.

## Ilustración de cada propiedad

Murales apaisados (16:9, originales de ChatGPT de 1672×941) que dejan un área clara para el titular.
En `_data/propiedades.yml → ilustracion`: `archivo` (nombre base), `texto_lado` (`izquierda` o `derecha`: lado del área clara), `posicion` (object-position) y `alt` ES/EN.
Versiones: `assets/img/<archivo>-800.webp`, `-1600.webp` y `-1600.jpg` (mismo script que el mural de portada; solo cambio de tamaño, sin recortes ni retoques).
En escritorio (más de 1100 px) el titular va en tinta oscura sobre la pintura; en pantallas medianas y en móvil la pintura va completa arriba y el titular debajo.
Sin `archivo`, se ve el marco «Ilustración en preparación».

## Tipografía (variantes A/B)

En `_data/huespedes.yml`, `tipografia:` elige la variante para todas las guías:
- `a` «Cuaderno»: Barlow Condensed del sitio, con jerarquía editorial nueva (cejas, intro por bloque, nombres sin mayúsculas forzadas).
- `b` «Editorial por casa»: cada propiedad usa la serif de `identidad.tipografia` (`instrument` = Instrument Serif para Vitant; `bodoni` = Bodoni Moda para BE GRAND). El cuerpo sigue en Source Sans 3.
Las fuentes nuevas están en `assets/fonts/` (licencia OFL) y solo se descargan en las páginas que las usan.

## Mural de la portada

`_data/huespedes.yml → mural`. Con el PNG original (1672×941) en `fotos-originales/`:

```bash
# genera assets/img/huespedes-cdmx-mural-800.webp, -1600.webp y -1600.jpg
python3 - <<'PY'
from PIL import Image
im = Image.open("fotos-originales/edarji-huespedes-ciudad-de-mexico-mural-portada.png").convert("RGB")
for w in (800, 1600):
    r = im if im.width <= w else im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    r.save(f"assets/img/huespedes-cdmx-mural-{w}.webp", quality=80)
    if w == 1600: r.save("assets/img/huespedes-cdmx-mural-1600.jpg", quality=82, optimize=True)
PY
```

Luego poner `archivo: "huespedes-cdmx-mural"`. El titular es HTML sobre un velo oscuro a la izquierda (abajo en móvil): no incrustar texto en la imagen.
