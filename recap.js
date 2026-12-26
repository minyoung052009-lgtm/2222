/* First vs latest presentation, every 10 topics. */
(function () {
  const e = CQ.esc;
  CQ.pages.recap = () => {
    const { done, log, history } = CQ.store.state;
    const marks = Array.from({ length: Math.floor(done / 10) }, (_, i) => (i + 1) * 10);
    if (!marks.length) {
      return { html: `<div class="pagehead"><div><h1>Video nhìn lại</h1></div></div>${CQ.ui.empty('Chưa tới cột mốc đầu tiên', `Em cần thêm ${10 - done} chủ đề để so sánh bài đầu tiên với bài mới nhất. Nhớ bật camera khi luyện để có video.`, '<a class="btn btn-primary" href="#practice">Luyện chủ đề tiếp theo</a>')}` };
    }
    return {
      html: `<div class="greet">${CQ.art.mascot('think', 76)}<div><h1>Video nhìn lại</h1><p class="muted">Bài đầu tiên đặt cạnh bài mới nhất của mỗi chặng.</p></div></div>
        ${CQ.ui.tabs(marks.map((m) => [String(m), `Sau ${m} chủ đề`]), String(marks[marks.length - 1]))}<div data-view></div>`,
      mount(root) {
        let urls = [];
        const free = () => { urls.forEach(URL.revokeObjectURL); urls = []; };
        async function draw(mark) {
          free();
          const view = CQ.$('[data-view]', root);
          const pair = [['Bài đầu tiên', log[0]], [`Bài mới nhất của chặng`, log[mark - 1]]];
          view.innerHTML = `<div class="compare">${pair.map(([label, l], i) => `<div><h3>${label}</h3><p class="muted small" style="margin-bottom:8px">${e(CQ.data.topics[l.id - 1].title)}, ${CQ.date(l.at)}, ${CQ.clock(l.seconds)}</p><div class="videobox" data-video="${i}"><p class="muted small">Đang tìm video…</p></div></div>`).join('')}</div>
            <div class="cols section"><div><h2>Kỹ năng</h2><p style="margin:6px 0 16px"><span class="demo">Điểm mô phỏng</span></p>
              ${CQ.data.skills.map((s) => { const h = history[s]; const a = h[0], b = h[mark / 5 - 1] ?? h[h.length - 1]; return CQ.ui.meter(s, b, `<span class="muted small">từ ${a}</span> <span class="tag ${b >= a ? 'good' : 'warn'}">${b >= a ? '+' : ''}${b - a}</span>`); }).join('')}</div>
            <div><h2 style="margin-bottom:14px">Em đã làm được</h2>
              <p class="note good" style="margin-bottom:12px">Bố cục rõ hơn: mở, ý chính, kết.</p><p class="note good">Giọng ổn định hơn ở phần mở đầu.</p>
              <h2 style="margin:28px 0 14px">Tập thêm</h2>
              <p class="note warn" style="margin-bottom:12px">Biểu cảm tăng chậm nhất. Thử đổi nét mặt khi kể ví dụ.</p><p class="note warn">Giữ ánh mắt ở camera khi chuyển ý.</p></div></div>`;
          for (let i = 0; i < 2; i++) {
            const id = pair[i][1].id;
            const blob = await CQ.media.loadVideo('topic-' + id);
            const box = CQ.$(`[data-video="${i}"]`, view);
            if (!box || !box.isConnected) return;
            if (blob) show(box, blob);
            else box.innerHTML = `<div><p class="small" style="margin-bottom:10px">Chưa có video cho bài này.</p><div class="actions" style="justify-content:center"><a class="btn btn-sm" href="#room-${id}">Ghi lại</a>
              <label class="btn btn-sm">Chọn video từ máy<input type="file" accept="video/*" data-pick="${i}" data-id="${id}" class="sr"></label></div></div>`;
          }
        }
        function show(box, blob) {
          const url = URL.createObjectURL(blob);
          urls.push(url);
          box.innerHTML = `<video controls playsinline preload="metadata" src="${url}"></video>`;
        }
        CQ.on(root, 'change', '[data-pick]', (ev, input) => {
          const file = input.files[0];
          if (!file) return;
          if (!file.type.startsWith('video/')) return CQ.ui.toast('Hãy chọn một tệp video.', true);
          CQ.media.saveVideo('topic-' + input.dataset.id, file);
          show(input.closest('.videobox'), file);
          CQ.ui.toast('Đã thêm video.');
        });
        CQ.ui.bindTabs(root, (id) => draw(Number(id)));
        draw(marks[marks.length - 1]);
        return free;
      }
    };
  };
})();
