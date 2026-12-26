/* Signed-in layout: sidebar, header, bottom navigation. */
(function () {
  const NAV = [
    ['dashboard', 'Trang chủ', 'Trang chủ', 'home'],
    ['practice', 'Góp đá làm nhà', 'Góp đá', 'stones'],
    ['setup', 'Phòng tập trước giờ G', 'Phòng tập', 'mic'],
    ['recap', 'Video nhìn lại', 'Nhìn lại', 'video'],
    ['progress', 'Tiến trình của em', 'Tiến trình', 'chart']
  ];
  const section = { room: 'practice', present: 'setup', report: 'setup' };

  CQ.shell = function (route, inner) {
    const { user, notes } = CQ.store.state;
    const current = section[route] || route;
    const links = (short) => NAV.map(([id, long, s, icon]) => `<a ${short ? '' : 'class="navlink"'} href="#${id}" ${id === current ? 'aria-current="page"' : ''}>${CQ.art.icon(icon)}<span>${short ? s : long}</span></a>`).join('');
    const initials = user.name.trim().split(/\s+/).slice(-2).map((w) => w[0]).join('').toUpperCase();
    return `<div class="shell">
      <nav class="side" aria-label="Điều hướng chính">
        <a class="brand" href="#dashboard">${CQ.art.logo}Cống Quỳnh</a>${links(false)}
        <p class="side-foot">Bản demo. Nhận xét của AI trong ứng dụng là nội dung mô phỏng.</p>
      </nav>
      <div style="min-width:0">
        <header class="top">
          <a class="brand" href="#dashboard">${CQ.art.logo}Cống Quỳnh</a>
          <a class="streakchip ${CQ.store.practicedToday() ? 'lit' : ''}" href="#practice" title="${CQ.store.practicedToday() ? 'Hôm nay em đã góp đá' : 'Hôm nay em chưa góp đá'}">${CQ.art.stone(0)}<span>${CQ.store.streak()} ngày</span></a>
          <button class="iconbtn" data-pop="notes" aria-label="Thông báo" aria-expanded="false">${CQ.art.icon('bell')}${notes.some((n) => !n.read) ? '<i class="badge-dot"></i>' : ''}</button>
          <button class="iconbtn" data-pop="me" aria-label="Tài khoản" aria-expanded="false"><span class="avatar">${CQ.esc(initials)}</span></button>
          <div class="pop" hidden></div>
        </header>
        <main id="page" tabindex="-1">${inner}</main>
      </div>
      <nav class="bottomnav" aria-label="Điều hướng">${links(true)}</nav>
    </div>`;
  };

  CQ.bindShell = function (root) {
    const pop = CQ.$('.pop', root);
    if (!pop) return;
    const close = () => { pop.hidden = true; CQ.$$('[data-pop]', root).forEach((b) => b.setAttribute('aria-expanded', 'false')); };
    CQ.$$('[data-pop]', root).forEach((btn) => btn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const open = btn.getAttribute('aria-expanded') !== 'true';
      close();
      if (!open) return;
      const { user, notes } = CQ.store.state;
      if (btn.dataset.pop === 'notes') {
        pop.innerHTML = `<ul class="list">${notes.length ? notes.slice(0, 5).map((n) => `<li>${n.read ? '' : '<span class="tag">Mới</span> '}${CQ.esc(n.text)}</li>`).join('') : '<li class="muted">Chưa có thông báo.</li>'}</ul>`;
        notes.forEach((n) => { n.read = true; });
        CQ.store.save();
        CQ.$('.badge-dot', root)?.remove();
      } else {
        pop.innerHTML = `<p style="padding-top:8px"><b>${CQ.esc(user.name)}</b><br><span class="muted small">${CQ.esc(user.email)}</span></p>
          <div class="actions" style="margin-top:12px"><a class="btn btn-sm" href="#progress">Tiến trình</a><button class="btn btn-sm" data-out>Đăng xuất</button></div>`;
      }
      pop.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
    }));
    pop.addEventListener('click', (ev) => {
      ev.stopPropagation();
      if (ev.target.closest('[data-out]')) { CQ.store.signOut(); CQ.go('home'); }
    });
    root.querySelector('.shell').addEventListener('click', close);
    root.querySelector('.shell').addEventListener('keydown', (ev) => { if (ev.key === 'Escape') close(); });
  };
})();
