import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import './gallery-hover-carousel.css';

export default function GalleryTopicCard({ title, summary, url, image, onFocus }) {
  return (
    <Link className="gallery-card" to={url} onFocus={onFocus}>
      <img className="gallery-image" src={image} alt="" width="1200" height="550" loading="lazy" decoding="async" />
      <span className="gallery-rest-title" aria-hidden="true">{title}</span>
      <div className="gallery-caption">
        <h3>{title}</h3>
        <p>{summary}</p>
        <span className="gallery-action">Khám phá chủ đề <span className="gallery-arrow"><ArrowRight size={18} aria-hidden="true" /></span></span>
      </div>
    </Link>
  );
}
