import { LibraryBoundary } from '../hooks/LibraryProvider.jsx';
import { useLibrary } from '../hooks/useLibrary.js';
import { Link } from 'react-router-dom';
import TopicCard from './TopicCard.jsx';

export default function Topics() {
  const { courses, topics } = useLibrary();
  const availableTopics = topics.map((topic) => ({ ...topic, count: courses.filter((course) => topic.courseIds.includes(course.id)).length })).filter((topic) => topic.count > 0);

  return (
    <section className="topics-section" id="chu-de" aria-labelledby="topics-title">
      <div className="topics-inner">
        <div className="topics-heading">
          <div><p className="eyebrow">KHÁM PHÁ THEO CHỦ ĐỀ</p><h2 id="topics-title">Một chủ đề mới, một cánh cửa mở.</h2><p>Từ những môn học quen thuộc đến kỹ năng học tập, tìm hướng khám phá phù hợp với bạn.</p></div>
          <Link className="topics-all" to="/topics">Xem tất cả chủ đề <span aria-hidden="true">↗</span></Link>
        </div>
        <LibraryBoundary>
          {availableTopics.length > 0 ? <div className="topics-grid">
            {availableTopics.map((topic) => (
              <TopicCard topic={topic} key={topic.id} />
            ))}
          </div> : <p className="topics-empty">Các chủ đề đang được chuẩn bị. Bạn có thể quay lại sau để khám phá nội dung mới.</p>}
        </LibraryBoundary>
      </div>
    </section>
  );
}
