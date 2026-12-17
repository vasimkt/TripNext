import { Link } from 'react-router-dom';
import { MapPin, Star } from 'lucide-react';

export default function DestinationCard({ destination }) {
  return (
    <Link to={`/destinations/${destination._id}`} className="dest-card-link">
      <article className="dest-card">
        <img
          src={destination.imageUrl}
          alt={`${destination.name}, ${destination.country}`}
          loading="lazy"
        />
        <div className="dest-card-overlay">
          <span className="dest-rating-badge" aria-label={`Rated ${destination.rating} out of 5`}>
            <Star size={13} fill="#f5b318" color="#f5b318" aria-hidden="true" />
            {Number(destination.rating).toFixed(1)}
          </span>
          <div className="dest-card-title">
            <MapPin size={16} style={{ marginTop: '3px', flexShrink: 0 }} aria-hidden="true" />
            <div>
              <h3>{destination.name}</h3>
              <span>{destination.country}</span>
            </div>
          </div>
        </div>
      </article>
    </Link>
  );
}
