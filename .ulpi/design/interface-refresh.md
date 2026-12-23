# Nâng cấp toàn bộ giao diện LearnSpace

## Design Read
Một thư viện học tập tươi sáng có gà vàng làm bạn đồng hành; nhường sự chú ý cho tài liệu và bước tiếp theo của người học. Bám `DESIGN.md`, hướng playful / toy đã khóa. Không thay thương hiệu hay chức năng backend. Khác mẫu thư viện phổ thông ở mascot và chất liệu sổ học tập hiện có; không thêm gradient tím, glassmorphism, số liệu giả hoặc thẻ tính năng lặp lại.

## Phạm vi và phát hiện
Rà soát tất cả route và component công khai, auth, đóng góp, chi tiết, trạng thái rỗng và lỗi. Các vấn đề đã thấy trong source: sáu mục menu thường trực cộng mục đã lưu; trang chủ dài và lặp ý; h1 desktop chỉ 40px; nhiều vùng hồng đỏ cạnh tranh; gallery giấu mô tả sau hover; About hứa cấp độ/thời lượng nhưng thư viện là tài liệu, có link cứng /courses/1; nội dung liên hệ chờ cập nhật không giúp người học hành động. Giữ các thay đổi mascot 3D có sẵn và kiểm tra riêng.

## Luồng và trạng thái
- Khách: trang chủ → tìm từ khóa (q trên URL) hoặc chọn chủ đề → thư viện → xem tài liệu → đăng nhập nếu cần; giữ return URL hiện có. Không đổi API.
- Tài khoản: tài liệu → lưu/bỏ lưu → toast hiện có → danh sách Đã lưu. Loading/error không thay bằng dữ liệu giả; có thử lại và giải thích khi chưa có dữ liệu.
- Đóng góp: lời mời → /contribute → đăng nhập → form hiện có → xét duyệt → tài liệu đã gửi. Giữ validation, quyền và giới hạn file.
- URL tìm kiếm/lọc giữ được qua refresh; back hoạt động. Offline/lỗi dữ liệu: giữ LibraryBoundary và retry, không che cảnh báo bởi trang trí.
- Không có kết quả: giải thích + xóa bộ lọc. Chưa lưu: một CTA dẫn thư viện hoặc đăng nhập. 404: thông báo rõ, CTA về thư viện và link trang chủ.
- Auth giữ loading/success/error hiện có; không submit hay tạo tài khoản trong kiểm thử giao diện.

## Thành phần và triển khai
- Header: tối đa năm mục chính, Thư viện ở vị trí ưu tiên. Link Đã lưu riêng có tên truy cập. Giữ account dropdown, admin và signout. Mobile menu và account không tràn ở 320px. Có skip link tới main.
- Home: hero chữ rõ, mô tả cụ thể tài liệu lập trình, quick links gọn. Bổ sung hàng lối tắt “Tìm tài liệu / Khám phá chủ đề / Tài liệu đã lưu” với Link thực, icon Lucide. Đưa chủ đề/thư viện lên trước phần giải thích để giảm cuộn đến nội dung. Gộp ý lặp, bỏ MessageSection khỏi trang chủ nếu nội dung đã có ở About. Giữ mascot 3D trigger, tìm kiếm và mọi id được liên kết.
- Introduction/Journey: giải thích lợi ích cụ thể, đúng tính năng; bố cục thoáng, có dòng phân cách thay thẻ nổi lặp lại. Chỉ dùng số bước ở luồng thực sự tuần tự.
- Gallery: mô tả và CTA thấy được cả desktop/touch; hover chỉ nhấn ảnh/mũi tên, không thay chiều cao ảnh gây nhảy. 3 slide desktop, 2 tablet, khoảng 85% một slide mobile. Nút 44px, disabled rõ; bàn phím focus tự cuộn; role region và tên riêng; tôn trọng reduced motion. Giữ props heading/description/items và Embla.
- Thư viện: đầu trang gọn, search có nhãn, filter dễ quét; card ảnh tỷ lệ ổn định, title/mô tả rõ, action nhất quán. Giữ phân trang, URL params, saved state, loading/error/empty. Nội dung chỉ mô tả thông tin thật đang có.
- About: bỏ hứa cấp độ/thời lượng, thay bằng mô tả/chủ đề/định dạng; bỏ link ID cứng. Các vùng truyện/giá trị gọn và dễ đọc. Không tạo danh tính người xây dựng.
- Contribute/auth/detail: áp dụng typography, control, spacing chung; không đổi logic xác thực/upload. Link đóng góp luôn /contribute. Góp ý khi chưa cấu hình email: có bước thay thế hữu ích (khám phá/chia sẻ tài liệu) nhưng không gọi đó là gửi góp ý.
- Footer: liên kết rõ; CTA “Gửi tài liệu”; năm hiện tại; nút về đầu trang đúng trên từng route.
- Trạng thái toàn cục: fallback có spacing và role status; focus rõ; disabled cursor nhất quán; text dài wrap; main min-width:0. Không dùng overflow-x:hidden để che lỗi bố cục.

## Accessibility và responsive
320, 390, 768, 1280, 1440px; không horizontal overflow. Mục tiêu chạm >=44px; body >=16px; nhãn phụ >=14px khi đọc thường. Tab theo thứ tự tự nhiên; Enter để mở link, Space/Enter cho button, Escape đóng menu/modal, focus trả về trigger. Không giấu thông tin bắt buộc sau hover. Mô tả ảnh trang trí alt rỗng, ảnh có nội dung alt ngắn; search có label. Form giữ label/error associations. Reduced motion bỏ hiệu ứng lặp/transform, không giấu nội dung khi JS lỗi. Không tuyên bố chứng nhận WCAG từ kiểm tra tự động.

## Pre-flight thiết kế và bàn giao
Đã kiểm tra bản spec: cùng màu/font/radius hiện có; signature mascot; ba họ bố cục (hero, hàng tác vụ/phân cách, catalog); không số liệu giả; menu rút còn năm mục; một CTA chính; mỗi flow có loading/empty/error và recovery. Điểm tự đánh giá spec (0–4): cá tính 3, phân cấp 3, nhất quán 3, tiếp cận 3, trạng thái 3, nội dung 3, tiết chế 3, chuyển động 3 = 24/32. Thay đổi từ audit: đưa nội dung lên trước phần giới thiệu để người học tới tài liệu nhanh hơn; để mô tả gallery luôn hiện nhằm hỗ trợ touch và bàn phím. Kiểm tra render và hồi quy vẫn là điều kiện nghiệm thu, chưa được coi đã đạt chỉ từ spec.

## Đối chiếu dữ liệu thực tế
Browser audit thấy chủ đề Toán học, Ngữ văn, Tiếng Anh, Tin học và Kỹ năng học tập. Vì vậy mô tả hero, gợi ý tìm kiếm, ví dụ và bài thực hành cần dùng nội dung học tập đa môn; bỏ định vị chỉ dành cho lập trình. Không tự thêm chủ đề hoặc số lượng vào cơ sở dữ liệu. Dữ liệu được render từ API hiện tại.

Target: delegated engineering agent `react-vite-tailwind-engineer` (React/Vite/CSS hiện có, không cần Tailwind hay cài design system). Implement exactly this spec. Theme the existing bespoke components with our locked tokens; do NOT redesign or re-implement their behavior. Engineering agent chịu trách nhiệm toàn bộ production UI, primary agent kiểm tra và commit. Không sửa file mascot có sẵn hoặc Supabase/auth backend. Không tự commit để primary agent review toàn bộ.

Acceptance: build và lint đạt; test hiện có đạt; browser kiểm tra route/viewport và tìm kiếm/menu/gallery; không đổi các luồng backend; báo rõ phần không thể xác minh bằng phiên đăng nhập thật. Ghi audit và kết quả thực tế vào tài liệu này khi xong.

## Kết quả nghiệm thu thực tế

- `npm run lint`: đạt, không cảnh báo lint. `npm run build`: đạt; vẫn có cảnh báo bundle renderer 3D lớn hơn 500 kB như trước đợt nâng cấp.
- `node --test src/lib/auth.test.js src/lib/contributionValidation.test.js src/lib/savedDocuments.test.js src/components/mascotModel.test.js src/components/mascotRender.test.js`: 29/29 đạt.
- Playwright headless kiểm tra 36 tổ hợp: trang chủ, thư viện, chủ đề, giới thiệu, đóng góp, đăng nhập, đăng ký, quên mật khẩu, 404 ở 320/390/768/1440px. Không tràn ngang, không trùng ID, mỗi trang một h1, không ảnh tải lỗi hoặc lỗi JavaScript. Ảnh lazy chưa tải không được tính là ảnh hỏng.
- Đã kiểm tra tìm kiếm “Toán”, trạng thái không có kết quả, xóa bộ lọc; menu mobile mở/đóng Escape; gallery next/previous và mở chủ đề bằng bàn phím; skip link chuyển focus đến main; reduced motion; giả lập lỗi tải thư viện rồi thử lại thành công.
- Khách truy cập /saved, /courses/1, /my-contributions, /moderation được đưa đến đăng nhập; reset password không có phiên hiển thị trạng thái liên kết hết hạn. Không đăng ký tài khoản, gửi email, upload hoặc ghi dữ liệu thật trong kiểm thử.
- Modal mascot đã được kiểm tra mở/đóng bằng Escape và trả focus về trigger, không lỗi JavaScript. Thay đổi mascot có sẵn được giữ và commit thành nhóm riêng, không phải thiết kế lại từ đợt UI này.
- Đã xem screenshot desktop/mobile và sửa sau render: rút ngắn hero; giảm eyebrow; giữ gutter đúng một cấp; để thẻ gallery giãn theo tiêu đề dài, không cắt CTA; giảm logo ở màn hình nhỏ.
- Chưa xác minh luồng đã đăng nhập, upload thật và màn hình quản trị với tài khoản có quyền. Kiểm tra tự động không thay thế thử nghiệm với người dùng hoặc chứng nhận accessibility.

Triển khai dùng stylesheet `src/interface-refresh.css`, component `HomeShortcuts`, gallery CSS hiện có và các bản sửa nội dung. Không thêm dependency hay thay đổi API/database. Ảnh kiểm tra cục bộ nằm trong `.ulpi/ui-review.local/` (không đưa vào Git).

## Điều chỉnh mục chủ đề theo ảnh tham chiếu của người dùng

Riêng `#chu-de` trên trang chủ khôi phục tiêu đề “Bạn muốn học điều gì hôm nay?” và mô tả ban đầu. Thẻ dùng ảnh phủ kín với tên trên nền chuyển sắc, mở phần mô tả khi hover hoặc focus bàn phím. Thiết bị cảm ứng luôn hiện mô tả. CSS giới hạn trong `.topics-section` qua `src/components/topics-home.css`; trang danh sách chủ đề giữ cách hiển thị mô tả thường trực đã nâng cấp.
