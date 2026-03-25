import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import './Login.css';

export const Login = () => {
    const navigate = useNavigate();
    const { login } = useAuth();

    // Form State
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [termsAccepted, setTermsAccepted] = useState(false);
    const [error, setError] = useState('');

    const isFormValid = email.includes('@') && password.length >= 6 && termsAccepted;

    // Process submission
    const handleContinue = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        
        if (isFormValid) {
            try {
                const response = await api.post('/auth/login', { email, password });
                login(response.data.token, { id: response.data.id, name: response.data.name, email: response.data.email, role: response.data.role });
                navigate('/dashboard');
            } catch (err: any) {
                setError(err.response?.data?.message || err.response?.data || 'Login failed. Please check your credentials.');
            }
        }
    };

    return (
        <div className="login-page">
            <div className="login-card fade-in-up">
                {/* Promotional Banner Area */}
                <div className="login-promo-banner">
                    <div className="promo-badge">WELCOME</div>
                    <div className="promo-text">
                        <h3>StyleAtHome</h3>
                        <p>Sign in to discover curated premium fashion</p>
                    </div>
                </div>

                {/* Content Area */}
                <div className="login-content">
                    <div className="view-mobile transition-enter">
                        <h2 className="login-title">Login</h2>
                        
                        {error && <div style={{color: '#ff3f6c', fontSize: '14px', marginBottom: '15px'}}>{error}</div>}

                        <form onSubmit={handleContinue}>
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
                                        By continuing, I agree to the <a href="#">Terms of Use</a> & <a href="#">Privacy Policy</a>.
                                    </span>
                                </label>
                            </div>

                            <button
                                type="submit"
                                className={`btn-continue ${isFormValid ? 'active' : 'disabled'}`}
                                disabled={!isFormValid}
                            >
                                CONTINUE
                            </button>
                        </form>

                        <div className="help-link">
                            <span style={{ color: '#666', fontSize: '12px' }}>Don't have an account? </span>
                            <Link to="/register" style={{ fontWeight: 'bold' }}>Sign up</Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
