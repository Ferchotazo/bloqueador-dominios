const $ = (id) => document.getElementById(id);
let tab, host = '', lista = [], vistos = {};
const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const bloqueado = (d) => lista.some(b => d === b || d.endsWith('.' + b));
const guardar = async () => { await chrome.storage.local.set({ lista }); pintar(); };

function pintar() {
  const filas = Object.entries(vistos).map(([d, n]) => ({ d, n, terc: raiz(d) !== raiz(host), con: esConocido(d), bl: bloqueado(d) }))
    .sort((a, b) => (b.con - a.con) || (b.terc - a.terc) || b.n - a.n);
  $('lista').innerHTML = filas.map(f => `<div class="dom ${f.bl ? 'bl' : ''}"><span class="n" title="${esc(f.d)}">${esc(f.d)}</span>
      ${f.con ? '<span class="pill warn">rastreador</span>' : f.terc ? '<span class="pill">externo</span>' : '<span class="pill ok">propio</span>'}
      <span class="muted small">${f.n}</span>
      <button data-d="${esc(f.d)}">${f.bl ? 'Desbloquear' : 'Bloquear'}</button></div>`).join('') || '<span class="muted">Recargá la página para ver a qué se conecta.</span>';
  $('lista').querySelectorAll('[data-d]').forEach(b => b.onclick = () => alternar(b.dataset.d));
  $('mis').innerHTML = lista.map(d => `<div class="dom"><span class="n">${esc(d)}</span><button data-q="${esc(d)}">Quitar</button></div>`).join('') || '<span class="muted">Tu lista está vacía.</span>';
  $('mis').querySelectorAll('[data-q]').forEach(b => b.onclick = () => { lista = lista.filter(x => x !== b.dataset.q); guardar(); });
}

function alternar(d) {
  if (bloqueado(d)) lista = lista.filter(b => !(d === b || d.endsWith('.' + b)));
  else lista.push(d);
  guardar();
}

$('todosRastreadores').onclick = () => { for (const d of Object.keys(vistos)) if (esConocido(d) && !bloqueado(d)) lista.push(d); guardar(); };
$('agregar').onclick = () => {
  const d = $('nuevo').value.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0];
  if (d && !lista.includes(d)) { lista.push(d); guardar(); } $('nuevo').value = '';
};
$('nuevo').onkeydown = (e) => { if (e.key === 'Enter') $('agregar').click(); };
$('activo').onchange = (e) => chrome.storage.local.set({ pausa: !e.target.checked });
$('tabs').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; document.querySelectorAll('#tabs button').forEach(x => x.classList.toggle('on', x === b)); $('vPagina').hidden = b.dataset.v !== 'pagina'; $('vMis').hidden = b.dataset.v !== 'mis'; };
$('exportar').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([lista.join('\n')], { type: 'text/plain' })); a.download = 'mi-lista-de-bloqueo.txt'; a.click(); };
$('importar').onclick = () => $('file').click();
$('file').onchange = async (e) => { const t = await e.target.files[0].text(); lista = [...new Set([...lista, ...t.split(/\s+/).map(x => x.trim().toLowerCase()).filter(x => /^[a-z0-9.-]+\.[a-z]{2,}$/.test(x))])]; guardar(); };

(async () => {
  [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  try { host = new URL(tab.url).hostname; } catch {}
  $('sitio').textContent = host;
  const st = await chrome.storage.local.get({ lista: [], pausa: false, total: 0 });
  lista = st.lista; $('activo').checked = !st.pausa; $('nTotal').textContent = st.total;
  const r = await chrome.runtime.sendMessage({ tipo: 'vistos', tabId: tab.id });
  vistos = r.vistos; delete vistos[host]; $('nBloq').textContent = r.bloqueados;
  pintar();
})();
