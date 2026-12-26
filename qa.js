/* Live Q&A: Trạng Quỳnh reads a challenge question, the student answers with the mic. */
(function () {
  const e = CQ.esc;

  CQ.qaQuestions = (deck, english) => {
    const titles = deck.slides.map((s) => s.title).filter(Boolean);
    const pick = titles[Math.floor(titles.length / 2)];
    if (english) return [
      pick ? `In the part "${pick}", someone says this would not work. How do you respond?` : 'Someone says your main idea would not work. How do you respond?',
      'What evidence supports your main point?',
      'What is the biggest weakness of your proposal?'
    ];
    return [
      pick ? `Ở phần “${pick}”, có người cho rằng điều đó không khả thi. Em phản biện thế nào?` : 'Có người cho rằng ý chính của em không khả thi. Em phản biện thế nào?',
      'Em có dẫn chứng nào cho ý quan trọng nhất của mình?',
      'Điểm yếu lớn nhất trong đề xuất của em là gì, và em xử lý ra sao?'
    ];
  };

  /* Calls done(answers, audioBlobs). Returns cancel(). */
  CQ.liveQA = ({ questions, lang, audience, done }) => {
    const answers = [], blobs = [];
    let q = 0, dialog = null, take = null, cancelled = false;

    async function stopTake() {
      if (!take) return;
      const t = take;
      take = null;
      if (t.ear) await t.ear.stop();
      if (t.recorder && t.recorder.state !== 'inactive') await new Promise((res) => { t.recorder.onstop = res; t.recorder.stop(); });
      t.stream.getTracks().forEach((x) => x.stop());
      if (t.chunks.length) blobs[q] = new Blob(t.chunks, { type: t.recorder.mimeType });
    }

    function ask() {
      const last = q === questions.length - 1;
      let busy = false;
      const d = dialog = CQ.ui.modal(`<div class="situation" data-face>${CQ.art.mascot('talk', 96)}<div><p class="muted small">Câu hỏi ${q + 1}/${questions.length} từ ${e(audience)}</p><h2>${e(questions[q])}</h2>
          <button type="button" class="btn btn-quiet btn-sm" data-replay>Nghe lại câu hỏi</button><span class="hint" data-voice></span></div></div>
        <div class="actions" style="justify-content:flex-start"><button type="button" class="btn btn-primary" data-mic>Bấm mic để trả lời</button><span class="small muted" data-state role="status"></span></div>
        <audio controls data-audio hidden style="width:100%;margin-top:12px"></audio>
        <div class="field" style="margin:14px 0 0"><label for="qa">Câu trả lời của em</label><textarea class="input" id="qa" placeholder="Lời nói được chép vào đây. Em cũng có thể gõ."></textarea></div>
        <div class="actions"><button type="button" class="btn" data-skip>Bỏ qua</button><button type="button" class="btn btn-primary" data-answer>${last ? 'Xem báo cáo' : 'Câu tiếp theo'}</button></div>`, { sticky: true });
      const $ = (s) => CQ.$(s, d);
      const read = async () => {
        $('[data-face]').classList.add('speaking');
        const spoke = await CQ.speech.say(questions[q], lang);
        if (!d.isConnected) return;
        $('[data-face]').classList.remove('speaking');
        if (!spoke) $('[data-voice]').textContent = ' Máy này chưa có giọng đọc phù hợp, em đọc câu hỏi nhé.';
      };

      async function mic() {
        if (busy) return;
        busy = true;
        const btn = $('[data-mic]');
        if (take) {
          await stopTake();
          if (blobs[q]) { const a = $('[data-audio]'); a.src = URL.createObjectURL(blobs[q]); a.hidden = false; }
          btn.textContent = 'Ghi lại câu trả lời';
          btn.setAttribute('aria-pressed', 'false');
          $('[data-state]').textContent = $('#qa').value ? 'Đã ghi.' : 'Đã ghi âm. Chưa chép được lời, em có thể gõ ý chính.';
        } else {
          CQ.speech.quiet();
          try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            if (!d.isConnected || cancelled) { stream.getTracks().forEach((x) => x.stop()); return; }
            const t = take = { stream, chunks: [] };
            t.recorder = new MediaRecorder(stream);
            t.recorder.ondataavailable = (ev) => ev.data.size && t.chunks.push(ev.data);
            t.recorder.start();
            $('#qa').value = '';
            t.ear = CQ.speech.listen(lang, (text) => { $('#qa').value = ($('#qa').value + ' ' + text).trim(); });
            btn.textContent = 'Dừng ghi';
            btn.setAttribute('aria-pressed', 'true');
            $('[data-state]').textContent = 'Đang nghe em trả lời…';
          } catch (err) {
            $('[data-state]').textContent = 'Không dùng được micro ở đây. Em hãy gõ câu trả lời.';
          }
        }
        busy = false;
      }

      async function next(skip) {
        if (busy) return;
        busy = true;
        CQ.speech.quiet();
        await stopTake();
        if (cancelled) return;
        answers[q] = skip ? '' : $('#qa').value.trim() || (blobs[q] ? '(trả lời bằng giọng nói)' : '');
        if (skip) blobs[q] = null;
        d.close();
        q += 1;
        if (q < questions.length) ask(); else done(answers, blobs);
      }

      $('[data-mic]').onclick = mic;
      $('[data-replay]').onclick = () => { if (!take) read(); };
      $('[data-skip]').onclick = () => next(true);
      $('[data-answer]').onclick = () => next(false);
      read();
    }

    ask();
    return () => { cancelled = true; CQ.speech.quiet(); stopTake(); if (dialog) dialog.remove(); };
  };
})();
