import { Star } from 'lucide-react';

const RatingStars = ({ rating = 0, reviewCount = 0, showStars = false }) => {
  const rounded = Math.round(rating);

  return (
    <div className="rating-row">
      <span className="rating-pill">
        {Number(rating).toFixed(1)} <Star size={11} fill="currentColor" />
      </span>
      {showStars && (
        <span style={{ display: 'inline-flex', gap: '2px', color: '#f59e0b' }}>
          {[1, 2, 3, 4, 5].map((i) => (
            <Star
              key={i}
              size={14}
              fill={i <= rounded ? '#f59e0b' : 'none'}
              color={i <= rounded ? '#f59e0b' : '#cbd5e1'}
            />
          ))}
        </span>
      )}
      {reviewCount > 0 && (
        <span className="rating-count">({reviewCount.toLocaleString()})</span>
      )}
    </div>
  );
};

export default RatingStars;
