import { Link } from 'react-router-dom';
import { BookOpen, Layers3, Bookmark, ArrowUpRight } from 'lucide-react';
const shortcuts = [
  { to: '/courses', icon: BookOpen, title: 'Tìm tài liệu', description: 'Chọn nội dung phù hợp với điều bạn muốn học.' },
  { to: '/topics', icon: Layers3, title: 'Khám phá chủ đề', description: 'Bắt đầu từ môn học hoặc một mối quan tâm.' },
  { to: '/saved', icon: Bookmark, title: 'Tiếp tục khám phá', description: 'Mở lại những tài liệu bạn đã lưu.' },
];
export default function HomeShortcuts() {
  return <nav className="home-shortcuts" aria-label="Bắt đầu khám phá LearnSpace">
    {shortcuts.map(({ to, icon: Icon, title, description }) => <Link className="home-shortcut" to={to} key={to}>
      <span className="home-shortcut-icon" aria-hidden="true"><Icon size={24} strokeWidth={1.7} /></span>
      <span className="home-shortcut-copy"><strong>{title}</strong><small>{description}</small></span>
      <ArrowUpRight className="home-shortcut-arrow" size={20} aria-hidden="true" />
    </Link>)}
  </nav>;
}
