/* Landing page and authentication. */
(function () {
  const e = CQ.esc;
  const top = () => `<header class="public-top"><a class="brand" href="#home">${CQ.art.logo}Cống Quỳnh</a>
    <div class="actions"><a class="btn btn-quiet" href="#login">Đăng nhập</a><a class="btn btn-primary" href="#register">Đăng ký</a></div></header>`;

  CQ.pages.home = () => ({
    html: `${top()}<main id="page" style="padding:0;max-width:none">
      <section class="wrap hero">
        <div>
          <h1>Tập nói mỗi ngày, vững vàng khi lên bục</h1>
          <p>Cống Quỳnh giúp học sinh, sinh viên luyện thuyết trình bằng những bài nói ngắn hằng ngày và các buổi tổng duyệt cùng slide thật của mình.</p>
          <div class="actions"><a class="btn btn-primary" href="#register">Tạo tài khoản</a><button class="btn" data-demo>Xem thử với dữ liệu mẫu</button></div>
        </div>
        <figure>${CQ.art.mascot('hello', 300)}<figcaption class="muted small">Trạng Quỳnh đi cùng em, và thỉnh thoảng ra một câu đố khó.</figcaption></figure>
      </section>
      <section class="modes-intro"><div class="wrap two">
        <div>${CQ.art.house(7, 150)}<h2>Góp đá làm nhà</h2><p class="muted">Mỗi ngày một chủ đề, mỗi chủ đề một viên đá. Đủ 10 viên là dựng xong một ngôi nhà; cả hành trình có 100 viên và 10 ngôi nhà. Giữa bài sẽ có tình huống bất ngờ để em tập ứng biến.</p></div>
        <div><svg width="150" viewBox="0 0 120 88" aria-hidden="true" stroke="#493A2A" stroke-width="2" stroke-linejoin="round"><path d="M14 8h92v58H14z" fill="#fff"/><path d="M26 22h48" stroke="#E5AC2F" stroke-width="6"/><path d="M26 36h64M26 46h52M26 56h58" stroke="#CFC4A8"/><path d="M52 66l-8 18M68 66l8 18" fill="none"/></svg>
          <h2>Phòng tập trước giờ G</h2><p class="muted">Tải slide PDF hoặc PPTX, chọn người nghe và thời lượng, rồi nói như buổi thật: slide lớn, đồng hồ, camera và ghi chú ở cùng một chỗ. Sau đó là phần hỏi đáp và báo cáo theo từng slide.</p></div>
      </div></section>
      <section class="wrap benefits"><h2>Em được gì</h2><dl>
        <div><dt>Thói quen nhỏ mà đều</dt><dd>Một bài nói chỉ vài phút. Bản đồ đá cho thấy em đã đi được bao xa.</dd></div>
        <div><dt>Bớt run khi có biến</dt><dd>Máy chiếu tắt, bạn cắt lời, hết giờ: em gặp trước trong lúc tập.</dd></div>
        <div><dt>Biết sửa chỗ nào</dt><dd>Báo cáo đánh dấu điểm tốt, chỗ cần cải thiện và lỗi, gắn với đúng slide và thời điểm.</dd></div>
        <div><dt>Thấy mình tiến bộ</dt><dd>Sau mỗi 10 chủ đề, đặt bài nói đầu tiên cạnh bài mới nhất để so sánh.</dd></div>
      </dl></section>
    </main>`,
    mount(root) {
      CQ.on(root, 'click', '[data-demo]', () => { CQ.store.useDemo(); CQ.go('dashboard'); });
    }
  });

  const field = (id, label, type, auto, hint = '') => `<div class="field"><label for="${id}">${label}</label>
    <input class="input" id="${id}" name="${id}" type="${type}" autocomplete="${auto}" aria-describedby="${id}-err">
    ${hint ? `<span class="hint">${hint}</span>` : ''}<span class="err" id="${id}-err" hidden></span></div>`;

  function authPage(kind) {
    const conf = {
      login: ['Đăng nhập', 'Tiếp tục hành trình của em.', 'Đăng nhập'],
      register: ['Tạo tài khoản', 'Bắt đầu với viên đá đầu tiên.', 'Tạo tài khoản'],
      forgot: ['Quên mật khẩu', 'Nhập email, chúng tôi sẽ gửi liên kết đặt lại.', 'Gửi liên kết']
    }[kind];
    return () => ({
      html: `${top()}<main id="page" class="auth">
        <h1>${conf[0]}</h1><p class="muted">${conf[1]}</p>
        <form novalidate>
          ${kind === 'register' ? field('name', 'Tên của em', 'text', 'name') : ''}
          ${field('email', 'Email', 'email', 'email')}
          ${kind !== 'forgot' ? field('password', 'Mật khẩu', 'password', kind === 'login' ? 'current-password' : 'new-password', kind === 'register' ? 'Ít nhất 8 ký tự, có chữ và số.' : '') : ''}
          ${kind === 'register' ? field('confirm', 'Nhập lại mật khẩu', 'password', 'new-password') : ''}
          <p class="alert good" data-sent hidden></p>
          <button class="btn btn-primary btn-block" type="submit">${conf[2]}</button>
        </form>
        <p style="margin-top:18px">${kind === 'login' ? '<a href="#forgot">Quên mật khẩu?</a><br>Chưa có tài khoản? <a href="#register">Đăng ký</a>' : '<a href="#login">Quay lại đăng nhập</a>'}</p>
        <p class="hint" style="margin-top:18px">Bản demo chưa có máy chủ: không có gì được gửi đi và mật khẩu không được lưu. Đừng dùng mật khẩu thật.</p>
      </main>`,
      mount(root) {
        const form = CQ.$('form', root);
        const val = (n) => (form.elements[n] ? form.elements[n].value : '');
        const rules = {
          name: () => val('name').trim().length >= 2 || 'Hãy nhập tên của em.',
          email: () => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val('email').trim()) || 'Email chưa đúng, ví dụ: ten@truong.edu.vn.',
          password: () => (kind === 'login' ? val('password').length > 0 || 'Hãy nhập mật khẩu.' : (val('password').length >= 8 && /\d/.test(val('password')) && /\p{L}/u.test(val('password'))) || 'Mật khẩu cần ít nhất 8 ký tự, có chữ và số.'),
          confirm: () => val('confirm') === val('password') && val('confirm') !== '' || 'Hai mật khẩu chưa giống nhau.'
        };
        form.addEventListener('submit', (ev) => {
          ev.preventDefault();
          let first = null;
          Object.keys(rules).forEach((n) => {
            const input = form.elements[n];
            if (!input) return;
            const result = rules[n]();
            const err = CQ.$(`#${n}-err`, root);
            input.setAttribute('aria-invalid', result !== true);
            err.hidden = result === true;
            err.textContent = result === true ? '' : result;
            if (result !== true && !first) first = input;
          });
          if (first) return first.focus();
          const btn = CQ.$('[type=submit]', form);
          btn.disabled = true; btn.textContent = 'Đang xử lý…';
          setTimeout(() => {
            if (!form.isConnected) return;
            const email = val('email').trim();
            if (kind === 'forgot') {
              const sent = CQ.$('[data-sent]', root);
              sent.hidden = false;
              sent.textContent = `Mô phỏng: liên kết đặt lại mật khẩu sẽ được gửi tới ${email}.`;
              btn.textContent = conf[2]; btn.disabled = false;
              return;
            }
            if (kind === 'register') CQ.store.signIn(val('name').trim(), email, true);
            else CQ.store.signIn(email.split('@')[0], email, false);
            CQ.go('dashboard');
          }, 600);
        });
      }
    });
  }
  ['login', 'register', 'forgot'].forEach((k) => { CQ.pages[k] = authPage(k); });
})();
