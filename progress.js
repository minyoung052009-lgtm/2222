(function () {
  const e = CQ.esc;
  CQ.pages.progress = () => {
    const s = CQ.store.state;
    const houses = Math.floor(s.done / 10);

    const overview = () => `
      <div class="actions" style="gap:40px;margin-bottom:12px"><p><b class="num" style="font-size:32px">${s.done}</b> <span class="muted">chủ đề đã xong</span></p><p><b class="num" style="font-size:32px">${houses}</b> <span class="muted">ngôi nhà đã mở</span></p><p><b class="num" style="font-size:32px">${s.reports.length}</b> <span class="muted">buổi tổng duyệt</span></p></div>
      ${CQ.ui.bar(s.done, 'Số viên đá')}
      <h2 class="section" style="margin-bottom:16px">Những ngôi nhà</h2>
      <div class="houses">${CQ.data.chapters.map((name, i) => `<div>${CQ.art.house(Math.max(0, Math.min(10, s.done - i * 10)), 100)}<div class="${i < houses ? '' : 'muted'}">${e(name)}</div></div>`).join('')}</div>`;

    const skills = () => `<p style="margin-bottom:20px"><span class="demo">Điểm mô phỏng, thang 100</span></p>
      <div class="charts">${CQ.data.skills.map((k) => CQ.ui.lineChart(k, s.history[k])).join('')}</div>
      <p class="alert" data-pointinfo style="margin-top:20px">Chạm vào một điểm trên biểu đồ để xem số.</p>
      ${s.history[CQ.data.skills[0]].length ? `<details style="margin-top:16px"><summary>Xem dạng bảng</summary><div style="overflow-x:auto"><table class="plain"><tr><th>Chủ đề</th>${CQ.data.skills.map((k) => `<th>${k}</th>`).join('')}</tr>${s.history[CQ.data.skills[0]].map((_, i) => `<tr><td>${(i + 1) * 5}</td>${CQ.data.skills.map((k) => `<td class="num">${s.history[k][i]}</td>`).join('')}</tr>`).join('')}</table></div></details>` : ''}`;

    const practice = () => s.log.length ? `<ul class="list">${s.log.slice().reverse().map((l) => `<li><div>${e(CQ.data.topics[l.id - 1].title)}<div class="muted small">${CQ.date(l.at)}, nói ${CQ.clock(l.seconds)}</div></div><a class="btn btn-sm" href="#room-${l.id}">Tập lại</a></li>`).join('')}</ul>`
      : CQ.ui.empty('Chưa có buổi luyện nào', 'Lịch sử luyện tập sẽ hiện ở đây.', '<a class="btn btn-primary" href="#practice">Luyện bài đầu tiên</a>');

    const rehearsal = () => s.reports.length ? `<ul class="list">${s.reports.map((r) => `<li><div>${e(r.title)}<div class="muted small">${CQ.date(r.at)}, ${CQ.clock(r.seconds)}, ${Math.round(r.scores.reduce((a, b) => a + b, 0) / 4)} điểm</div></div><a class="btn btn-sm" href="#report-${r.id}">Xem báo cáo</a></li>`).join('')}</ul>`
      : CQ.ui.empty('Chưa có buổi tổng duyệt', 'Báo cáo của em sẽ được giữ ở đây.', '<a class="btn btn-primary" href="#setup">Chuẩn bị buổi tập</a>');

    const BADGES = [['Viên đá đầu tiên', 'Xong 1 chủ đề', s.done >= 1], ['Mái nhà đầu', 'Xong 10 chủ đề', s.done >= 10], ['Xóm nhỏ', 'Dựng 3 ngôi nhà', houses >= 3], ['Lên bục', '1 buổi tổng duyệt', s.reports.length >= 1], ['Đúng giờ', 'Lệch giờ dưới 10%', s.reports.some((r) => Math.abs(r.seconds - r.target) <= r.target * 0.1)], ['Trạng nguyên', 'Đủ 100 viên đá', s.done >= 100]];
    const badges = () => `<div class="badges">${BADGES.map(([name, how, got]) => `<div class="badge ${got ? '' : 'locked'}"><svg width="72" height="72" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="28" fill="${got ? '#FFF0C7' : 'none'}" stroke="${got ? '#B77B12' : '#B5A886'}" stroke-width="2" ${got ? '' : 'stroke-dasharray="4 4"'}/><path d="M16 33q3-7 9-12h14q6 5 9 12zM21 33h22v11H21zM29 44v-7h6v7" fill="none" stroke="#493A2A" stroke-width="2" stroke-linejoin="round"/></svg><h3>${name}</h3><p class="muted small">${how}<br>${got ? 'Đã đạt' : 'Chưa đạt'}</p></div>`).join('')}</div>`;

    const views = { overview, skills, practice, rehearsal, badges };
    return {
      html: `<div class="pagehead"><div><h1>Tiến trình của em</h1></div></div>
        ${CQ.ui.tabs([['overview', 'Tổng quan'], ['skills', 'Kỹ năng'], ['practice', 'Lịch sử luyện'], ['rehearsal', 'Tổng duyệt và báo cáo'], ['badges', 'Huy hiệu']], 'overview')}
        <div data-view>${overview()}</div>`,
      mount(root) {
        CQ.ui.bindTabs(root, (tab) => { CQ.$('[data-view]', root).innerHTML = views[tab](); });
        const point = (ev, el) => { CQ.$('[data-pointinfo]', root).textContent = el.dataset.point; };
        CQ.on(root, 'click', '[data-point]', point);
        CQ.on(root, 'focusin', '[data-point]', point);
      }
    };
  };
})();
