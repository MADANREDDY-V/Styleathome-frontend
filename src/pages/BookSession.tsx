import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useSessionCart } from '../context/SessionCartContext';
import api from '../api';
import './ShowcaseBooking.css';

interface TimeSlot {
  id: number;
  startTime: string;
  endTime: string;
  isBooked: boolean;
}

export const BookSession = () => {
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const serviceIdParam = location.state?.serviceId || queryParams.get('serviceId');
  const relatedProductIdParam = queryParams.get('relatedProductId');
  
  // Default to service ID 1 for product-based styling sessions if not provided
  const serviceId = serviceIdParam || (relatedProductIdParam ? 1 : null);
  
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [selectedSlotId, setSelectedSlotId] = useState<number | null>(null);
  
  // Extra UI state
  const [address, setAddress] = useState('');
  const [currentStep, setCurrentStep] = useState(1);
  
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const navigate = useNavigate();
  const { addToSessionCart } = useSessionCart();

  useEffect(() => {
    if (!serviceId) {
      navigate('/services');
      return;
    }

    const fetchSlots = async () => {
      try {
        const response = await api.get(`/bookings/slots/${serviceId}`);
        setSlots(response.data);
      } catch (error) {
        console.error("Failed to fetch slots", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSlots();
  }, [serviceId, navigate]);

  const handleBook = async () => {
    if (!selectedSlotId || !address) {
      alert("Please fill in all details.");
      return;
    }
    
    const selectedSlot = slots.find(s => s.id === selectedSlotId);
    if (!selectedSlot) return;

    setBooking(true);
    try {
      // Parse dates into API expected formats
      const [datePart, timePart] = selectedSlot.startTime.split('T');
      
      // Add to Session Cart ONLY (Cart page does checkout)
      await addToSessionCart(
          Number(serviceId),
          relatedProductIdParam ? Number(relatedProductIdParam) : undefined,
          datePart,
          timePart.substring(0, 8), // e.g. "10:00:00"
          'OFFLINE' // as per address request
      );

      // We no longer call api.post('/bookings/confirm') here because of the dual cart architecture
      alert("Session added to your cart!");
      navigate('/cart');
    } catch (error) {
      console.error("Failed to add session to cart", error);
      alert("Failed to add session to cart. Please try again.");
    } finally {
      setBooking(false);
    }
  };

  if (loading) return <div className="text-center py-20" style={{marginTop: '100px'}}>Loading available slots...</div>;

  return (
    <div className="showcase-booking-page">
      <div className="page-header">
        <h1>Book a Session</h1>
        <button className="btn btn-link" onClick={() => navigate("/services")}>
          Back to Services
        </button>
      </div>

      <div className="booking-progress">
        <div className={`progress-step ${currentStep >= 1 ? "active" : ""} ${currentStep > 1 ? "completed" : ""}`}>
          <span className="step-number">1</span>
          <span className="step-label">Select Time</span>
        </div>
        <div className={`progress-step ${currentStep >= 2 ? "active" : ""}`}>
          <span className="step-number">2</span>
          <span className="step-label">Address & Confirm</span>
        </div>
      </div>

      <div className="booking-content">
        {currentStep === 1 && (
          <div className="booking-step transition-enter">
            <h2>Select Date & Time</h2>
            {slots.length === 0 ? (
              <p className="empty-message">No available time slots found for this service right now.</p>
            ) : (
              <form className="booking-form">
                <div className="category-grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '15px', marginTop: '20px' }}>
                  {slots.map(slot => (
                    <div 
                      key={slot.id} 
                      onClick={() => setSelectedSlotId(slot.id)}
                      style={{ 
                          padding: '20px', 
                          border: selectedSlotId === slot.id ? '2px solid #ff3f6c' : '1px solid #ddd',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          backgroundColor: selectedSlotId === slot.id ? '#fff0f3' : '#fff'
                      }}
                    >
                      <h3 style={{ margin: '0 0 5px 0', fontSize: '16px' }}>{new Date(slot.startTime).toLocaleDateString()}</h3>
                      <p style={{ margin: 0, color: '#666' }}>{new Date(slot.startTime).toLocaleTimeString()} - {new Date(slot.endTime).toLocaleTimeString()}</p>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  className="btn btn-primary btn-large"
                  style={{ marginTop: '30px' }}
                  onClick={() => {
                      if (!selectedSlotId) alert("Please select a time slot first.");
                      else setCurrentStep(2);
                  }}
                >
                  Continue to Address
                </button>
              </form>
            )}
          </div>
        )}

        {currentStep === 2 && (
          <div className="booking-step transition-enter">
            <h2>Enter Address</h2>
            <form className="booking-form">
                <div className="form-group">
                <label htmlFor="address">Delivery / Session Address:</label>
                <textarea
                    id="address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    rows={4}
                    placeholder="Enter your complete address for the stylist session..."
                    required
                />
                </div>

                <div className="booking-navigation" style={{ marginTop: '30px' }}>
                    <button
                        className="btn btn-secondary btn-large"
                        onClick={() => setCurrentStep(1)}
                        style={{ marginRight: '15px', backgroundColor: '#eee', color: '#333' }}
                    >
                        Back
                    </button>
                    <button
                        type="button"
                        className="btn btn-primary btn-large"
                        onClick={handleBook}
                        disabled={booking || !address}
                    >
                        {booking ? "Confirming..." : "Confirm Booking"}
                    </button>
                </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default BookSession;
