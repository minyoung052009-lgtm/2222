/* Camera, microphone, recording and local video storage (IndexedDB). */
(function () {
  function createSession(box, levelEl) {
    let stream = null, recorder = null, chunks = [], audioCtx = null, raf = 0, dead = false;
    const state = { cam: false, mic: false };

    function paint(message) {
      const msg = CQ.$('.msg', box);
      if (msg) { msg.textContent = message || ''; msg.hidden = !message; }
    }
    function meter() {
      if (!stream || !stream.getAudioTracks().length || !levelEl) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = new AC();
      const an = audioCtx.createAnalyser();
      an.fftSize = 256;
      audioCtx.createMediaStreamSource(stream).connect(an);
      const data = new Uint8Array(an.frequencyBinCount);
      (function tick() {
        an.getByteFrequencyData(data);
        const avg = data.reduce((a, b) => a + b, 0) / data.length;
        levelEl.style.width = (state.mic ? Math.min(100, avg * 1.6) : 0) + '%';
        raf = requestAnimationFrame(tick);
      })();
    }
    async function ensure() {
      if (stream) return true;
      try {
        const s = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        if (dead) { s.getTracks().forEach((t) => t.stop()); return false; }
        stream = s;
        s.getTracks().forEach((t) => { t.enabled = false; });
        const video = document.createElement('video');
        video.muted = true; video.autoplay = true; video.playsInline = true;
        video.srcObject = s; video.hidden = true;
        box.prepend(video);
        meter();
        return true;
      } catch (e) {
        paint('Chưa dùng được camera và micro. Hãy cho phép quyền truy cập trong trình duyệt (bản xem trước nhúng có thể chặn). Em vẫn luyện được với đồng hồ.');
        return false;
      }
    }
    return {
      state,
      async toggle(kind) {
        if (!(await ensure())) return false;
        state[kind] = !state[kind];
        const tracks = kind === 'cam' ? stream.getVideoTracks() : stream.getAudioTracks();
        tracks.forEach((t) => { t.enabled = state[kind]; });
        if (kind === 'mic' && audioCtx) audioCtx.resume();
        if (kind === 'cam') {
          CQ.$('video', box).hidden = !state.cam;
          paint(state.cam ? '' : 'Camera đang tắt');
        }
        return state[kind];
      },
      record() {
        if (!stream || !window.MediaRecorder || !(state.cam || state.mic)) return;
        chunks = [];
        try {
          recorder = new MediaRecorder(stream, { videoBitsPerSecond: 600000 });
          recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
          recorder.start(1000);
        } catch (e) { recorder = null; }
      },
      pause() { if (recorder && recorder.state === 'recording') recorder.pause(); },
      resume() { if (recorder && recorder.state === 'paused') recorder.resume(); },
      finish() {
        return new Promise((resolve) => {
          if (!recorder || recorder.state === 'inactive') return resolve(null);
          recorder.onstop = () => resolve(chunks.length ? new Blob(chunks, { type: recorder.mimeType }) : null);
          recorder.stop();
        });
      },
      stop() {
        dead = true;
        cancelAnimationFrame(raf);
        if (audioCtx) audioCtx.close();
        audioCtx = null;
        if (recorder && recorder.state !== 'inactive') recorder.stop();
        if (stream) stream.getTracks().forEach((t) => t.stop());
        stream = null;
      }
    };
  }

  function db() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open('cq-videos', 1);
      req.onupgradeneeded = () => req.result.createObjectStore('v');
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  async function tx(mode, run) {
    try {
      const d = await db();
      return await new Promise((resolve) => {
        const req = run(d.transaction('v', mode).objectStore('v'));
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      });
    } catch (e) { return null; }
  }

  CQ.media = {
    createSession,
    saveVideo: (key, blob) => tx('readwrite', (s) => s.put(blob, key)),
    loadVideo: (key) => tx('readonly', (s) => s.get(key))
  };
})();
