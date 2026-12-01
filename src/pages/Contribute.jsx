import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { LibraryBoundary } from '../hooks/LibraryProvider.jsx';
import { useLibrary } from '../hooks/useLibrary.js';
import { createContribution } from '../lib/contributions.js';
import Footer from '../components/Footer.jsx';
import './community.css';
import './contribute.css';

export default function Contribute() {
  const { session, loading: authLoading, error: authError } = useAuth();
  const { search } = useLocation();
  const { topics } = useLibrary();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [fileName, setFileName] = useState('');
  const [opened, setOpened] = useState(false);
  const formOpen = opened || new URLSearchParams(search).get('share') === '1';

  async function submit(event) {
    event.preventDefault();
    if (busy || !session) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    setBusy(true); setError(''); setSent(false);
    try {
      await createContribution(session.user.id, {
        category_id: Number(data.get('category')), title: data.get('title').trim(), description: data.get('description').trim(),
        author: data.get('author').trim(), source: data.get('source').trim(), usage_note: data.get('usage').trim(),
      }, data.get('file'));
      form.reset(); setFileName(''); setSent(true);
    } catch (reason) {
      setError(reason instanceof Error && reason.message.startsWith('Tài liệu đã được tạo') ? reason.message : reason instanceof Error && (reason.message.startsWith('Chọn file') || reason.message.startsWith('File không')) ? reason.message : 'Chưa thể gửi tài liệu. Vui lòng kiểm tra thông tin và thử lại.');
    } finally { setBusy(false); }
  }

  return <div className="contribute-page" id="contribute-top">
    <section className="contribute-hero" aria-labelledby="contribute-title">
      <div className="contribute-inner contribute-hero-layout">
        <div><p className="eyebrow">CÙNG CHIA SẺ KIẾN THỨC</p><h1 id="contribute-title">Điều bạn biết có thể là <span>điều ai đó đang tìm.</span></h1><p>Một tài liệu hữu ích hôm nay có thể trở thành điểm bắt đầu cho hành trình học tập của một người khác.</p><div className="contribute-hero-actions"><a className="button-link" href="#gui-tai-lieu">Gửi điều hữu ích <span aria-hidden="true">→</span></a><Link to="/my-contributions">Xem tài liệu đã gửi <span aria-hidden="true">↗</span></Link></div></div>
        <img src="/mascot-reading.png" alt="" width="1024" height="1024" />
      </div>
    </section>
    <section className="contribute-journey" aria-labelledby="journey-share-title"><div className="contribute-inner">
      <p className="eyebrow">TỪ BẠN ĐẾN CỘNG ĐỒNG</p><h2 id="journey-share-title">Hành trình của một tài liệu</h2><p>Mỗi chia sẻ đều được chăm chút trước khi đến với người học.</p>
      <ol className="contribute-journey-list"><li><span>01</span><h3>Bạn chia sẻ</h3><p>Gửi file PDF cùng thông tin và quyền sử dụng.</p></li><li><span>02</span><h3>LearnSpace kiểm tra</h3><p>Quản trị viên xem xét tài liệu bạn gửi.</p></li><li><span>03</span><h3>Mọi người cùng học</h3><p>Tài liệu được duyệt xuất hiện trong thư viện.</p></li></ol>
    </div></section>
    <section className="contribute-workspace" id="gui-tai-lieu" aria-labelledby="contribute-form-title"><div className="contribute-inner">
      <div className="contribute-workspace-heading"><p className="eyebrow">GÓC GỬI TÀI LIỆU</p><h2 id="contribute-form-title">Sẵn sàng chia sẻ<br /><span>điều hữu ích?</span></h2><p>Chia sẻ tài liệu PDF bạn có quyền đăng tải. LearnSpace sẽ kiểm tra trước khi xuất bản.</p>
        {authLoading ? <p role="status">Đang kiểm tra phiên đăng nhập…</p> : authError ? <p role="alert">Không thể kiểm tra phiên đăng nhập. Vui lòng tải lại trang và thử lại.</p> : session ? <button type="button" aria-expanded={formOpen} aria-controls="contribution-form" onClick={() => setOpened(true)} disabled={formOpen}>Chia sẻ tài liệu <span aria-hidden="true">→</span></button> : <Link className="button-link" to="/auth/login" state={{ from: '/contribute?share=1#gui-tai-lieu' }}>Chia sẻ tài liệu <span aria-hidden="true">→</span></Link>}
      </div>
      {session && formOpen && <LibraryBoundary><form id="contribution-form" className="contribute-form" onSubmit={submit} aria-busy={busy}>
        <fieldset disabled={busy || !session || authLoading || Boolean(authError)} className="contribute-form-layout">
          <div className="contribute-upload"><div className="contribute-upload-icon" aria-hidden="true">↥</div><h3>Đặt tài liệu của bạn ở đây</h3><p>Chọn file PDF tối đa 10 MB. Hãy kiểm tra file rõ ràng, đầy đủ trước khi gửi.</p><label htmlFor="contribution-file">Chọn file PDF</label><input id="contribution-file" name="file" type="file" accept=".pdf,application/pdf" required aria-describedby="contribution-file-status" onChange={(event) => setFileName(event.target.files?.[0]?.name || '')} /><p id="contribution-file-status" className="contribute-file-name" aria-live="polite">{fileName || 'Chưa có file nào được chọn'}</p></div>
          <div className="contribute-fields"><h3>Giới thiệu tài liệu</h3><div className="contribute-field"><label htmlFor="contribution-title">Tiêu đề</label><input id="contribution-title" name="title" minLength={3} maxLength={120} required placeholder="Ví dụ: Ôn tập kiến thức Toán cơ bản" /></div>
          <div className="contribute-field"><label htmlFor="contribution-category">Chủ đề</label><select id="contribution-category" name="category" defaultValue="" required><option value="" disabled>Chọn chủ đề</option>{topics.map((topic) => <option key={topic.categoryId} value={topic.categoryId}>{topic.title}</option>)}</select></div>
          <div className="contribute-field"><label htmlFor="contribution-description">Mô tả nội dung</label><textarea id="contribution-description" name="description" minLength={20} maxLength={2000} required placeholder="Tài liệu dành cho ai và gồm những nội dung gì?" /></div>
          <h3>Tác giả và quyền sử dụng</h3><div className="contribute-field"><label htmlFor="contribution-author">Tác giả</label><input id="contribution-author" name="author" minLength={2} maxLength={100} required /></div>
          <div className="contribute-field"><label htmlFor="contribution-source">Nguồn tài liệu</label><input id="contribution-source" name="source" minLength={2} maxLength={300} required placeholder="Nguồn gốc hoặc nơi xuất bản" /></div>
          <div className="contribute-field"><label htmlFor="contribution-usage">Điều kiện sử dụng</label><input id="contribution-usage" name="usage" minLength={2} maxLength={300} required placeholder="Ví dụ: được phép chia sẻ cho mục đích học tập" /></div>
          <label className="community-consent"><input type="checkbox" required /> <span>Tôi có quyền chia sẻ tài liệu và đồng ý để tài liệu được công khai sau khi duyệt.</span></label>{session && <button type="submit">{busy ? 'Đang gửi…' : 'Gửi tài liệu để xét duyệt'} <span aria-hidden="true">→</span></button>}</div>
        </fieldset>
        {error && <p className="community-error" role="alert">{error} <Link to="/my-contributions">Tài liệu đã gửi</Link></p>}
        {sent && <p className="contribute-success" role="status">Đã gửi tài liệu để xét duyệt. <Link to="/my-contributions">Xem trạng thái</Link></p>}
      </form></LibraryBoundary>}
    </div></section>
    <section className="contribute-after" aria-labelledby="contribute-after-title"><div className="contribute-inner contribute-after-layout"><div><p className="eyebrow">LỜI NHẮN TỪ LEARNSPACE</p><h2 id="contribute-after-title">Cảm ơn bạn đã<br /><span>gửi đi một điều hay.</span></h2><p>Sau khi gửi, bạn có thể theo dõi trạng thái chờ duyệt, đã duyệt hoặc không được duyệt và xem phản hồi trong tài khoản.</p><Link className="button-link" to="/my-contributions">Theo dõi đóng góp <span aria-hidden="true">→</span></Link><div className="contribute-faq"><details><summary>Tài liệu xuất hiện trong thư viện khi nào?</summary><p>Sau khi quản trị viên kiểm tra và duyệt, tài liệu sẽ xuất hiện trong thư viện.</p></details><details><summary>Nếu gửi file chưa hoàn tất thì sao?</summary><p>Vào Tài liệu đã gửi để kiểm tra và thử hoàn tất lại lượt gửi.</p></details><details><summary>Tôi có thể gửi loại file nào?</summary><p>Hiện tại LearnSpace nhận file PDF tối đa 10 MB.</p></details></div></div><img src="/mascot-feedback.png" alt="" width="1024" height="1024" loading="lazy" /></div></section>
    <Footer topId="contribute-top" />
  </div>;
}
