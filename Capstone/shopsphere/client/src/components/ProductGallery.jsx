import { useState, useEffect } from 'react';
import { resolveImageUrl } from '../utils/formatters';

const ProductGallery = ({ images = [], productName = '' }) => {
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    setSelectedIndex(0);
  }, [images]);

  const safeImages = images.length > 0 ? images : [''];

  return (
    <div>
      <div className="gallery-main">
        <img
          src={resolveImageUrl(safeImages[selectedIndex])}
          alt={`${productName} view ${selectedIndex + 1}`}
        />
      </div>
      {safeImages.length > 1 && (
        <div className="gallery-thumbs">
          {safeImages.map((img, idx) => (
            <button
              key={idx}
              type="button"
              className={`gallery-thumb ${idx === selectedIndex ? 'active' : ''}`}
              onClick={() => setSelectedIndex(idx)}
              aria-label={`View image ${idx + 1}`}
            >
              <img src={resolveImageUrl(img)} alt={`${productName} thumbnail ${idx + 1}`} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductGallery;
