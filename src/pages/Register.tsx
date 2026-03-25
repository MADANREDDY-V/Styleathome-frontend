import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';
import './Login.css'; // Reusing Login CSS for consistency

export const Register = () => {
    const navigate = useNavigate();

    // Form State
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [termsAccepted, setTermsAccepted] = useState(false);
    const [error, setError] = useState('');

    const isFormValid = name.length > 2 && email.includes('@') && password.length >= 6 && termsAccepted;

    // Process submission
    const handleContinue = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        
        if (isFormValid) {
            try {
                await api.post('/auth/register', { name, email, password, role: 'USER' });
                navigate('/login');
            } catch (err: any) {
                setError(err.response?.data?.message || err.response?.data || 'Registration failed.');
            }
        }
    };

    return (
        <div className="login-page">
            <div className="login-card fade-in-up">
                {/* Promotional Banner Area */}
                <div className="login-promo-banner" style={{ background: 'linear-gradient(135deg, #1f2937, #111827)' }}>
                    <div className="promo-badge">NEW USER</div>
                    <div className="promo-text">
                        <h3>Join StyleAtHome</h3>
                        <p>Create an account to book sessions and shop premium styles</p>
                    </div>
                </div>

                {/* Content Area */}
                <div className="login-content">
                    <div className="view-mobile transition-enter">
                        <h2 className="login-title">Sign Up</h2>
                        
                        {error && <div style={{color: '#ff3f6c', fontSize: '14px', marginBottom: '15px'}}>{error}</div>}

                        <form onSubmit={handleContinue}>
                            <div className="input-group">
                                <div className="floating-label-container" style={{ marginLeft: 0 }}>
                                    <input
                                        type="text"
                                        className="floating-input"
                                        placeholder=" "
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        required
                                    />
                                    <label className="floating-label">Full Name</label>
                                </div>
                            </div>

                            <div className="input-group" style={{ marginTop: '15px' }}>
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
                                        I agree to the <a href="#">Terms of Use</a> & <a href="#">Privacy Policy</a>.
                                    </span>
                                </label>
                            </div>

                            <button
                                type="submit"
                                className={`btn-continue ${isFormValid ? 'active' : 'disabled'}`}
                                disabled={!isFormValid}
                            >
                                CREATE ACCOUNT
                            </button>
                        </form>

                        <div className="help-link">
                            <span style={{ color: '#666', fontSize: '12px' }}>Already have an account? </span>
                            <Link to="/login" style={{ fontWeight: 'bold' }}>Sign in</Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;
