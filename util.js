/* Shared namespace and small helpers. */
window.CQ = { pages: {} };

CQ.$ = (sel, root = document) => root.querySelector(sel);
CQ.$$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
CQ.esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
CQ.clock = (sec) => {
  sec = Math.max(0, Math.round(sec));
  return String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0');
};
CQ.date = (ts) => new Date(ts).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
CQ.go = (route) => {
  if (location.hash === '#' + route) CQ.render();
  else location.hash = route;
};
/* Event delegation: on(root, 'click', '[data-x]', fn) */
CQ.on = (root, type, sel, fn) => root.addEventListener(type, (e) => {
  const el = e.target.closest(sel);
  if (el && root.contains(el)) fn(e, el);
});
