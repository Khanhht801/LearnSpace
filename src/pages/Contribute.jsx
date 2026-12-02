import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { UploadCloud, Pencil, ShieldCheck, Users, FileText, Type, Layers, BookOpen, Sprout, Award, BarChart3, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { LibraryBoundary } from '../hooks/LibraryProvider.jsx';
import { useLibrary } from '../hooks/useLibrary.js';
import { createContribution } from '../lib/contributions.js';
import Footer from '../components/Footer.jsx';
import './community.css';
import './contribute.css';

const contributionSteps = [
  { icon: UploadCloud, title: 'Tải file lên', text: 'Chọn file PDF từ thiết bị của bạn.' },
  { icon: Pencil, title: 'Điền thông tin tài liệu', text: 'Thêm tiêu đề, chủ đề, mô tả và quyền sử dụng.' },
  { icon: ShieldCheck, title: 'LearnSpace kiểm duyệt', text: 'Quản trị viên kiểm tra nội dung và quyền chia sẻ.' },
  { icon: Users, title: 'Chia sẻ với cộng đồng', text: 'Tài liệu được duyệt xuất hiện trong thư viện.' },
];
const preparation = [
  { icon: FileText, title: 'File PDF rõ ràng', text: 'File đầy đủ, dễ đọc và không quá 10 MB.' },
  { icon: Type, title: 'Tên tài liệu', text: 'Đặt tên ngắn gọn, thể hiện đúng nội dung.' },
  { icon: Layers, title: 'Chủ đề phù hợp', text: 'Chọn chủ đề để người học dễ tìm tài liệu.' },
  { icon: BookOpen, title: 'Mô tả ngắn', text: 'Giới thiệu nội dung và người học phù hợp.' },
  { icon: ShieldCheck, title: 'Nguồn và quyền sử dụng', text: 'Ghi rõ tác giả, nguồn và điều kiện chia sẻ.' },
];
const benefits = [
  { icon: Sprout, title: 'Lan tỏa kiến thức', text: 'Chia sẻ điều hữu ích với nhiều người học hơn.' },
  { icon: Users, title: 'Hỗ trợ cộng đồng', text: 'Cùng xây dựng thư viện tài liệu học tập.' },
  { icon: Award, title: 'Ghi nhận đóng góp', text: 'Theo dõi tài liệu bạn đã gửi trong tài khoản.' },
  { icon: BarChart3, title: 'Mở rộng cơ hội học', text: 'Giúp người học tìm thêm nguồn kiến thức.' },
];
const criteria = ['Nội dung hữu ích, rõ ràng và phù hợp để học tập.', 'Tài liệu đầy đủ, dễ đọc và đúng chủ đề.', 'Ghi rõ tác giả, nguồn và quyền sử dụng.', 'Không chứa nội dung không phù hợp hoặc thông tin riêng tư.', 'File PDF hợp lệ và không vượt quá 10 MB.'];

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
        <div className="contribute-hero-copy"><p className="eyebrow"><UploadCloud size={21} aria-hidden="true" /> ĐÓNG GÓP TÀI LIỆU</p><h1 id="contribute-title">Chia sẻ tri thức<br />Cùng xây dựng<br />kho tài liệu học tập<br /><span>cộng đồng</span></h1><p>Đóng góp tài liệu giúp lan tỏa tri thức, hỗ trợ cộng đồng học tập cùng khám phá và tiến bộ mỗi ngày.</p><div className="contribute-hero-actions"><a className="button-link" href="#gui-tai-lieu"><UploadCloud size={20} aria-hidden="true" /> Gửi tài liệu ngay <span aria-hidden="true">→</span></a><a className="contribute-outline-link" href="#huong-dan"><BookOpen size={20} aria-hidden="true" /> Xem hướng dẫn</a></div><ul className="contribute-hero-highlights" aria-label="Thông tin đóng góp"><li><FileText aria-hidden="true" /><span><strong>PDF</strong> Tài liệu học tập</span></li><li><ShieldCheck aria-hidden="true" /><span><strong>Kiểm duyệt</strong> Trước khi chia sẻ</span></li><li><Users aria-hidden="true" /><span><strong>Cộng đồng</strong> Cùng học hỏi</span></li></ul></div>
      </div>
    </section>
    <section className="contribute-journey" id="huong-dan" aria-labelledby="journey-share-title"><div className="contribute-inner">
      <div className="contribute-section-heading"><p className="eyebrow">QUY TRÌNH CHIA SẺ TÀI LIỆU</p><h2 id="journey-share-title">Đóng góp như thế nào?</h2><p>Bốn bước đơn giản đưa tài liệu của bạn đến với cộng đồng.</p></div>
      <ol className="contribute-journey-list">{contributionSteps.map(({ icon: Icon, title, text }, index) => <li key={title}><span className="contribute-icon"><Icon aria-hidden="true" /></span><div><span className="contribute-step-label">Bước {index + 1}</span><h3>{title}</h3><p>{text}</p></div></li>)}</ol>
    </div></section>
    <section className="contribute-preparation" aria-labelledby="preparation-title"><div className="contribute-inner">
      <div className="contribute-section-heading"><p className="eyebrow">THÔNG TIN CẦN CÓ KHI GỬI TÀI LIỆU</p><h2 id="preparation-title">Bạn cần chuẩn bị gì?</h2><p>Chuẩn bị những thông tin sau để tài liệu dễ được xem xét và tìm thấy.</p></div>
      <ul className="contribute-preparation-list">{preparation.map(({ icon: Icon, title, text }) => <li key={title}><span className="contribute-icon"><Icon aria-hidden="true" /></span><h3>{title}</h3><p>{text}</p></li>)}</ul>
    </div></section>
    <section className="contribute-criteria" aria-labelledby="criteria-title"><div className="contribute-inner contribute-criteria-layout">
      <img src="/mascot.png" alt="" width="1254" height="1254" loading="lazy" /><div><p className="eyebrow">TIÊU CHÍ KIỂM DUYỆT</p><h2 id="criteria-title">Tiêu chí tài liệu được duyệt</h2><ul>{criteria.map((item) => <li key={item}><CheckCircle2 aria-hidden="true" />{item}</li>)}</ul></div>
    </div></section>
    <section className="contribute-benefits" aria-labelledby="benefits-title"><div className="contribute-inner">
      <div className="contribute-benefits-copy"><div className="contribute-benefits-heading"><p className="eyebrow">GIÁ TRỊ BẠN NHẬN ĐƯỢC</p><h2 id="benefits-title">Đóng góp hôm nay<br />Nhận lại nhiều giá trị thiết thực</h2></div>
      <ul className="contribute-benefits-list">{benefits.map(({ icon: Icon, title, text }) => <li key={title}><span className="contribute-icon"><Icon aria-hidden="true" /></span><div><h3>{title}</h3><p>{text}</p></div></li>)}</ul></div>
      <div className="contribute-benefits-action"><a className="button-link" href="#gui-tai-lieu"><UploadCloud size={20} aria-hidden="true" /> Gửi tài liệu ngay <span aria-hidden="true">→</span></a></div>
    </div></section>
    <section className="contribute-workspace" id="gui-tai-lieu" aria-labelledby="contribute-form-title"><div className="contribute-inner">
      <div className="contribute-workspace-heading"><div><p className="eyebrow">CÙNG LEARNSPACE HỌC HỎI</p><h2 id="contribute-form-title">Sẵn sàng chia sẻ?<br /><span>Gửi tài liệu của bạn ngay!</span></h2><p>Đóng góp tài liệu để cùng LearnSpace xây dựng cộng đồng học tập hữu ích.</p></div><div className="contribute-cta"><UploadCloud size={32} aria-hidden="true" /><p>Chia sẻ file PDF tối đa 10 MB</p>
        {authLoading ? <p role="status">Đang kiểm tra phiên đăng nhập…</p> : authError ? <p role="alert">Không thể kiểm tra phiên đăng nhập. Vui lòng tải lại trang và thử lại.</p> : session ? <button type="button" aria-expanded={formOpen} aria-controls="contribution-form" onClick={() => setOpened(true)} disabled={formOpen}>Chia sẻ tài liệu <span aria-hidden="true">→</span></button> : <Link className="button-link" to="/auth/login" state={{ from: '/contribute?share=1#gui-tai-lieu' }}>Chia sẻ tài liệu <span aria-hidden="true">→</span></Link>}
      </div><img src="/mascot.png" alt="" width="1254" height="1254" loading="lazy" /></div>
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
    <section className="contribute-after" aria-labelledby="contribute-after-title"><div className="contribute-inner"><div className="contribute-section-heading"><p className="eyebrow">CÂU HỎI THƯỜNG GẶP</p><h2 id="contribute-after-title">Giải đáp thắc mắc về đóng góp</h2></div><div className="contribute-faq"><details><summary>Tài liệu được duyệt khi nào?</summary><p>Quản trị viên sẽ kiểm tra trước khi tài liệu xuất hiện trong thư viện. Bạn có thể xem trạng thái trong tài khoản.</p></details><details><summary>Tôi có thể gửi những loại tài liệu nào?</summary><p>Hiện tại LearnSpace nhận file PDF tối đa 10 MB.</p></details><details><summary>Nếu gửi file chưa hoàn tất thì sao?</summary><p>Vào <Link to="/my-contributions">Tài liệu đã gửi</Link> để kiểm tra và thử hoàn tất lại lượt gửi.</p></details><details><summary>Tôi có cần là tác giả tài liệu không?</summary><p>Bạn có thể gửi tài liệu của mình hoặc tài liệu bạn có quyền chia sẻ; hãy ghi rõ tác giả, nguồn và điều kiện sử dụng.</p></details><details><summary>Làm sao theo dõi trạng thái đóng góp?</summary><p>Mở <Link to="/my-contributions">Tài liệu đã gửi</Link> để xem trạng thái và phản hồi.</p></details></div></div></section>
    <Footer topId="contribute-top" />
  </div>;
}
