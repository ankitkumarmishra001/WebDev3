/**
 * Centralized server-side pricing calculator.
 * Never trusts prices, discounts, or totals sent by the frontend.
 */
const FREE_SHIPPING_THRESHOLD = 499;
const STANDARD_SHIPPING_FEE = 49;

const round2 = (num) => Math.round(num * 100) / 100;

const calculateCartTotals = (itemsWithProducts) => {
  let originalSubtotal = 0;
  let discountedSubtotal = 0;

  for (const item of itemsWithProducts) {
    const product = item.product;
    if (!product) continue;

    const unitPrice = Number(product.price) || 0;
    const discountPct = Number(product.discount) || 0;
    const discountedUnitPrice = round2(unitPrice * (1 - discountPct / 100));
    const qty = Number(item.quantity) || 0;

    originalSubtotal += unitPrice * qty;
    discountedSubtotal += discountedUnitPrice * qty;
  }

  originalSubtotal = round2(originalSubtotal);
  discountedSubtotal = round2(discountedSubtotal);
  const totalDiscount = round2(originalSubtotal - discountedSubtotal);
  const shipping =
    discountedSubtotal === 0 || discountedSubtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : STANDARD_SHIPPING_FEE;
  const total = round2(discountedSubtotal + shipping);

  return {
    subtotal: originalSubtotal,
    discountedSubtotal,
    discount: totalDiscount,
    shipping,
    total,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
  };
};

module.exports = {
  calculateCartTotals,
  round2,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
};
