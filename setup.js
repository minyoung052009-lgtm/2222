/* Exam rehearsal setup in four short steps. */
(function () {
  const e = CQ.esc;
  const STEPS = ['Bài nói', 'Người nghe', 'Tài liệu', 'Đánh giá'];
  const KEY = 'cq-setup';
  let draft = null;
  let step = 0;

  function load() {
    if (draft) return draft;
    try { draft = JSON.parse(localStorage.getItem(KEY)); } catch (err) { draft = null; }
    draft = Object.assign({}, CQ.data.defaultSetup, draft || {});
    return draft;
  }
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(draft)); } catch (err) { /* ignore */ } };
  CQ.setup = load;

  const text = (name, label, ph, d) => `<div class="field"><label for="f-${name}">${label}</label><input class="input" id="f-${name}" name="${name}" value="${e(d[name])}" placeholder="${ph}"><span class="err" data-err="${name}" hidden></span></div>`;
  const select = (name, label, opts, d) => `<div class="field"><label for="f-${name}">${label}</label><select class="input" id="f-${name}" name="${name}">${opts.map((o) => `<option ${o === d[name] ? 'selected' : ''}>${o}</option>`).join('')}</select></div>`;
  const choices = (name, label, opts, d, type = 'radio') => `<fieldset><legend class="legend">${label}</legend><div class="choices">${opts.map((o) => `<label class="choice"><input type="${type}" name="${name}" value="${o}" ${(type === 'radio' ? String(d[name]) === String(o) : d[name].includes(o)) ? 'checked' : ''}><span>${o}${name === 'minutes' ? ' phút' : ''}</span></label>`).join('')}</div></fieldset>`;

  function panel(d) {
    if (step === 0) return text('title', 'Tên bài thuyết trình', 'Ví dụ: Trường học bớt rác nhựa', d) + text('topic', 'Chủ đề hoặc môn học', 'Ví dụ: Môi trường', d) +
      choices('language', 'Ngôn ngữ trình bày', ['Tiếng Việt', 'Tiếng Anh'], d) + choices('minutes', 'Thời lượng', [3, 5, 7, 10, 15], d);
    if (step === 1) return `<div class="row2">${select('age', 'Người trình bày', ['Lớp 6', 'Lớp 7', 'Lớp 8', 'Lớp 9', 'Lớp 10', 'Lớp 11', 'Lớp 12', 'Đại học'], d)}${select('audience', 'Người nghe', ['Bạn cùng lớp', 'Thầy cô', 'Ban giám khảo', 'Phụ huynh', 'Khách mời'], d)}</div>` +
      choices('framing', 'Khung hình camera', ['Khuôn mặt', 'Nửa người', 'Toàn thân'], d) + choices('style', 'Kiểu nhận xét', ['Động viên', 'Cân bằng', 'Nghiêm khắc'], d);
    if (step === 2) return `<div class="field"><span class="legend">Slide (PDF hoặc PPTX, tối đa 30 MB)</span>
        <label class="drop" data-drop><input type="file" data-file accept=".pdf,.pptx"><b>Chọn tệp hoặc kéo vào đây</b><br><span class="hint">Slide được xử lý ngay trên máy em, không tải lên đâu cả.</span></label>
        <div data-deck></div></div>
      <div class="field"><label for="f-speech">Bài nói viết sẵn (không bắt buộc)</label><textarea class="input" id="f-speech" name="speech" placeholder="Dán bài nói. Mỗi đoạn, cách nhau một dòng trống, sẽ thành ghi chú cho một slide.">${e(d.speech)}</textarea>
        <label class="btn btn-sm" style="align-self:flex-start">Tải tệp .txt<input type="file" accept=".txt,.md" data-txt class="sr"></label></div>`;
    return choices('criteria', 'Tiêu chí chấm', ['Rõ ý chính', 'Đúng thời gian', 'Giao tiếp bằng mắt', 'Không đọc slide', 'Ví dụ thuyết phục', 'Phát âm'], d, 'checkbox') +
      `<div class="field"><label for="f-custom">Tiêu chí riêng</label><textarea class="input" id="f-custom" name="custom" placeholder="Ví dụ: Cô yêu cầu nêu ít nhất hai dẫn chứng.">${e(d.custom)}</textarea></div>
      <div class="band"><h3>${e(d.title || 'Chưa đặt tên bài')}</h3><p class="small">${e(d.language)}, ${d.minutes} phút, người nghe: ${e(d.audience.toLowerCase())}, khung ${e(d.framing.toLowerCase())}.<br>Slide: ${e(CQ.deck ? CQ.deck.name : 'chưa có')}</p></div>`;
  }

  CQ.pages.setup = () => {
    const d = load();
    return {
      html: `<div class="pagehead"><div><h1>Phòng tập trước giờ G</h1><p>Bốn bước ngắn để buổi tập giống buổi thật.</p></div></div>
        <div style="max-width:680px"><div data-tabs></div><form novalidate data-form></form></div>`,
      mount(root) {
        const form = CQ.$('[data-form]', root);
        const draw = () => {
          CQ.$('[data-tabs]', root).innerHTML = CQ.ui.tabs(STEPS.map((s, i) => [String(i), `${i + 1}. ${s}`]), String(step));
          form.innerHTML = panel(d) + `<div class="actions" style="justify-content:space-between;margin-top:28px">
            <button type="button" class="btn" data-back ${step === 0 ? 'style="visibility:hidden"' : ''}>Quay lại</button>
            <button type="submit" class="btn btn-primary">${step === 3 ? 'Vào phòng trình bày' : 'Tiếp tục'}</button></div>`;
          if (step === 2) deckStatus();
        };
        function deckStatus(message) {
          const el = CQ.$('[data-deck]', form);
          if (!el) return;
          if (message) { el.innerHTML = message; return; }
          const deck = CQ.deck;
          el.innerHTML = deck
            ? `<div class="alert good">${e(deck.name)}: đã sẵn sàng ${deck.slides.length} slide. <button type="button" class="btn btn-sm" data-remove>Bỏ tệp</button></div>${deck.simplified ? '<p class="hint">PPTX được hiển thị giản lược (chữ, ảnh, ghi chú). Muốn giữ nguyên bố cục, hãy xuất sang PDF rồi tải lên.</p>' : ''}`
            : `<p class="hint">Chưa có slide. <button type="button" class="btn btn-sm" data-sample>Dùng slide mẫu</button></p>`;
        }
        async function take(file) {
          if (!file) return;
          deckStatus('<div class="alert" role="status">Đang đọc slide…</div>');
          try {
            CQ.deck = await CQ.slides.read(file, (i, n) => deckStatus(`<div class="alert" role="status">Đang đọc slide ${i}/${n}…</div>`));
            deckStatus();
          } catch (err) {
            CQ.deck = null;
            deckStatus(`<div class="alert bad" role="alert">${e(err.message)}</div>`);
          }
        }
        const collect = () => {
          new Set(CQ.$$('[name]', form).map((el) => el.name)).forEach((name) => {
            const els = CQ.$$(`[name="${name}"]`, form);
            if (els[0].type === 'checkbox') d[name] = els.filter((x) => x.checked).map((x) => x.value);
            else if (els[0].type === 'radio') { const c = els.find((x) => x.checked); if (c) d[name] = name === 'minutes' ? Number(c.value) : c.value; }
            else d[name] = els[0].value;
          });
          persist();
        };
        const needTitle = () => {
          if (d.title.trim()) return false;
          step = 0; draw();
          const err = CQ.$('[data-err="title"]', form);
          err.hidden = false; err.textContent = 'Hãy đặt tên cho bài thuyết trình.';
          CQ.$('#f-title', form).setAttribute('aria-invalid', 'true');
          CQ.$('#f-title', form).focus();
          return true;
        };
        form.addEventListener('input', (ev) => { if (ev.target.name) collect(); });
        form.addEventListener('change', (ev) => {
          if (ev.target.matches('[data-file]')) take(ev.target.files[0]);
          else if (ev.target.matches('[data-txt]')) {
            const f = ev.target.files[0];
            if (!f) return;
            if (!/\.(txt|md)$/i.test(f.name) || f.size > 500000) return CQ.ui.toast('Chỉ nhận tệp .txt dưới 500 KB.', true);
            f.text().then((t) => { d.speech = t; persist(); const a = CQ.$('#f-speech', form); if (a) a.value = t; CQ.ui.toast('Đã nạp bài nói.'); });
          }
        });
        ['dragover', 'dragleave', 'drop'].forEach((type) => form.addEventListener(type, (ev) => {
          const zone = ev.target.closest('[data-drop]');
          if (!zone) return;
          ev.preventDefault();
          zone.classList.toggle('over', type === 'dragover');
          if (type === 'drop') take(ev.dataTransfer.files[0]);
        }));
        CQ.on(root, 'click', '[data-tab]', (ev, el) => { step = Number(el.dataset.tab); draw(); });
        CQ.on(form, 'click', '[data-back]', () => { step -= 1; draw(); });
        CQ.on(form, 'click', '[data-sample]', () => { CQ.deck = CQ.data.sampleDeck; if (!d.title) { d.title = 'Trường học bớt rác nhựa'; persist(); } deckStatus(); });
        CQ.on(form, 'click', '[data-remove]', () => { CQ.deck = null; deckStatus(); });
        form.addEventListener('submit', (ev) => {
          ev.preventDefault();
          collect();
          if (needTitle()) return;
          if (step < 3) { step += 1; draw(); window.scrollTo(0, 0); return; }
          if (!CQ.deck) { step = 2; draw(); return CQ.ui.toast('Hãy tải slide hoặc chọn slide mẫu.', true); }
          CQ.go('present');
        });
        draw();
      }
    };
  };
})();
