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

Los eventos vencidos se ocultan solos: al reconstruir el sitio y, además, en el navegador del huésped.
Si no hay eventos, la página muestra las agendas de la sección `agendas`.

## Agregar una propiedad

1. Copiar el bloque `vitant:` en `_data/propiedades.yml` con una clave nueva (minúsculas, guiones).
2. Copiar `huespedes/vitant/index.md` y `en/guests/vitant/index.md` a carpetas con la clave nueva y cambiar `propiedad`, `title`, `otra_url` y `description`.
3. Elegir colores (`identidad`) y `estilo` (`industrial` o `art-deco`; se pueden crear más en el CSS).
4. Generar el QR: `python3 -c "import segno; segno.make('https://edarji.mx/huespedes/<clave>/', error='q').save('docs/postales/qr-<clave>.svg', scale=10, border=4)"`.

## Ilustración de cada propiedad

Mientras `ilustracion.archivo` esté vacío se ve un marco «Ilustración en preparación». Para ponerla:
generar las versiones con `scripts/optimizar_fotos.py` (ver [fotografias.md](fotografias.md)), poner el nombre base en `archivo` y escribir `alt` en los dos idiomas.
El encargo de cada imagen está en `ilustracion.encargo`.
