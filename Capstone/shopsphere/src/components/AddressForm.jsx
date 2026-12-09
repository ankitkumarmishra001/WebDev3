import { useState } from 'react';

const INITIAL_ADDRESS = {
  fullName: '',
  mobile: '',
  houseDetails: '',
  street: '',
  locality: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'India',
  isDefault: false,
};

const AddressForm = ({ initialData = null, onSubmit, onCancel, submitLabel = 'Save Address', loading = false }) => {
  const [form, setForm] = useState(initialData ? { ...INITIAL_ADDRESS, ...initialData } : INITIAL_ADDRESS);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!/^[0-9+\-\s]{7,15}$/.test(form.mobile.trim())) {
      setError('Please enter a valid 7-15 digit mobile number.');
      return;
    }
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit}>
      {error && (
        <div
          style={{
            padding: '10px 12px',
            background: '#fff1f2',
            color: '#be123c',
            borderRadius: '6px',
            fontSize: '0.86rem',
            marginBottom: '12px',
          }}
        >
          {error}
        </div>
      )}

      <div className="form-grid-2">
        <div className="form-group">
          <label className="form-label">Full Name *</label>
          <input
            className="form-control"
            name="fullName"
            value={form.fullName}
            onChange={handleChange}
            required
            placeholder="e.g. Aarav Sharma"
          />
        </div>
        <div className="form-group">
          <label className="form-label">Mobile Number *</label>
          <input
            className="form-control"
            name="mobile"
            value={form.mobile}
            onChange={handleChange}
            required
            placeholder="e.g. 9876543210"
          />
        </div>
      </div>

      <div className="form-grid-2">
        <div className="form-group">
          <label className="form-label">House / Flat / Building *</label>
          <input
            className="form-control"
            name="houseDetails"
            value={form.houseDetails}
            onChange={handleChange}
            required
            placeholder="Flat 402, Emerald Heights"
          />
        </div>
        <div className="form-group">
          <label className="form-label">Street / Road *</label>
          <input
            className="form-control"
            name="street"
            value={form.street}
            onChange={handleChange}
            required
            placeholder="MG Road"
          />
        </div>
      </div>

      <div className="form-grid-2">
        <div className="form-group">
          <label className="form-label">Locality / Area *</label>
          <input
            className="form-control"
            name="locality"
            value={form.locality}
            onChange={handleChange}
            required
            placeholder="Indiranagar"
          />
        </div>
        <div className="form-group">
          <label className="form-label">City *</label>
          <input
            className="form-control"
            name="city"
            value={form.city}
            onChange={handleChange}
            required
            placeholder="Bengaluru"
          />
        </div>
      </div>

      <div className="form-grid-2">
        <div className="form-group">
          <label className="form-label">State *</label>
          <input
            className="form-control"
            name="state"
            value={form.state}
            onChange={handleChange}
            required
            placeholder="Karnataka"
          />
        </div>
        <div className="form-group">
          <label className="form-label">Postal Code *</label>
          <input
            className="form-control"
            name="postalCode"
            value={form.postalCode}
            onChange={handleChange}
            required
            placeholder="560038"
          />
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Country *</label>
        <input
          className="form-control"
          name="country"
          value={form.country}
          onChange={handleChange}
          required
        />
      </div>

      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', fontSize: '0.88rem' }}>
        <input
          type="checkbox"
          name="isDefault"
          checked={form.isDefault}
          onChange={handleChange}
        />
        Set as default delivery address
      </label>

      <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
        {onCancel && (
          <button type="button" className="btn btn-outline" onClick={onCancel} disabled={loading}>
            Cancel
          </button>
        )}
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
};

export default AddressForm;
