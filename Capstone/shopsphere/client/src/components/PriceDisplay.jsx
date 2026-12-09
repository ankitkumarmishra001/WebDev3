import { formatCurrency } from '../utils/formatters';

const PriceDisplay = ({ price, discount = 0, size = 'md' }) => {
  const discountedPrice = Math.round(price * (1 - (discount || 0) / 100) * 100) / 100;
  const fontSize = size === 'lg' ? '1.65rem' : size === 'sm' ? '0.98rem' : '1.12rem';

  return (
    <div className="price-row">
      <span className="price-current" style={{ fontSize }}>
        {formatCurrency(discountedPrice)}
      </span>
      {discount > 0 && (
        <>
          <span className="price-original">{formatCurrency(price)}</span>
          <span className="price-off">{discount}% off</span>
        </>
      )}
    </div>
  );
};

export default PriceDisplay;
