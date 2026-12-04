import { Link } from 'react-router-dom';
import RibbonTabs from './ui/ribbon-tabs.jsx';
import { CONTRIBUTION_FORMAT_LABEL } from '../lib/contributionValidation.js';

const items = [
  { id: 'criteria', title: 'Tiêu chí kiểm duyệt là gì?', content: <ul>
    <li>Nội dung hữu ích, rõ ràng và phù hợp để học tập.</li>
    <li>Tài liệu đầy đủ, dễ đọc và đúng chủ đề.</li>
    <li>Ghi rõ tác giả, nguồn và quyền sử dụng.</li>
    <li>Không chứa nội dung không phù hợp hoặc thông tin riêng tư.</li>
    <li>File thuộc các định dạng {CONTRIBUTION_FORMAT_LABEL}, hợp lệ và không vượt quá 10 MB.</li>
  </ul> },
  { id: 'review', title: 'Tài liệu được duyệt khi nào?', content: <p>Quản trị viên sẽ kiểm tra trước khi tài liệu xuất hiện trong thư viện. Bạn có thể xem trạng thái trong tài khoản.</p> },
  { id: 'files', title: 'Tôi có thể gửi những loại tài liệu nào?', content: <p>LearnSpace nhận {CONTRIBUTION_FORMAT_LABEL}, tối đa 10 MB/file. File văn bản cần dùng UTF-8; file Office không chứa macro hoặc đối tượng nhúng.</p> },
  { id: 'retry', title: 'Nếu gửi file chưa hoàn tất thì sao?', content: <p>Vào <Link to="/my-contributions">Tài liệu đã gửi</Link> để kiểm tra và thử hoàn tất lại lượt gửi.</p> },
  { id: 'author', title: 'Tôi có cần là tác giả tài liệu không?', content: <p>Bạn có thể gửi tài liệu của mình hoặc tài liệu bạn có quyền chia sẻ; hãy ghi rõ tác giả, nguồn và điều kiện sử dụng.</p> },
  { id: 'status', title: 'Làm sao theo dõi trạng thái đóng góp?', content: <p>Mở <Link to="/my-contributions">Tài liệu đã gửi</Link> để xem trạng thái và phản hồi.</p> },
];

export default function ContributionFaq() {
  return <section className="contribute-after" aria-labelledby="contribute-after-title">
    <div className="contribute-inner">
      <div className="contribute-section-heading">
        <p className="eyebrow">CÂU HỎI THƯỜNG GẶP</p>
        <h2 id="contribute-after-title">Giải đáp thắc mắc về đóng góp</h2>
      </div>
      <RibbonTabs items={items} label="Câu hỏi về đóng góp tài liệu" />
    </div>
  </section>;
}
