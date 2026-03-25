import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import './Login.css';

export const AdminLogin = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('admin@styleathome.com');
  const [password, setPassword] = useState('admin123');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isFormValid = email.includes('@') && password.length >= 6 && termsAccepted;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!isFormValid) return;
    setSubmitting(true);
    try {
      const response = await api.post('/admin/auth/login', { email, password });
      login(response.data.token, {
        id: response.data.id,
        name: response.data.name,
        email: response.data.email,
        role: response.data.role,
      });
      navigate('/admin');
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Admin login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card fade-in-up">
        <div className="login-promo-banner">
          <div className="promo-badge">ADMIN</div>
          <div className="promo-text">
            <h3>StyleAtHome</h3>
            <p>Seller Central - Admin access</p>
          </div>
        </div>

        <div className="login-content">
          <div className="view-mobile transition-enter">
            <h2 className="login-title">Admin Login</h2>
            {error && <div style={{ color: '#ff3f6c', fontSize: '14px', marginBottom: '15px' }}>{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="input-group">
                <div className="floating-label-container" style={{ marginLeft: 0 }}>
                  <input
                    type="email"
                    className="floating-input"
                    placeholder=" "
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                  <label className="floating-label">Email Address</label>
                </div>
              </div>

              <div className="input-group" style={{ marginTop: '15px' }}>
                <div className="floating-label-container" style={{ marginLeft: 0 }}>
                  <input
                    type="password"
                    className="floating-input"
                    placeholder=" "
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <label className="floating-label">Password</label>
                </div>
              </div>

              <div className="terms-group">
                <label className="terms-label">
                  <input
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                  />
                  <span className="checkmark"></span>
                  <span className="terms-text">
                    By continuing, I confirm I am authorized to access the admin panel.
                  </span>
                </label>
              </div>

              <button type="submit" disabled={!isFormValid || submitting} className={`btn-continue ${isFormValid ? 'active' : 'disabled'}`}>
                {submitting ? 'Signing in...' : 'CONTINUE'}
              </button>
            </form>

            <div className="help-link">
              <span style={{ color: '#666', fontSize: '12px' }}>Need user login? </span>
              <Link to="/login" style={{ fontWeight: 'bold' }}>Login as user</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;

