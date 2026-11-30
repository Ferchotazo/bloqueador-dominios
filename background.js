importScripts('comun.js');
const vistos = {}; // tabId -> { dominio: cantidad }
const bloqueadosTab = {}; // tabId -> cantidad
let guardarTimer;

async function reglas() {
  const { lista = [], pausa = false } = await chrome.storage.local.get(['lista', 'pausa']);
  const viejas = (await chrome.declarativeNetRequest.getDynamicRules()).map(r => r.id);
  const nuevas = pausa ? [] : lista.flatMap((d, i) => [
    { id: i * 2 + 1, priority: 1, action: { type: 'block' }, condition: { requestDomains: [d], resourceTypes: ['sub_frame', 'stylesheet', 'script', 'image', 'font', 'object', 'xmlhttprequest', 'ping', 'csp_report', 'media', 'websocket', 'other'] } },
    { id: i * 2 + 2, priority: 1, action: { type: 'redirect', redirect: { extensionPath: '/bloqueado.html?d=' + encodeURIComponent(d) } }, condition: { requestDomains: [d], resourceTypes: ['main_frame'] } }
  ]);
  await chrome.declarativeNetRequest.updateDynamicRules({ removeRuleIds: viejas, addRules: nuevas });
}
chrome.runtime.onInstalled.addListener(reglas);
chrome.runtime.onStartup.addListener(reglas);
chrome.storage.onChanged.addListener((c) => { if (c.lista || c.pausa) reglas(); });

function badge(tabId) {
  const n = bloqueadosTab[tabId] || 0;
  chrome.action.setBadgeBackgroundColor({ tabId, color: '#c23b4e' });
  chrome.action.setBadgeText({ tabId, text: n ? String(n > 999 ? '999+' : n) : '' }).catch(() => {});
}

chrome.webRequest.onBeforeRequest.addListener((d) => {
  if (d.tabId < 0) return;
  if (d.type === 'main_frame') { vistos[d.tabId] = {}; bloqueadosTab[d.tabId] = 0; badge(d.tabId); return; }
  let h; try { h = new URL(d.url).hostname; } catch { return; }
  const v = vistos[d.tabId] = vistos[d.tabId] || {};
  v[h] = (v[h] || 0) + 1;
  clearTimeout(guardarTimer); guardarTimer = setTimeout(() => chrome.storage.session.set({ vistos, bloqueadosTab }), 800);
}, { urls: ['<all_urls>'] });

chrome.webRequest.onErrorOccurred.addListener((d) => {
  if (d.tabId < 0 || d.error !== 'net::ERR_BLOCKED_BY_CLIENT') return;
  bloqueadosTab[d.tabId] = (bloqueadosTab[d.tabId] || 0) + 1; badge(d.tabId);
  chrome.storage.local.get({ total: 0 }).then(({ total }) => chrome.storage.local.set({ total: total + 1 }));
}, { urls: ['<all_urls>'] });

chrome.tabs.onRemoved.addListener((id) => { delete vistos[id]; delete bloqueadosTab[id]; });

// Al despertar, recuperar lo que se había visto
chrome.storage.session.get(['vistos', 'bloqueadosTab']).then((s) => { Object.assign(vistos, s.vistos || {}); Object.assign(bloqueadosTab, s.bloqueadosTab || {}); });
chrome.runtime.onMessage.addListener((m, _s, r) => { if (m.tipo === 'vistos') r({ vistos: vistos[m.tabId] || {}, bloqueados: bloqueadosTab[m.tabId] || 0 }); });
