import { Link, useLocation } from 'react-router-dom';
import { BookmarkCheck, BookmarkMinus, X } from 'lucide-react';

export default function SaveToast({ notice, onDismiss }) {
  const { pathname } = useLocation();
  if (!notice) return null;

  const isSaved = notice.action === 'saved';

  return (
    <div className="save-toast" key={notice.key} role="status" aria-live="polite">
      <span className="save-toast-icon" aria-hidden="true">
        {isSaved ? <BookmarkCheck size={20} /> : <BookmarkMinus size={20} />}
      </span>
      <div className="save-toast-body">
        <strong>{isSaved ? 'Đã lưu vào Góc học tập' : 'Đã bỏ lưu tài liệu'}</strong>
        {isSaved && pathname !== '/saved' && (
          <Link className="save-toast-link" to="/saved" onClick={onDismiss}>
            Xem đã lưu →
          </Link>
        )}
      </div>
      <button className="save-toast-close" type="button" aria-label="Đóng thông báo" onClick={onDismiss}>
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
