/* Daily practice room. */
(function () {
  const e = CQ.esc;
  const MIN_SECONDS = 10;

  CQ.cameraBox = (framing = '') => `<div class="camera ${framing}"><p class="msg">Camera đang tắt</p><span class="frame" hidden></span><span class="rec" hidden>Đang ghi</span></div>`;
  CQ.micRow = () => `<div class="miclevel"><span data-micstate>Micro tắt</span><div class="bar" aria-hidden="true"><i style="width:0"></i></div></div>`;
  CQ.bindMedia = (root, session) => {
    CQ.on(root, 'click', '[data-media]', async (ev, btn) => {
      const kind = btn.dataset.media;
      const on = await session.toggle(kind);
      const name = kind === 'cam' ? 'camera' : 'micro';
      btn.textContent = (on ? 'Tắt ' : 'Bật ') + name;
      btn.setAttribute('aria-pressed', on);
      if (kind === 'mic') CQ.$('[data-micstate]', root).textContent = on ? 'Micro đang bật' : 'Micro tắt';
      else CQ.$('.frame', root).hidden = !on;
    });
  };

  CQ.pages.room = (param) => {
    const { done } = CQ.store.state;
    const id = Math.max(1, Math.min(Number(param) || done + 1, done + 1, 100));
    const topic = CQ.data.topics[id - 1];
    return {
      html: `<p><a href="#practice">Quay lại hành trình</a></p>
      <div class="pagehead" style="margin:10px 0 24px"><div><h1>${e(topic.title)}</h1><p>Chủ đề ${topic.id}, nhà “${e(CQ.data.chapters[topic.house])}”. Mục tiêu: nói 1 đến 2 phút.</p></div></div>
      <div data-stage class="stagegrid">
        <div>
          ${CQ.cameraBox()}
          <div class="controls"><button class="btn" data-media="cam" aria-pressed="false">Bật camera</button><button class="btn" data-media="mic" aria-pressed="false">Bật micro</button></div>
          ${CQ.micRow()}
        </div>
        <div>
          <div class="timer" data-time role="timer">00:00</div>
          <p class="muted small" data-status>Chưa ghi</p>
          <div class="controls"><button class="btn btn-primary" data-start>Bắt đầu nói</button><button class="btn" data-pause disabled>Tạm dừng</button><button class="btn" data-finish disabled>Hoàn thành</button></div>
          <button class="btn btn-quiet btn-sm" data-interrupt disabled>Thử một tình huống ngay</button>
          <h2 style="margin:28px 0 10px">Chuẩn bị</h2>
          <ol class="steps"><li>Nghĩ một câu mở đầu về “${e(topic.title.toLowerCase())}”.</li><li>Chọn hai hoặc ba ý, mỗi ý kèm một ví dụ của em.</li><li>Nghĩ sẵn câu kết.</li><li>Đặt máy ngang tầm mắt, nhìn vào camera khi nói.</li></ol>
          <p class="hint">Giữa bài, Trạng Quỳnh có thể cắt ngang bằng một tình huống.</p>
        </div>
      </div>`,
      mount(root) {
        const box = CQ.$('.camera', root);
        const session = CQ.media.createSession(box, CQ.$('.miclevel i', root));
        let voice = null, seconds = 0, timer = 0, running = false, interruptAt = 15 + Math.floor(Math.random() * 20), answers = [], asked = 0;
        const $ = (s) => CQ.$(s, root);
        CQ.bindMedia(root, session);

        function setRunning(on) {
          running = on;
          clearInterval(timer);
          if (on) timer = setInterval(() => {
            seconds += 1;
            $('[data-time]').textContent = CQ.clock(seconds);
            $('[data-finish]').disabled = false;
            if (seconds === interruptAt) interrupt();
          }, 1000);
          $('.rec').hidden = !on || !(session.state.cam || session.state.mic);
          $('[data-status]').textContent = on ? 'Đang tính giờ' : seconds ? 'Đã tạm dừng' : 'Chưa ghi';
          $('[data-start]').disabled = on;
          $('[data-pause]').disabled = !on;
          $('[data-interrupt]').disabled = !on;
          $('[data-finish]').disabled = seconds === 0;
        }

        function interrupt() {
          const wasRunning = running;
          setRunning(false);
          session.pause();
          const situation = CQ.data.situations[(id + asked++) % CQ.data.situations.length];
          CQ.ui.modal(`<div class="situation">${CQ.art.mascot('surprise', 84)}<div><h2>Khoan đã!</h2><p>${e(situation)}</p></div></div>
            <div class="field" style="margin-top:16px"><label for="react">Trong tình huống này, bạn sẽ làm gì?</label>
            <textarea class="input" id="react" placeholder="Nói to câu trả lời, hoặc ghi vài ý ở đây"></textarea></div>
            <div class="actions"><button class="btn btn-primary" data-close>Trả lời xong, nói tiếp</button></div>`, {
            onClose: () => {
              if (!box.isConnected) return;
              if (wasRunning) { setRunning(true); session.resume(); }
            }
          }).querySelector('textarea').addEventListener('input', (ev) => { answers[asked - 1] = ev.target.value; });
        }

        async function finish() {
          if (seconds < MIN_SECONDS) return CQ.ui.toast(`Hãy nói ít nhất ${MIN_SECONDS} giây rồi mới hoàn thành.`, true);
          setRunning(false);
          const blob = await session.finish();
          if (blob) await CQ.media.saveVideo('topic-' + id, blob);
          session.stop();
          $('[data-stage]').className = '';
          $('[data-stage]').innerHTML = CQ.ui.loading('Đang tổng hợp nhận xét (mô phỏng)…');
          setTimeout(() => {
            if (!box.isConnected && !root.isConnected) return;
            const stage = CQ.$('[data-stage]', root);
            if (stage) report(stage, !!blob);
          }, 1200);
        }

        function report(stage, recorded) {
          const result = CQ.store.completeTopic(id, seconds);
          const length = seconds >= 60 && seconds <= 130;
          const reacted = answers.some((a) => a && a.trim());
          const notes = [
            { type: 'good', head: 'Điểm tốt.', text: 'Mở đầu đi thẳng vào chủ đề, giọng đều và rõ.' },
            { type: length ? 'good' : 'warn', head: `Thời lượng ${CQ.clock(seconds)}.`, say: `Em nói ${seconds >= 60 ? Math.floor(seconds / 60) + ' phút ' : ''}${seconds % 60} giây.`, text: length ? 'Vừa đúng mục tiêu 1 đến 2 phút.' : seconds < 60 ? 'Ngắn hơn mục tiêu. Lần sau thêm một ví dụ cho ý chính.' : 'Dài hơn mục tiêu. Lần sau bớt một ý.' },
            { type: 'warn', head: 'Cần cải thiện.', text: 'Thử ngừng một nhịp thay cho tiếng ờ, à khi chuyển ý.' }
          ];
          if (asked) notes.push({ type: reacted ? 'good' : 'warn', head: 'Ứng biến.', text: reacted ? 'Em đã ghi lại cách xử lý. Hãy nói nó thành một câu trấn an ngắn.' : 'Chưa ghi cách xử lý. Một câu như “Trong lúc chờ, mình kể tiếp nhé” là đủ để giữ nhịp.' });
          stage.innerHTML = `<div class="alert good">${result.repeat ? 'Đã lưu lần tập lại.' : `Em được thêm một viên đá. Tổng cộng ${CQ.store.state.done}/100.`}</div>
            <div class="section" style="margin-top:24px"><h2 style="margin-bottom:14px">Trạng Quỳnh nhận xét</h2>${CQ.quynh.narratorHtml()}
            <p style="margin:0 0 18px"><span class="demo">Nội dung mô phỏng: AI chưa nghe bài của em</span></p>
            ${notes.map((n) => `<p class="note ${n.type}" style="margin-bottom:14px"><b>${n.head}</b> ${e(n.text)}</p>`).join('')}
            <p class="hint" style="margin-top:14px">${recorded ? 'Video đã lưu trên thiết bị này để so sánh ở mục Video nhìn lại.' : 'Lần này không có video vì camera và micro chưa bật.'}</p>
            <div class="actions" style="margin-top:22px"><a class="btn btn-primary" href="#practice">Xem hành trình</a><button class="btn" data-again>Tập lại chủ đề này</button></div></div>`;
          voice = CQ.quynh.narrator(stage, [
            { text: 'Ta nghe xong rồi đây. Để ta nhận xét nhé.' },
            ...notes.map((n) => ({ type: n.type, text: `${n.say || n.head} ${n.text}` })),
            { text: 'Cố lên, mai ta lại gặp nhau.' }
          ]);
          if (result.repeat) voice.play();
          else CQ.quynh.celebrate({ house: result.house, onClose: () => { if (location.hash.startsWith('#room') && stage.isConnected) voice.play(); } });
        }

        CQ.on(root, 'click', '[data-start]', () => {
          if (seconds === 0) session.record(); else session.resume();
          setRunning(true);
        });
        CQ.on(root, 'click', '[data-pause]', () => { setRunning(false); session.pause(); $('[data-start]').textContent = 'Nói tiếp'; });
        CQ.on(root, 'click', '[data-finish]', finish);
        CQ.on(root, 'click', '[data-interrupt]', () => { interruptAt = -1; interrupt(); });
        CQ.on(root, 'click', '[data-again]', () => CQ.render());

        return () => { clearInterval(timer); session.stop(); if (voice) voice.stop(); };
      }
    };
  };
})();
