import { useState } from "react";
import { FaArrowRight, FaImage } from "react-icons/fa";

const AdvertisementCard = ({ advertisement }) => {
  const [imageFailed, setImageFailed] = useState(false);

  const content = (
    <>
      {imageFailed ? (
        <span
          className="comic-ad__image-placeholder"
          role="img"
          aria-label="Gambar iklan tidak dapat dimuat"
        >
          <FaImage aria-hidden="true" />
        </span>
      ) : (
        <img
          src={advertisement.imageUrl}
          alt=""
          className="comic-ad__image"
          loading="lazy"
          onError={() => setImageFailed(true)}
        />
      )}
      <span className="comic-ad__copy">
        <span className="comic-ad__eyebrow">IKLAN</span>
        <span className="comic-ad__title">{advertisement.title}</span>
        {advertisement.description && (
          <span className="comic-ad__description">
            {advertisement.description}
          </span>
        )}
      </span>
      {advertisement.destinationUrl && (
        <FaArrowRight className="comic-ad__arrow" aria-hidden="true" />
      )}
    </>
  );

  return advertisement.destinationUrl ? (
    <a
      className="comic-ad__link"
      href={advertisement.destinationUrl}
      target="_blank"
      rel="noopener noreferrer"
    >
      {content}
    </a>
  ) : (
    <div className="comic-ad__link">{content}</div>
  );
};

const ComicAdvertisement = ({ placement, advertisements, loading }) => {
  const placementAdvertisements = advertisements.filter(
    (advertisement) => advertisement.placement === placement
  );

  if (!loading && placementAdvertisements.length === 0) return null;

  return (
    <aside
      className={`comic-ad comic-ad--${placement}`}
      aria-label={`Iklan ${placement.replace("comic_", "")}`}
      aria-busy={loading}
    >
      {loading ? (
        <div className="comic-ad__loading" role="status">
          Memuat iklan...
        </div>
      ) : (
        <div className="comic-ad__items">
          {placementAdvertisements.map((advertisement) => (
            <AdvertisementCard
              key={`${advertisement.id}:${advertisement.imageUrl}`}
              advertisement={advertisement}
            />
          ))}
        </div>
      )}
    </aside>
  );
};

export default ComicAdvertisement;
