/* Rehearsal report. Timing is measured; comments and transcript are simulated. */
(function () {
  const e = CQ.esc;
  const CATS = ['Giọng nói', 'Độ lưu loát', 'Bố cục', 'Biểu cảm'];
  const TYPE = { good: 'Điểm tốt', warn: 'Cần cải thiện', bad: 'Lỗi' };

  /* [type, text] pairs are highlighted; plain strings are not. */
  const TRANSCRIPT = [
    [['good', 'Chào mọi người, hôm nay bạn đã dùng bao nhiêu chiếc ly nhựa?'], ' Mình xin bắt đầu từ câu hỏi đó.'],
    ['Ở căng tin trường mình, ', ['bad', 'ờ, thì, kiểu như là'], ' thùng rác lúc nào cũng đầy ly và ống hút.'],
    [['warn', 'Phần này mình đọc khá nhanh nên mong mọi người chú ý nghe'], '. Lý do khó thay đổi là vì tiện và rẻ.'],
    ['Có ba việc làm được ngay. ', ['good', 'Thứ nhất, mang bình nước. Thứ hai, giảm giá cho ly riêng. Thứ ba, phân loại rác.']],
    [['warn', 'Ừm, hết rồi ạ'], '. ', ['good', 'Thứ Hai này, bạn mang bình chứ?']]
  ];
  const COMMENT = {
    good: 'Câu rõ, có nhịp, người nghe dễ theo.',
    warn: 'Câu này làm giảm sự tự tin. Nói thẳng vào ý, chậm lại một chút.',
    bad: 'Nhiều từ đệm liên tiếp. Hãy ngừng im lặng một giây thay vì lấp chỗ trống.'
  };
  const SLIDE_FB = [
    ['good', 'Mở đầu bằng câu hỏi kéo được sự chú ý.'], ['bad', 'Có nhiều từ đệm, và mắt nhìn vào slide khá lâu.'],
    ['warn', 'Tốc độ nói nhanh hơn các slide khác.'], ['good', 'Ba ý tách bạch, dễ nhớ.'], ['warn', 'Kết hơi vội. Để một nhịp trước lời mời cuối.']
  ];

  const SAMPLE = {
    wpm: 182, fillers: [['ờ', 1], ['kiểu như là', 1], ['ừm', 1]],
    rewrites: [['Ở căng tin trường mình, ờ, thì, kiểu như là thùng rác lúc nào cũng đầy.', 'Ở căng tin trường mình, thùng rác lúc nào cũng đầy.'], ['Ừm, hết rồi ạ.', 'Bài của mình đến đây là hết. Cảm ơn mọi người đã lắng nghe.']]
  };

  CQ.pages.report = (id) => {
    const r = CQ.store.state.reports.find((x) => x.id === id) || CQ.store.state.reports[0];
    if (!r) return { html: `<div class="pagehead"><h1>Báo cáo tổng duyệt</h1></div>${CQ.ui.empty('Chưa có báo cáo nào', 'Hoàn thành một buổi tập trong phòng trình bày để nhận báo cáo đầu tiên.', '<a class="btn btn-primary" href="#setup">Chuẩn bị buổi tập</a>')}` };
    const total = Math.round(r.scores.reduce((a, b) => a + b, 0) / r.scores.length);
    const deck = CQ.lastDeck && CQ.lastDeck.id === r.id ? CQ.lastDeck.deck : r.sample ? CQ.data.sampleDeck : null;
    const starts = r.slideTimes.reduce((acc, t) => acc.concat(acc[acc.length - 1] + t), [0]);
    const marks = TRANSCRIPT.flat().filter(Array.isArray).map(([type, text], k, all) => ({ type, text, at: Math.round(((k + 0.5) / all.length) * r.seconds) }));
    const diff = r.seconds - r.target;
    const onTime = Math.abs(diff) <= r.target * 0.1;
    const lang = r.lang || 'vi-VN';
    const real = !!(r.heard && r.heard.length);
    const questions = r.questions || CQ.data.qa;
    const speed = real ? CQ.speech.analyze(r.heard, r.seconds, lang) : SAMPLE;
    const fillerTotal = speed.fillers.reduce((n, f) => n + f[1], 0);
    const [LOW, HIGH] = [120, 170]; /* suggested words per minute */
    const pace = speed.wpm < LOW ? ['warn', 'Hơi chậm'] : speed.wpm > HIGH ? ['warn', 'Hơi nhanh'] : ['good', 'Vừa phải'];
    /* With a real transcript, timeline markers come from the phrases that were heard. */
    if (real) marks.splice(0, marks.length, ...r.heard.map((p) => ({ type: CQ.speech.mark(p.text, lang).includes('<mark') ? 'bad' : 'good', text: p.text, at: p.at })));
    const note = (m) => (real ? (m.type === 'bad' ? 'Đoạn này có từ đệm.' : 'Không nghe thấy từ đệm trong đoạn này.') : COMMENT[m.type]);
    const earlier = CQ.store.state.reports.find((x) => x.title === r.title && x.at < r.at);

    const speaking = () => `<section class="speaking-stats" aria-label="Tốc độ nói và từ đệm">
      <div><p class="muted">Tốc độ nói</p><p><b class="bignum">${speed.wpm}</b> từ/phút <span class="tag ${pace[0]}">${pace[1]}</span></p><p class="hint">Gợi ý ${LOW}–${HIGH}. Tiếng Việt tính mỗi tiếng là một từ.</p></div>
      <div><p class="muted">Từ đệm: <b>${fillerTotal}</b> lần</p><p class="chips">${speed.fillers.length ? speed.fillers.map(([w, n]) => `<mark class="bad">${e(w)} × ${n}</mark>`).join('') : '<span class="tag good">Không nghe thấy từ đệm nào</span>'}</p>
        <p class="hint">${real ? 'Đếm từ lời trình duyệt chép được. Tiếng ờ, ừm ngắn có thể bị bỏ sót.' : '<span class="demo">Số liệu mẫu: chưa nghe được giọng của em</span>'}</p></div></section>
      ${earlier && earlier.heard && real ? (() => { const b = CQ.speech.analyze(earlier.heard, earlier.seconds, lang); const n = b.fillers.reduce((a, f) => a + f[1], 0); return `<p class="alert" style="margin-top:16px">So với lần trước: tốc độ ${b.wpm} → <b>${speed.wpm}</b> từ/phút, từ đệm ${n} → <b>${fillerTotal}</b> lần.</p>`; })() : ''}
      <h2 style="margin:28px 0 12px">Gợi ý Trước và Sau</h2>
      ${speed.rewrites.length ? speed.rewrites.map(([before, after]) => `<div class="rewrite"><div class="note bad"><b>Trước</b><p>${CQ.speech.mark(before, lang)}</p></div><div class="note good"><b>Sau</b><p>${e(after)}</p></div></div>`).join('') : '<p class="muted">Không có câu nào cần sửa vì từ đệm.</p>'}`;

    const overview = () => `
      <h2 style="margin-bottom:12px">Dòng thời gian</h2>
      <div class="timeline">${marks.map((m, k) => `<button class="marker ${m.type}" style="left:${(m.at / r.seconds) * 100}%" data-mark="${k}" aria-label="${TYPE[m.type]} tại ${CQ.clock(m.at)}" aria-pressed="false"></button>`).join('')}</div>
      <div class="actions small muted" style="justify-content:space-between"><span>00:00</span><span>${CQ.clock(r.seconds)}</span></div>
      <div data-markinfo class="alert" style="margin-top:12px">Chọn một mốc để xem chi tiết.</div>
      <div class="compare section" style="margin-top:32px" ${real ? 'hidden' : ''}>
        <div><h2 style="margin-bottom:12px">Điểm mạnh</h2><p class="note good" style="margin-bottom:12px">Mở đầu và lời mời kết thúc gợi được người nghe.</p><p class="note good">Ba giải pháp được trình bày theo thứ tự rõ ràng.</p></div>
        <div><h2 style="margin-bottom:12px">Cần sửa</h2><p class="note bad" style="margin-bottom:12px">Chuỗi từ đệm ở phần nêu vấn đề.</p><p class="note warn">${onTime ? 'Đọc nhanh ở giữa bài.' : diff > 0 ? `Quá giờ ${CQ.clock(diff)}. Rút ngắn phần giữa.` : `Còn thiếu ${CQ.clock(-diff)}. Thêm một dẫn chứng.`}</p></div>
      </div>`;
    const transcript = () => real ? `<div class="transcript">${r.heard.map((p) => `<p><span class="muted small num">${CQ.clock(p.at)}</span> ${CQ.speech.mark(p.text, lang)}</p>`).join('')}</div>` : `<p style="margin-bottom:12px"><span class="demo">Bản chép lời mẫu</span></p><div class="legendrow"><span class="tag good">Xanh: điểm tốt</span><span class="tag warn">Cam: cần cải thiện</span><span class="tag bad">Đỏ: lỗi</span></div>
      <div class="transcript">${(() => { let k = 0; return TRANSCRIPT.map((p) => `<p>${p.map((s) => Array.isArray(s) ? `<mark class="${s[0]}" tabindex="0" data-comment="${k++}" title="${TYPE[s[0]]}">${e(s[1])}</mark>` : e(s)).join('')}</p>`).join(''); })()}</div>
      <div data-comment-info class="alert" style="position:sticky;bottom:88px">Chạm vào đoạn được tô màu để xem nhận xét.</div>`;
    const slides = () => r.slideTimes.map((t, i) => {
      const [type, text] = SLIDE_FB[i % SLIDE_FB.length];
      return `<div class="slidefb">${deck && deck.slides[i] ? CQ.slides.frame(deck, i) : `<div class="videobox"><span class="muted small">Slide ${i + 1}</span></div>`}
        <div><h3>Slide ${i + 1}</h3><p class="muted small num">Từ ${CQ.clock(starts[i])}, nói trong ${CQ.clock(t)}</p>
        ${t === 0 ? '<p class="note warn" style="margin-top:8px">Em chưa dừng ở slide này.</p>' : `<p style="margin:8px 0 6px"><span class="tag ${type}">${TYPE[type]}</span></p><p>${text}</p>`}</div></div>`;
    }).join('') + (deck ? '' : '<p class="hint">Ảnh slide không được lưu lại sau khi đóng trang.</p>');
    const qa = () => questions.map((q, i) => {
      const a = (r.qa[i] || '').trim();
      const type = !a ? 'bad' : a.split(/\s+/).length < 8 ? 'warn' : 'good';
      const note = { bad: 'Chưa trả lời. Khi chưa chắc, hãy nói điều em biết và hẹn tìm hiểu thêm.', warn: 'Trả lời ngắn. Thêm một lý do hoặc ví dụ.', good: 'Trả lời đủ ý. Mở đầu bằng kết luận sẽ còn gọn hơn.' }[type];
      return `<div style="padding:18px 0;border-top:1px solid var(--line)"><h3>${e(q)}</h3><p class="muted" style="margin:6px 0 10px">${a ? e(a) : 'Đã bỏ qua'}</p><audio controls hidden data-qa="${i}" style="width:100%;margin-bottom:10px"></audio><p class="note ${type}">${note}</p></div>`;
    }).join('');
    const views = { speaking, overview, transcript, slides, qa };

    return {
      html: `<div class="pagehead"><div><h1>${e(r.title)}</h1><p>Báo cáo tổng duyệt, ${CQ.date(r.at)}</p></div><button class="btn btn-primary" data-retry>Luyện lại</button></div>
        <p style="margin:-14px 0 24px"><span class="demo">${real ? 'Demo: thời gian, tốc độ nói và từ đệm là số đo thật; điểm và nhận xét là mô phỏng' : 'Demo: thời gian là số đo thật; tốc độ nói, từ đệm, điểm, bản chép lời và nhận xét là mô phỏng'}</span></p>
        ${CQ.quynh.narratorHtml()}
        <div class="summary">
          <div><p class="muted">Điểm tổng</p><div class="score"><b>${total}</b><span class="muted">/ 100</span></div>
            <p style="margin-top:10px">Thời gian <b class="num">${CQ.clock(r.seconds)}</b> trên ${CQ.clock(r.target)} <span class="tag ${onTime ? 'good' : 'warn'}">${onTime ? 'Đúng giờ' : diff > 0 ? 'Quá giờ' : 'Thiếu giờ'}</span></p></div>
          <div>${CATS.map((c, i) => CQ.ui.meter(c, r.scores[i])).join('')}</div>
        </div>
        <div class="section">${CQ.ui.tabs([['speaking', 'Tốc độ và từ đệm'], ['overview', 'Tổng quan'], ['transcript', 'Bản chép lời'], ['slides', 'Từng slide'], ['qa', 'Hỏi đáp']], 'speaking')}<div data-view>${speaking()}</div></div>`,
      mount(root) {
        const best = r.scores.indexOf(Math.max(...r.scores)), worst = r.scores.indexOf(Math.min(...r.scores));
        const voice = CQ.quynh.narrator(root, [
          { text: `Bài này em được ${total} trên 100 điểm.` },
          { type: 'good', text: `${CATS[best]} là phần em làm tốt nhất, ${r.scores[best]} điểm. Mở đầu và lời mời kết thúc gợi được người nghe.` },
          { type: 'warn', text: `${CATS[worst]} cần tập thêm, mới được ${r.scores[worst]} điểm.` },
          { type: 'bad', text: fillerTotal ? `Em dùng từ đệm ${fillerTotal} lần${real ? '' : ', theo số liệu mẫu'}. Hãy im lặng một nhịp thay vì ờ, à.` : 'Ta không nghe thấy từ đệm nào. Tốt lắm.' },
          { type: onTime ? 'good' : 'warn', text: onTime ? 'Em canh giờ rất tốt.' : diff > 0 ? 'Em nói quá giờ rồi. Rút ngắn phần giữa nhé.' : 'Em nói còn thiếu giờ. Thêm một dẫn chứng nhé.' }
        ]);
        /* Speak on its own only for a rehearsal that just finished. */
        if (CQ.lastDeck && CQ.lastDeck.id === r.id && !CQ.lastDeck.heard) { CQ.lastDeck.heard = true; voice.play(); }
        const urls = [];
        async function loadAnswers() {
          for (const el of CQ.$$('[data-qa]', root)) {
            const blob = await CQ.media.loadVideo(`${r.id}-qa${el.dataset.qa}`);
            if (blob) { el.src = URL.createObjectURL(blob); urls.push(el.src); el.hidden = false; }
          }
        }
        CQ.ui.bindTabs(root, (tab) => { CQ.$('[data-view]', root).innerHTML = views[tab](); if (tab === 'qa') loadAnswers(); });
        /* Retry goes straight back to the presenter with the same slides and target. */
        CQ.on(root, 'click', '[data-retry]', () => {
          const d = CQ.setup();
          d.title = r.title; d.minutes = r.target / 60; d.language = lang === 'en-US' ? 'Tiếng Anh' : 'Tiếng Việt';
          if (deck) { CQ.deck = deck; return CQ.go('present'); }
          CQ.ui.toast('Slide của bài này không còn trên trang. Hãy tải lại tệp.', true);
          CQ.go('setup');
        });
        CQ.on(root, 'click', '[data-mark]', (ev, el) => {
          const m = marks[el.dataset.mark];
          CQ.$$('[data-mark]', root).forEach((b) => b.setAttribute('aria-pressed', b === el));
          CQ.$('[data-markinfo]', root).innerHTML = `<span class="tag ${m.type}">${TYPE[m.type]}</span> <b class="num">${CQ.clock(m.at)}</b> “${e(m.text)}”<br>${note(m)}`;
        });
        const comment = (ev, el) => {
          const m = marks[el.dataset.comment];
          CQ.$('[data-comment-info]', root).innerHTML = `<span class="tag ${m.type}">${TYPE[m.type]}</span> <b class="num">${CQ.clock(m.at)}</b> ${note(m)}`;
        };
        CQ.on(root, 'click', '[data-comment]', comment);
        CQ.on(root, 'keydown', '[data-comment]', (ev, el) => { if (ev.key === 'Enter') comment(ev, el); });
        return () => { voice.stop(); urls.forEach(URL.revokeObjectURL); };
      }
    };
  };
})();
