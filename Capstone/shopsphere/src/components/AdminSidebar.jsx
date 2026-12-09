import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  FolderTree,
  ClipboardList,
  Users,
  Store,
  LogOut,
  ShoppingBag,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const AdminSidebar = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <aside className="admin-sidebar">
      <Link to="/admin" className="brand-logo" style={{ padding: '6px 10px', marginBottom: '16px' }}>
        <span className="brand-logo-badge">
          <ShoppingBag size={18} />
        </span>
        <span style={{ fontSize: '1.15rem' }}>
          Shop<em>Admin</em>
        </span>
      </Link>

      <NavLink
        to="/admin"
        end
        className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
      >
        <LayoutDashboard size={18} /> Dashboard
      </NavLink>

      <NavLink
        to="/admin/products"
        className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
      >
        <Package size={18} /> Products
      </NavLink>

      <NavLink
        to="/admin/categories"
        className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
      >
        <FolderTree size={18} /> Categories
      </NavLink>

      <NavLink
        to="/admin/customers"
        className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
      >
        <Users size={18} /> Customers
      </NavLink>

      <NavLink
        to="/admin/orders"
        className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
      >
        <ClipboardList size={18} /> Orders
      </NavLink>

      <div style={{ marginTop: 'auto', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
        <Link to="/" className="admin-nav-link">
          <Store size={18} /> View Storefront
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="admin-nav-link"
          style={{ width: '100%', background: 'transparent', border: 'none', cursor: 'pointer', color: '#fda4af' }}
        >
          <LogOut size={18} /> Sign Out
        </button>
      </div>
    </aside>
  );
};

export default AdminSidebar;
