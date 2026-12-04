# Xuất bản tài liệu qua Supabase Dashboard

LearnSpace dùng bảng `categories`, `document` và bucket riêng tư `documents`. Khách xem danh mục tài liệu đã xuất bản; tài khoản đăng nhập mới có thể yêu cầu đường dẫn đọc/tải ngắn hạn. Các đường dẫn này có hiệu lực tối đa 5 phút và có thể tiếp tục hoạt động đến khi hết hạn sau khi một tài liệu bị gỡ.

## Thêm tài liệu

1. Chuẩn bị file có quyền chia sẻ, tác giả, nguồn và điều kiện sử dụng. Trong Storage, tải file vào bucket `documents`; ghi lại chính xác đường dẫn tương đối trong bucket, ví dụ `react/react-co-ban.pdf`.
2. Trong Table Editor → `categories`, chọn chủ đề có sẵn hoặc tạo chủ đề mới với tên, slug duy nhất và mô tả.
3. Trong bảng `document`, thêm dòng với `category_id`, `title`, `slug` duy nhất, `description`, `file_path` (đúng đường dẫn đã tải), `file_type` (ví dụ `pdf`) và `thumbnail_url` nếu có. Điền `author`, `source`, `usage_note` và `updated_at` khi có thông tin.
4. Giữ `is_published = false` trong lúc chuẩn bị. Kiểm tra file, metadata và quyền sử dụng; chuyển `is_published` sang `true` để xuất bản. Tài liệu nháp không xuất hiện trong thư viện hoặc Data API công khai.
5. Kiểm tra từ website: khách thấy card trong thư viện; sau khi đăng nhập có thể mở chi tiết, xem PDF và tải file. Kiểm tra cả liên kết mở riêng nếu trình xem nhúng không hoạt động.

File cần được tải lên bằng Supabase Dashboard hoặc Storage API; không chèn trực tiếp metadata vào `storage.objects`. Để gỡ tài liệu, chuyển `is_published` sang `false`. File vẫn nằm trong bucket, có thể quản lý trong Dashboard. Khi sửa nội dung, cập nhật `updated_at` theo thời điểm sửa.

## Dữ liệu cũ

Các bản ghi cũ vẫn được giữ ở trạng thái xuất bản để không thay đổi danh mục hiện có. Khi triển khai Phase 2, bucket `documents` chưa có file; các đường dẫn cũ là metadata, vì vậy trang chi tiết báo file chưa sẵn sàng. Bạn cần cung cấp file thực sự có quyền chia sẻ và tải vào đúng đường dẫn, hoặc cập nhật `file_path` tương ứng. Không tự động xuất bản các file trong `docs/` hoặc file nhận từ biểu mẫu cộng đồng cũ.

Các file từng được lưu bởi API cộng đồng cũ vẫn ở máy chủ Node cũ. Nếu cần giữ, sao lưu và kiểm tra nội dung, nguồn, quyền chia sẻ và thông tin cá nhân trước khi quyết định chuyển thủ công.

## Duyệt đóng góp cộng đồng

- Thành viên đăng nhập vào `/contribute`, gửi PDF, DOCX, PPTX, XLSX, MD, TXT, CSV tối đa 10 MB/file kèm tác giả, nguồn, điều kiện sử dụng và xác nhận quyền chia sẻ. Trang `/my-contributions` hiển thị trạng thái và phản hồi; mục chưa tải xong có thể được gửi lại tại đây.
- Quản trị viên đăng nhập vào `/moderation`. Tải file bằng liên kết ngắn hạn, kiểm tra nguồn và quyền chia sẻ, quét mã độc bằng công cụ tin cậy, sau đó xác nhận và duyệt hoặc nhập lý do từ chối. File chưa được quét mã độc tự động và thông tin MIME có thể bị giả mạo.
- Duyệt sẽ tạo tài liệu công khai trong bảng `document`, với `storage_bucket = contributions`; file vẫn nằm trong bucket riêng tư `contributions`. Sau khi tài liệu được xuất bản, người dùng đăng nhập có thể mở file theo chính sách Storage. Link có chữ ký đã cấp vẫn còn hiệu lực tới khi hết hạn.
- Tại mục báo cáo, quản trị viên có thể đánh dấu đã xem hoặc ẩn tài liệu. Khi ẩn, metadata và file không còn được cung cấp cho người học khác; người đóng góp vẫn có thể truy cập file của chính mình.
- File bị từ chối và bản tải dở vẫn lưu trong bucket riêng. Kiểm tra định kỳ và xóa file không cần giữ bằng Dashboard hoặc Storage API theo chính sách lưu trữ; không xóa trực tiếp từ `storage.objects`. Chưa có hạn mức chống spam theo tài khoản.
- Quyền quản trị dựa trên `learnspace_role: admin` trong `app_metadata` do quản trị viên hệ thống thiết lập, không dùng thông tin hồ sơ người dùng tự sửa. Sau khi được cấp quyền, người dùng cần đăng xuất và đăng nhập lại để nhận phiên mới.

## Triển khai hỗ trợ nhiều định dạng

1. Sao lưu và áp dụng migration `supabase/migrations/20261203094856_contribution_file_formats.sql` sau các migration hiện có, trước khi phát hành frontend mới. Migration bổ sung `contributions.file_type`, giữ mặc định PDF cho dữ liệu cũ, đồng bộ đường dẫn, danh sách MIME của bucket và định dạng tài liệu được duyệt.
2. Chạy `supabase/tests/community_contributions.sql` và `supabase/tests/contribution_file_formats.sql` bằng vai trò quản trị trên môi trường thử có ít nhất hai tài khoản và một chủ đề. Các fixture tự hoàn tác; việc chèn `storage.objects` trong SQL test chỉ mô phỏng metadata, không tải file thật.
3. Thử tải file thật thuộc cả bảy định dạng qua website, gửi lại lượt tải dở, duyệt và tải xuống bằng tài khoản khác. Kiểm tra file trên 10 MB và định dạng ngoài danh sách bị từ chối. PDF có xem trước; các định dạng khác tải về để mở bằng ứng dụng phù hợp.

File MD, TXT và CSV cần mã hóa UTF-8. Trình duyệt kiểm tra chữ ký PDF, cấu trúc gói Office cơ bản và văn bản UTF-8; từ chối Office chứa macro hoặc đối tượng nhúng được nhận diện. Đây không phải quét mã độc và có thể bị bỏ qua bằng API trực tiếp; quản trị viên vẫn cần kiểm tra và quét file trước khi duyệt. Bucket giới hạn MIME và dung lượng, database giới hạn định dạng và đường dẫn.

## Kiểm tra cấu hình

- Để gửi email đăng ký qua Resend, xác minh domain gửi trong Resend và cấu hình Custom SMTP của Supabase Auth bằng thông tin SMTP của Resend. Bật xác nhận email trong cấu hình đăng nhập email. Không đưa khóa Resend vào mã frontend hoặc Git. Xem [hướng dẫn SMTP của Supabase](https://supabase.com/docs/guides/auth/auth-smtp).
- Đặt Site URL của Supabase Auth thành URL chính thức của website và cài nội dung `supabase/templates/confirm-signup.html` vào mẫu Confirm signup trên Dashboard. Trang đích `/auth/confirm` cố định theo Site URL; token trong liên kết là riêng cho từng yêu cầu và có thời hạn. Kiểm tra đăng ký, nhận email, xác nhận và đăng nhập bằng tài khoản thử thực tế sau khi cấu hình.
- Cấu hình Supabase Auth cho phép URL `/auth/reset-password` trên từng origin trong Authentication → URL Configuration; kiểm tra mẫu email và luồng khôi phục bằng tài khoản thử.
- Chỉ dùng publishable key trên frontend; không đưa mật khẩu database hoặc service role key vào frontend hay Git.
- Với SQL test, chạy `supabase/tests/library_phase2.sql` trên môi trường phù hợp; các bản ghi kiểm thử được hoàn tác. Kiểm tra `supabase migration list` và `supabase db advisors` sau khi áp dụng migration.
- Đường dẫn có chữ ký là bí mật tạm thời: không lưu công khai trong metadata hay chia sẻ ngoài người dùng được phép.

Xem thêm [quyền truy cập Storage](https://supabase.com/docs/guides/storage/security/access-control) và [Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security).
