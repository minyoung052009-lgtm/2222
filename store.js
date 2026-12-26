/* App state, kept in localStorage and synced to Supabase when available. Passwords are never stored. */
(function () {
  const KEY = 'cq-state-v1';
  const DAY = 864e5;

  function demo() {
    const now = Date.now();
    return {
      user: null,
      done: 29,
      log: Array.from({ length: 29 }, (_, i) => ({ id: i + 1, at: now - (29 - i) * DAY, seconds: 70 + ((i * 17) % 60), score: 58 + Math.round(i * 0.7) + (i % 3) })),
      history: JSON.parse(JSON.stringify(CQ.data.history)),
      reports: [
        { id: 'r2', title: 'Giới thiệu câu lạc bộ đọc sách', at: now - 3 * DAY, target: 240, seconds: 262, scores: [78, 72, 84, 66], slideTimes: [28, 61, 55, 74, 44], qa: ['Em nghĩ mục tiêu là ý quan trọng nhất vì ai cũng cần biết câu lạc bộ để làm gì.', '', 'Em sẽ mời bạn đến thử một buổi.'], sample: true },
        { id: 'r1', title: 'Bảo vệ nguồn nước quê em', at: now - 12 * DAY, target: 300, seconds: 221, scores: [69, 61, 74, 57], slideTimes: [20, 48, 39, 70, 44], qa: ['', 'Em đọc trên báo.', ''], sample: true }
      ],
      notes: [
        { text: 'Còn 1 viên đá nữa là em dựng xong ngôi nhà thứ ba.', read: false },
        { text: 'Video nhìn lại sau 20 chủ đề đã sẵn sàng.', read: false }
      ],
      fresh: 0
    };
  }

  const dayKey = (t) => { const d = new Date(t); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };

  function blank() {
    const s = demo();
    s.done = 0; s.log = []; s.days = []; s.reports = [];
    s.history = Object.fromEntries(CQ.data.skills.map((k) => [k, []]));
    s.notes = [{ text: 'Chào mừng em. Viên đá đầu tiên đang chờ ở Góp đá làm nhà.', read: false }];
    return s;
  }

  let state;
  try { state = JSON.parse(localStorage.getItem(KEY)); } catch (e) { state = null; }
  if (!state || !Array.isArray(state.log)) state = demo();
  const withDays = () => { if (!state.days) state.days = [...new Set(state.log.map((l) => dayKey(l.at)))]; };
  withDays();

  /* Hàm đẩy dữ liệu lên Supabase âm thầm ở nền */
  async function syncToCloud() {
    if (!window.sb || !state.user || !state.user.email) return;
    try {
      await window.sb.from('app_states').upsert({
        email: state.user.email,
        name: state.user.name,
        state: state,
        updated_at: new Date().toISOString()
      });
    } catch (e) {
      console.warn('Chưa đồng bộ được lên Supabase:', e);
    }
  }

  CQ.store = {
    get state() { return state; },
    dayKey,
    practicedToday() { return state.days.includes(dayKey(Date.now())); },
    streak() {
      const d = new Date();
      if (!this.practicedToday()) d.setDate(d.getDate() - 1);
      let n = 0;
      while (state.days.includes(dayKey(d))) { n += 1; d.setDate(d.getDate() - 1); }
      return n;
    },
    save() {
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* private mode */ }
      syncToCloud();
    },
    async loadFromCloud(email) {
      if (!window.sb || !email) return false;
      try {
        const { data, error } = await window.sb
          .from('app_states')
          .select('state')
          .eq('email', email)
          .maybeSingle();
        if (!error && data && data.state) {
          state = data.state;
          withDays();
          try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
          return true;
        }
      } catch (e) {
        console.warn('Không tải được dữ liệu từ Supabase:', e);
      }
      return false;
    },
    signIn(name, email, isNew) {
      if (isNew) { state = blank(); }
      withDays();
      const known = state.known && state.known.email === email ? state.known.name : null;
      state.user = { name: isNew ? name : known || name, email };
      this.save();
    },
    useDemo() { state = demo(); withDays(); state.user = { name: 'Minh Anh', email: 'minhanh@example.com' }; this.save(); },
    signOut() { state.known = state.user; state.user = null; this.save(); },
    completeTopic(id, seconds) {
      if (!this.practicedToday()) state.days.push(dayKey(Date.now()));
      const old = state.log.find((l) => l.id === id);
      if (old) { old.seconds = seconds; old.at = Date.now(); this.save(); return { repeat: true }; }
      const score = Math.min(95, 62 + Math.round(Math.min(seconds, 90) / 6));
      state.done += 1;
      state.log.push({ id, at: Date.now(), seconds, score });
      state.fresh = id;
      if (state.done % 5 === 0) {
        CQ.data.skills.forEach((k, i) => {
          const h = state.history[k];
          h.push(Math.min(96, (h.length ? h[h.length - 1] : 50) + 2 + (i % 3)));
        });
      }
      const house = state.done % 10 === 0 ? state.done / 10 : 0;
      if (house) state.notes.unshift({ text: `Em vừa dựng xong ngôi nhà thứ ${house}. Xem video nhìn lại nhé.`, read: false });
      this.save();
      return { house };
    }
  };
})();