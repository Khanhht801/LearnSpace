import GalleryTopicCard from './ui/gallery-topic-card.jsx';

export default function TopicCard({ topic }) {
  return <GalleryTopicCard title={topic.title} summary={topic.description} url={`/topics/${topic.id}`} image={topic.coverImage} />;
}
