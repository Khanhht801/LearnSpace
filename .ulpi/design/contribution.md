# Trang đóng góp

Every screen must read as the same product if placed side by side.

Trang gồm mở đầu; quy trình bốn bước cùng lời mời chia sẻ; câu hỏi thường gặp có tiêu chí xét duyệt; và lợi ích. Các màu, font, nhịp và mascot kế thừa DESIGN.md và giao diện hiện tại.

## Luồng và trạng thái
Trang được xem công khai; mục gửi tài liệu ban đầu chỉ hiện giới thiệu và nút chia sẻ. Khách bấm nút được đưa đến đăng nhập, sau đó trở lại và mở biểu mẫu; người đã đăng nhập mở biểu mẫu trực tiếp. Từ nút mở đầu đi tới mục chia sẻ, hoặc tới `/my-contributions`. Chọn PDF, DOCX, PPTX, XLSX, MD, TXT hoặc CSV tối đa 10 MB/file, điền tiêu đề, chủ đề, mô tả, tác giả, nguồn, điều kiện sử dụng và xác nhận quyền chia sẻ. Hiện tên file đã chọn; form có nhãn và ràng buộc sẵn có. Khi gửi đang xử lý thì khóa fieldset; lỗi hiển thị thông báo và giữ dữ liệu; thành công thông báo và liên kết xem trạng thái. Không hứa duyệt ngay hoặc thời hạn cụ thể. Trang theo dõi xử lý tải lại khi gửi chưa xong. Refresh hoặc rời trang không tự lưu bản nháp; lỗi mạng và phiên hết hạn phải thông báo, không báo thành công sai.

## Thành phần và thích ứng
Hero: h1, lời dẫn và CTA đến phần chia sẻ và hướng dẫn. Journey: danh sách bốn bước chọn tài liệu, nhập thông tin, kiểm tra, công khai sau duyệt. FAQ dùng RibbonTabs theo cấu trúc tab trong đoạn HTML người dùng cung cấp từ https://mshoajunior.edu.vn/: câu hỏi dạng mũi tên so le ở trái, câu trả lời ở phải; React quản lý trạng thái, không phụ thuộc Bootstrap. Phím lên/xuống, Home/End chọn câu hỏi; Tab chuyển sang nội dung. Màn nhỏ xếp câu hỏi phía trên nội dung. Form có label gắn input, gợi ý định dạng hỗ trợ/10 MB, tên file, checkbox xác nhận, nút gửi, status/alert. Tất cả điều khiển có focus rõ và không yêu cầu hover; hỗ trợ giảm chuyển động.

## Pre-flight và bàn giao
Đã đối chiếu nhận diện và các bước thực tế với `Contribute.jsx` và `MyContributions.jsx`. Cần kiểm tra tương phản và giao diện chạy thực tế khi triển khai; không khẳng định đã đo khi chưa đo. Không dùng số liệu giả, nội dung công khai ngay, gradient chữ, ba card tính năng lặp hoặc trang trí chuyển động vô nghĩa. Nhóm form tối đa bốn trường. Kỹ sư React/Vite: dùng hệ thống CSS sẵn có, triển khai đúng bố cục và trạng thái trên; giữ API và kiểm tra lint/build, giao diện desktop/mobile và lỗi gửi.
