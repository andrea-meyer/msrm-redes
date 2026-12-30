(() => {
'use strict';
const M = window.MSRM_MARCA, AREAS = window.MSRM_AREAS, FOTOS = window.MSRM_FOTOS, EF = window.MSRM_ESTILO_FOTO, GEM = window.GEM;
const $ = id => document.getElementById(id), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const LS = 'msrm_borrador', LSD = 'msrm_datos';

const DISENOS = [
  { id: 'floral', label: 'Floral' }, { id: 'puntos', label: 'Puntos' }, { id: 'frase', label: 'Frase' },
  { id: 'arco', label: 'Arco', foto: true }, { id: 'entera', label: 'Foto entera', foto: true }, { id: 'tarjeta', label: 'Consultorio', foto: true }
];
const TONOS = [['salvia', 'Salvia', '#b5c6bc'], ['crema', 'Crema', '#fbf8f2'], ['rosa', 'Rosa', '#f3dcda'], ['verde', 'Verde', '#4c7362']];

// ---------- Estado ----------
const inicial = () => ({ paso: 1, tab: 'diseno', area: AREAS[0].id, tema: AREAS[0].temas[0].id, temaLibre: '', historia: '', formato: 'feed',
  diseno: 'floral', tono: 'salvia', foto: '', encuadre: { x: 50, y: 50 }, conDatos: true,
  volanta: '', titulo: '', titulos: [], bajada: '', bajadas: [], puntos: [], copy: '', copys: [], hashtags: [] });
let S = inicial(), datos = { ...M.datos }, propia = null, pedidoApp = null;
const guardar = () => { try { localStorage.setItem(LS, JSON.stringify(S)); } catch {} };
const area = () => AREAS.find(a => a.id === S.area) || AREAS[0];
const tema = () => area().temas.find(t => t.id === S.tema);
const alto = () => S.formato === 'historia' ? 1920 : 1440;

function base(tx) { return new Promise((ok, no) => { const r = indexedDB.open('msrm-redes', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onerror = () => no(r.error);
  r.onsuccess = () => { const t = r.result.transaction('kv', 'readwrite'), q = tx(t.objectStore('kv')); t.oncomplete = () => { r.result.close(); ok(q.result); }; t.onerror = () => no(t.error); }; }); }
const idbSet = (k, v) => base(s => s.put(v, k)).catch(() => {}), idbGet = k => base(s => s.get(k)).catch(() => null);

// ---------- Utilidades ----------
let tT; function toast(m) { const t = $('toast'); t.textContent = m; t.classList.add('ver'); clearTimeout(tT); tT = setTimeout(() => t.classList.remove('ver'), 3000); }
async function copiar(t) {
  try { await navigator.clipboard.writeText(t); return true; }
  catch { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch {} a.remove(); return ok; }
}
async function reducir(src, max = 1700, q = .9) {
  const url = src instanceof Blob ? URL.createObjectURL(src) : src;
  try {
    const i = new Image(); i.src = url; await i.decode();
    const k = Math.min(1, max / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k);
    c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', q);
  } finally { if (url !== src) URL.revokeObjectURL(url); }
}
const error = (id, m) => { const e = $(id); e.textContent = m || ''; e.hidden = !m; };
const fotoSrc = () => S.foto === 'propia' ? propia : S.foto ? `assets/fotos/${S.foto}.webp` : '';
const hashtagsDe = x => (String([].concat(x || []).join(' ')).match(/[\p{L}\p{N}_]+/gu) || []).map(w => '#' + w);
const chips = (id, lista, activo, dato) => { $(id).innerHTML = lista.map(([v, l]) => `<button data-${dato}="${esc(v)}" class="${v === activo ? 'on' : ''}">${esc(l)}</button>`).join(''); };

// ---------- Pedidos a Gemini ----------
const sistema = () => [`Escribís las redes de la ${M.nombre} (${M.especialidad}). Hablás en primera persona, como ella.`,
  'Voz:', ...M.voz.map(x => '- ' + x), 'Reglas obligatorias:', ...M.cuidados.map(x => '- ' + x), 'Datos reales:', ...M.hechos.map(x => '- ' + x), 'Cierres posibles: ' + M.cierres.join(' | ')].join('\n');
const DEV = {
  titulos: '- titulos: 3 títulos distintos para poner sobre la imagen. Máximo 7 palabras. Marcá con **dobles asteriscos** de 1 a 4 palabras seguidas para destacar. Sin emojis ni punto final.',
  bajadas: '- bajadas: 3 frases de apoyo de máximo 9 palabras. Sin emojis.',
  puntos: '- puntos: 3 ideas concretas del tema, de máximo 7 palabras cada una. Sin numerar.',
  copys: '- copys: 3 versiones del texto de la publicación (una cercana, una informativa, una breve), de 250 a 600 caracteres. La primera línea nombra el tema con las palabras que usaría una paciente para buscarlo, y tiene gancho. Párrafos cortos separados por una línea en blanco. Cierre con invitación a consultar o participar. Sin hashtags.',
  hashtags: `- hashtags: exactamente 3, en español y específicos del tema (nada genérico). Pueden salir de esta lista o ser otros: ${M.hashtagsSugeridos.join(' ')}. No repitas ${M.hashtagsFijos.join(' ')}.`
};
const PARTES = { pieza: ['titulos', 'bajadas', 'puntos'], publicacion: ['copys', 'hashtags'] };
const lst = { type: 'ARRAY', items: { type: 'STRING' } }, ESQ = { titulos: lst, bajadas: lst, puntos: lst, copys: lst, hashtags: lst };
function pedidoTextos(claves) {
  const t = tema(), escrito = S.paso === 2 && S.titulo;
  return [`Necesito textos para ${S.formato === 'feed' ? 'un post' : 'una historia'} de Instagram.`, `Área: ${area().label}.`, t ? `Tema: ${t.label}.` : S.temaLibre.trim() ? `Tema: ${S.temaLibre.trim()}.` : '',
    S.historia.trim() ? `Lo que ella quiere contar: ${S.historia.trim()}` : '', escrito && !claves.includes('titulos') ? `El título de la imagen es: ${S.titulo.replace(/\*/g, '')}.` : '',
    escrito && claves.includes('titulos') ? `Proponé algo distinto de: ${S.titulos.concat(S.titulo).join(' / ').replace(/\*/g, '')}.` : '',
    `La imagen: ${S.foto && DISENOS.find(d => d.id === S.diseno).foto ? 'una foto con el título' : 'una placa con flores en acuarela y el título'}.`, '', 'Devolvé:', ...claves.map(k => DEV[k])].filter((x, i) => x || i > 5).join('\n');
}
const lista = x => [].concat(x || []).map(s => String(s).trim()).filter(Boolean);
function aplicar(r) {
  if ('titulos' in r) { const l = lista(r.titulos).map(t => t.replace(/\.$/, '')); if (l.length) { S.titulos = l; S.titulo = l[0]; } }
  if ('bajadas' in r) { S.bajadas = lista(r.bajadas); S.bajada = S.bajadas[0] || ''; }
  if ('puntos' in r) S.puntos = lista(r.puntos).slice(0, 4);
  if ('copys' in r) { const l = lista(r.copys); if (l.length) { S.copys = l; S.copy = l[0]; } }
  if ('hashtags' in r) ponerHashtags(hashtagsDe(r.hashtags));
  guardar();
}
function ponerHashtags(extra) {
  const v = new Set(); S.hashtags = [...M.hashtagsFijos, ...extra].filter(h => !v.has(h.toLowerCase()) && v.add(h.toLowerCase())).slice(0, 5).map(t => ({ t, on: true })); // Instagram: hasta 5
}
const ocupado = {};
async function generar(parte) {
  if (ocupado[parte]) return; ocupado[parte] = true; error('err-' + parte); pintarGen();
  const de = S; // si mientras tanto se empieza una pieza nueva, la respuesta vieja no se aplica
  try { const r = await GEM.textos(sistema(), pedidoTextos(PARTES[parte]), Object.fromEntries(PARTES[parte].map(k => [k, ESQ[k]]))); if (de === S) { aplicar(r); if (S.paso === 2) pintar2(); } return true; }
  catch (e) { if (de === S) error('err-' + parte, e.message); return e; }
  finally { ocupado[parte] = false; pintarGen(); }
}
function pintarGen() {
  $$('[data-gen]').forEach(b => { const o = !!ocupado[b.dataset.gen]; b.disabled = o; b.classList.toggle('girando', o); });
  const o = !!ocupado.pieza; $('b-crear').disabled = o; $('b-crear').classList.toggle('girando', o); $('b-crear').textContent = o ? 'Escribiendo…' : 'Escribir con Gemini';
}

// ---------- Paso 1 ----------
function arranque() { // diseño, color y textos de ejemplo del tema elegido
  const a = area(), t = tema();
  Object.assign(S, { diseno: t?.diseno || a.diseno, tono: a.tono, volanta: a.id === 'frase' || a.id === 'fechas' ? '' : a.label, titulos: [], bajadas: [], copys: [], tab: 'diseno',
    titulo: t?.titulo || '', bajada: t?.bajada || '', puntos: [...(t?.puntos || [])], copy: t?.copy || '' });
  ponerHashtags(t?.tags || a.tags);
  if (t?.foto) elegirFoto(t.foto, false); else if (S.foto !== 'propia') elegirFoto(S.diseno === 'tarjeta' ? 'dra-escritorio' : 'consultorio-ventana', false);
}
let masTemas = false;
function pintar1() {
  chips('areas', AREAS.map(a => [a.id, a.label]), S.area, 'area');
  chips('temas', area().temas.map(t => [t.id, t.label]), S.tema, 'tema');
  $('temas').innerHTML += (masTemas ? area().mas.map((m, i) => `<button data-mas="${i}" class="${m === S.temaLibre ? 'on' : ''}">${esc(m)}</button>`).join('') : '') + `<button class="mas" id="b-mas" aria-expanded="${masTemas}">${masTemas ? 'Ver menos' : '+ Más temas'}</button>`;
  $('tema-libre').value = S.temaLibre; $('tema-libre').classList.toggle('on', !!S.temaLibre.trim());
  $('historia').value = S.historia; $('b-ejemplo').hidden = !tema(); pintarSeg();
}
async function crear() {
  error('err-1');
  if (!tema() && !S.temaLibre.trim() && !S.historia.trim()) { error('err-1', 'Elegí un tema o escribí el tuyo.'); $('tema-libre').focus(); return; }
  if (!GEM.clave()) { arranque(); guardar(); abrir('m-textos'); return; }
  arranque(); const de = S, resto = generar('publicacion'), r = await generar('pieza');
  if (de !== S) return;
  if (r === true) { ir(2); resto.then(x => { if (x !== true && de === S) toast('Falta el texto de la publicación: tocá “Otra versión”.'); }); }
  else error('err-1', r?.message || 'No se pudo generar.');
}

// ---------- Pieza ----------
const titHTML = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<em>$1</em>').replace(/\*\*/g, '');
function pintarStage() {
  const st = $('stage'), d = S.diseno, F = 'assets/flores/', src = fotoSrc();
  const clara = S.tono === 'verde' || d === 'entera';
  const color = clara ? 'crema' : 'verde';
  st.className = `${S.formato} ${S.tono} ${d}`;
  const curvas = '<div class="curva c1"></div><div class="curva c2"></div>';
  const flor = (f, c = '') => `<img class="flor ${c}" src="${F}${f}.webp" alt="">`;
  const ph = src ? `<div class="ph"><img id="st-foto" draggable="false" src="${esc(src)}" alt="" style="object-position:${S.encuadre.x}% ${S.encuadre.y}%"></div>` : '<div class="ph vacia">Elegí una foto</div>';
  const dir = S.conDatos && d !== 'arco' && d !== 'frase' ? datos.direccion : '';
  const ella = S.tema === 'quien-soy', mat = ella ? datos.matricula || M.datos.matricula : ''; // la matrícula va solo en "Quién soy", dentro del logo
  const pie = `<div class="pie"><div class="logo${mat ? ' mat' : ''}"><img src="assets/logo/${d === 'frase' && !mat ? 'sello' : 'firma'}-${color}.svg" alt="">${mat ? `<span>${esc(mat)}</span>` : ''}</div>${dir ? `<div class="dir">${esc(dir)}</div>` : ''}</div>`;
  const tx = (extra = '') => `<div class="txt" id="st-txt">${S.volanta && !['arco', 'frase', 'tarjeta'].includes(d) ? `<div class="vol">${esc(S.volanta)}</div>` : ''}<h2 class="tit">${titHTML(S.titulo || 'Tu título')}</h2>${S.bajada ? `<div class="baj">${esc(S.bajada)}</div>` : ''}${extra}</div>`;
  st.innerHTML = {
    floral: () => curvas + flor('guirnalda-der') + tx() + pie,
    puntos: () => curvas + flor('guirnalda-der') + tx(S.puntos.length ? `<ol>${S.puntos.map((p, i) => `<li><b>${i + 1}</b><span>${esc(p)}</span></li>`).join('')}</ol>` : '') + pie,
    frase: () => curvas + flor('ramita') + flor('bayas', 'b') + tx() + pie,
    arco: () => curvas + '<div class="aro"></div>' + ph + flor('hojas') + flor('bayas', 'b') + tx() + pie,
    entera: () => ph + '<div class="velo"></div>' + tx() + pie,
    tarjeta: () => curvas + flor('guirnalda-der') + flor('guirnalda-der', 'b') + ph + tx() +
      `<div class="abajo"><div class="card"><b>${esc(M.nombre)}</b>${ella ? '' : '<span class="esp">Ginecología, obstetricia y sexología</span>'}${S.conDatos ? [datos.horario, datos.direccion].filter(Boolean).map(x => `<span>${esc(x)}</span>`).join('') : ''}${mat ? `<span>${esc(mat)}</span>` : ''}</div>` +
      `<img class="sello" src="assets/logo/marca-${color}.svg" alt=""></div>`
  }[d]();
  $('frame').classList.toggle('foto', !!$('st-foto'));
  $('pista').textContent = $('st-foto') ? 'Arrastrá la foto para acomodarla' : '';
  ajustar(); escalar();
}
function ajustar() { // achica el texto hasta que entra en su lugar
  const t = $('st-txt'); if (!t) return;
  const no = () => { const c = [...t.children], r = t.getBoundingClientRect(), z = r.width / t.offsetWidth || 1;
    const altoC = (c.at(-1).getBoundingClientRect().bottom - c[0].getBoundingClientRect().top) / z;
    return altoC > t.clientHeight + 1 || c.some(e => e.scrollWidth > t.clientWidth + 2); };
  let k = S.formato === 'historia' ? 1.18 : S.diseno === 'floral' ? 1.14 : 1; t.style.setProperty('--k', k);
  while (k > .4 && no()) { k -= .03; t.style.setProperty('--k', k.toFixed(2)); }
}
function escalar() {
  const m = $('marco'); if (!m.clientWidth) return;
  const k = Math.min(m.clientWidth / 1080, m.clientHeight / alto());
  $('stage').style.transform = `scale(${k})`; $('frame').style.width = 1080 * k + 'px'; $('frame').style.height = alto() * k + 'px';
}
const pintarSeg = () => $$('[data-seg] button').forEach(b => b.classList.toggle('on', S[b.parentNode.dataset.seg] === b.dataset.v));
const ICO = { floral: '<circle cx="47" cy="9" r="9" fill="#d98aa8"/><circle cx="35" cy="5" r="6" fill="#edb9c8"/><path d="M8 38h28M8 45h20" stroke="#274a3b" stroke-width="3"/>',
  puntos: '<circle cx="50" cy="7" r="7" fill="#d98aa8"/><path d="M8 15h26" stroke="#274a3b" stroke-width="3"/><path d="M8 29h40M8 39h40M8 49h40" stroke="#5f8773" stroke-width="2"/>',
  frase: '<path d="M14 26h28M18 34h20" stroke="#274a3b" stroke-width="3"/><circle cx="44" cy="12" r="3" fill="#d98aa8"/><circle cx="12" cy="48" r="3" fill="#d98aa8"/>',
  arco: '<path d="M14 38V22a14 14 0 0 1 28 0v16z" fill="#5f8773"/><path d="M14 47h28M20 53h16" stroke="#274a3b" stroke-width="3"/>',
  entera: '<rect width="56" height="62" fill="#5f8773"/><path d="M8 46h30M8 53h20" stroke="#fff" stroke-width="3"/>',
  tarjeta: '<circle cx="28" cy="15" r="9" fill="#5f8773"/><path d="M16 31h24" stroke="#274a3b" stroke-width="3"/><rect x="9" y="38" width="38" height="16" rx="4" fill="#fff"/>' };
function pintarControles() {
  $('disenos').innerHTML = DISENOS.map(d => `<button data-diseno="${d.id}" class="${d.id === S.diseno ? 'on' : ''}"><svg viewBox="0 0 56 62" aria-hidden="true"><rect width="56" height="62" rx="5" fill="#dfe8e2"/>${ICO[d.id]}</svg>${d.label}</button>`).join('');
  $('tonos').innerHTML = TONOS.map(([id, l, c]) => `<button data-tono="${id}" class="${id === S.tono ? 'on' : ''}"><i style="background:${c}"></i>${l}</button>`).join('');
  $('fotos').innerHTML = [...(propia ? [{ id: 'propia', label: 'Tu foto' }] : []), ...FOTOS].map(f => `<button data-foto="${f.id}" class="${f.id === S.foto ? 'on' : ''}" aria-label="${esc(f.label)}"><img alt="" src="${f.id === 'propia' ? esc(propia) : `assets/fotos/mini-${f.id}.webp`}"></button>`).join('');
  chips('escenas', area().escenas.map((e, i) => [String(i), e.split(/ con | y |,/)[0]]), '', 'escena');
  chips('retoques', EF.retoques.map(r => [r.id, r.label]), '', 'retoque');
  $('caja-retoque').hidden = !S.foto; $('caja-puntos').hidden = S.diseno !== 'puntos';
  $('sw-datos').setAttribute('aria-checked', S.conDatos); $('sw-datos').hidden = S.diseno === 'arco' || S.diseno === 'frase';
  $$('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === S.tab)); $$('[data-panel]').forEach(p => p.hidden = p.dataset.panel !== S.tab);
  pintarSeg();
}
// El título se guarda con **destacado**, pero la doctora nunca ve los asteriscos
function palabras() {
  let on = false; return S.titulo.split(/\s+/).filter(Boolean).map(w => { if (w.startsWith('**')) on = true; const p = { t: w.replace(/\*\*/g, ''), on }; if (w.length > 2 && w.endsWith('**')) on = false; return p; }).filter(p => p.t);
}
const armarTitulo = l => { S.titulo = l.map((p, i) => (p.on && !l[i - 1]?.on ? '**' : '') + p.t + (p.on && !l[i + 1]?.on ? '**' : '')).join(' '); };
function escribirTitulo(texto) { // conserva lo destacado en las palabras que no cambiaron
  const v = palabras(), n = texto.replace(/\*/g, '').split(/\s+/).filter(Boolean); let a = 0, z = 0;
  while (a < v.length && a < n.length && v[a].t === n[a]) a++;
  while (z < v.length - a && z < n.length - a && v[v.length - 1 - z].t === n[n.length - 1 - z]) z++;
  const igual = v.length === n.length;
  armarTitulo(n.map((t, i) => ({ t, on: i < a ? v[i].on : i >= n.length - z ? v[v.length - n.length + i].on : igual && v[i].on })));
}
const pintarPalabras = () => { $('palabras').innerHTML = palabras().map(p => `<button class="${p.on ? 'on' : ''}">${esc(p.t)}</button>`).join(''); };
const palabrasATitulo = () => armarTitulo([...$('palabras').children].map(b => ({ t: b.textContent, on: b.classList.contains('on') })));
function pintarTextos() {
  $('titulo').value = S.titulo.replace(/\*\*/g, ''); $('bajada').value = S.bajada; $('puntos').value = S.puntos.join('\n'); $('volanta').value = S.volanta; $('copy').value = S.copy;
  chips('ops-titulo', S.titulos.map((t, i) => [String(i), t.replace(/\*/g, '')]), String(S.titulos.indexOf(S.titulo)), 'opt');
  chips('ops-bajada', S.bajadas.map((t, i) => [String(i), t]), String(S.bajadas.indexOf(S.bajada)), 'opb');
  chips('ops-copy', S.copys.map((_, i) => [String(i), 'Versión ' + (i + 1)]), String(S.copys.indexOf(S.copy)), 'opc');
  pintarPalabras(); pintarHash();
}
const pintarHash = () => { $('hashtags').innerHTML = S.hashtags.map((h, i) => `<button data-hash="${i}" class="${h.on ? 'on' : ''}" aria-pressed="${h.on}">${esc(h.t)}</button>`).join(''); };
function pintar2() { pintarControles(); pintarTextos(); pintarStage(); }
function ir(p) { S.paso = p; guardar(); $('p1').hidden = p !== 1; $('p2').hidden = p !== 2; $('b-nueva').hidden = p !== 2; pintarInst(); p === 1 ? pintar1() : pintar2(); scrollTo(0, 0); }

// ---------- Fotos ----------
function elegirFoto(id, cambiar = true) {
  S.foto = id; S.encuadre = { ...(FOTOS.find(f => f.id === id)?.encuadre || { x: 50, y: 40 }) };
  if (cambiar) { if (!DISENOS.find(d => d.id === S.diseno).foto) S.diseno = 'arco'; guardar(); pintar2(); }
}
async function recibir(file) {
  if (!file) return;
  try { propia = await reducir(file); await idbSet('foto', propia); cerrar(); error('err-foto'); elegirFoto('propia'); }
  catch { toast('No pude abrir esa imagen. Probá con otra.'); }
}
const ratio = () => S.formato === 'historia' ? '9:16' : '3:4';
const pedidoFoto = () => `Creá una fotografía vertical ${ratio()}.\nEscena: ${$('escena').value.trim()}.\n\nStyle: ${EF.base}\n${EF.evitar}`;
const pedidoRetoque = c => `Generá una imagen editando esta foto. ${c}\n${EF.regla} Fotorrealista, sin texto agregado.`;
async function foto(pedido, conBase) {
  error('err-foto');
  if (!GEM.clave() || GEM.sinFotos()) { pedidoApp = { pedido, conBase }; abrir('m-foto'); return; }
  if (ocupado.foto) return; ocupado.foto = true; const de = S, bs = [$('b-foto'), $('b-cambio')]; bs.forEach(b => { b.disabled = true; b.classList.add('girando'); }); $('pista').textContent = 'Gemini está trabajando en la foto. Puede tardar 30 segundos.';
  try { const r = await reducir(await GEM.imagen(pedido, conBase && await reducir(fotoSrc(), 1400), ratio())); if (de === S) { propia = r; await idbSet('foto', r); elegirFoto('propia'); } }
  catch (e) { if (de === S) error('err-foto', e.message || 'No se pudo crear la foto.'); }
  finally { ocupado.foto = false; bs.forEach(b => { b.disabled = false; b.classList.remove('girando'); }); if (S.paso === 2) $('pista').textContent = $('st-foto') ? 'Arrastrá la foto para acomodarla' : ''; }
}
const movil = matchMedia('(pointer:coarse)').matches || /Android|iPhone|iPad|iPod/.test(navigator.userAgent); // algunos Samsung no dicen que son táctiles
function bajar(blob, nombre) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nombre; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); }
async function enviarApp() {
  const { pedido, conBase } = pedidoApp; copiar(pedido);
  if (conBase) {
    const f = new File([await (await fetch(await reducir(fotoSrc(), 1600))).blob()], 'foto.jpg', { type: 'image/jpeg' });
    if (movil && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f], text: pedido }); } catch {} return; }
    bajar(f, 'foto.jpg'); toast('Descargué la foto y copié el pedido. Pegá los dos en Gemini.');
  }
  window.open('https://gemini.google.com/app', '_blank', 'noopener');
}

// ---------- Exportar ----------
async function jpg() {
  await document.fonts.ready; await Promise.all($$('#stage img').map(i => i.decode().catch(() => {})));
  const o = { width: 1080, height: alto(), pixelRatio: 1, quality: .93, style: { transform: 'none' } };
  await htmlToImage.toJpeg($('stage'), o); // Safari no dibuja las imágenes en la primera pasada
  return (await fetch(await htmlToImage.toJpeg($('stage'), o))).blob();
}
const textoFinal = () => [S.copy.trim(), S.hashtags.filter(h => h.on).map(h => h.t).join(' ')].filter(Boolean).join('\n\n');
async function guardarImagen() {
  const b = $('b-guardar'); if (b.disabled) return; b.disabled = true; b.classList.add('girando');
  try {
    const copiado = await copiar(textoFinal()), blob = await jpg(), n = `DraRomeroMeyer-${S.formato}-${new Date().toLocaleDateString('sv')}-${Date.now() % 10000}.jpg`, f = new File([blob], n, { type: 'image/jpeg' });
    const ok = copiado ? 'Listo. El texto ya está copiado: pegalo en Instagram.' : 'Listo. Copiá el texto con el otro botón.';
    if (movil && navigator.canShare?.({ files: [f] })) {
      try { await navigator.share({ files: [f] }); toast(ok); }
      catch (e) { if (e.name !== 'AbortError') { bajar(blob, n); toast(ok); } }
    } else { bajar(blob, n); toast(ok); }
  } catch (e) { console.error(e); toast(location.protocol === 'file:' ? 'Para guardar, abrí la app con “Abrir en la PC.bat”.' : 'No se pudo guardar la imagen. Probá de nuevo.'); }
  finally { b.disabled = false; b.classList.remove('girando'); }
}

// ---------- Ventanas ----------
let foco;
function abrir(id) { cerrar(); foco = document.activeElement; $(id).hidden = false; if (id === 'm-config') { $('clave').value = GEM.clave(); $('est-config').hidden = true; } if (id === 'm-datos') $$('[data-dato]').forEach(i => i.value = datos[i.dataset.dato] || ''); $(id).querySelector('.x').focus(); }
function cerrar() { $$('.modal').forEach(m => m.hidden = true); foco?.focus?.({ preventScroll: true }); foco = null; }
function pintarIA() { const c = !!GEM.clave(); $('dot').classList.toggle('on', c); $('lbl-ia').textContent = c ? 'IA conectada' : 'Conectar IA'; $('b-desconectar').hidden = !c; }
async function conectar() {
  const k = $('clave').value.trim(), e = $('est-config'), b = $('b-clave'); e.hidden = false; if (!k) { e.textContent = 'Pegá la clave primero.'; return; }
  e.textContent = 'Probando la clave…'; b.disabled = true;
  try { const m = await GEM.conectar(k); e.textContent = m.imagen ? 'Conectada. Ya podés crear textos y fotos.' : 'Conectada para textos. Las fotos se piden en la app de Gemini.'; pintarIA();
    setTimeout(() => { if (!$('m-config').hidden) { cerrar(); toast('Gemini conectado'); } }, m.imagen ? 1200 : 2800); }
  catch (x) { e.textContent = x.message; } finally { b.disabled = false; }
}

// ---------- Instalar ----------
let aviso = null; // Chrome avisa cuándo se puede instalar con un toque
const instalada = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
function pintarInst() { $('b-instalar').hidden = S.paso !== 1 || instalada() || !(aviso || movil); }
addEventListener('beforeinstallprompt', e => { e.preventDefault(); aviso = e; pintarInst(); });
addEventListener('appinstalled', () => { aviso = null; $('b-instalar').hidden = true; toast('Lista en tu pantalla de inicio'); });
async function instalar() {
  if (!aviso && /Android/.test(navigator.userAgent)) { // Chrome puede tardar un momento en habilitarla
    $('b-instalar').disabled = true; for (let i = 0; i < 10 && !aviso; i++) await new Promise(r => setTimeout(r, 200)); $('b-instalar').disabled = false;
  }
  if (aviso) { const a = aviso; aviso = null; a.prompt(); await a.userChoice; return pintarInst(); }
  const u = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1);
  const dentro = /Instagram|FBAN|FBAV|WhatsApp|; wv\)/.test(u) || (ios && !/Safari\//.test(u));
  const p = dentro ? ['Estás viendo la app dentro de otra aplicación, y desde acá no se puede instalar.', `Copiá el link y abrilo en ${ios ? 'Safari' : 'Chrome'}.`, 'Volvé a tocar “Instalar”.']
    : ios ? ['Tocá <b>Compartir</b> (el cuadrado con la flecha hacia arriba). Si no lo ves, tocá los <b>tres puntos</b> y ahí “Compartir”.', 'Bajá y elegí “Agregar a inicio”.', 'Dejá activado “Abrir como app web” y tocá “Agregar”.', '¿No aparece Compartir? En el iPhone entrá a Ajustes → Apps → Safari, en “Pestañas” elegí la opción de abajo y volvé a esta página.']
    : ['Abrí el menú de Chrome (los tres puntos, arriba a la derecha).', 'Elegí “Agregar a la pantalla principal” o “Instalar app”.', 'Confirmá con “Instalar”.'];
  $('pasos-inst').innerHTML = p.map(x => `<li>${x}</li>`).join(''); abrir('m-instalar');
}

// ---------- Eventos ----------
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (e.target.classList.contains('modal')) return cerrar(); if (!b) return; const d = b.dataset;
  if (d.abrir) return abrir(d.abrir); if ('cerrar' in d) return cerrar();
  if (d.area) { S.area = d.area; S.tema = area().temas[0].id; S.temaLibre = ''; masTemas = false; error('err-1'); guardar(); return pintar1(); }
  if (b.id === 'b-mas') { masTemas = !masTemas; return pintar1(); }
  if (d.mas) { S.tema = 'otro'; S.temaLibre = area().mas[+d.mas]; error('err-1'); guardar(); return pintar1(); }
  if (d.tema) { S.temaLibre = ''; S.tema = d.tema; error('err-1'); guardar(); return pintar1(); }
  if (d.v) { S[b.parentNode.dataset.seg] = d.v; guardar(); return S.paso === 2 ? pintar2() : pintarSeg(); }
  if (d.tab) { S.tab = d.tab; guardar(); return pintarControles(); }
  if (d.diseno) { S.diseno = d.diseno; if (d.diseno === 'tarjeta' && S.foto.startsWith('consultorio')) elegirFoto('dra-escritorio', false); guardar(); return pintar2(); }
  if (d.tono) { S.tono = d.tono; guardar(); return pintar2(); }
  if (d.foto) return elegirFoto(d.foto);
  if (d.escena) { $('escena').value = area().escenas[+d.escena]; return; }
  if (d.retoque) return foto(pedidoRetoque(EF.retoques.find(r => r.id === d.retoque).pedido), true);
  if (d.gen) return GEM.clave() ? generar(d.gen) : abrir('m-textos');
  if (d.opt) S.titulo = S.titulos[+d.opt]; else if (d.opb) S.bajada = S.bajadas[+d.opb]; else if (d.opc) S.copy = S.copys[+d.opc];
  else if (d.hash) { S.hashtags[+d.hash].on ^= 1; guardar(); return pintarHash(); }
  else if (b.parentNode.id === 'palabras') { b.classList.toggle('on'); palabrasATitulo(); } else return;
  guardar(); pintar2();
});
const on = (id, f) => $(id).addEventListener('click', f);
on('b-instalar', instalar); on('b-link', async () => toast(await copiar(location.href) ? 'Link copiado' : 'No pude copiar el link'));
on('b-crear', crear); on('b-ejemplo', () => { arranque(); ir(2); }); on('b-nueva', () => { S = { ...inicial(), formato: S.formato, conDatos: S.conDatos }; ['pieza', 'publicacion', 'foto', '1'].forEach(x => error('err-' + x)); $('escena').value = $('cambio').value = ''; ir(1); });
on('sw-datos', () => { S.conDatos = !S.conDatos; guardar(); pintar2(); });
on('b-subir', () => $('f-subir').click()); on('b-subir-2', () => $('f-subir').click()); on('b-camara', () => $('f-camara').click());
['f-subir', 'f-camara'].forEach(i => $(i).addEventListener('change', e => { recibir(e.target.files[0]); e.target.value = ''; }));
const conEscena = () => { if (!$('escena').value.trim()) { error('err-foto', 'Describí la foto o elegí una idea.'); return; } foto(pedidoFoto(), false); };
on('b-foto', conEscena); on('b-enviar', enviarApp);
on('b-cambio', () => { const c = $('cambio').value.trim(); c ? foto(pedidoRetoque(c + '.'), true) : $('cambio').focus(); });
on('b-clave', conectar); on('b-desconectar', () => { GEM.desconectar(); $('clave').value = ''; pintarIA(); cerrar(); toast('Desconectada'); });
on('b-pedido', async () => { const ok = await copiar(sistema() + '\n\n' + pedidoTextos(Object.keys(DEV)) + '\n\nRespondé SOLO con un JSON válido con esas claves (titulos, bajadas, puntos, copys y hashtags son listas).'); if (ok) window.open('https://gemini.google.com/app', '_blank', 'noopener'); else toast('No pude copiar el pedido.'); });
on('b-respuesta', () => { try { const r = GEM.parsear($('respuesta').value); if (!lista(r.titulos).length && !lista(r.copys).length) throw Error('La respuesta no trae títulos ni textos. Pedila de nuevo.'); aplicar(r); $('respuesta').value = ''; error('err-resp'); cerrar(); ir(2); } catch (e) { error('err-resp', e.message); } });
on('b-guardar', guardarImagen); on('b-copiar', async () => toast(await copiar(textoFinal()) ? 'Texto copiado' : 'No pude copiar el texto'));
const sumarHash = () => { const v = new Set(S.hashtags.map(h => h.t.toLowerCase())); hashtagsDe($('mas-hash').value).forEach(t => { if (!v.has(t.toLowerCase())) S.hashtags.push({ t, on: true }); }); $('mas-hash').value = ''; guardar(); pintarHash(); if (S.hashtags.filter(h => h.on).length > 5) toast('Conviene dejar 5 como máximo: tocá uno para sacarlo.'); };
on('b-hash', sumarHash); $('mas-hash').addEventListener('keydown', e => { if (e.key === 'Enter') sumarHash(); });
$('tema-libre').addEventListener('input', e => { // escribir un tema propio reemplaza al elegido; si se borra, vuelve el primero
  S.temaLibre = e.target.value; const hay = !!S.temaLibre.trim(); S.tema = hay ? 'otro' : area().temas[0].id; error('err-1'); guardar();
  $$('#temas button').forEach(b => b.classList.toggle('on', b.dataset.tema === S.tema)); e.target.classList.toggle('on', hay); $('b-ejemplo').hidden = hay; });
$('historia').addEventListener('input', e => { S.historia = e.target.value; guardar(); });
['titulo', 'bajada', 'volanta', 'puntos', 'copy'].forEach(k => $(k).addEventListener('input', e => {
  if (k === 'titulo') escribirTitulo(e.target.value); else S[k] = k === 'puntos' ? e.target.value.split('\n').map(x => x.trim()).filter(Boolean).slice(0, 5) : e.target.value; guardar(); if (k === 'titulo') pintarPalabras(); if (k !== 'copy') pintarStage(); }));
$$('[data-dato]').forEach(i => i.addEventListener('input', () => { datos[i.dataset.dato] = i.value.trim(); localStorage.setItem(LSD, JSON.stringify(datos)); if (S.paso === 2) pintarStage(); }));
document.addEventListener('keydown', e => { if (e.key === 'Escape') cerrar(); }); addEventListener('resize', escalar);
{ let i = null; const f = $('frame');
  f.addEventListener('pointerdown', e => { if (!$('st-foto')) return; const r = $('st-foto').getBoundingClientRect(); i = { x: e.clientX, y: e.clientY, ...{ ex: S.encuadre.x, ey: S.encuadre.y }, w: r.width, h: r.height }; f.setPointerCapture(e.pointerId); });
  f.addEventListener('pointermove', e => { if (!i) return; const l = v => Math.max(0, Math.min(100, v)); S.encuadre = { x: l(i.ex - (e.clientX - i.x) / i.w * 150), y: l(i.ey - (e.clientY - i.y) / i.h * 150) }; const im = $('st-foto'); if (im) im.style.objectPosition = `${S.encuadre.x}% ${S.encuadre.y}%`; });
  ['pointerup', 'pointercancel'].forEach(n => f.addEventListener(n, () => { if (i) { i = null; guardar(); } })); }

// ---------- Arranque ----------
(async () => {
  try { S = { ...inicial(), ...JSON.parse(localStorage.getItem(LS) || '{}') }; datos = { ...datos, ...JSON.parse(localStorage.getItem(LSD) || '{}') }; } catch {}
  if (!datos.matricula || datos.matricula === 'MP 331522') datos.matricula = M.datos.matricula; // celulares que guardaron el dato viejo, sin la MN
  if (!AREAS.some(a => a.id === S.area)) { S.area = AREAS[0].id; if (S.paso === 1 && !S.temaLibre) S.tema = AREAS[0].temas[0].id; } // borrador de un área que ya no está
  propia = await idbGet('foto') || null; if (S.foto === 'propia' && !propia) S.foto = 'consultorio-ventana';
  pintarIA(); ir(S.paso); document.fonts.ready.then(() => S.paso === 2 && pintarStage());
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
})();
