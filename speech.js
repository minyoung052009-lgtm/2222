/* Speech to text (where the browser has it), filler words and reading aloud. */
(function () {
  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  /* Approximate: "à" can also be a normal particle. Edit these lists to tune. */
  const FILLERS = {
    'vi-VN': ['kiểu như là', 'kiểu như', 'đại loại là', 'nói chung là', 'ừm', 'ờm', 'ờ', 'ừ', 'à'],
    'en-US': ['you know', 'i mean', 'sort of', 'kind of', 'um', 'uh', 'er', 'like']
  };
  const pattern = (lang) => new RegExp(`(?<![\\p{L}\\p{N}])(${FILLERS[lang].join('|')})(?![\\p{L}\\p{N}])`, 'giu');

  /* onText(finalPiece) is called for each recognised phrase until stop(). */
  function listen(lang, onText, onError) {
    if (!Rec) return null;
    let active = true, rec = null;
    const start = () => {
      rec = new Rec();
      rec.lang = lang; rec.continuous = true; rec.interimResults = false;
      rec.onresult = (ev) => { for (let i = ev.resultIndex; i < ev.results.length; i++) if (ev.results[i].isFinal) onText(ev.results[i][0].transcript.trim()); };
      rec.onerror = (ev) => { if (!['no-speech', 'aborted'].includes(ev.error)) { active = false; if (onError) onError(ev.error); } };
      rec.onend = () => { if (active) start(); }; /* Chrome ends sessions on its own */
      try { rec.start(); } catch (e) { active = false; if (onError) onError(e.name); }
    };
    start();
    /* stop() waits briefly so the last phrase still arrives. */
    return { stop: () => new Promise((resolve) => { if (!active) return resolve(); active = false; rec.onend = resolve; setTimeout(resolve, 1200); rec.stop(); }) };
  }

  const clean = (text, lang) => {
    const s = text.replace(pattern(lang), '').replace(/\s*([,.])(\s*[,.])+/g, '$1').replace(/^[\s,.]+/, '').replace(/\s+([,.?!])/g, '$1').replace(/\s{2,}/g, ' ').trim();
    return s ? s[0].toUpperCase() + s.slice(1) : '';
  };
  /* pieces: [{ text, at }] */
  function analyze(pieces, seconds, lang) {
    const words = pieces.reduce((n, p) => n + p.text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length, 0);
    const counts = {};
    pieces.forEach((p) => (p.text.match(pattern(lang)) || []).forEach((f) => { const k = f.toLowerCase(); counts[k] = (counts[k] || 0) + 1; }));
    return {
      words, wpm: seconds ? Math.round((words * 60) / seconds) : 0,
      fillers: Object.entries(counts).sort((a, b) => b[1] - a[1]),
      rewrites: pieces.filter((p) => p.text.match(pattern(lang))).map((p) => [p.text, clean(p.text, lang)]).filter((x) => x[1]).slice(0, 4)
    };
  }
  const mark = (text, lang) => CQ.esc(text).replace(pattern(lang), '<mark class="bad">$1</mark>');

  /* Read a sentence aloud if the device has a matching voice. */
  function say(text, lang = 'vi-VN') {
    const synth = window.speechSynthesis;
    if (!synth) return Promise.resolve(false);
    const find = () => synth.getVoices().find((v) => v.lang.replace('_', '-').toLowerCase().startsWith(lang.slice(0, 2)));
    return new Promise((resolve) => {
      let started = false;
      const go = () => {
        if (started) return;
        started = true;
        const voice = find();
        if (!voice) return resolve(false);
        synth.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.voice = voice; u.lang = voice.lang;
        u.onend = u.onerror = () => resolve(true);
        setTimeout(() => resolve(true), 4000 + text.length * 90);
        synth.speak(u);
      };
      if (find()) return go();
      synth.addEventListener('voiceschanged', go, { once: true });
      setTimeout(go, 1200);
    });
  }
  const quiet = () => window.speechSynthesis && window.speechSynthesis.cancel();

  CQ.speech = { canListen: !!Rec, listen, analyze, mark, say, quiet };
})();
