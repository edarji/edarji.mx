// Cifra el contenido de la app «La gira» para publicarlo en un repositorio abierto.
//
//   node scripts/cifrar_gira.mjs <contenido.mjs> <archivo-con-la-clave>
//
// El contenido y la clave viven FUERA de este repositorio. Aquí solo se guarda gira/datos.json,
// cifrado con AES-256-GCM y una llave derivada con PBKDF2 (los mismos parámetros que gira/app.js).
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const VUELTAS = 600000;
const [, , contenido, archivoClave] = process.argv;
if (!contenido || !archivoClave) {
  console.error('Uso: node scripts/cifrar_gira.mjs <contenido.mjs> <archivo-con-la-clave>');
  process.exit(1);
}

const { default: datos } = await import(pathToFileURL(resolve(contenido)));
const clave = readFileSync(archivoClave, 'utf8').toLowerCase().replace(/[^a-z0-9]/g, '');
const sal = crypto.getRandomValues(new Uint8Array(16));
const iv = crypto.getRandomValues(new Uint8Array(12));
const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(clave), 'PBKDF2', false, ['deriveKey']);
const llave = await crypto.subtle.deriveKey(
  { name: 'PBKDF2', hash: 'SHA-256', salt: sal, iterations: VUELTAS },
  base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
const cifrado = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, llave, new TextEncoder().encode(JSON.stringify(datos)));

const b64 = (b) => Buffer.from(b).toString('base64');
const salida = new URL('../gira/datos.json', import.meta.url);
writeFileSync(salida, JSON.stringify({ v: 1, vueltas: VUELTAS, sal: b64(sal), iv: b64(iv), datos: b64(cifrado) }) + '\n');
console.log(`gira/datos.json: ${datos.dias.length} días cifrados`);
