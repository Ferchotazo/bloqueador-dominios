const d = new URLSearchParams(location.search).get('d') || '';
document.getElementById('d').textContent = d;
document.getElementById('volver').onclick = () => history.length > 2 ? history.go(-2) : window.close();
document.getElementById('desbloquear').onclick = async () => {
  const { lista = [] } = await chrome.storage.local.get('lista');
  await chrome.storage.local.set({ lista: lista.filter(x => x !== d) });
  setTimeout(() => location.href = 'https://' + d, 300);
};
