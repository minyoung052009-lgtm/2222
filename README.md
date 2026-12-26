# Cống Quỳnh: frontend

HTML, CSS và JavaScript thuần, không cần build.

## Chạy
    python3 -m http.server 8000
rồi mở http://localhost:8000. Camera và micro cần localhost hoặc HTTPS.
Cần mạng để tải font, pdf.js và JSZip từ CDN.

## Cấu trúc
- css/base.css        màu, chữ (đổi giao diện tại đây)
- css/components.css  nút, biểu mẫu, tab, modal, thông báo, biểu đồ
- css/layout.css      sidebar, header, thanh điều hướng dưới
- css/pages.css       phần riêng từng màn hình
- js/data.js          dữ liệu mẫu (100 chủ đề, tình huống, câu hỏi, slide mẫu)
- js/core/            trạng thái, camera/ghi hình, đọc PDF/PPTX
- js/components/      mascot, hình vẽ, UI dùng chung, khung trang
- js/pages/           mỗi màn hình một tệp
- js/app.js           điều hướng bằng hash

## Phần cần backend
- Đăng ký, đăng nhập, quên mật khẩu: chỉ mô phỏng, không lưu mật khẩu.
- Điểm, bản chép lời, nhận xét: mô phỏng (xem js/pages/report.js và room.js).
  Thời lượng và thời gian trên từng slide là số đo thật.
- Dữ liệu nằm trong localStorage, video trong IndexedDB của trình duyệt.
- PPTX hiển thị giản lược; PDF giữ nguyên bố cục.

## Giọng đọc và chuỗi góp đá
- js/components/quynh.js: Trạng Quỳnh đọc nhận xét bằng giọng tiếng Việt có sẵn trên máy
  (speechSynthesis). Máy không có giọng Việt thì chỉ hiện chữ. Muốn giọng riêng cho nhân vật,
  cần dịch vụ TTS ở backend.
- Chuỗi ngày và lời nhắc chỉ hoạt động khi đang mở web. Thông báo đẩy lúc đã đóng web
  cần backend và service worker.

## Live Q&A, tốc độ nói, từ đệm
- js/pages/qa.js: câu hỏi phản biện, đọc thành tiếng, trả lời bằng micro.
- js/core/speech.js: chép lời bằng SpeechRecognition (Chrome, Edge, Safari), đếm từ đệm.
  Âm thanh có thể được gửi tới dịch vụ của hãng trình duyệt: cần nói rõ với học sinh
  và phụ huynh trước khi dùng thật. Không chép được lời thì báo cáo hiện số liệu mẫu có ghi nhãn.
- Câu hỏi theo mẫu, chưa do AI đọc nội dung bài. Khoảng 120–170 từ/phút là mức gợi ý,
  chỉnh trong js/pages/report.js.
