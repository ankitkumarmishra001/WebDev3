import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Lock, MapPin, Package, Heart, ShoppingCart, LogOut, Plus, Trash2 } from 'lucide-react';
import AddressForm from '../components/AddressForm';
import ConfirmDialog from '../components/ConfirmDialog';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { authService, addressService, getApiErrorMessage } from '../services/api';

const CustomerProfile = () => {
  const { user, setUser, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('profile');
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [savingPassword, setSavingPassword] = useState(false);

  const [addresses, setAddresses] = useState([]);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);
  const [deleteAddrId, setDeleteAddrId] = useState('');

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setPhone(user.phone || '');
    }
  }, [user]);

  useEffect(() => {
    addressService
      .getAll()
      .then((data) => setAddresses(data.addresses || []))
      .catch(() => {});
  }, []);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const data = await authService.updateProfile({ name, phone });
      setUser(data.user);
      showToast('Profile updated successfully!', 'success');
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      showToast('New passwords do not match.', 'error');
      return;
    }
    setSavingPassword(true);
    try {
      await authService.changePassword({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
      showToast('Password changed successfully!', 'success');
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleAddAddress = async (formData) => {
    setSavingAddress(true);
    try {
      const data = await addressService.create(formData);
      setAddresses((prev) => [data.address, ...prev]);
      setShowAddressForm(false);
      showToast('Address added!', 'success');
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
    } finally {
      setSavingAddress(false);
    }
  };

  const handleDeleteAddress = async () => {
    if (!deleteAddrId) return;
    try {
      await addressService.remove(deleteAddrId);
      setAddresses((prev) => prev.filter((a) => a._id !== deleteAddrId));
      showToast('Address deleted.', 'info');
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
    } finally {
      setDeleteAddrId('');
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="container page-section">
      <h1 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '20px' }}>My Account</h1>

      <div className="catalog-layout">
        <aside className="filter-sidebar">
          <div style={{ paddingBottom: '14px', marginBottom: '14px', borderBottom: '1px solid #e2e8f0' }}>
            <div style={{ fontWeight: 700, fontSize: '1rem' }}>{user?.name}</div>
            <div style={{ fontSize: '0.82rem', color: '#64748b' }}>{user?.email}</div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <button
              type="button"
              className={`btn btn-sm ${activeTab === 'profile' ? 'btn-navy' : 'btn-ghost'}`}
              style={{ justifyContent: 'flex-start' }}
              onClick={() => setActiveTab('profile')}
            >
              <User size={16} /> Profile Information
            </button>
            <button
              type="button"
              className={`btn btn-sm ${activeTab === 'addresses' ? 'btn-navy' : 'btn-ghost'}`}
              style={{ justifyContent: 'flex-start' }}
              onClick={() => setActiveTab('addresses')}
            >
              <MapPin size={16} /> Saved Addresses ({addresses.length})
            </button>
            <button
              type="button"
              className={`btn btn-sm ${activeTab === 'password' ? 'btn-navy' : 'btn-ghost'}`}
              style={{ justifyContent: 'flex-start' }}
              onClick={() => setActiveTab('password')}
            >
              <Lock size={16} /> Change Password
            </button>

            <hr style={{ border: 'none', borderTop: '1px solid #e2e8f0', margin: '6px 0' }} />

            <Link to="/orders" className="btn btn-ghost btn-sm" style={{ justifyContent: 'flex-start' }}>
              <Package size={16} /> My Orders
            </Link>
            <Link to="/wishlist" className="btn btn-ghost btn-sm" style={{ justifyContent: 'flex-start' }}>
              <Heart size={16} /> My Wishlist
            </Link>
            <Link to="/cart" className="btn btn-ghost btn-sm" style={{ justifyContent: 'flex-start' }}>
              <ShoppingCart size={16} /> Shopping Cart
            </Link>

            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ justifyContent: 'flex-start', color: '#e11d48' }}
              onClick={handleLogout}
            >
              <LogOut size={16} /> Logout
            </button>
          </div>
        </aside>

        <div>
          {activeTab === 'profile' && (
            <div className="card">
              <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '16px' }}>
                Personal Information
              </h2>
              <form onSubmit={handleProfileSave}>
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input
                    className="form-control"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input className="form-control" value={user?.email || ''} disabled />
                </div>
                <div className="form-group">
                  <label className="form-label">Mobile Number</label>
                  <input
                    className="form-control"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 9876543210"
                  />
                </div>
                <button type="submit" className="btn btn-primary" disabled={savingProfile}>
                  {savingProfile ? 'Saving...' : 'Save Changes'}
                </button>
              </form>
            </div>
          )}

          {activeTab === 'password' && (
            <div className="card">
              <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '16px' }}>
                Change Password
              </h2>
              <form onSubmit={handlePasswordChange}>
                <div className="form-group">
                  <label className="form-label">Current Password</label>
                  <input
                    type="password"
                    className="form-control"
                    required
                    value={passwords.currentPassword}
                    onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">New Password</label>
                  <input
                    type="password"
                    className="form-control"
                    required
                    minLength={6}
                    value={passwords.newPassword}
                    onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Confirm New Password</label>
                  <input
                    type="password"
                    className="form-control"
                    required
                    minLength={6}
                    value={passwords.confirmPassword}
                    onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                  />
                </div>
                <button type="submit" className="btn btn-primary" disabled={savingPassword}>
                  {savingPassword ? 'Updating...' : 'Update Password'}
                </button>
              </form>
            </div>
          )}

          {activeTab === 'addresses' && (
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Saved Delivery Addresses</h2>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => setShowAddressForm((s) => !s)}
                >
                  <Plus size={15} /> {showAddressForm ? 'Cancel' : 'Add Address'}
                </button>
              </div>

              {showAddressForm && (
                <div style={{ padding: '16px', background: '#f8fafc', borderRadius: '8px', marginBottom: '18px' }}>
                  <AddressForm
                    onSubmit={handleAddAddress}
                    onCancel={() => setShowAddressForm(false)}
                    loading={savingAddress}
                  />
                </div>
              )}

              {addresses.length === 0 ? (
                <p style={{ color: '#64748b' }}>No saved addresses yet.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {addresses.map((addr) => (
                    <div
                      key={addr._id}
                      style={{
                        padding: '14px',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: '12px',
                      }}
                    >
                      <div style={{ fontSize: '0.9rem' }}>
                        <strong>
                          {addr.fullName} • {addr.mobile}
                        </strong>
                        {addr.isDefault && (
                          <span style={{ marginLeft: '8px', fontSize: '0.72rem', background: '#0f172a', color: '#fff', padding: '2px 6px', borderRadius: '4px' }}>
                            Default
                          </span>
                        )}
                        <div style={{ color: '#475569', marginTop: '4px' }}>
                          {addr.houseDetails}, {addr.street}, {addr.locality}, {addr.city},{' '}
                          {addr.state} - {addr.postalCode}, {addr.country}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => setDeleteAddrId(addr._id)}
                        aria-label="Delete address"
                      >
                        <Trash2 size={16} color="#e11d48" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteAddrId)}
        title="Delete Address?"
        message="Are you sure you want to remove this saved delivery address?"
        confirmLabel="Delete"
        onConfirm={handleDeleteAddress}
        onCancel={() => setDeleteAddrId('')}
      />
    </div>
  );
};

export default CustomerProfile;
