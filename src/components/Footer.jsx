import { Link } from 'react-router-dom';

export default function Footer({ topId = 'hero' }) {
  const email = import.meta.env.VITE_CONTRIBUTION_EMAIL?.trim();
  return (
    <footer className="landing-footer">
      <div className="landing-inner">
        <div className="footer-grid">
          <div className="footer-brand"><Link to="/" aria-label="LearnSpace — Trang chủ"><img className="footer-logo" src="/logo.png" alt="LearnSpace" width="2160" height="720" /></Link><p>Không gian chia sẻ kiến thức và tài liệu học tập. Học theo cách của bạn, tiến xa hơn mỗi ngày.</p></div>
          <nav aria-label="Điều hướng cuối trang"><h2>Khám phá</h2><Link to="/">Trang chủ</Link><Link to="/about">Giới thiệu</Link><Link to="/topics">Chủ đề</Link><Link to="/courses">Thư viện</Link><Link to="/saved">Đã lưu</Link></nav>
          <div className="footer-invitation"><h2>Cùng chia sẻ kiến thức</h2><p>Chia sẻ tài liệu hữu ích và cùng cộng đồng LearnSpace học hỏi mỗi ngày.</p><Link className="footer-cta" to="/contribute">Đóng góp tài liệu <span aria-hidden="true">↗</span></Link><Link className="footer-feedback" to="/#gop-y">Góp ý cho LearnSpace</Link>{email && <a className="footer-feedback" href={`mailto:${email}`}>{email}</a>}</div>
        </div>
        <div className="footer-bottom"><div><span>LearnSpace · Không gian chia sẻ kiến thức.</span><details className="footer-usage"><summary>Nguồn & điều kiện sử dụng</summary><p>Tôn trọng quyền tác giả. Kiểm tra nguồn và điều kiện sử dụng của từng tài liệu trước khi sao chép, chia sẻ hoặc sử dụng lại; truy cập miễn phí không có nghĩa là được tự do tái phân phối.</p></details></div><a href={`#${topId}`}>Về đầu trang ↑</a></div>
      </div>
    </footer>
  );
}
