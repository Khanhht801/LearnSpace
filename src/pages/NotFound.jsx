import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Home } from 'lucide-react';
export default function NotFound() {
  return <section className="not-found-page" aria-labelledby="not-found-title">
    <div className="not-found-content">
      <div className="not-found-art" aria-hidden="true"><img src="/mascot-reading.png" alt="" width="280" height="280" /><span className="not-found-code">404</span></div>
      <p className="not-found-eyebrow">Một ngã rẽ nhỏ trên hành trình học</p>
      <h1 id="not-found-title">Trang này chưa có trong thư viện.</h1>
      <p className="not-found-description">Đường dẫn có thể đã thay đổi hoặc nội dung không còn ở đây. Cùng quay lại và tìm điều bạn muốn học nhé.</p>
      <div className="not-found-actions">
        <Link className="not-found-primary" to="/courses"><BookOpen size={19} aria-hidden="true" />Khám phá tài liệu<ArrowRight size={18} aria-hidden="true" /></Link>
        <Link className="not-found-secondary" to="/"><Home size={18} aria-hidden="true" />Về trang chủ</Link>
      </div>
    </div>
    <p className="not-found-note">Mỗi lần khám phá đều là một bước tiến.</p>
  </section>;
}
