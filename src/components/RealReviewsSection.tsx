import type { RealReviewItem } from '@/lib/realReviews';

interface RealReviewsSectionProps {
  title?: string;
  city?: string;
  eyebrow?: string;
  reviews: RealReviewItem[];
}

export default function RealReviewsSection({
  title,
  city,
  eyebrow = 'Client Experiences',
  reviews,
}: RealReviewsSectionProps) {
  const defaultTitle = city
    ? `What Our ${city} Clients Say`
    : 'What Our Clients Say';
  const headingText = title || defaultTitle;
  if (!reviews.length) return null;

  return (
    <div className="real-rev-wrap">
      <p className="real-rev-eyebrow">{eyebrow}</p>
      <h2 className="real-rev-heading">{headingText}</h2>

      <div className="real-rev-grid">
        {reviews.map((rev) => {
          const stars = Math.min(5, Math.max(1, Math.round(rev.rating || 5)));
          return (
            <div key={rev.id} className="real-rev-card">
              <div>
                <div className="real-rev-top">
                  <span className="real-rev-stars" role="img" aria-label={`${stars} out of 5 stars`}>
                    {'★'.repeat(stars)}
                  </span>
                  <span className="real-rev-badge">✓ {rev.source}</span>
                </div>

                <p className="real-rev-quote">&ldquo;{rev.quote}&rdquo;</p>
              </div>

              <div className="real-rev-footer">
                <span className="real-rev-author">{rev.author}</span>
                <span className="real-rev-service">{rev.serviceTag}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="real-rev-cta-row">
        <a href="/reviews" className="real-rev-cta">
          <span>Read all verified 5-star client reviews →</span>
        </a>
      </div>
    </div>
  );
}
