/* Trạng Quỳnh reads feedback aloud, and celebrates stones and streaks. */
(function () {
  const e = CQ.esc;
  const synth = window.speechSynthesis;
  const viVoice = () => (synth ? synth.getVoices().find((v) => /^vi([-_]|$)/i.test(v.lang)) : null);
  /* Voices load late in some browsers. */
  const voiceReady = () => new Promise((resolve) => {
    if (!synth) return resolve(null);
    if (viVoice()) return resolve(viVoice());
    const done = () => resolve(viVoice() || null);
    synth.addEventListener('voiceschanged', done, { once: true });
    setTimeout(done, 1200);
  });

  /* Markup for the narrator. lines: [{ text, type: 'good'|'warn'|'bad'|'' }] */
  const narratorHtml = () => `<section class="narrator" data-narrator aria-label="Trạng Quỳnh nhận xét">
    <div class="narrator-face">${CQ.art.mascot('talk', 150)}</div>
    <div class="narrator-say"><p class="bubble" data-bubble aria-live="off">Em muốn nghe ta nhận xét không?</p>
      <div class="actions"><button type="button" class="btn btn-primary btn-sm" data-speak>Nghe nhận xét</button><span class="hint" data-voicenote></span></div></div></section>`;

  /* Returns { play, stop }. Without a Vietnamese voice the lines are shown one by one. */
  function narrator(root, lines) {
    const box = CQ.$('[data-narrator]', root);
    const bubble = CQ.$('[data-bubble]', box);
    const button = CQ.$('[data-speak]', box);
    let run = 0, timer = 0, playing = false;

    function idle(label) {
      playing = false;
      clearTimeout(timer);
      box.classList.remove('speaking');
      button.textContent = label;
    }
    function stop() {
      if (!playing) return;
      run += 1;
      if (synth) synth.cancel();
      idle('Nghe nhận xét');
    }
    async function play() {
      const me = ++run;
      clearTimeout(timer);
      if (synth) synth.cancel();
      playing = true;
      button.textContent = 'Dừng đọc';
      const voice = await voiceReady();
      if (me !== run || !box.isConnected) return;
      CQ.$('[data-voicenote]', box).textContent = voice ? '' : 'Máy này chưa có giọng đọc tiếng Việt nên ta chỉ hiện chữ.';
      let k = 0;
      (function next() {
        if (me !== run || !box.isConnected) return;
        if (k >= lines.length) return idle('Nghe lại');
        const line = lines[k++];
        bubble.textContent = line.text;
        bubble.className = 'bubble ' + (line.type || '');
        box.classList.add('speaking');
        let moved = false;
        const advance = () => { if (moved) return; moved = true; clearTimeout(timer); box.classList.remove('speaking'); timer = setTimeout(next, 350); };
        const reading = Math.max(2200, line.text.length * 65);
        if (voice) {
          const u = new SpeechSynthesisUtterance(line.text);
          u.voice = voice; u.lang = voice.lang; u.rate = 1;
          u.onend = advance; u.onerror = advance;
          synth.speak(u);
          timer = setTimeout(advance, reading * 2 + 3000); /* some browsers never fire onend */
        } else timer = setTimeout(advance, reading);
      })();
    }
    button.addEventListener('click', () => (playing ? stop() : play()));
    return { play, stop: () => { stop(); run += 1; clearTimeout(timer); } };
  }

  function week() {
    const days = CQ.store.state.days;
    const names = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
    return `<ol class="week" aria-label="7 ngày gần đây">${Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - 6 + i);
      const got = days.includes(CQ.store.dayKey(d));
      return `<li class="${got ? 'got' : ''}${i === 6 ? ' today' : ''}">${CQ.art.stone(i)}<span>${names[d.getDay()]}</span><span class="sr">${got ? 'đã góp đá' : 'chưa góp đá'}</span></li>`;
    }).join('')}</ol>`;
  }

  /* Full-screen moment after a new stone. house > 0 means ten more stones are complete. */
  function celebrate({ house, onClose }) {
    const { done } = CQ.store.state;
    const streak = CQ.store.streak();
    const d = CQ.ui.modal(house
      ? `${CQ.art.mascot('cheer', 210, done)}
         <h2>Đủ 10 viên, dựng xong nhà thứ ${house}!</h2>
         <div class="tenstones" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<span style="animation-delay:${0.3 + i * 0.12}s">${CQ.art.stone(i)}</span>`).join('')}</div>
         ${CQ.art.house(10, 170)}
         <p>“Giỏi lắm! Mười viên đá là mười lần em dám cất lời.”</p>
         <p class="streakline"><b>${streak}</b> ngày liên tiếp góp đá</p>
         <div class="actions"><button class="btn" data-close>Nghe nhận xét</button><a class="btn btn-primary" data-close href="#recap">Xem video nhìn lại</a></div>`
      : `${CQ.art.mascot('cheer', 210, done)}
         <h2>Thêm một viên đá!</h2>
         <p class="streakline"><b>${streak}</b> ngày liên tiếp góp đá</p>
         ${week()}
         <p>Còn ${10 - (done % 10)} viên nữa là xong một ngôi nhà. Mai nhớ quay lại nhé.</p>
         <div class="actions"><button class="btn btn-primary" data-close>Nghe nhận xét</button></div>`, { onClose });
    d.classList.add('celebrate');
    return d;
  }

  CQ.quynh = { narratorHtml, narrator, celebrate, week };
})();
