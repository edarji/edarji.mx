# La gira · app privada

App familiar en `/gira/`: HTML, CSS y JavaScript sin dependencias. Se agrega a la pantalla de inicio del iPhone y funciona sin señal después de abrirla una vez con conexión.

**Este repositorio es público. El contenido solo entra cifrado.** No escribir fechas, lugares ni nombres en archivos, commits, issues ni PR.

| Archivo | Qué es |
|---|---|
| `gira/index.html`, `app.css`, `app.js` | La app. Sin contenido privado |
| `gira/datos.json` | Contenido cifrado (AES‑256‑GCM, PBKDF2) |
| `gira/portada.webp` | Mural que se ve antes de la clave, sin personas de la familia. El cartel con sus fotos va dentro de `datos.json`, cifrado |
| `gira/sw.js` | Copia para usarla sin señal. Cambiar `CACHE` si se agregan archivos |
| `scripts/cifrar_gira.mjs` | Genera `datos.json` a partir del contenido y la clave, que se guardan fuera del repositorio |

Para cambiar el contenido: editar el archivo privado, ejecutar `node scripts/cifrar_gira.mjs <contenido.mjs> <clave.txt>` y subir solo `gira/datos.json`. Con la misma clave, los teléfonos reciben el cambio al abrir la app con señal.

La página lleva `noindex` y no aparece en el mapa del sitio. No usa manifest: así iOS guarda en el ícono la dirección con la clave después del `#`, que nunca se envía al servidor.

## Bitácora y «Todos»

Las notas (localStorage) y las fotos (IndexedDB `gira`) viven solo en cada teléfono. «Registrar entrada» pasa el borrador y sus fotos (campo `e`) a una entrada del día y deja el campo en blanco. Las notas y fotos anteriores a este cambio se leen como una entrada más, sin moverlas; «Todos» acepta archivos de las dos versiones. «Compartir toda mi bitácora» crea un HTML que se puede leer solo y que «Todos» sabe juntar: las fotos llevan `data-dia` y las notas van en `#gira-datos`. Lo juntado se guarda en la base `gira-todos` de ese aparato, sin servidor. De cada persona se conserva el archivo más nuevo. A partir de 900 px de ancho, «Todos» usa la vista para pantalla grande.

## Actualización en los teléfonos

Al abrir la app, o al volver a ella con internet, se compara `iv` de `datos.json` con el de la versión abierta y se recarga si cambió. Por eso, aunque solo cambie el código, hay que volver a cifrar el contenido antes de publicar.

## Bitácora en la nube

Se activa solo si el contenido cifrado trae `nube: { base, sala, llave }`. `base` es la dirección REST de Firestore, `sala` un nombre secreto y `llave` una llave AES de 256 bits. Los tres valores viven fuera de este repositorio.

- Cada entrada y cada foto se cifran en el teléfono antes de subir. El servidor guarda bytes cifrados y la hora de escritura.
- Las reglas de Firestore solo permiten leer y escribir en la sala cuyo SHA-256 coincide.
- El teléfono sigue siendo la copia principal: sin señal todo funciona y lo pendiente sube después.
- Lo escrito antes de activar la nube no sube hasta que su dueño lo acepta en su teléfono.
- Solo se borra de la nube lo que alguien borra a mano.
