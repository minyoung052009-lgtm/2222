/* Smart Slide Presenter: the slide is the focus; everything else sits around it. */
(function () {
  const e = CQ.esc;
  const FRAMES = { 'Khuôn mặt': '', 'Nửa người': 'frame-half', 'Toàn thân': 'frame-full' };

  CQ.pages.present = () => {
    const d = CQ.setup();
    const deck = CQ.deck;
    if (!deck) {
      return {
        bare: true,
        html: `<main id="page" style="max-width:640px">${CQ.ui.empty('Chưa có slide để trình bày', 'Slide chỉ được giữ trong phiên đang mở. Hãy tải lại tệp hoặc dùng slide mẫu.', '<div class="actions" style="justify-content:center"><a class="btn" href="#setup">Thiết lập buổi tập</a><button class="btn btn-primary" data-sample>Dùng slide mẫu</button></div>')}</main>`,
        mount(root) { CQ.on(root, 'click', '[data-sample]', () => { CQ.deck = CQ.data.sampleDeck; CQ.render(); }); }
      };
    }
    const n = deck.slides.length;
    const speech = d.speech.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
    const target = d.minutes * 60;
    return {
      bare: true,
      html: `<main class="presenter" id="page" style="padding:0;max-width:none">
        <div class="p-bar">
          <a class="btn btn-sm" href="#setup">Thoát</a>
          <h1>${e(d.title || deck.name)}</h1>
          <span class="p-time" data-time role="timer">00:00</span><span class="muted small">/ ${CQ.clock(target)}</span>
          <button class="btn btn-sm btn-primary" data-run>Bắt đầu</button>
          <button class="btn btn-sm" data-full>Toàn màn hình</button>
          <button class="btn btn-sm" data-end disabled>Kết thúc</button>
        </div>
        <div class="p-body">
          <nav class="thumbs" aria-label="Danh sách slide">${deck.slides.map((s, i) => `<button class="thumb" data-go="${i}" style="--ratio:${deck.ratio}" aria-label="Đến slide ${i + 1}">${CQ.slides.frame(deck, i)}<b>${i + 1}</b></button>`).join('')}</nav>
          <div class="p-main">
            <div class="slidebox" data-slide></div>
            <div class="p-nav"><button class="btn" data-prev>Slide trước</button><span class="num" data-count></span><button class="btn btn-primary" data-next>Slide sau</button></div>
          </div>
          <aside class="p-side">
            ${CQ.cameraBox(FRAMES[d.framing])}
            <div>${CQ.micRow()}<div class="controls" style="margin-bottom:0"><button class="btn btn-sm" data-media="cam" aria-pressed="false">Bật camera</button><button class="btn btn-sm" data-media="mic" aria-pressed="false">Bật micro</button></div></div>
            <p class="hint">${CQ.speech.canListen ? 'Bật micro để đo tốc độ nói và từ đệm. Trình duyệt có thể gửi âm thanh tới dịch vụ nhận giọng nói của hãng.' : 'Trình duyệt này chưa chép được lời nói, báo cáo sẽ dùng số liệu mẫu.'}</p>
            <div><h3>Ghi chú</h3><p class="notes" data-notes></p></div>
          </aside>
        </div></main>`,
      mount(root) {
        const $ = (s) => CQ.$(s, root);
        const app = $('.presenter');
        const session = CQ.media.createSession($('.camera'), $('.miclevel i'));
        let i = 0, seconds = 0, timer = 0, running = false;
        const slideTimes = deck.slides.map(() => 0);
        CQ.bindMedia(root, session);
        const english = d.language === 'Tiếng Anh', lang = english ? 'en-US' : 'vi-VN';
        const pieces = [];
        let ear = null, cancelQA = null;
        /* Listen only while the clock runs and the student has switched the mic on. */
        function hear(on) {
          if (on && running && session.state.mic && !ear) ear = CQ.speech.listen(lang, (text) => text && pieces.push({ text, at: seconds }), () => { ear = null; });
          if (!on && ear) { const x = ear; ear = null; return x.stop(); }
          return Promise.resolve();
        }
        CQ.on(root, 'click', '[data-media="mic"]', () => setTimeout(() => hear(session.state.mic) && !session.state.mic && hear(false), 400));

        function show(next) {
          i = Math.max(0, Math.min(n - 1, next));
          $('[data-slide]').innerHTML = CQ.slides.frame(deck, i);
          $('[data-count]').textContent = `${i + 1} / ${n}`;
          $('[data-notes]').textContent = deck.slides[i].notes || speech[i] || 'Slide này chưa có ghi chú.';
          $('[data-prev]').disabled = i === 0;
          $('[data-next]').disabled = i === n - 1;
          CQ.$$('.thumb', root).forEach((t, k) => t.setAttribute('aria-current', k === i));
          const strip = $('.thumbs'), t = CQ.$$('.thumb', root)[i];
          strip.scrollTo({ left: t.offsetLeft - strip.clientWidth / 2 + t.clientWidth / 2, top: t.offsetTop - strip.clientHeight / 2, behavior: 'smooth' });
        }
        function run(on) {
          running = on;
          clearInterval(timer);
          if (on) timer = setInterval(() => {
            seconds += 1; slideTimes[i] += 1;
            $('[data-time]').textContent = CQ.clock(seconds);
            $('[data-time]').classList.toggle('over', seconds > target);
          }, 1000);
          $('[data-run]').textContent = on ? 'Tạm dừng' : 'Tiếp tục';
          $('.rec').hidden = !on || !(session.state.cam || session.state.mic);
          $('[data-end]').disabled = seconds === 0 && !on;
        }

        const inFs = () => document.fullscreenElement === app || app.classList.contains('fs-fallback');
        const label = () => { $('[data-full]').textContent = inFs() ? 'Thu nhỏ' : 'Toàn màn hình'; };
        async function fullscreen() {
          if (inFs()) {
            app.classList.remove('fs-fallback');
            if (document.fullscreenElement) await document.exitFullscreen();
          } else {
            try { await app.requestFullscreen(); } catch (err) { app.classList.add('fs-fallback'); }
          }
          label();
        }
        document.addEventListener('fullscreenchange', label);

        function keys(ev) {
          if (ev.target.closest('input, textarea, select, dialog')) return;
          if (['ArrowRight', 'PageDown'].includes(ev.key)) { ev.preventDefault(); show(i + 1); }
          else if (['ArrowLeft', 'PageUp'].includes(ev.key)) { ev.preventDefault(); show(i - 1); }
          else if (ev.key === ' ' && !ev.target.closest('button, a')) { ev.preventDefault(); show(i + 1); }
          else if (ev.key === 'Escape' && app.classList.contains('fs-fallback')) fullscreen();
        }
        document.addEventListener('keydown', keys);

        let startX = null;
        $('[data-slide]').addEventListener('pointerdown', (ev) => { startX = ev.clientX; });
        $('[data-slide]').addEventListener('pointerup', (ev) => {
          if (startX !== null && Math.abs(ev.clientX - startX) > 50) show(i + (ev.clientX < startX ? 1 : -1));
          startX = null;
        });

        async function finishTalk() {
          $('[data-end]').disabled = $('[data-run]').disabled = true;
          run(false);
          $('[data-end]').disabled = true;
          await hear(false);
          const video = await session.finish();
          session.stop();
          if (document.fullscreenElement) await document.exitFullscreen();
          if (!app.isConnected) return;
          const questions = CQ.qaQuestions(deck, english);
          cancelQA = CQ.liveQA({ questions, lang, audience: d.audience.toLowerCase(), done: (answers, blobs) => save(video, questions, answers, blobs) });
        }

        async function save(video, questions, answers, blobs) {
          const id = 'r' + Date.now();
          if (video) await CQ.media.saveVideo(id, video);
          await Promise.all(blobs.map((b, k) => b && CQ.media.saveVideo(`${id}-qa${k}`, b)));
          /* Demo scoring: real timing, answers and (when heard) filler words; the rest is simulated. */
          const off = Math.min(25, Math.round((Math.abs(seconds - target) / target) * 40));
          const answered = answers.filter(Boolean).length;
          const scores = [80 - (off >> 2), 76 - (off >> 1), 88 - off, 64 + answered * 4];
          const heard = pieces.length ? pieces : null;
          if (heard) scores[1] = Math.max(40, 90 - Math.round(CQ.speech.analyze(heard, seconds, lang).fillers.reduce((n, f) => n + f[1], 0) / Math.max(1, seconds / 60)) * 5);
          CQ.store.state.reports.unshift({ id, title: d.title || deck.name, at: Date.now(), target, seconds, scores, slideTimes, qa: answers, questions, lang, heard });
          CQ.lastDeck = { id, deck };
          CQ.store.save();
          CQ.go('report-' + id);
        }

        CQ.on(root, 'click', '[data-go]', (ev, el) => show(Number(el.dataset.go)));
        CQ.on(root, 'click', '[data-prev]', () => show(i - 1));
        CQ.on(root, 'click', '[data-next]', () => show(i + 1));
        CQ.on(root, 'click', '[data-full]', fullscreen);
        CQ.on(root, 'click', '[data-run]', () => {
          if (running) { run(false); session.pause(); hear(false); return; }
          if (seconds === 0) session.record(); else session.resume();
          run(true);
          hear(true);
        });
        CQ.on(root, 'click', '[data-end]', () => {
          if (seconds < 10) return CQ.ui.toast('Hãy trình bày ít nhất 10 giây rồi mới kết thúc.', true);
          finishTalk();
        });
        show(0);

        return () => {
          clearInterval(timer);
          hear(false);
          if (cancelQA) cancelQA();
          session.stop();
          document.removeEventListener('keydown', keys);
          document.removeEventListener('fullscreenchange', label);
          if (document.fullscreenElement) document.exitFullscreen();
        };
      }
    };
  };
})();
