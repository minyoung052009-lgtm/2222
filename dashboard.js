(function () {
  const e = CQ.esc;
  CQ.pages.dashboard = () => {
    const { user, done, log, reports } = CQ.store.state;
    const next = CQ.data.topics[done];
    const houses = Math.floor(done / 10);
    const recent = log.slice(-3).reverse();
    const milestone = houses * 10;
    const weakest = reports[0] ? ['Giọng nói', 'Độ lưu loát', 'Bố cục', 'Biểu cảm'][reports[0].scores.indexOf(Math.min(...reports[0].scores))] : null;
    return {
      html: `
      <div class="greet">${CQ.art.mascot('hello', 76)}<div><h1>Chào ${e(user.name.trim().split(/\s+/).slice(-2).join(' '))}</h1>
        <p class="muted">${done === 0 ? 'Mình bắt đầu từ một bài nói thật ngắn nhé.' : done >= 100 ? 'Cả mười ngôi nhà đã dựng xong.' : `Còn ${10 - (done % 10)} viên đá nữa là xong ngôi nhà thứ ${houses + 1}.`}</p></div></div>

      <div class="band streakbox">
        <div><h3>${CQ.store.streak() ? `Chuỗi góp đá: ${CQ.store.streak()} ngày` : 'Bắt đầu chuỗi góp đá'}</h3>
          <p class="small">${CQ.store.practicedToday() ? 'Hôm nay em đã góp đá. Hẹn em ngày mai.' : CQ.store.streak() ? 'Hôm nay em chưa góp đá. Luyện một bài trước 24 giờ để giữ chuỗi.' : 'Luyện một bài hôm nay để có ngày đầu tiên.'}</p></div>
        ${CQ.quynh.week()}
      </div>

      <div class="modes">
        <a class="mode daily" href="#practice"><div class="art">${CQ.art.house(done >= 100 ? 10 : done % 10, 128)}</div>
          <span class="kind">Luyện tập hằng ngày</span><h2>Góp đá làm nhà</h2>
          <p>Một chủ đề ngắn, một tình huống bất ngờ, một viên đá.</p><span class="btn btn-primary">${done === 0 ? 'Bắt đầu' : 'Luyện tiếp'}</span></a>
        <a class="mode" href="#setup"><div class="art"><svg width="128" viewBox="0 0 120 80" aria-hidden="true" stroke="#493A2A" stroke-width="2" stroke-linejoin="round"><path d="M14 6h92v56H14z" fill="#FFF8E8"/><path d="M26 20h46" stroke="#E5AC2F" stroke-width="6"/><path d="M26 34h64M26 44h50" stroke="#CFC4A8"/><path d="M52 62l-8 16M68 62l8 16" fill="none"/></svg></div>
          <span class="kind">Tổng duyệt bài của em</span><h2>Phòng tập trước giờ G</h2>
          <p>Tải slide lên, nói như thật, trả lời câu hỏi và nhận báo cáo.</p><span class="btn">Chuẩn bị buổi tập</span></a>
      </div>

      <div class="cols section">
        <div>
          <h2>Tiến độ</h2>
          <p style="margin:8px 0"><b class="num">${done}</b> / 100 viên đá, <b class="num">${houses}</b> / 10 ngôi nhà</p>
          ${CQ.ui.bar(done, 'Số viên đá đã góp')}
          <h2 class="section" style="margin-bottom:12px">Vừa hoàn thành</h2>
          ${recent.length ? `<ul class="list">${recent.map((l) => `<li><div>${e(CQ.data.topics[l.id - 1].title)}<div class="muted small">${CQ.date(l.at)}, nói ${CQ.clock(l.seconds)}</div></div><a href="#room-${l.id}" class="btn btn-sm">Tập lại</a></li>`).join('')}</ul>`
            : CQ.ui.empty('Chưa có chủ đề nào', 'Chủ đề em hoàn thành sẽ hiện ở đây.', '<a class="btn btn-sm" href="#practice">Xem chủ đề đầu tiên</a>')}
        </div>
        <div>
          ${next ? `<div class="panel"><h3>Nên làm tiếp</h3><p style="margin:8px 0 4px"><b>${e(next.title)}</b></p>
            <p class="muted small">Chủ đề ${next.id}, nhà “${e(CQ.data.chapters[next.house])}”${weakest ? `. Buổi tổng duyệt gần nhất, ${weakest.toLowerCase()} là phần cần chú ý.` : ''}</p>
            <a class="btn btn-primary btn-block" style="margin-top:14px" href="#room-${next.id}">Vào phòng luyện</a></div>` : ''}
          <div class="section" style="margin-top:28px"><h3>Cột mốc gần nhất</h3>
          ${milestone ? `<p class="muted" style="margin:6px 0 12px">Sau ${milestone} chủ đề, độ lưu loát và bố cục của em đã khác bài đầu tiên.</p><a class="btn btn-sm" href="#recap">Xem video nhìn lại</a>`
            : `<p class="muted" style="margin-top:6px">Video nhìn lại mở sau khi em hoàn thành 10 chủ đề.</p>`}</div>
        </div>
      </div>`,
      mount() {
        /* One reminder per visit. */
        if (!CQ.reminded && !CQ.store.practicedToday() && CQ.store.streak()) {
          CQ.reminded = true;
          CQ.ui.toast(`Trạng Quỳnh nhắc: góp đá hôm nay để giữ chuỗi ${CQ.store.streak()} ngày!`);
        }
      }
    };
  };
})();
