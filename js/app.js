const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 2400); }
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function go(p) {
  $$('.page').forEach(x => x.classList.toggle('active', x.id === 'page-' + p));
  $$('.bottom button').forEach(b => b.classList.toggle('on', b.dataset.p === p));
  if (p === 'map') setTimeout(() => map.invalidateSize(), 50);
}
$$('.bottom button').forEach(b => b.onclick = () => go(b.dataset.p));

// ---------- الخريطة ----------
const map = L.map('map', { zoomControl: false }).setView([34.55, -5.9], 8);
L.control.zoom({ position: 'bottomleft' }).addTo(map);
L.control.scale({ position: 'bottomright', imperial: false }).addTo(map);
const osm = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' });
const esri = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19, maxNativeZoom: 18, attribution: 'Esri World Imagery' });
const lbl = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19 });
const MODES = [['🗺️ خريطة عادية', [osm]], ['🛰️ قمر صناعي', [esri]], ['🛰️ قمر صناعي + أسماء', [esri, lbl]]];
let mode = DB.get('mapmode', 2), active = [];
function setMode(i) {
  active.forEach(l => map.removeLayer(l)); mode = i % MODES.length;
  active = MODES[mode][1]; active.forEach(l => l.addTo(map)); DB.set('mapmode', mode);
  $$('#layerbar button').forEach(b => b.classList.toggle('on', +b.dataset.m === mode));
}
setMode(mode);
$$('#layerbar button').forEach(b => b.onclick = () => { setMode(+b.dataset.m); toast(MODES[mode][0]); });
esri.on('tileerror', () => { if (!window._te) { window._te = 1; toast('تعذر تحميل صور القمر الصناعي — تأكد من الإنترنت'); } });
let me = null;
$('#btnLocate').onclick = () => {
  if (!navigator.geolocation) return toast('الموقع غير متاح');
  navigator.geolocation.getCurrentPosition(p => { const ll = [p.coords.latitude, p.coords.longitude]; map.setView(ll, 17); if (me) map.removeLayer(me); me = L.circleMarker(ll, { radius: 8, color: '#1a73e8' }).addTo(map); }, () => toast('تعذر تحديد موقعك'));
};
