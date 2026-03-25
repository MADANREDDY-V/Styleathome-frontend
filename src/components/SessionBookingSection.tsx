import { useNavigate } from 'react-router-dom';
import './SessionBookingSection.css';

const IMG_TRIAL = "https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?auto=format&fit=crop&q=80&w=800";

const SessionBookingSection = () => {
    const navigate = useNavigate();

    return (
        <section className="session-booking-wrapper section-padding">
            {/* HEADER */}
            <div className="section-header">
                <h2>Try Before You Buy</h2>
                <p>Experience fashion differently with StyleAtHome Session Booking.</p>
            </div>

            {/* SPLIT LAYOUT */}
            <div className="session-split-container">
                {/* Left Side: Image */}
                <div className="session-image-col">
                    <img src={IMG_TRIAL} alt="Try at home experience" />
                    <div className="session-image-overlay"></div>
                </div>

                {/* Right Side: Content */}
                <div className="session-content-col">
                    <div className="session-benefits">
                        <div className="benefit-item">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
                            <span>Book Your Session</span>
                        </div>
                        <div className="benefit-item">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
                            <span>Try at Your Convenience</span>
                        </div>
                        <div className="benefit-item">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
                            <span>Keep What You Love</span>
                        </div>
                        <div className="benefit-item">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
                            <span>Easy Pickup Returns</span>
                        </div>
                    </div>
                    <button
                        className="btn-book-session"
                        onClick={() => navigate('/book')}
                    >
                        Book a Session Now
                    </button>
                </div>
            </div>

            {/* HOW IT WORKS MINI-GRID */}
            <div className="how-it-works-grid">
                <div className="step-card">
                    <div className="step-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
                    </div>
                    <h4>1. Add to Session Booking</h4>
                    <p>Select multiple sizes or styles.</p>
                </div>

                <div className="step-card">
                    <div className="step-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                    </div>
                    <h4>2. Schedule Your Trial</h4>
                    <p>Pick a date and time slot.</p>
                </div>

                <div className="step-card">
                    <div className="step-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
                    </div>
                    <h4>3. Try at Home</h4>
                    <p>Experience the perfect fit.</p>
                </div>

                <div className="step-card">
                    <div className="step-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"></rect><line x1="2" y1="10" x2="22" y2="10"></line></svg>
                    </div>
                    <h4>4. Pay for What You Keep</h4>
                    <p>Hassle-free instant returns on the rest.</p>
                </div>
            </div>
        </section>
    );
};

export default SessionBookingSection;
