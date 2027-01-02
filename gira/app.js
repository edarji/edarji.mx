'use strict';
// La gira: app familiar. El contenido llega cifrado en datos.json y se abre con la clave en el teléfono.
// La bitácora vive en el teléfono; si el contenido trae «nube», lo registrado se respalda cifrado y lo ve la familia.
(() => {
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mem = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('gira.' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('gira.' + k, JSON.stringify(v)); return true; } catch { return false; } },
};
const ORDEN = ['emi', 'pau', 'fava', 'eda'];
let D, pasos = [], yo = mem.get('yo', null), tab = 'ahora', ver = null, quien = null, diaBit = null;
let hechos = new Set(mem.get('hechos', [])), logros = new Set(mem.get('logros', []));

/* ---------- Actualización: al volver a la app se pregunta si hay contenido nuevo ----------
   Cada vez que se cifra cambia «iv», así que sirve de número de edición. No interrumpe si se está escribiendo, guardando o viendo una foto. */
let edicion = '', revisado = 0;
const ocupado = () => guardando || $('dialog[open]') || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName);
async function alDia() {
  if (!D || document.hidden || ocupado() || Date.now() - revisado < 60000) return;
  revisado = Date.now();
  try {
    const j = await (await fetch('datos.json', { cache: 'no-cache' })).json();
    if (j.iv && j.iv !== edicion && !document.hidden && !ocupado()) location.reload();
  } catch { /* sin red: se queda la versión guardada */ }
}

/* ---------- Candado ---------- */
const limpia = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const bytes = (b) => Uint8Array.from(atob(b), (c) => c.charCodeAt(0));
async function abrir(clave) {
  const r = await fetch('datos.json', { cache: 'no-cache' });
  if (!r.ok) throw new Error('red');
  const j = await r.json(), te = new TextEncoder();
  const base = await crypto.subtle.importKey('raw', te.encode(limpia(clave)), 'PBKDF2', false, ['deriveKey']);
  const llave = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes(j.sal), iterations: j.vueltas },
    base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  let claro;
  try { claro = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(j.iv) }, llave, bytes(j.datos)); }
  catch { throw new Error('clave'); }
  edicion = j.iv; revisado = Date.now();
  return JSON.parse(new TextDecoder().decode(claro));
}

/* ---------- Tiempo ---------- */
const DIAS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'], MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const fecha = (f) => { const [a, m, d] = f.split('-').map(Number); return { d, m: MESES[m - 1], s: DIAS[new Date(Date.UTC(a, m - 1, d)).getUTCDay()] }; };
const instante = (dia, h) => Date.parse(dia.f + 'T00:00:00' + dia.z) + (+h.slice(0, 2) * 60 + +h.slice(3)) * 60000;
const reloj = (h) => String(+h.slice(0, 2) % 24).padStart(2, '0') + h.slice(2);
const ahora = () => Date.now();
const horaEn = (tz) => new Intl.DateTimeFormat('es-MX', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: tz }).format(ahora());
// Paso vigente: el último que ya empezó (o empieza en menos de media hora); si ya está hecho, el siguiente pendiente.
function vigente() {
  let i = 0;
  pasos.forEach((p, k) => { if (p.t - 1800000 <= ahora()) i = k; });
  while (i < pasos.length - 1 && hechos.has(pasos[i].id)) i++;
  return i;
}
function falta(t) {
  const m = Math.round((t - ahora()) / 60000);
  if (m < -720) return 'Ya pasó';
  if (m <= 0) return 'Es ahora';
  if (m < 60) return `Faltan ${m} min`;
  if (m < 1440) { const h = Math.floor(m / 60), r = m % 60; return `Faltan ${h} h${r ? ` ${r} min` : ''}`; }
  const d = Math.round(m / 1440); return d === 1 ? 'Falta un día' : `Faltan ${d} días`;
}

/* ---------- Escenario ---------- */
function escena(activo, alto, frase) {
  const x = { emi: 4, pau: 78, fava: 187, eda: 279 }, w = { emi: 80, pau: 113, fava: 104, eda: 112 };
  const pos = ORDEN.map((k) => `<g data-p="${k}" class="${k === activo ? 'on' : ''}">
    <path d="M${x[k] + w[k] / 2 - 9} 0h18L${x[k] + w[k] / 2 + 54} 300H${x[k] + w[k] / 2 - 54}Z" fill="url(#luz)" opacity="${k === activo || !activo ? .8 : 0}"/>
    <ellipse cx="${x[k] + w[k] / 2}" cy="297" rx="46" ry="7" fill="#000" opacity=".5"/>
    <use href="#i-${k}" x="${x[k]}" y="110" width="${w[k]}" height="188"/></g>`).join('');
  const tablas = Array.from({ length: 13 }, (_, i) => `<path d="M${200 + (i - 6) * 30} 288L${200 + (i - 6) * 52} 330" stroke="#1d0f09" stroke-width="2"/>`).join('');
  const candilejas = Array.from({ length: 9 }, (_, i) => `<path d="M${14 + i * 44} 330a10 11 0 0 1 20 0z" fill="#ffd796"/>`).join('');
  return `<div class="escenario ${alto ? 'alto' : ''} ${activo ? '' : 'todos'}"><svg viewBox="0 0 400 330" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <path d="M0 286H400V330H0Z" fill="#5a2a18"/><path d="M0 286H400V291H0Z" fill="#a2603a"/>${tablas}${pos}${candilejas}</svg>
    ${frase ? `<p class="graffiti">${esc(frase)}</p>` : ''}</div>`;
}
// Título de letras recortadas; quien usa lector de pantalla oye la frase completa.
const recorte = (t) => `<h1 class="recorte" aria-label="${esc(t)}">${t.split(' ').map((p) => `<span aria-hidden="true">${[...p].map((c) => `<i>${esc(c)}</i>`).join('')}</span>`).join('')}</h1>`;
const portada = (frase, titulo) => `<div class="mural"><p class="graffiti">${esc(frase)}</p>${titulo ? `<h1>${esc(titulo)}</h1>` : ''}</div>`;
// Telón: el mural aparece al abrir la app y se quita solo o al tocarlo.
function telon() {
  const t = document.createElement('div'); t.className = 'telon'; t.innerHTML = portada('toca para salir a escena', 'La gira');
  const fuera = () => t.remove();
  t.addEventListener('click', fuera); document.body.append(t);
  setTimeout(() => { t.classList.add('sube'); setTimeout(fuera, 500); }, 1900);
}
const color = () => document.documentElement.style.setProperty('--yo', D && yo ? D.banda[yo].col : '#efb975');

/* ---------- Pantallas ---------- */
function pintaElegir() {
  $('#tabs').hidden = true;
  $('#app').innerHTML = `<div class="quien">${portada('')}${recorte('¿Quién eres?')}</div><section class="elegir">` + ORDEN.map((k) => {
    const b = D.banda[k];
    return `<button type="button" data-yo="${k}" style="--c:${b.col}"><svg aria-hidden="true"><use href="#i-${k}"/></svg><span><b>${esc(b.n)}</b><span>${esc(b.r)}</span></span></button>`;
  }).join('') + `</section>`;
}

// Quien tiene fichas «diario» recibe una distinta cada día en «Ahora», sin pedirla.
function datoDelDia(d) {
  const x = D.banda[yo].x; if (!x?.diario) return '';
  const n = x.l.length, [t, txt] = x.l[(D.dias.indexOf(d) - 1 + n) % n];
  return `<article class="pegote dato"><svg aria-hidden="true"><use href="#i-${esc(x.ic)}"/></svg><div><h3>${esc(t)}</h3><p>${esc(txt)}</p></div></article>`;
}
// Relato y datos del destino, plegados para no estorbar a los pasos.
let leyendo = false;   // «Ahora» se repinta cada minuto: no debe cerrarse a media lectura
document.addEventListener('toggle', (e) => { if (e.target.matches?.('.lectura')) leyendo = e.target.open; }, true);
function lectura(d) {
  const q = D.lectura; if (!q || (d && !q.dias.includes(d.f))) return '';
  const fichas = (l) => `<ul class="fichas">${l.map(([t, x]) => `<li><b>${esc(t)}</b><p>${esc(x)}</p></li>`).join('')}</ul>`;
  return `<details class="lectura" ${leyendo ? 'open' : ''}><summary><span class="n">${esc(q.t)}<small>Historia y datos curiosos</small></span></summary>${fichas(q.l)}<h3>Para presumir en la mesa</h3>${fichas(q.d)}</details>`;
}
function pintaAhora() {
  const v = vigente(), i = ver ?? v, p = pasos[i], d = p.dia, f = fecha(d.f), listo = hechos.has(p.id);
  const despues = pasos[i + 1];
  $('#app').innerHTML = escena(yo, false, d.n) + `<section class="cuerpo">
    <p class="donde"><span>${f.s} ${f.d} ${f.m}, ${esc(d.c)}</span><span>${D.relojes.map(([n, tz]) => `${esc(n)} ${horaEn(tz)}`).join(' / ')}</span></p>
    <article class="paso">
      <p class="hora"><b>${reloj(p.h)}</b><small>${listo ? 'Hecho' : falta(p.t)}<br>${p.ok ? 'Confirmado' : p.prop ? 'Sugerencia' : 'En el plan'}</small></p>
      <h2>${esc(p.t0)}</h2>
      <p class="x">${esc(p.x)}</p>
      ${p.av ? `<p class="ojo">${esc(p.av)}</p>` : ''}
      <button class="grande" type="button" data-acc="listo">${listo ? 'Desmarcar' : despues ? 'Listo, ¿qué sigue?' : 'Fin de la gira'}</button>
      <div class="fila">
        ${p.m ? `<a class="b" href="${esc(p.m)}">Cómo llegar</a>` : ''}
        ${p.web ? `<a class="b" href="${esc(p.web)}" target="_blank" rel="noopener">${esc(p.wt || 'Ver horarios')}</a>` : ''}
        ${(p.b ?? []).map(([t, u]) => `<a class="b" href="${esc(u)}">${esc(t)}</a>`).join('')}
        ${d.hotel ? `<a class="b" href="https://maps.apple.com/?daddr=${encodeURIComponent(d.hotel)}&dirflg=r">Me perdí: al hotel</a>` : ''}
      </div>
      <div class="nav"><button type="button" data-acc="ant" ${i ? '' : 'disabled'}>Anterior</button>
        ${i === v ? `<span>${i + 1} de ${pasos.length}</span>` : '<button type="button" data-acc="hoy">Volver a ahora</button>'}
        <button type="button" data-acc="sig" ${despues ? '' : 'disabled'}>Siguiente</button></div>
    </article>
    <p class="voz">${esc(d.v[yo])}<cite>La voz de ${esc(D.banda[yo].r.toLowerCase())}, solo en tu teléfono</cite></p>
    ${lectura(d)}
    ${datoDelDia(d)}
    ${d.reto ? `<article class="reto"><p>Reto de hoy, para los cuatro</p><h3>${esc(d.reto[0])}</h3><p class="x">${esc(d.reto[1])}</p>
      <div class="fila"><button class="b" type="button" data-logro="reto-${d.f}" aria-pressed="${logros.has('reto-' + d.f)}">${logros.has('reto-' + d.f) ? 'Superado ×' : 'Reto superado'}</button><button class="b" type="button" data-acc="prueba" data-dia="${d.f}">Guardar la prueba</button></div></article>` : ''}
  </section>`;
}

function pintaRuta() {
  const hoy = pasos[vigente()].dia;
  $('#app').innerHTML = `<header class="cab">${recorte('La ruta')}<p>${D.dias.length} días. Toca un día para abrirlo y un paso para verlo completo.</p></header>` +
    D.dias.map((d) => {
      const f = fecha(d.f);
      return `<details class="${d === hoy ? 'hoy' : ''}" ${d === hoy ? 'open' : ''}><summary><span class="d">${f.d}<small>${f.s} ${f.m}</small></span><span class="n">${esc(d.n)}<small>${esc(d.c)}</small></span></summary>
      <ul class="lista">${pasos.filter((p) => p.dia === d).map((p) => `<li><button type="button" data-paso="${p.i}"><time>${reloj(p.h)}</time><span class="${hechos.has(p.id) ? 'hecho' : ''}">${esc(p.t0)}${p.prop ? '<small>Sugerencia</small>' : ''}</span></button></li>`).join('')}</ul></details>`;
    }).join('') + `<div class="cuerpo">${lectura()}<p class="nota">${esc(D.revisado)} Emergencias en el Reino Unido: <a href="tel:999" style="color:inherit">999</a>.</p></div>`;
}

const discos = (l) => l.map(([t, a]) => `<a class="disco" href="https://open.spotify.com/search/${encodeURIComponent(t + ' ' + a)}" target="_blank" rel="noopener"><div>${esc(t)}<br><span>${esc(a)}</span></div><i>Oír</i></a>`).join('');
function pintaBanda() {
  const k = quien ?? yo, b = D.banda[k];
  $('#app').innerHTML = `<header class="cab">${recorte('La banda')}</header>
    <div class="chicos">${ORDEN.map((q) => `<button type="button" data-quien="${q}" aria-pressed="${q === k}" style="--c:${D.banda[q].col}">${esc(D.banda[q].n)}</button>`).join('')}</div>
    <div style="--c:${b.col}"><div class="cartel"><svg aria-hidden="true"><use href="#i-${k}"/></svg><div><h2>${esc(b.r)}</h2><p>${esc(b.lema)}</p></div></div>
    <section class="cuerpo">${b.x ? `${b.x.ic ? `<div class="pegote"><svg aria-hidden="true"><use href="#i-${esc(b.x.ic)}"/></svg><h3>${esc(b.x.t)}</h3></div>` : `<h3>${esc(b.x.t)}</h3>`}<ul class="fichas">${b.x.l.map(([t, x, m]) => `<li><b>${esc(t)}</b><p>${esc(x)}</p>${m ? `<a href="${esc(m)}">Cómo llegar</a>` : ''}</li>`).join('')}</ul>${b.x.d ? discos(b.x.d) : ''}` : ''}<h3>Misiones</h3><ul class="cosas">${b.m.map(([t, x, m], i) => {
      const id = k + i, on = logros.has(id);
      return `<li><button type="button" class="ck" role="checkbox" aria-checked="${on}" aria-label="${esc(t)}" data-logro="${id}">${on ? '×' : ''}</button><div><b>${esc(t)}</b><p>${esc(x)}</p>${m ? `<a href="${esc(m)}">Cómo llegar</a>` : ''}</div></li>`;
    }).join('')}</ul>
    <h3>Para los audífonos</h3>${discos(b.d)}
    <p style="margin-top:24px"><button class="b" type="button" data-acc="cambiar" style="width:100%">Cambiar de persona en este teléfono</button></p></section></div>`;
}

/* ---------- Bitácora: texto en localStorage, fotos en IndexedDB ----------
   Cada entrada es { id, h, x } en «entradas»[día] y sus fotos llevan su id en «e».
   Lo que se está escribiendo vive en «borrador» y sus fotos llevan e = BORRADOR.
   Lo guardado antes de que hubiera entradas («notas» y fotos sin «e») se lee como la entrada PREVIA, sin moverlo. */
const BORRADOR = 'borrador', PREVIA = 'previa';
let guardando = 0;
function entradasDe({ notas = {}, entradas = {}, fotos = [] }, dia) {
  const es = (entradas[dia] ?? []).map((q) => ({ ...q, fotos: [] }));
  let previa = es.find((q) => q.id === PREVIA);
  if (!previa) es.unshift(previa = { id: PREVIA, h: '', x: notas[dia] || '', fotos: [] });
  // Una foto sin entrada conocida nunca se esconde: cae en la previa.
  for (const f of fotos) if (f.dia === dia && f.e !== BORRADOR) (es.find((q) => q.id === f.e) ?? previa).fotos.push(f);
  return es.filter((q) => q.x || q.fotos.length);
}
const mio = (fotos) => ({ notas: mem.get('notas', {}), entradas: mem.get('entradas', {}), fotos });
const textoDe = (es) => es.filter((q) => q.x).map((q) => (q.h ? q.h + '\n' : '') + q.x).join('\n\n');
// La hora se guarda ya escrita, para que no cambie al leerla en otro huso.
function marca(dia) {
  const a = new Date(ahora()), dos = (n) => String(n).padStart(2, '0'), f = `${a.getFullYear()}-${dos(a.getMonth() + 1)}-${dos(a.getDate())}`;
  return f === dia ? `${dos(a.getHours())}:${dos(a.getMinutes())}` : `Anotado el ${a.getDate()} ${MESES[a.getMonth()]}`;
}
async function registra() {
  if (guardando) return aviso('Espera un momento: se están guardando las fotos.');
  guardando++;
  try {
    const dia = diaBit, borr = mem.get('borrador', {}), x = (borr[dia] ?? '').trim();
    const nuevas = (await fotosDe(dia).catch(() => [])).filter((f) => f.e === BORRADOR);
    if (!x && !nuevas.length) return aviso('Escribe algo o agrega una foto primero.');
    const antes = mem.get('entradas', {}), id = 'e' + ahora();
    if (!mem.set('entradas', { ...antes, [dia]: [...(antes[dia] ?? []), { id, k: yo, h: marca(dia), x }] })) return aviso('No se pudo registrar: el teléfono no tiene espacio.');
    try { if (nuevas.length) await tx('readwrite', (t) => { let q; for (const f of nuevas) q = t.put({ ...f, e: id }); return q; }); }
    catch { mem.set('entradas', antes); return aviso('No se pudo registrar. Lo que escribiste sigue aquí.'); }
    delete borr[dia]; mem.set('borrador', borr);
    if (dia === diaBit && $('#nota')) { $('#nota').value = ''; await pintaFotos(); aviso('Entrada registrada. Va la siguiente.'); }
    sincroniza();
  } finally { guardando--; }
}
async function borraEntrada(id) {
  const dia = diaBit, es = mem.get('entradas', {}); let fs = [];
  try {
    fs = (entradasDe(mio(await fotosDe(dia)), dia).find((q) => q.id === id)?.fotos) ?? [];
    if (fs.length) await tx('readwrite', (t) => { let q; for (const f of fs) q = t.delete(f.id); return q; });
  } catch { return aviso('No se pudo borrar. Inténtalo otra vez.'); }
  if (id === PREVIA) { const n = mem.get('notas', {}); delete n[dia]; mem.set('notas', n); }
  else { es[dia] = (es[dia] ?? []).filter((q) => q.id !== id); mem.set('entradas', es); }
  if (D.nube && estadoN()) olvidaN(nombreE(estadoN().ap, dia, id), fs, true);
  await pintaFotos(); aviso('Entrada borrada.');
}
async function borraFoto(id) {
  const f = await tx('readonly', (s) => s.get(id)), dia = f.dia, suya = f.e === BORRADOR ? null : entradasDe(mio(await fotosDe(dia)), dia).find((q) => q.fotos.some((z) => z.id === id));
  await tx('readwrite', (s) => s.delete(id));
  if (suya && D.nube && estadoN()) olvidaN(nombreE(estadoN().ap, dia, suya.id), [f], !suya.x && suya.fotos.length === 1);
  $('#visor').close(); pintaFotos();
}
let base;
const db = () => base ??= new Promise((ok, no) => {
  const r = indexedDB.open('gira', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('fotos', { keyPath: 'id', autoIncrement: true }).createIndex('dia', 'dia');
  r.onsuccess = () => ok(r.result); r.onerror = () => { base = null; no(r.error); };
});
const tx = async (modo, f) => { const b = await db(); return new Promise((ok, no) => { const t = b.transaction('fotos', modo), q = f(t.objectStore('fotos')); t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => no(t.error); }); };
const fotosDe = (dia) => tx('readonly', (s) => s.index('dia').getAll(dia));
async function achica(file) {
  const url = URL.createObjectURL(file);
  try {
    const im = new Image(); im.src = url; await im.decode();
    const e = Math.min(1, 1400 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.round(im.naturalWidth * e); c.height = Math.round(im.naturalHeight * e);
    c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', .82);   // el lienzo también borra la ubicación y demás metadatos
  } finally { URL.revokeObjectURL(url); }
}
async function pintaBitacora() {
  diaBit ??= pasos[vigente()].dia.f;
  const d = D.dias.find((q) => q.f === diaBit), borr = mem.get('borrador', {});
  $('#app').innerHTML = `<header class="cab">${recorte('Bitácora')}<p>Lo que pasó de verdad, contado por ti.</p></header><section class="cuerpo"><div class="bloque">
    <select id="dia" aria-label="Día">${D.dias.map((q) => { const f = fecha(q.f); return `<option value="${q.f}" ${q.f === diaBit ? 'selected' : ''}>${f.s} ${f.d} ${f.m}: ${esc(q.n)}</option>`; }).join('')}</select>
    <textarea id="nota" aria-label="Nueva entrada" placeholder="¿Qué se comió, qué se oyó, quién se perdió?">${esc(borr[diaBit])}</textarea>
    <div class="fotos" id="fotos"></div>
    <span><input type="file" id="foto" accept="image/*" multiple><label class="b" for="foto">Agregar fotos</label></span>
    <button class="grande" type="button" data-acc="registra">Registrar entrada</button>
    <p class="aviso" id="msg" role="status"></p></div>
    <div id="nube" role="status" style="margin-top:14px"></div>
    <div id="entradas"></div>
    <div class="fila"><button class="b" type="button" data-acc="dia">Compartir este día</button><button class="b" type="button" data-acc="todo">Compartir toda mi bitácora</button></div>
    <p class="nota" style="margin-top:14px">${D.nube ? 'Lo que registras sube solo, cifrado, y los cuatro lo ven en «Todos». Lo que escribes sin registrar se queda en este teléfono. Si borras una entrada, se borra para todos.' : 'Todo se guarda solo en este teléfono. Si borras la app, se borra también. Comparte tu bitácora cada noche: ese archivo es tu respaldo y el que se junta en «Todos».'}</p></section>
    <dialog id="visor"></dialog>`;
  await pintaFotos();
}
async function pintaFotos() {
  const caja = $('#fotos'), dia = diaBit; if (!caja) return;
  try {
    const fs = await fotosDe(dia); if (dia !== diaBit || !caja.isConnected) return;
    const mini = (f) => `<button type="button" data-foto="${f.id}" aria-label="Ver foto"><img src="${f.src}" alt=""></button>`;
    caja.innerHTML = fs.filter((f) => f.e === BORRADOR).map(mini).join('');
    const es = entradasDe(mio(fs), dia).reverse();   // la más nueva queda junto al campo
    $('#entradas').innerHTML = es.length ? `<h3>${es.length === 1 ? 'Una entrada' : es.length + ' entradas'} este día</h3>` + es.map((q) => `<article class="entrada"><header><span>${esc(q.h || 'Anotado antes')}</span><button type="button" data-quita="${esc(q.id)}">Borrar</button></header>${q.x ? `<p>${esc(q.x)}</p>` : ''}<div class="fotos">${q.fotos.map(mini).join('')}</div></article>`).join('') : '';
  } catch { aviso('Este teléfono no dejó abrir las fotos guardadas.'); }
  pintaNube();
}
const aviso = (t) => { const m = $('#msg'); if (m) m.textContent = t; };
async function comparte(datos, nombre) {
  try {
    if (navigator.canShare?.(datos)) { await navigator.share(datos); return; }
  } catch (e) { if (e.name === 'AbortError') return; }
  const a = document.createElement('a'), f = datos.files?.[0] ?? new File([datos.text], nombre, { type: 'text/plain' });
  a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
const archivo = (src, n) => new File([bytes(src.split(',')[1])], n, { type: 'image/jpeg' });
async function comparteDia() {
  const d = D.dias.find((q) => q.f === diaBit), f = fecha(diaBit), es = entradasDe(mio(await fotosDe(diaBit).catch(() => [])), diaBit), n = textoDe(es), fs = es.flatMap((q) => q.fotos);
  if (!es.length) return aviso('Este día no tiene entradas registradas.');
  const text = `${d.n} (${f.d} ${f.m}), por ${D.banda[yo].n}\n\n${n}`, datos = { text };
  if (fs.length) datos.files = fs.map((q, i) => archivo(q.src, `${diaBit}-${i + 1}.jpg`));
  await comparte(datos, `bitacora-${diaBit}.txt`);
}
// Un solo archivo sirve para leerse en cualquier teléfono y para juntarse en «Todos»:
// las fotos llevan su día (data-dia) y las notas van aparte en #gira-datos.
async function comparteTodo() {
  const notas = {}, entradas = {}, cuerpo = [], borr = mem.get('borrador', {}); let hay = 0, sueltas = 0;
  aviso('Armando tu archivo…');
  for (const d of D.dias) {
    const fs = await fotosDe(d.f).catch(() => []), es = entradasDe(mio(fs), d.f);
    if ((borr[d.f] ?? '').trim() || fs.some((q) => q.e === BORRADOR)) sueltas++;
    if (!es.length) continue;
    const f = fecha(d.f); hay++;
    notas[d.f] = textoDe(es);   // para teléfonos con la versión anterior
    entradas[d.f] = es.map(({ id, h, x }) => ({ id, h, x }));
    cuerpo.push(`<h2>${esc(d.n)}</h2><p><i>${f.s} ${f.d} ${f.m}, ${esc(d.c)}</i></p>`, ...es.flatMap((n) => [`${n.h ? `<p><b>${esc(n.h)}</b></p>` : ''}<p style="white-space:pre-wrap">${esc(n.x)}</p>`, ...n.fotos.map((q) => `<img data-dia="${d.f}" data-e="${esc(n.id)}" src="${q.src}" alt="">`)]));
  }
  if (!hay) return aviso('Todavía no hay entradas registradas que compartir.');
  const nom = D.banda[yo].n, datos = JSON.stringify({ gira: 1, k: yo, hecho: ahora(), notas, entradas }).replace(/</g, '\\u003c');
  const html = [`<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Bitácora de ${esc(nom)}</title><style>body{max-width:640px;margin:auto;padding:24px;background:#10191e;color:#f2e6d2;font:18px/1.55 Georgia,serif}img{max-width:100%;margin:8px 0}h1,h2{font-family:"Arial Narrow",sans-serif;color:${D.banda[yo].col}}</style><h1>La gira, según ${esc(nom)}</h1>`, ...cuerpo, `<script type="application/json" id="gira-datos">${datos}</script></html>`];
  aviso(sueltas ? 'Ojo: tienes algo escrito sin registrar y no va en este archivo.' : '');
  await comparte({ files: [new File(html, `bitacora-${nom.toLowerCase()}.html`, { type: 'text/html' })] });
}

/* ---------- Nube: respaldo cifrado de la bitácora, compartido por la familia ----------
   Solo existe si el contenido cifrado trae «nube» = { base, sala, llave }. Al servidor llegan bytes cifrados y una hora.
   Nada se borra por deducción: si un teléfono pierde sus datos, lo que subió se queda. Solo borra quien toca «Borrar».
   Estado en «nube»: ap (este aparato), listas (ya subidas), borrar (por borrar), viejas (escritas antes de haber nube; esperan permiso), marca (hasta dónde se leyó). */
let baseN, llaveN, enCurso = null, otraVuelta = false, falloN = false;
const PARTE = 900000;   // un documento admite 1 MiB
const estadoN = () => mem.get('nube', null);
const mutaN = (f) => { const e = estadoN(); f(e); if (!mem.set('nube', e)) throw new Error('espacio'); return e; };
const dbN = () => baseN ??= new Promise((ok, no) => {
  const r = indexedDB.open('gira-nube', 1);
  r.onupgradeneeded = () => { r.result.createObjectStore('e', { keyPath: 'n' }); r.result.createObjectStore('f', { keyPath: 'n' }); };
  r.onsuccess = () => ok(r.result); r.onerror = () => { baseN = null; no(r.error); };
});
const txN = async (s, modo, f) => { const b = await dbN(); return new Promise((ok, no) => { const t = b.transaction(s, modo), q = f(t.objectStore(s)); t.oncomplete = () => ok(q?.result); t.onerror = t.onabort = () => no(t.error); }); };
const b64 = (u) => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
const llaveNube = () => llaveN ??= crypto.subtle.importKey('raw', bytes(D.nube.llave), 'AES-GCM', false, ['encrypt', 'decrypt']);
// El nombre del documento va autenticado: nadie puede cambiar uno por otro.
async function sella(n, u) {
  const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: new TextEncoder().encode(n) }, await llaveNube(), u));
  const r = new Uint8Array(12 + c.length); r.set(iv); r.set(c, 12); return r;
}
const descifra = async (n, u) => new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.subarray(0, 12), additionalData: new TextEncoder().encode(n) }, await llaveNube(), u.subarray(12)));
const rutaN = () => D.nube.base.replace(/^.*?\/v1\//, '') + '/gira/' + D.nube.sala;
async function pideN(url, cuerpo) {
  const r = await fetch(D.nube.base + url, { ...(cuerpo && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) }), signal: AbortSignal.timeout?.(60000) });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error('nube ' + r.status);
  return r.json();
}
const escribeN = (writes) => pideN(':commit', { writes });
const docN = (col, n, u) => ({ update: { name: `${rutaN()}/${col}/${n}`, fields: { d: { bytesValue: b64(u) } } }, updateTransforms: [{ fieldPath: 't', setToServerValue: 'REQUEST_TIME' }] });
const partesDe = (f) => Math.ceil((bytes(f.src.split(',')[1]).length + 28) / PARTE);
const nombreE = (ap, dia, id) => `${ap}-${id === PREVIA ? PREVIA + '-' + dia : id}`;
async function localesN(ap) {
  const m = mio(await tx('readonly', (s) => s.getAll()));
  return D.dias.flatMap((d) => entradasDe(m, d.f).map((q) => ({ ...q, dia: d.f, n: nombreE(ap, d.f, q.id) })));
}
async function preparaN() {
  if (estadoN()) return;
  const ap = b64(crypto.getRandomValues(new Uint8Array(9))).replace(/[+/]/g, 'x');
  const viejas = (await localesN(ap)).map((q) => q.n);
  if (!estadoN()) mem.set('nube', { ap, listas: {}, borrar: [], viejas, marca: '' });
}
// Anota lo que hay que quitar de la nube; se cumple en cuanto haya señal.
function olvidaN(n, fotos, entera) {
  if (!D.nube || !estadoN()) return;
  mutaN((e) => {
    e.viejas = e.viejas.filter((v) => v !== n || !entera); delete e.listas[n];
    e.borrar.push({ n: entera ? n : '', f: fotos.flatMap((f) => Array.from({ length: partesDe(f) }, (_, i) => `${e.ap}-f${f.id}-${i}`)) });
  });
  sincroniza();
}
async function subeN() {
  const { ap } = estadoN();
  for (const q of await localesN(ap)) {
    let e = estadoN(); if (e.listas[q.n] || e.viejas.includes(q.n)) continue;
    const fotos = [];
    for (const f of q.fotos) {
      const n = `${ap}-f${f.id}`, p = partesDe(f); fotos.push({ n, p });
      const c = await sella(n, bytes(f.src.split(',')[1]));
      for (let i = 0; i < p; i++) await escribeN([docN('f', `${n}-${i}`, c.subarray(i * PARTE, (i + 1) * PARTE))]);
    }
    // Pudo borrarse mientras subía: entonces no se publica (y lo ya subido se limpia con «borrar»).
    const aun = (await localesN(ap)).find((z) => z.n === q.n);
    if (!aun || aun.fotos.length !== q.fotos.length) { otraVuelta = true; continue; }
    await escribeN([docN('e', q.n, await sella(q.n, new TextEncoder().encode(JSON.stringify({ k: q.k ?? yo, dia: q.dia, id: q.id, h: q.h, x: q.x, fotos }))))]);
    mutaN((s) => { if (!s.borrar.some((z) => z.n === q.n)) s.listas[q.n] = 1; });
  }
  for (let z; (z = estadoN().borrar[0]);) {
    const w = z.f.map((n) => ({ delete: `${rutaN()}/f/${n}` }));
    if (z.n) w.unshift(docN('e', z.n, await sella(z.n, new TextEncoder().encode('{"borrada":1}'))));
    if (w.length) await escribeN(w);
    mutaN((e) => { e.borrar.shift(); });
  }
}
async function bajaN() {
  let cambio = false; const { ap } = estadoN(), dias = new Set(D.dias.map((d) => d.f));
  const m = estadoN().marca, desde = m && new Date(Date.parse(m) - 120000).toISOString();   // relee dos minutos, por si algo llegó tarde
  for (let salto = 0; ;) {
    const r = await pideN(`/gira/${D.nube.sala}:runQuery`, { structuredQuery: { from: [{ collectionId: 'e' }], orderBy: [{ field: { fieldPath: 't' } }], limit: 100, offset: salto,
      ...(desde && { where: { fieldFilter: { field: { fieldPath: 't' }, op: 'GREATER_THAN', value: { timestampValue: desde } } } }) } });
    const docs = (r ?? []).filter((q) => q.document).map((q) => q.document);
    for (const d of docs) {
      const n = d.name.split('/').pop(); let j;
      try { j = JSON.parse(new TextDecoder().decode(await descifra(n, bytes(d.fields.d.bytesValue)))); } catch { continue; }
      const antes = await txN('e', 'readonly', (s) => s.get(n));
      if (j.borrada) { if (antes) { await txN('e', 'readwrite', (s) => s.delete(n)); cambio = true; } continue; }
      if (!ORDEN.includes(j.k) || !dias.has(j.dia)) continue;
      const q = { n, k: j.k, dia: j.dia, id: String(j.id), h: String(j.h ?? ''), x: String(j.x ?? ''), fotos: j.fotos ?? [] };
      if (JSON.stringify(q) !== JSON.stringify(antes)) { await txN('e', 'readwrite', (s) => s.put(q)); cambio = true; }
    }
    if (docs.length) mutaN((e) => { e.marca = docs.at(-1).fields.t.timestampValue; });
    if (docs.length < 100) break;
    salto += 100;
  }
  // Fotos que faltan aquí. Las propias ya están en este aparato, salvo que se hayan perdido.
  const es = await txN('e', 'readonly', (s) => s.getAll()), hay = new Set(await txN('f', 'readonly', (s) => s.getAllKeys())), mias = new Set((await tx('readonly', (s) => s.getAllKeys())).map((i) => `${ap}-f${i}`)), usadas = new Set();
  for (const f of es.flatMap((q) => q.fotos)) {
    usadas.add(f.n); if (hay.has(f.n) || mias.has(f.n)) continue;
    const ps = [];
    for (let i = 0; i < f.p; i++) { const d = await pideN(`/gira/${D.nube.sala}/f/${f.n}-${i}`); if (d) ps.push(bytes(d.fields.d.bytesValue)); }
    if (ps.length !== f.p) continue;
    try { const b = await descifra(f.n, new Uint8Array(await new Blob(ps).arrayBuffer())); await txN('f', 'readwrite', (s) => s.put({ n: f.n, b })); cambio = true; } catch { /* dañada: se vuelve a pedir después */ }
  }
  for (const n of hay) if (!usadas.has(n)) await txN('f', 'readwrite', (s) => s.delete(n));
  return cambio;
}
function sincroniza() {
  if (!D?.nube || !yo) return;
  if (enCurso) { otraVuelta = true; return enCurso; }
  return enCurso = (async () => {
    let cambio = false; falloN = false;
    try { await preparaN(); do { otraVuelta = false; await subeN(); cambio = await bajaN() || cambio; } while (otraVuelta); }
    catch { falloN = true; }
    enCurso = null; pintaNube();
    if (cambio && tab === 'todos' && !$('dialog[open]')) pintaTodos($('#msg')?.textContent ?? '');
  })();
}
async function pintaNube() {
  const c = $('#nube'); if (!c || !D.nube) return;
  const e = estadoN(); if (!e) { c.textContent = ''; return; }
  const ls = await localesN(e.ap).catch(() => []), v = ls.filter((q) => e.viejas.includes(q.n)).length, faltan = ls.filter((q) => !e.listas[q.n] && !e.viejas.includes(q.n)).length + e.borrar.length;
  c.innerHTML = (v && !e.quedan ? `<div class="permiso"><p>${v === 1 ? 'Tienes una entrada escrita' : `Tienes ${v} entradas escritas`} antes de que hubiera nube. Si ${v === 1 ? 'la' : 'las'} subes, ${v === 1 ? 'queda respaldada' : 'quedan respaldadas'} y los cuatro ${v === 1 ? 'la' : 'las'} pueden leer.</p><div class="fila"><button class="b" type="button" data-acc="nube-si">Subir</button><button class="b" type="button" data-acc="nube-no">Dejar solo aquí</button></div></div>` : '')
    + (v && e.quedan ? `<button class="b" type="button" data-acc="nube-si">Subir también ${v === 1 ? 'la que quedó' : `las ${v} que quedaron`} solo aquí</button>` : '')
    + `<p class="nota">${faltan ? `${faltan === 1 ? 'Falta un cambio' : `Faltan ${faltan} cambios`} por subir. ${falloN ? 'Se intenta otra vez al haber señal.' : 'Subiendo…'}` : falloN ? 'Sin conexión con la nube. Lo de este teléfono sigue aquí.' : 'Lo registrado ya está en la nube.'}</p>`;
}

/* ---------- Todos: junta la nube y los archivos de la banda en este aparato ---------- */
let baseT, urls = [], carrete = [], cuadro = 0, pase = null;
const dbT = () => baseT ??= new Promise((ok, no) => {
  const r = indexedDB.open('gira-todos', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('de', { keyPath: 'k' });
  r.onsuccess = () => ok(r.result); r.onerror = () => { baseT = null; no(r.error); };
});
const txT = async (modo, f) => { const b = await dbT(); return new Promise((ok, no) => { const t = b.transaction('de', modo), q = f(t.objectStore('de')); t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => no(t.error); }); };
const FOTO = /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/;
async function junta(file) {
  const doc = new DOMParser().parseFromString(await file.text(), 'text/html');
  let j; try { j = JSON.parse(doc.getElementById('gira-datos').textContent); } catch { j = null; }
  if (j?.gira !== 1 || !ORDEN.includes(j.k)) return `«${file.name}» no es una bitácora de la gira.`;
  const nom = D.banda[j.k].n, antes = await txT('readonly', (s) => s.get(j.k)), hecho = +j.hecho || 0;
  if (antes && antes.hecho > hecho) return `Ya tenías una bitácora más nueva de ${nom}. Se queda esa.`;
  const dias = new Set(D.dias.map((d) => d.f)), notas = {}, entradas = {};
  if (j.entradas && typeof j.entradas === 'object') {
    for (const [d, es] of Object.entries(j.entradas)) if (dias.has(d) && Array.isArray(es)) entradas[d] = es.filter((q) => q && typeof q.id === 'string' && typeof q.x === 'string').map((q) => ({ id: q.id, h: String(q.h ?? ''), x: q.x }));
  } else for (const [d, t] of Object.entries(j.notas ?? {})) if (dias.has(d) && typeof t === 'string') notas[d] = t;
  const fotos = [...doc.querySelectorAll('img[data-dia]')].map((i) => ({ dia: i.dataset.dia, e: i.dataset.e, src: i.getAttribute('src') }))
    .filter((q) => dias.has(q.dia) && FOTO.test(q.src));
  await txT('readwrite', (s) => s.put({ k: j.k, hecho, notas, entradas, fotos }));
  return `Listo: ${nom}, ${fotos.length} ${fotos.length === 1 ? 'foto' : 'fotos'}.`;
}
// Lo propio sale directo de la bitácora de este aparato; si está vacía, del archivo que se haya juntado.
async function deTodos() {
  const de = Object.fromEntries((await txT('readonly', (s) => s.getAll())).map((q) => [q.k, q]));
  const mias = await tx('readonly', (s) => s.getAll()), yoMismo = mio(mias);
  if (D.dias.some((d) => entradasDe(yoMismo, d.f).length)) de[yo] = { k: yo, ...yoMismo, aqui: true };
  if (!D.nube || !estadoN()) return de;
  // Lo de la nube se suma sin repetir lo que ya está aquí o llegó por archivo.
  const { ap } = estadoN(), clave = (k, dia, id) => `${k}/${dia}/${id}`, vistas = new Set(), locales = new Set((await localesN(ap)).map((q) => q.n));
  for (const k in de) for (const d of D.dias) for (const q of entradasDe(de[k], d.f)) vistas.add(clave(k, d.f, q.id));
  const fotos = new Map((await txN('f', 'readonly', (s) => s.getAll())).map((f) => [f.n, f.b])), propias = new Map(mias.map((f) => [`${ap}-f${f.id}`, f.src]));
  for (const q of await txN('e', 'readonly', (s) => s.getAll())) {
    if (locales.has(q.n) || vistas.has(clave(q.k, q.dia, q.id))) continue;
    const a = de[q.k] ??= { k: q.k, notas: {}, entradas: {}, fotos: [], nube: true };
    a.entradas = { ...a.entradas, [q.dia]: [...(a.entradas[q.dia] ?? []), { id: q.n, o: q.id, h: q.h, x: q.x }] };
    a.fotos = [...a.fotos, ...q.fotos.map((f) => ({ dia: q.dia, e: q.n, b: fotos.get(f.n), src: propias.get(f.n) })).filter((f) => f.b || f.src)];
    a.entradas[q.dia].sort((m, n) => (+(m.o ?? m.id).slice(1) || 0) - (+(n.o ?? n.id).slice(1) || 0));
  }
  return de;
}
async function pintaTodos(mensaje = '') {
  let de = {};
  try { de = await deTodos(); } catch { mensaje = 'Este aparato no dejó abrir lo guardado.'; }
  if (tab !== 'todos' || !yo) return;
  urls.forEach(URL.revokeObjectURL); urls = []; carrete = [];
  const dias = D.dias.map((d) => {
    const f = fecha(d.f), partes = ORDEN.filter((k) => de[k]).map((k) => {
      const es = entradasDe(de[k], d.f); if (!es.length) return '';
      return `<article class="voces" style="--c:${D.banda[k].col}"><h3>${esc(D.banda[k].n)}</h3>${es.map((n) => `${n.h ? `<p class="sello">${esc(n.h)}</p>` : ''}${n.x ? `<p>${esc(n.x)}</p>` : ''}<div class="fotos">${n.fotos.map((q) => {
        const u = URL.createObjectURL(new Blob([q.b ?? bytes(q.src.split(',')[1])], { type: 'image/jpeg' })); urls.push(u);
        carrete.push({ u, pie: `${D.banda[k].n}, ${f.d} ${f.m}: ${d.n}` });
        return `<button type="button" data-cuadro="${carrete.length - 1}" aria-label="Ver foto de ${esc(D.banda[k].n)}"><img src="${u}" alt="" loading="lazy"></button>`;
      }).join('')}</div>`).join('')}</article>`;
    }).join('');
    return partes && `<section class="jornada"><h2>${esc(d.n)}</h2><p class="donde">${f.s} ${f.d} ${f.m}, ${esc(d.c)}</p><div class="coro">${partes}</div></section>`;
  }).join('');
  $('#app').innerHTML = `<header class="cab">${recorte('Todos')}<p>La misma gira, cuatro versiones.</p></header><section class="cuerpo">
    <ul class="atriles">${ORDEN.map((k) => `<li style="--c:${D.banda[k].col}"><b>${esc(D.banda[k].n)}</b><span>${!de[k] ? 'Falta' : de[k].aqui ? 'En este aparato' : de[k].nube ? 'En la nube' : 'Al ' + new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(de[k].hecho)}</span></li>`).join('')}</ul>
    <div class="fila acciones"><button class="b" type="button" data-acc="todo">Mandar la mía</button><span><input type="file" id="juntar" accept=".html,text/html" multiple><label class="b" for="juntar">Juntar archivos</label></span>${carrete.length ? '<button class="b" type="button" data-acc="funcion">Pasar las fotos</button>' : ''}</div>
    <p class="aviso" id="msg" role="status">${esc(mensaje)}</p>
    ${dias || (D.nube ? '<p class="nota">Todavía no hay nada registrado. Lo que cada quien registre en «Bitácora» aparece aquí.</p>' : '<p class="nota">Todavía no hay nada. Cada quien toca «Mandar la mía» y la manda al grupo de la familia. Guarda los archivos que te lleguen y júntalos aquí.</p>')}
    <div id="nube" role="status"></div><p class="nota">${D.nube ? 'Las bitácoras se juntan solas por internet, cifradas. Los archivos quedan como respaldo aparte. Para verlo en grande, abre la misma liga en la computadora.' : 'Nada pasa por internet: solo se ve aquí lo que juntes en este aparato. Para verlo en grande, abre la misma liga en la computadora y junta los cuatro archivos.'}</p></section>
    <dialog id="visor" class="funcion"></dialog>`;
  $('#visor').addEventListener('close', paraPase);
  pintaNube();
}
const paraPase = () => { clearInterval(pase); pase = null; };
function pintaCuadro(i) {
  cuadro = (i + carrete.length) % carrete.length; const q = carrete[cuadro], v = $('#visor');
  v.innerHTML = `<img src="${q.u}" alt=""><p>${esc(q.pie)}</p><div class="fila"><button class="b" type="button" data-acc="foto-ant">Anterior</button><button class="b" type="button" data-acc="pase">${pase ? 'Pausa' : 'Seguir solo'}</button><button class="b" type="button" data-acc="foto-sig">Siguiente</button><button class="b" type="button" data-acc="cierra">Cerrar</button></div>`;
  if (!v.open) v.showModal();
}
const arrancaPase = () => { paraPase(); pase = setInterval(() => $('#visor')?.open ? pintaCuadro(cuadro + 1) : paraPase(), 6000); };

/* ---------- Navegación ---------- */
const TABS = { ahora: ['Ahora', pintaAhora], ruta: ['Ruta', pintaRuta], banda: ['Banda', pintaBanda], bitacora: ['Bitácora', pintaBitacora], todos: ['Todos', () => pintaTodos()] };
function pinta(arriba = true) {
  color(); document.body.dataset.tab = yo ? tab : '';
  if (!yo) { pintaElegir(); return scrollTo(0, 0); }
  $('#tabs').hidden = false;
  $('#tabs').innerHTML = '<div>' + Object.entries(TABS).map(([k, [n]]) => `<button type="button" data-tab="${k}" ${k === tab ? 'aria-current="page"' : ''}>${n}</button>`).join('') + '</div>';
  TABS[tab][1]();
  if (arriba) scrollTo(0, 0);
}
const guarda = () => { mem.set('hechos', [...hechos]); mem.set('logros', [...logros]); };

document.addEventListener('click', async (e) => {
  const b = e.target.closest('button'); if (!b || !D) return; const q = b.dataset;
  if (q.yo) { yo = q.yo; quien = null; mem.set('yo', yo); tab = 'ahora'; pinta(); sincroniza(); }
  else if (q.tab) { tab = q.tab; ver = null; quien = null; pinta(); }
  else if (q.paso) { ver = +q.paso; tab = 'ahora'; pinta(); }
  else if (q.quien) { quien = q.quien; pinta(false); }
  else if (q.logro) { logros.has(q.logro) ? logros.delete(q.logro) : logros.add(q.logro); guarda(); pinta(false); }
  else if (q.foto) {
    const id = +q.foto, f = await tx('readonly', (s) => s.get(id)), v = $('#visor');
    v.innerHTML = `<img src="${f.src}" alt=""><div class="fila"><button class="b" type="button" data-borra="${id}">Borrar foto</button><button class="b" type="button" data-acc="cierra">Cerrar</button></div>`; v.showModal();
  }
  else if (q.quita) {
    // Se pide un segundo toque; sin él, el botón vuelve solo a su lugar.
    if (b.dataset.seguro) borraEntrada(q.quita);
    else { b.dataset.seguro = '1'; b.textContent = 'Toca otra vez para borrar'; setTimeout(() => { delete b.dataset.seguro; b.textContent = 'Borrar'; }, 4000); }
  }
  else if (q.cuadro) pintaCuadro(+q.cuadro);
  else if (q.borra) borraFoto(+q.borra);
  else if (q.acc) {
    const i = ver ?? vigente();
    if (q.acc === 'listo') {
      const id = pasos[i].id;
      if (hechos.has(id)) { hechos.delete(id); ver = i; } else { hechos.add(id); ver = i < pasos.length - 1 ? i + 1 : i; if (ver === vigente()) ver = null; }
      guarda(); pinta();
    }
    else if (q.acc === 'ant') { ver = Math.max(0, i - 1); pinta(); }
    else if (q.acc === 'sig') { ver = Math.min(pasos.length - 1, i + 1); pinta(); }
    else if (q.acc === 'hoy') { ver = null; pinta(); }
    else if (q.acc === 'prueba') { diaBit = q.dia; tab = 'bitacora'; pinta(); }
    else if (q.acc === 'cambiar') { yo = null; pinta(); }
    else if (q.acc === 'registra') registra();
    else if (q.acc === 'nube-si') { mutaN((e) => { e.viejas = []; }); sincroniza(); pintaNube(); }
    else if (q.acc === 'nube-no') { mutaN((e) => { e.quedan = 1; }); pintaNube(); }
    else if (q.acc === 'dia') comparteDia();
    else if (q.acc === 'todo') comparteTodo();
    else if (q.acc === 'funcion') { arrancaPase(); pintaCuadro(0); }
    else if (q.acc === 'pase') { pase ? paraPase() : arrancaPase(); pintaCuadro(cuadro); }
    else if (q.acc === 'foto-ant' || q.acc === 'foto-sig') { if (pase) arrancaPase(); pintaCuadro(cuadro + (q.acc === 'foto-sig' ? 1 : -1)); }
    else if (q.acc === 'cierra') $('#visor').close();
  }
});
document.addEventListener('input', (e) => {
  if (e.target.id === 'nota') { const n = mem.get('borrador', {}); n[diaBit] = e.target.value; if (!mem.set('borrador', n)) aviso('No se pudo guardar: el teléfono no tiene espacio.'); }
});
document.addEventListener('change', async (e) => {
  if (e.target.id === 'dia') { diaBit = e.target.value; pinta(false); }
  if (e.target.id === 'juntar') {
    const fs = [...e.target.files], r = []; e.target.value = ''; aviso('Juntando…');
    for (const f of fs) { try { r.push(await junta(f)); } catch { r.push(`No se pudo guardar «${f.name}». Libera espacio y prueba otra vez.`); } }
    if (fs.length) pintaTodos(r.join(' ')); else aviso('');
  }
  if (e.target.id === 'foto') {
    const dia = diaBit, fs = [...e.target.files]; e.target.value = ''; if (!fs.length) return; aviso('Guardando…'); guardando++;
    try { for (const f of fs) { const src = await achica(f); await tx('readwrite', (s) => s.add({ dia, src, e: BORRADOR })); } aviso(''); }
    catch { aviso('No se pudo guardar alguna foto. Prueba con otra o libera espacio.'); }
    finally { guardando--; }
    pintaFotos();
  }
});
document.addEventListener('keydown', (e) => {
  if (!$('#visor.funcion')?.open) return;
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { if (pase) arrancaPase(); pintaCuadro(cuadro + (e.key === 'ArrowRight' ? 1 : -1)); }
});
// Al volver a la app se actualiza la hora y el paso vigente.
document.addEventListener('visibilitychange', alDia);
document.addEventListener('visibilitychange', () => { if (!document.hidden && D && yo && tab === 'ahora') pinta(false); });
setInterval(() => { if (!document.hidden && D && yo && tab === 'ahora') pinta(false); }, 60000);
// La bitácora se sincroniza al abrir, al volver, al recuperar señal y cada dos minutos con la app a la vista.
document.addEventListener('visibilitychange', () => { if (!document.hidden) sincroniza(); });
addEventListener('online', () => sincroniza());
setInterval(() => { if (!document.hidden) sincroniza(); }, 120000);

async function entra(clave, desdeForma) {
  const err = $('#error-clave');
  try {
    D = await abrir(clave);
    mem.set('clave', limpia(clave));
    // El cartel de la familia viene dentro del contenido cifrado; antes de abrir solo se ve portada.webp.
    if (D.mural) document.documentElement.style.setProperty('--mural', `url("${D.mural}")`);
    // La clave se queda en la dirección para que «Agregar a inicio» la guarde en el ícono.
    if (limpia(location.hash.slice(1)) !== limpia(clave)) history.replaceState(null, '', '#' + limpia(clave));
    D.dias.forEach((d) => d.s.forEach((s, k) => pasos.push({ ...s, t0: s.t, t: instante(d, s.h), id: d.f + '-' + s.h, dia: d, i: pasos.length })));
    navigator.storage?.persist?.().catch(() => {});
    if (yo && !desdeForma) telon();
    pinta();
    sincroniza();
  } catch (e) {
    D = undefined; pasos = [];
    err.textContent = e.message === 'clave' ? (desdeForma ? 'Esa no es. Revisa el mensaje de la familia.' : 'La clave guardada ya no sirve. Escribe la nueva.') : 'No hay conexión y esta app aún no se había guardado. Ábrela una vez con wifi.';
  }
}
$('#escena-candado').outerHTML = portada('aquí no pasa nada (todavía)');
$('#forma-clave').addEventListener('submit', (e) => { e.preventDefault(); $('#error-clave').textContent = ''; entra($('#clave').value, true); });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
const previa = location.hash.slice(1) || mem.get('clave', '');
if (previa) entra(previa, false);
})();
