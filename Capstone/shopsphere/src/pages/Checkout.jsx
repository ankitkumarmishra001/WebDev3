import { useState, useEffect, useMemo } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import {
  MapPin,
  Plus,
  CreditCard,
  Smartphone,
  Banknote,
  ShieldAlert,
  Loader2,
  CheckCircle2,
} from 'lucide-react';
import AddressForm from '../components/AddressForm';
import CheckoutSummary from '../components/CheckoutSummary';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { addressService, orderService, getApiErrorMessage } from '../services/api';
import { formatCurrency, resolveImageUrl } from '../utils/formatters';

const Checkout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { items: cartItems, totals: cartTotals, itemCount: cartCount, fetchCart } = useCart();
  const { showToast } = useToast();

  const buyNowItem = location.state?.buyNowItem || null;

  const [step, setStep] = useState(1);
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);

  const [paymentMethod, setPaymentMethod] = useState('MockUPI');
  const [simulateOutcome, setSimulateOutcome] = useState('success');
  const [mockUpiId, setMockUpiId] = useState('demo@upi');
  const [processingPayment, setProcessingPayment] = useState(false);

  useEffect(() => {
    addressService
      .getAll()
      .then((data) => {
        const list = data.addresses || [];
        setAddresses(list);
        const def = list.find((a) => a.isDefault) || list[0];
        if (def) setSelectedAddressId(def._id);
      })
      .catch(() => {});
  }, []);

  // Compute summary items & totals (supports both Buy Now & Cart)
  const { checkoutItems, summaryTotals, totalCount } = useMemo(() => {
    if (buyNowItem?.product) {
      const p = buyNowItem.product;
      const qty = buyNowItem.quantity || 1;
      const discountedUnit = Math.round(p.price * (1 - (p.discount || 0) / 100) * 100) / 100;
      const subtotal = Math.round(p.price * qty * 100) / 100;
      const discountedSubtotal = Math.round(discountedUnit * qty * 100) / 100;
      const discount = Math.round((subtotal - discountedSubtotal) * 100) / 100;
      const shipping = discountedSubtotal >= 499 ? 0 : 49;
      const total = Math.round((discountedSubtotal + shipping) * 100) / 100;

      return {
        checkoutItems: [
          {
            _id: 'buynow',
            product: { ...p, discountedPrice: discountedUnit },
            quantity: qty,
            selectedVariant: buyNowItem.selectedVariant || {},
            lineTotal: discountedSubtotal,
          },
        ],
        summaryTotals: {
          subtotal,
          discountedSubtotal,
          discount,
          shipping,
          total,
          freeShippingThreshold: 499,
        },
        totalCount: qty,
      };
    }

    return {
      checkoutItems: cartItems,
      summaryTotals: cartTotals,
      totalCount: cartCount,
    };
  }, [buyNowItem, cartItems, cartTotals, cartCount]);

  const handleSaveNewAddress = async (formData) => {
    setSavingAddress(true);
    try {
      const data = await addressService.create(formData);
      const updated = [data.address, ...addresses];
      setAddresses(updated);
      setSelectedAddressId(data.address._id);
      setShowAddAddress(false);
      showToast('Delivery address saved!', 'success');
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
    } finally {
      setSavingAddress(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      showToast('Please select or add a delivery address.', 'error');
      setStep(1);
      return;
    }

    setProcessingPayment(true);
    // Short realistic payment processing simulation delay
    await new Promise((r) => setTimeout(r, 1200));

    try {
      const payload = {
        addressId: selectedAddressId,
        paymentMethod,
        simulateOutcome: paymentMethod === 'COD' ? 'success' : simulateOutcome,
        ...(buyNowItem
          ? {
              buyNowItem: {
                productId: buyNowItem.product._id,
                quantity: buyNowItem.quantity,
                selectedVariant: buyNowItem.selectedVariant,
              },
            }
          : {}),
      };

      const data = await orderService.create(payload);
      if (!buyNowItem) {
        await fetchCart();
      }
      showToast('Order placed successfully!', 'success');
      navigate(`/order-confirmation/${data.order._id}`, {
        state: { order: data.order },
        replace: true,
      });
    } catch (err) {
      const respData = err?.response?.data;
      if (err?.response?.status === 402 && respData?.paymentStatus === 'Failed') {
        navigate('/payment-result', {
          state: {
            status: 'Failed',
            paymentMethod,
            transactionRef: respData.paymentTransactionRef,
            message: respData.message,
          },
        });
      } else {
        showToast(getApiErrorMessage(err), 'error');
      }
    } finally {
      setProcessingPayment(false);
    }
  };

  if (checkoutItems.length === 0) {
    return (
      <div className="container page-section">
        <div className="card" style={{ textAlign: 'center', padding: '48px 20px' }}>
          <h2 style={{ marginBottom: '8px' }}>Nothing to Checkout</h2>
          <p style={{ color: '#64748b', marginBottom: '18px' }}>
            Your cart is currently empty. Add products before proceeding to checkout.
          </p>
          <Link to="/products" className="btn btn-primary">
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container page-section">
      <h1 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '18px' }}>Checkout</h1>

      {/* Step Indicator */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '22px', flexWrap: 'wrap' }}>
        {[
          { id: 1, label: '1. Delivery Address' },
          { id: 2, label: '2. Order Summary' },
          { id: 3, label: '3. Payment (Demo)' },
        ].map((s) => (
          <button
            key={s.id}
            type="button"
            className={`btn btn-sm ${step === s.id ? 'btn-navy' : 'btn-outline'}`}
            onClick={() => setStep(s.id)}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="cart-layout">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* STEP 1: ADDRESS */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h2 style={{ fontSize: '1.12rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <MapPin size={18} color="#2563eb" /> 1. Select Delivery Address
              </h2>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setShowAddAddress((prev) => !prev)}
              >
                <Plus size={15} /> {showAddAddress ? 'Close Form' : 'Add New Address'}
              </button>
            </div>

            {showAddAddress && (
              <div style={{ padding: '16px', background: '#f8fafc', borderRadius: '8px', marginBottom: '16px' }}>
                <AddressForm
                  onSubmit={handleSaveNewAddress}
                  onCancel={() => setShowAddAddress(false)}
                  loading={savingAddress}
                  submitLabel="Save & Select Address"
                />
              </div>
            )}

            {addresses.length === 0 && !showAddAddress ? (
              <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
                No saved addresses found. Click &ldquo;Add New Address&rdquo; above to continue.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {addresses.map((addr) => (
                  <label
                    key={addr._id}
                    style={{
                      display: 'flex',
                      gap: '12px',
                      padding: '14px',
                      border: `2px solid ${selectedAddressId === addr._id ? '#2563eb' : '#e2e8f0'}`,
                      background: selectedAddressId === addr._id ? '#eff6ff' : '#fff',
                      borderRadius: '8px',
                      cursor: 'pointer',
                    }}
                  >
                    <input
                      type="radio"
                      name="deliveryAddress"
                      checked={selectedAddressId === addr._id}
                      onChange={() => setSelectedAddressId(addr._id)}
                    />
                    <div style={{ fontSize: '0.9rem' }}>
                      <div style={{ fontWeight: 700 }}>
                        {addr.fullName} • {addr.mobile}
                        {addr.isDefault && (
                          <span
                            style={{
                              marginLeft: '8px',
                              fontSize: '0.72rem',
                              background: '#0f172a',
                              color: '#fff',
                              padding: '2px 7px',
                              borderRadius: '4px',
                            }}
                          >
                            Default
                          </span>
                        )}
                      </div>
                      <div style={{ color: '#475569', marginTop: '3px' }}>
                        {addr.houseDetails}, {addr.street}, {addr.locality}, {addr.city}, {addr.state} -{' '}
                        {addr.postalCode}, {addr.country}
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            )}

            {step === 1 && (
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '14px' }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={!selectedAddressId}
                  onClick={() => setStep(2)}
                >
                  Deliver Here &amp; Continue
                </button>
              </div>
            )}
          </div>

          {/* STEP 2: ORDER SUMMARY */}
          {step >= 2 && (
            <div className="card">
              <h2 style={{ fontSize: '1.12rem', fontWeight: 700, marginBottom: '14px' }}>
                2. Review Order Items
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {checkoutItems.map((item) => (
                  <div
                    key={item._id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      paddingBottom: '10px',
                      borderBottom: '1px solid #f1f5f9',
                    }}
                  >
                    <img
                      src={resolveImageUrl(item.product.images?.[0])}
                      alt={item.product.name}
                      style={{ width: '58px', height: '58px', objectFit: 'cover', borderRadius: '6px' }}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{item.product.name}</div>
                      <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                        Qty: {item.quantity}
                        {item.selectedVariant?.size ? ` • Size: ${item.selectedVariant.size}` : ''}
                        {item.selectedVariant?.color ? ` • Color: ${item.selectedVariant.color}` : ''}
                      </div>
                    </div>
                    <div style={{ fontWeight: 700 }}>{formatCurrency(item.lineTotal)}</div>
                  </div>
                ))}
              </div>
              {step === 2 && (
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '14px' }}>
                  <button type="button" className="btn btn-primary" onClick={() => setStep(3)}>
                    Continue to Payment
                  </button>
                </div>
              )}
            </div>
          )}

          {/* STEP 3: MOCK PAYMENT */}
          {step >= 3 && (
            <div className="card">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '10px 14px',
                  background: '#fffbeb',
                  border: '1px solid #fde68a',
                  borderRadius: '8px',
                  marginBottom: '16px',
                  fontSize: '0.84rem',
                  color: '#92400e',
                }}
              >
                <ShieldAlert size={18} />
                <span>
                  <strong>Academic Demonstration Payment System:</strong> No real money is charged and no real card/UPI credentials are collected or stored.
                </span>
              </div>

              <h2 style={{ fontSize: '1.12rem', fontWeight: 700, marginBottom: '14px' }}>
                3. Select Payment Method
              </h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '16px' }}>
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '12px',
                    border: `2px solid ${paymentMethod === 'MockUPI' ? '#2563eb' : '#e2e8f0'}`,
                    borderRadius: '8px',
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'MockUPI'}
                    onChange={() => setPaymentMethod('MockUPI')}
                  />
                  <Smartphone size={18} color="#2563eb" />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>Mock UPI Payment</div>
                    <div style={{ fontSize: '0.78rem', color: '#64748b' }}>Instant simulated UPI approval</div>
                  </div>
                </label>

                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '12px',
                    border: `2px solid ${paymentMethod === 'MockCard' ? '#2563eb' : '#e2e8f0'}`,
                    borderRadius: '8px',
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'MockCard'}
                    onChange={() => setPaymentMethod('MockCard')}
                  />
                  <CreditCard size={18} color="#2563eb" />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>Mock Card Payment</div>
                    <div style={{ fontSize: '0.78rem', color: '#64748b' }}>Simulated debit/credit gateway (no real card data stored)</div>
                  </div>
                </label>

                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '12px',
                    border: `2px solid ${paymentMethod === 'COD' ? '#2563eb' : '#e2e8f0'}`,
                    borderRadius: '8px',
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'COD'}
                    onChange={() => setPaymentMethod('COD')}
                  />
                  <Banknote size={18} color="#059669" />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>Cash on Delivery (Simulated)</div>
                    <div style={{ fontSize: '0.78rem', color: '#64748b' }}>Pay when your package arrives</div>
                  </div>
                </label>
              </div>

              {paymentMethod === 'MockUPI' && (
                <div className="form-group">
                  <label className="form-label">Demo UPI ID</label>
                  <input
                    className="form-control"
                    value={mockUpiId}
                    onChange={(e) => setMockUpiId(e.target.value)}
                    placeholder="demo@upi"
                  />
                </div>
              )}

              {paymentMethod !== 'COD' && (
                <div
                  style={{
                    padding: '12px',
                    background: '#f8fafc',
                    borderRadius: '8px',
                    border: '1px solid #e2e8f0',
                    marginBottom: '16px',
                  }}
                >
                  <div className="form-label" style={{ marginBottom: '6px' }}>
                    Simulate Gateway Outcome (For Testing):
                  </div>
                  <div style={{ display: 'flex', gap: '14px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.88rem' }}>
                      <input
                        type="radio"
                        name="simOutcome"
                        checked={simulateOutcome === 'success'}
                        onChange={() => setSimulateOutcome('success')}
                      />
                      <CheckCircle2 size={15} color="#059669" /> Simulate Success
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.88rem' }}>
                      <input
                        type="radio"
                        name="simOutcome"
                        checked={simulateOutcome === 'failure'}
                        onChange={() => setSimulateOutcome('failure')}
                      />
                      Simulate Failure
                    </label>
                  </div>
                </div>
              )}

              <button
                type="button"
                className="btn btn-amber btn-lg btn-block"
                disabled={processingPayment}
                onClick={handlePlaceOrder}
              >
                {processingPayment ? (
                  <>
                    <Loader2 size={18} /> Processing Demo Payment...
                  </>
                ) : paymentMethod === 'COD' ? (
                  `Place Order (${formatCurrency(summaryTotals.total)})`
                ) : (
                  `Pay ${formatCurrency(summaryTotals.total)} (Demo)`
                )}
              </button>
            </div>
          )}
        </div>

        <CheckoutSummary totals={summaryTotals} itemCount={totalCount} />
      </div>
    </div>
  );
};

export default Checkout;
