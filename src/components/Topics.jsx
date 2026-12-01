import { LibraryBoundary } from '../hooks/LibraryProvider.jsx';
import { useLibrary } from '../hooks/useLibrary.js';
import { Link } from 'react-router-dom';
import GalleryTopicCard from './ui/gallery-topic-card.jsx';

export default function Topics() {
  const { courses, topics } = useLibrary();
  const availableTopics = topics.map((topic) => ({ ...topic, count: courses.filter((course) => topic.courseIds.includes(course.id)).length })).filter((topic) => topic.count > 0);

  return (
    <section className="topics-section" id="chu-de" aria-labelledby="topics-title">
      <div className="topics-inner">
        <div className="topics-heading">
          <div><p className="eyebrow">KHÁM PHÁ THEO CHỦ ĐỀ</p><h2 id="topics-title">Bạn muốn học điều gì hôm nay?</h2><p>Chọn một điều bạn quan tâm. Bắt đầu từ đó, đi xa hơn mỗi ngày.</p></div>
          <Link className="topics-all" to="/topics">Xem tất cả chủ đề <span aria-hidden="true">↗</span></Link>
        </div>
        <LibraryBoundary>
          {availableTopics.length > 0 ? <div className="topics-grid">
            {availableTopics.map((topic) => (
              <GalleryTopicCard key={topic.id} title={topic.title} summary={topic.description} url={`/topics/${topic.id}`} image={topic.coverImage} />
            ))}
          </div> : <p className="topics-empty">Các chủ đề đang được chuẩn bị. Bạn có thể quay lại sau để khám phá nội dung mới.</p>}
        </LibraryBoundary>
      </div>
    </section>
  );
}
