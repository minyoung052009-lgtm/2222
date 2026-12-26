/* Hash router. Routes look like #dashboard, #room-30, #report-r2. */
(function () {
  const PUBLIC = ['home', 'login', 'register', 'forgot'];
  let cleanup = null;
  let lastRoute = '';

  CQ.render = function () {
    const [name, ...rest] = location.hash.slice(1).split('-');
    const param = rest.join('-');
    let route = CQ.pages[name] ? name : CQ.store.state.user ? 'dashboard' : 'home';
    if (!PUBLIC.includes(route) && !CQ.store.state.user) route = 'login';

    if (cleanup) { cleanup(); cleanup = null; }
    CQ.$$('dialog').forEach((d) => d.remove());

    const page = CQ.pages[route](param);
    /* A fresh container drops every old listener. */
    const view = document.createElement('div');
    view.innerHTML = PUBLIC.includes(route) || page.bare ? page.html : CQ.shell(route, page.html);
    CQ.$('#app').replaceChildren(view);
    if (!PUBLIC.includes(route) && !page.bare) CQ.bindShell(view);
    if (page.mount) cleanup = page.mount(view) || null;

    const title = CQ.$('h1', view)?.textContent;
    document.title = title && route !== 'home' ? `${title} – Cống Quỳnh` : 'Cống Quỳnh – luyện thuyết trình';
    if (location.hash !== lastRoute) {
      window.scrollTo(0, 0);
      if (lastRoute) CQ.$('#page', view)?.focus({ preventScroll: true });
      lastRoute = location.hash;
    }
  };

  window.addEventListener('hashchange', CQ.render);
  CQ.render();
})();
