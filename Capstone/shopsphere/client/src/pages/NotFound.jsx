import { Link } from 'react-router-dom';

const NotFound = () => {
  return (
    <div className="container page-section">
      <div className="card" style={{ textAlign: 'center', padding: '64px 20px' }}>
        <div style={{ fontSize: '3.5rem', fontWeight: 800, color: '#2563eb' }}>404</div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '8px' }}>Page Not Found</h1>
        <p style={{ color: '#64748b', marginBottom: '20px' }}>
          The page you are looking for does not exist or has been moved.
        </p>
        <Link to="/" className="btn btn-primary">
          Return to Homepage
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
