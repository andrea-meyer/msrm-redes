// Conexión con Gemini. La clave es de la cuenta personal y queda solo en el celular.
window.GEM = (() => {
  'use strict';
  const API = 'https://generativelanguage.googleapis.com/v1beta';
  const K = { clave: 'msrm_gemini_clave', modelos: 'msrm_gemini_modelos', pensar: 'msrm_gemini_pensar', fotos: 'msrm_gemini_sin_fotos' };
  const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const clave = () => localStorage.getItem(K.clave) || '';
  const hoy = () => new Date().toLocaleDateString('sv');
  const modelos = () => ({ texto: 'gemini-flash-latest', liviano: 'gemini-flash-lite-latest', imagen: 'gemini-2.5-flash-image', ...leer(K.modelos, {}) });
  // Muchas cuentas gratis tienen cuota de textos pero no de fotos
  const sinFotos = () => { const v = localStorage.getItem(K.fotos); return v === 'siempre' || v === hoy(); };

  class ErrorGem extends Error { constructor(m, status = 0, detalle = '') { super(m); this.status = status; this.detalle = detalle; } }
  function mensaje(s, d) {
    if ((s === 400 || s === 401) && /api key/i.test(d)) return 'La clave no es válida. Revisala en “Conectar IA”.';
    if (s === 401 || s === 403) return 'Tu clave no tiene permiso para usar este modelo.';
    if (s === 404) return 'Ese modelo ya no está disponible. Volvé a tocar “Guardar y probar” en la conexión.';
    if (s === 429) return 'Se terminó por ahora la cuota gratis de Gemini. Probá más tarde.';
    if (s >= 500) return 'Gemini está saturado. Probá de nuevo en unos segundos.';
    return 'Gemini respondió con un error' + (d ? ': ' + d : '.');
  }
  async function pedirHTTP(ruta, cuerpo, signal, key = clave()) {
    let r;
    try {
      r = await fetch(API + ruta, { method: cuerpo ? 'POST' : 'GET', signal, headers: { 'x-goog-api-key': key, ...(cuerpo && { 'Content-Type': 'application/json' }) }, body: cuerpo && JSON.stringify(cuerpo) });
    } catch (e) {
      if (signal?.aborted) throw new ErrorGem('Gemini tardó demasiado. Probá de nuevo.');
      throw new ErrorGem('No hay conexión con Gemini. Revisá internet y probá de nuevo.');
    }
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const d = j?.error?.message || ''; throw new ErrorGem(mensaje(r.status, d), r.status, d); }
    return j;
  }
  const generar = (m, c, s) => pedirHTTP(`/models/${encodeURIComponent(m)}:generateContent`, c, s);

  // Prueba la clave y elige los mejores modelos de esa cuenta
  async function conectar(key) {
    const j = await pedirHTTP('/models?pageSize=1000', null, AbortSignal.timeout(20000), key);
    const l = (j.models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent')).map(m => m.name.replace('models/', '')).filter(n => n.startsWith('gemini'));
    const v = n => parseFloat((/gemini-(\d+(\.\d+)?)/.exec(n) || [])[1] || 0);
    const pts = n => v(n) * 10 + (/flash/.test(n) ? 5 : 0) - (/lite/.test(n) ? 3 : 0) - (/preview|exp/.test(n) ? 1 : 0);
    const mejor = f => l.filter(f).sort((a, b) => pts(b) - pts(a))[0];
    const txt = n => !/image|tts|audio|live|embedding|robotics|computer/.test(n);
    const texto = l.includes('gemini-flash-latest') ? 'gemini-flash-latest' : mejor(txt);
    if (!texto) throw new ErrorGem('La clave funciona, pero la cuenta no tiene modelos de texto disponibles.');
    const m = { texto, liviano: l.includes('gemini-flash-lite-latest') ? 'gemini-flash-lite-latest' : texto };
    const imagen = mejor(n => /image/.test(n)); if (imagen) m.imagen = imagen;
    localStorage.setItem(K.clave, key); localStorage.setItem(K.modelos, JSON.stringify(m)); localStorage.removeItem(K.pensar);
    imagen ? localStorage.removeItem(K.fotos) : localStorage.setItem(K.fotos, 'siempre');
    return { ...m, imagen };
  }
  function desconectar() { Object.values(K).forEach(k => localStorage.removeItem(k)); }

  const textoDe = j => (j?.candidates?.[0]?.content?.parts || []).filter(p => p.text && !p.thought).map(p => p.text).join('');
  function parsear(t) {
    t = String(t || ''); const i = t.indexOf('{'), f = t.lastIndexOf('}');
    try { if (i < 0 || f < i) throw 0; return JSON.parse(t.slice(i, f + 1)); }
    catch { throw new ErrorGem('No pude leer la respuesta. Tiene que empezar con { y terminar con }.'); }
  }

  // "Pensar" es lo que más demora y para esto no hace falta. Cada modelo lo apaga distinto: se recuerda qué funcionó.
  const PENSAR = [{ thinkingLevel: 'minimal' }, { thinkingBudget: 0 }, null];
  async function rapido(m, c, s) {
    for (let i = leer(K.pensar, {})[m] ?? 0; ; i++) {
      const gc = { ...c.generationConfig, ...(PENSAR[i] && { thinkingConfig: PENSAR[i] }) };
      try { const j = await generar(m, { ...c, generationConfig: gc }, s); localStorage.setItem(K.pensar, JSON.stringify({ ...leer(K.pensar, {}), [m]: i })); return j; }
      catch (e) { if (!(e.status === 400 && /think/i.test(e.detalle) && i < PENSAR.length - 1)) throw e; }
    }
  }
  // Primero el modelo liviano; si falla o tarda más de 12 s, se suma el de textos. Gana el primero.
  async function textos(sistema, pedido, props) {
    const ctrl = new AbortController(), tope = setTimeout(() => ctrl.abort(), 70000);
    const cuerpo = { systemInstruction: { parts: [{ text: sistema }] }, contents: [{ role: 'user', parts: [{ text: pedido }] }],
      generationConfig: { responseMimeType: 'application/json', temperature: 1, responseSchema: { type: 'OBJECT', properties: props, required: Object.keys(props) } } };
    const uno = async m => parsear(textoDe(await rapido(m, cuerpo, ctrl.signal)));
    const { liviano, texto } = modelos();
    try {
      if (liviano === texto) return await uno(texto);
      const a = uno(liviano); let t;
      const b = new Promise((ok, no) => { const ir = () => { clearTimeout(t); uno(texto).then(ok, no); }; t = setTimeout(ir, 12000); a.then(() => clearTimeout(t), ir); });
      return await Promise.any([a, b]);
    } catch (e) { throw e instanceof AggregateError ? e.errors.at(-1) : e; }
    finally { clearTimeout(tope); ctrl.abort(); }
  }

  async function imagen(pedido, base, ratio) {
    const partes = [];
    if (base) { const [, mimeType, data] = /^data:([^;]+);base64,(.*)$/.exec(base); partes.push({ inlineData: { mimeType, data } }); }
    partes.push({ text: pedido });
    const cuerpo = { contents: [{ role: 'user', parts: partes }], generationConfig: { responseModalities: ['TEXT', 'IMAGE'], imageConfig: { aspectRatio: ratio } } };
    const s = AbortSignal.timeout(120000); let j;
    try {
      try { j = await generar(modelos().imagen, cuerpo, s); }
      catch (e) { if (!(e.status === 400 && /imageConfig|aspect/i.test(e.detalle))) throw e; delete cuerpo.generationConfig.imageConfig; j = await generar(modelos().imagen, cuerpo, s); }
    } catch (e) {
      if (e.status === 429) {
        const cero = /limit:\s*0\b/i.test(e.detalle); localStorage.setItem(K.fotos, cero ? 'siempre' : hoy());
        e.message = cero ? 'Tu cuenta gratis no incluye fotos por esta vía. Los textos sí funcionan. Las fotos pedilas en la app de Gemini.' : 'Se terminó por hoy la cuota de fotos. Podés pedirla en la app de Gemini.';
      }
      throw e;
    }
    const d = (j?.candidates?.[0]?.content?.parts || []).map(p => p.inlineData || p.inline_data).find(Boolean);
    if (!d) throw new ErrorGem('Gemini no devolvió una foto. Probá describirla de otra manera.');
    return `data:${d.mimeType || d.mime_type || 'image/png'};base64,${d.data}`;
  }
  return { clave, sinFotos, conectar, desconectar, textos, imagen, parsear };
})();
