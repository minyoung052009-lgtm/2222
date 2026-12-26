/* Reusable UI: toast, modal, tabs, progress, meters, charts, empty state. */
(function () {
  const e = CQ.esc;

  function toast(message, bad) {
    const el = document.createElement('div');
    el.className = 'toast' + (bad ? ' bad' : '');
    el.textContent = message;
    CQ.$('#toasts').append(el);
    setTimeout(() => el.remove(), 3800);
  }

  /* modal(html) -> dialog element. Buttons with [data-close] close it. */
  function modal(html, { onClose, sticky } = {}) {
    const d = document.createElement('dialog');
    d.innerHTML = `<div class="modal">${html}</div>`;
    /* In fullscreen only descendants of the fullscreen element are visible. */
    (document.fullscreenElement || document.body).append(d);
    d.addEventListener('click', (ev) => { if (ev.target.closest('[data-close]')) d.close(); });
    d.addEventListener('cancel', (ev) => { if (sticky) ev.preventDefault(); });
    d.addEventListener('close', () => { d.remove(); if (onClose) onClose(d.returnValue); });
    d.showModal();
    return d;
  }

  const bar = (value, label) => `<div class="bar" role="progressbar" aria-label="${e(label)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(value)}"><i style="width:${value}%"></i></div>`;
  const meter = (label, value, extra = '') => `<div class="meter"><span>${e(label)}</span><span class="num"><b>${value}</b> ${extra}</span>${bar(value, label)}</div>`;

  const tabs = (items, active) => `<div class="tabs" role="tablist">${items.map(([id, label]) => `<button class="tab" role="tab" data-tab="${id}" aria-selected="${id === active}">${e(label)}</button>`).join('')}</div>`;

  function bindTabs(root, draw) {
    CQ.on(root, 'click', '[data-tab]', (ev, el) => {
      CQ.$$('[data-tab]', root).forEach((t) => t.setAttribute('aria-selected', t === el));
      draw(el.dataset.tab);
    });
  }

  const empty = (title, text, action = '') => `<div class="empty"><h3>${e(title)}</h3><p>${e(text)}</p>${action}</div>`;
  const loading = (text) => `<div class="empty" role="status"><div class="spinner"></div><p>${e(text)}</p></div>`;

  /* Single-series line chart, fixed 0–100 scale. One value per 5 topics. */
  function lineChart(label, values) {
    if (values.length < 2) return `<figure class="chart"><figcaption><span>${e(label)}</span></figcaption><p class="muted small">Cần ít nhất 10 chủ đề để vẽ xu hướng.</p></figure>`;
    const W = 320, H = 130, L = 26, R = 30, T = 8, B = 20;
    const x = (i) => L + (i * (W - L - R)) / (values.length - 1);
    const y = (v) => T + (1 - v / 100) * (H - T - B);
    const grid = [0, 50, 100].map((v) => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="#EBDDBA"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('');
    const pts = values.map((v, i) => `${x(i)},${y(v)}`).join(' ');
    const dots = values.map((v, i) => `<g class="dot" tabindex="0" data-point="${e(label)}: ${v} điểm sau ${(i + 1) * 5} chủ đề"><title>Sau ${(i + 1) * 5} chủ đề: ${v}</title><circle cx="${x(i)}" cy="${y(v)}" r="12" fill="transparent"/><circle cx="${x(i)}" cy="${y(v)}" r="4" fill="#B77B12" stroke="#FFF8E8" stroke-width="2"/></g>`).join('');
    const last = values[values.length - 1];
    const gain = last - values[0];
    return `<figure class="chart"><figcaption><span>${e(label)}</span><span class="tag ${gain >= 0 ? 'good' : 'warn'}">${gain >= 0 ? '+' : ''}${gain} điểm</span></figcaption>
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${e(label)}: từ ${values[0]} lên ${last}">${grid}
      <polyline points="${pts}" fill="none" stroke="#B77B12" stroke-width="2" stroke-linejoin="round"/>${dots}
      <text x="${x(values.length - 1) + 9}" y="${y(last) + 4}" style="fill:#493A2A;font-weight:600">${last}</text>
      <text x="${L}" y="${H - 3}">5 chủ đề</text><text x="${W - R}" y="${H - 3}" text-anchor="end">${values.length * 5}</text></svg></figure>`;
  }

  CQ.ui = { toast, modal, bar, meter, tabs, bindTabs, empty, loading, lineChart };
})();
