---
project: LearnSpace
register: brand
aesthetic_direction: playful / toy
color_strategy: restrained
design_system: bespoke
---

## Design Read
Một thư viện học tập gần gũi, nơi chú gà LearnSpace đồng hành cùng người học và người chia sẻ.

## Signature
Mascot gà vàng khăn đỏ cùng sách và hộp thư kể lại hành trình chia sẻ; dùng ảnh sẵn có của dự án.

## Identity
Giữ hệ thống đang dùng trong `src/index.css`: SVN-Gilroy với nhiều trọng lượng; nền trắng và hồng nhạt `#fff8f8`, chữ `#252525`, chữ phụ `#686060`, đỏ nhận diện `#db1f1f` và đỏ đậm `#9d0b0f`, viền `#f0dada`. Đỏ đậm trên trắng đạt khoảng 8:1; chữ chính trên trắng khoảng 15:1. Dùng đỏ đậm cho chữ nhỏ trên nền sáng. Các màu ngữ nghĩa theo giao diện hiện tại; không thêm màu nhận diện.

Nhịp khoảng cách 4, 8, 12, 16, 24, 32, 48, 64, 80px; bo góc 10, 12, 16, 24px và tròn; icon Lucide hoặc ảnh mascot sẵn có. Chuyển động ngắn, có mục đích, tôn trọng `prefers-reduced-motion`. Giữ focus rõ, mục tiêu chạm ít nhất 44px. Ngôn ngữ gần gũi, cụ thể; dùng nhất quán “Gửi tài liệu” và “Xét duyệt”.

## Khóa nâng cấp giao diện tháng 12/2026

Hướng playful / toy tiếp tục được giữ: một bàn học mở có gà vàng đồng hành, không biến thành dashboard công nghệ. Nền chủ yếu trắng, xen kẽ hồng rất nhạt; đỏ dành cho hành động và điểm nhấn. Giữ SVG/ảnh mascot có sẵn, không thêm thư viện giao diện. Các ảnh minh họa giữ màu nguyên bản; vàng chỉ xuất hiện trong mascot và minh họa hiện có.

Chữ: SVN-Gilroy 400 cho nội dung, 600 cho điều khiển, 800 cho tiêu đề. Tiêu đề hero 32–64px responsive, h2 30–44px, h3 20–24px, nội dung 16–18px, chú thích 14px. Khoảng chữ tiêu đề không nhỏ hơn -.035em; dòng nội dung 1.65, chiều rộng đoạn văn tối đa 65ch. Mở rộng scale khoảng cách hiện có với 20, 40, 96px khi cần cho responsive. Container 1200px; padding ngang 20px mobile, 24px tablet.

Màu khóa: trắng #ffffff; nền #fff8f8; chữ #252525; phụ #686060; đỏ #db1f1f; đỏ đậm #9d0b0f; viền #f0dada. Tương phản tính theo sRGB: chữ chính/trắng 15.33:1, chữ phụ/trắng 6.12:1, đỏ/trắng 4.97:1, đỏ đậm/trắng 8.44:1. Dùng màu đặc cho chữ, không dùng gradient chữ. Trạng thái lỗi #a32939 trên #fff1f3; thành công #176445 trên #edf9f2. Không bổ sung theme tối trong đợt này. Nền nhấn nhẹ #fff0f0 và các viền đỏ pha trắng phục vụ phân cấp, không tạo màu nhận diện mới.

| Vai trò | Hex | OKLCH |
| --- | --- | --- |
| Nền | #fff8f8 | 98.45% 0.0075 17.3 |
| Chữ | #252525 | 26.45% 0 0 |
| Chữ phụ | #686060 | 49.65% 0.0103 17.5 |
| Đỏ | #db1f1f | 57.08% 0.2186 27.8 |
| Đỏ đậm | #9d0b0f | 44.18% 0.1745 27.7 |
| Viền | #f0dada | 90.63% 0.0244 17.6 |

Nhịp trang: hero bất đối xứng với mascot; hàng lối tắt tác vụ; danh mục/tài liệu; nội dung giải thích cô đọng; lời mời đóng góp. Phần giải thích theo hàng chia cột hoặc danh sách có đường phân cách; tránh lặp nhiều nhóm ba thẻ. Không dùng số liệu cộng đồng hay lời chứng thực chưa có dữ liệu. Giữ chuyển động xuất hiện một lần và phản hồi hover/focus 150–300ms ease-out; bỏ chuyển động trôi vô hạn trên phần trang nâng cấp. Không dùng hiệu ứng bật nảy.

Điều hướng chính: Trang chủ, Thư viện, Chủ đề, Giới thiệu, Gửi tài liệu. Đã lưu đặt trong lối tắt riêng và menu tài khoản. Trên mobile menu đóng bằng Escape và sau khi chọn đường dẫn. CTA chính của trang chủ là tìm/khám phá thư viện. Mọi nhãn hành động dùng “Xem tài liệu”, “Lưu”, “Đã lưu”, “Gửi tài liệu”.
