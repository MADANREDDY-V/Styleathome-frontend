import { useEffect, useState } from 'react';
import { useNavigate } from "react-router-dom";
import api from '../api';
import "./Products.css"; // Reuse the products grid styles
import type { ServiceOffering } from '../types';

export const Services = () => {
    const navigate = useNavigate();
    
    const [services, setServices] = useState<ServiceOffering[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchServices = async () => {
            try {
                const response = await api.get('/services');
                setServices(response.data);
            } catch (error) {
                console.error("Failed to fetch services", error);
            } finally {
                setLoading(false);
            }
        };
        fetchServices();
    }, []);

    const handleBookSession = (service: ServiceOffering) => {
        navigate("/book", { state: { serviceId: service.id }});
    };

    if (loading) return <div className="text-center py-20" style={{marginTop: '100px'}}>Loading premium services...</div>;

    return (
        <div className="products-page">
            <div className="page-header" style={{ marginBottom: '2rem'}}>
                <h1>Professional Services</h1>
                <p style={{ marginTop: '0.5rem', color: '#666'}}>Book our curated home services.</p>
            </div>

            <div className="products-grid">
                {services.map((service) => {
                    return (
                        <div key={service.id} className="product-card">
                            <div className="product-image">
                                <img src={service.imageUrl || 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&q=80&w=800'} alt={service.name} />
                            </div>

                            <div className="product-info">
                                <span className="product-category">{service.durationMinutes} Minutes</span>
                                <h3 className="product-name">{service.name}</h3>
                                <p className="product-description" style={{ minHeight: '40px' }}>
                                    {service.description}
                                </p>
                                <p className="product-price">
                                    ₹{Number(service.price).toFixed(2)}
                                </p>

                                <div className="product-actions">
                                    <button
                                        style={{ width: '100%' }}
                                        className="btn btn-primary btn-small"
                                        onClick={() => handleBookSession(service)}
                                    >
                                        Book Session Now
                                    </button>
                                </div>
                            </div>
                        </div>
                    );
                })}
                {services.length === 0 && (
                    <p style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '2rem', color: '#666'}}>No services available.</p>
                )}
            </div>
        </div>
    );
};
