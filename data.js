/* All demonstration content. Replace with API responses when a backend exists. */
(function () {
  const chapters = [
    ['Mở lời', 'Giới thiệu bản thân trong một phút|Một món đồ em luôn mang theo|Buổi sáng của em|Người bạn em quý|Góc học tập của em|Món ăn gợi nhớ nhà|Một ngày không có điện thoại|Con đường em đi học|Điều em làm tốt|Lời chào trước cả lớp'],
    ['Giọng nói', 'Kể về cơn mưa đầu mùa|Đọc bản tin trường|Nhấn đúng từ quan trọng|Ngắt nghỉ để người nghe kịp hiểu|Nói chậm khi hồi hộp|Thay đổi ngữ điệu khi kể chuyện|Gọi sự chú ý mà không hét|Một lời cảm ơn chân thành|Thuật lại một trận đấu|Giọng kết thúc dứt khoát'],
    ['Bố cục', 'Ba ý về việc đọc sách|Mở bài bằng một câu hỏi|Mở bài bằng một câu chuyện|Nêu vấn đề rồi giải pháp|So sánh hai lựa chọn|Kể theo trình tự thời gian|Chuyển ý mượt mà|Kết bài gợi hành động|Tóm tắt một bài học|Giải thích một khái niệm khó'],
    ['Ánh mắt và cử chỉ', 'Đứng vững khi nói|Nhìn khắp phòng học|Dùng tay để đếm ý|Nét mặt khi kể chuyện vui|Bước đi có chủ đích|Cầm micro tự nhiên|Chỉ vào slide đúng cách|Mỉm cười khi mở đầu|Giữ bình tĩnh khi quên|Cúi chào và kết thúc'],
    ['Kể chuyện', 'Một lần em thất bại|Kỷ niệm ngày Tết|Ông bà kể em nghe|Chuyến đi đáng nhớ|Một quyết định khó|Nhân vật lịch sử em thích|Câu chuyện về một đồ vật|Lần đầu làm một việc|Một lời hứa|Kể lại truyện dân gian'],
    ['Thuyết phục', 'Vì sao nên trồng cây trong lớp|Đồng phục: nên hay không|Đề xuất một câu lạc bộ mới|Bảo vệ ý kiến của em|Kêu gọi quyên góp sách|Giảm rác nhựa ở căng tin|Giờ vào học muộn hơn|Đi xe đạp đến trường|Thuyết phục bố mẹ một kế hoạch|Phản biện lịch sự'],
    ['Trực quan hoá', 'Một slide, một ý|Trình bày một biểu đồ|Dùng ảnh thay cho chữ|Giới thiệu sơ đồ quy trình|Kể số liệu dễ nhớ|Slide mở đầu gây tò mò|Không đọc lại slide|Khi slide bị lỗi|Demo một thí nghiệm|Slide kết luận gọn'],
    ['Hỏi đáp', 'Lắng nghe trọn câu hỏi|Nhắc lại câu hỏi|Khi chưa biết câu trả lời|Câu hỏi ngoài lề|Người nghe phản đối|Trả lời trong 30 giây|Hỏi ngược để làm rõ|Cảm ơn góp ý|Hai câu hỏi cùng lúc|Mời cả lớp đặt câu hỏi'],
    ['Ứng biến', 'Máy chiếu tắt đột ngột|Còn một nửa thời gian|Lớp bắt đầu ồn|Quên mất ý tiếp theo|Bạn cùng nhóm vắng mặt|Mic bị hỏng|Nói nhầm số liệu|Khán giả buồn ngủ|Bị cắt ngang giữa câu|Phải nói thêm hai phút'],
    ['Lên sân khấu', 'Bài nói ứng cử lớp trưởng|Dẫn chương trình văn nghệ|Bảo vệ dự án khoa học|Phỏng vấn học bổng|Phát biểu ngày khai giảng|Tranh biện theo đội|Giới thiệu trường với khách|Bài nói truyền cảm hứng|Thuyết trình bằng tiếng Anh|Bài nói của chính em']
  ];

  CQ.data = {
    chapters: chapters.map((c) => c[0]),
    topics: chapters.flatMap((c, h) => c[1].split('|').map((title, i) => ({ id: h * 10 + i + 1, title, house: h }))),
    skills: ['Giọng nói', 'Độ lưu loát', 'Bố cục', 'Biểu cảm'],
    /* skill history, one value per 5 topics (demo) */
    history: {
      'Giọng nói': [52, 58, 61, 66, 70],
      'Độ lưu loát': [48, 50, 57, 60, 67],
      'Bố cục': [55, 63, 68, 70, 76],
      'Biểu cảm': [45, 47, 52, 58, 59]
    },
    situations: [
      'Máy chiếu đột nhiên tắt khi em đang nói đến ý chính.',
      'Một bạn giơ tay và nói: “Mình không đồng ý với ý này.”',
      'Thầy cô báo em chỉ còn 30 giây.',
      'Cả lớp bắt đầu nói chuyện riêng.',
      'Em quên mất ý tiếp theo mình định nói.',
      'Có người hỏi một số liệu mà em không nhớ.'
    ],
    qa: [
      'Ý nào trong bài là quan trọng nhất, và vì sao?',
      'Bạn lấy thông tin này từ đâu?',
      'Nếu người nghe không đồng ý, bạn sẽ thuyết phục thế nào?'
    ],
    defaultSetup: {
      title: '', topic: '', age: 'Lớp 10', audience: 'Bạn cùng lớp', language: 'Tiếng Việt', minutes: 5,
      framing: 'Nửa người', style: 'Động viên', criteria: ['Rõ ý chính', 'Đúng thời gian'], custom: '', speech: ''
    },
    sampleDeck: {
      name: 'Slide mẫu: Trường học bớt rác nhựa', ratio: 16 / 9,
      slides: [
        { title: 'Trường học bớt rác nhựa', lines: ['Một kế hoạch nhỏ của lớp 10A'], cover: true, notes: 'Chào mọi người. Mở đầu bằng câu hỏi: hôm nay bạn đã dùng mấy chiếc ly nhựa?' },
        { title: 'Chuyện gì đang xảy ra?', lines: ['Thùng rác căng tin đầy ly và ống hút', 'Phần lớn chỉ dùng một lần', 'Rác lẫn lộn nên khó tái chế'], notes: 'Kể điều em tận mắt thấy ở căng tin. Nhìn xuống lớp, đừng đọc slide.' },
        { title: 'Vì sao khó thay đổi', lines: ['Tiện và rẻ', 'Quên mang bình nước', 'Chưa có chỗ rửa ly'], notes: 'Thừa nhận đây là chuyện khó, để người nghe thấy mình không bị trách.' },
        { title: 'Ba việc làm được ngay', lines: ['Mang bình nước cá nhân', 'Giảm giá khi dùng ly riêng', 'Đặt thùng phân loại cạnh quầy'], notes: 'Giơ ba ngón tay. Dừng một nhịp sau mỗi việc.' },
        { title: 'Bắt đầu từ tuần sau', lines: ['Thử trong một tháng', 'Đếm số ly nhựa mỗi thứ Sáu'], cover: true, notes: 'Kết thúc bằng lời mời: “Thứ Hai này, bạn mang bình chứ?”' }
      ]
    }
  };
})();
