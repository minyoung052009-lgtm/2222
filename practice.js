/* Góp đá làm nhà: 100 stones, 10 houses. */
(function () {
  const e = CQ.esc;
  CQ.pages.practice = () => {
    const { done, fresh } = CQ.store.state;
    const current = Math.min(9, Math.floor(done / 10));
    const status = (id) => (id <= done ? 'done' : id === done + 1 ? 'next' : 'locked');
    const label = { done: 'Đã xong', next: 'Sẵn sàng', locked: 'Đang khoá' };

    function map(filter) {
      const houses = CQ.data.chapters.map((name, h) => h).filter((h) => filter === 'all' || h === current);
      return `<div class="legendrow"><span><i style="background:var(--yellow)"></i>Đã xong</span><span><i style="background:#fff;border-width:2.5px"></i>Sẵn sàng</span><span><i style="border:1.5px dashed #B5A886"></i>Đang khoá</span></div>
      <div class="journey">${houses.map((h) => {
        const built = Math.max(0, Math.min(10, done - h * 10));
        return `<section class="stage" id="house-${h}"><div class="stage-house">${CQ.art.house(built, 96)}<div><b>Nhà ${h + 1}: ${e(CQ.data.chapters[h])}</b><span class="muted small num">${built}/10 viên</span></div></div>
          <div class="stones">${CQ.data.topics.slice(h * 10, h * 10 + 10).map((t) => `<button class="stone ${status(t.id)}${t.id === fresh ? ' fresh' : ''}" data-topic="${t.id}" title="${e(t.title)}" aria-label="Chủ đề ${t.id}: ${e(t.title)}. ${label[status(t.id)]}">${CQ.art.stone(t.id)}<span>${t.id}</span></button>`).join('')}</div></section>`;
      }).join('')}</div>`;
    }

    function list(filter) {
      const items = CQ.data.topics.filter((t) => (filter === 'all' ? true : status(t.id) === filter));
      if (!items.length) return CQ.ui.empty('Không có chủ đề nào ở mục này', 'Thử chọn bộ lọc khác.');
      return `<ul class="list">${items.map((t) => `<li><div>${t.id}. ${e(t.title)}<div class="muted small">Nhà ${t.house + 1}: ${e(CQ.data.chapters[t.house])}</div></div>
        ${status(t.id) === 'locked' ? '<span class="muted small">Đang khoá</span>' : `<a class="btn btn-sm ${status(t.id) === 'next' ? 'btn-primary' : ''}" href="#room-${t.id}">${status(t.id) === 'next' ? 'Luyện' : 'Tập lại'}</a>`}</li>`).join('')}</ul>`;
    }

    return {
      html: `<div class="pagehead"><div><h1>Góp đá làm nhà</h1><p>${done} trên 100 viên đá. Bấm vào một viên để xem chủ đề.</p></div>
        ${done < 100 ? `<a class="btn btn-primary" href="#room-${done + 1}">Luyện chủ đề ${done + 1}</a>` : ''}</div>
        ${CQ.ui.bar(done, 'Số viên đá')}
        <div class="section" style="margin-top:28px">${CQ.ui.tabs([['map', 'Hành trình'], ['list', 'Danh sách chủ đề']], 'map')}
        <div class="controls" data-filters style="margin-top:-8px;justify-content:flex-start"></div>
        <div data-view></div></div>`,
      mount(root) {
        let view = 'map', filter = 'current';
        const draw = () => {
          const opts = view === 'map' ? [['current', 'Nhà đang xây'], ['all', 'Cả 10 nhà']] : [['all', 'Tất cả'], ['next', 'Sẵn sàng'], ['done', 'Đã xong'], ['locked', 'Đang khoá']];
          CQ.$('[data-filters]', root).innerHTML = opts.map(([id, l]) => `<button class="btn btn-sm" style="flex:0 0 auto" data-filter="${id}" aria-pressed="${id === filter}">${l}</button>`).join('');
          CQ.$('[data-view]', root).innerHTML = view === 'map' ? map(filter) : list(filter);
        };
        draw();
        CQ.ui.bindTabs(root, (id) => { view = id; filter = id === 'map' ? 'current' : 'all'; draw(); });
        CQ.on(root, 'click', '[data-filter]', (ev, el) => { filter = el.dataset.filter; draw(); });
        CQ.on(root, 'click', '[data-topic]', (ev, el) => {
          const t = CQ.data.topics[el.dataset.topic - 1];
          const s = status(t.id);
          CQ.ui.modal(`<h2>${e(t.title)}</h2><p class="muted">Chủ đề ${t.id}, nhà “${e(CQ.data.chapters[t.house])}”</p>
            <p style="margin-top:12px">${s === 'locked' ? `Viên đá này mở khi em xong chủ đề ${t.id - 1}.` : s === 'done' ? 'Em đã góp viên đá này. Tập lại để nói tốt hơn.' : 'Bài nói khoảng 1–2 phút, có một tình huống bất ngờ.'}</p>
            <div class="actions"><button class="btn" data-close>Đóng</button>${s === 'locked' ? '' : `<a class="btn btn-primary" data-close href="#room-${t.id}">${s === 'done' ? 'Tập lại' : 'Vào phòng luyện'}</a>`}</div>`);
        });
        CQ.store.state.fresh = 0;
        CQ.store.save();
      }
    };
  };
})();
