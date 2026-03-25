import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import { Package, CalendarCheck, Clock, ListTodo } from 'lucide-react';
import { Link } from 'react-router-dom';
import './Dashboard.css';

export const Dashboard = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [ordersRes, bookingsRes] = await Promise.all([
          api.get('/orders/user'),
          api.get('/bookings/user')
        ]);
        setOrders(ordersRes.data);
        setBookings(bookingsRes.data);
      } catch (error) {
        console.error("Failed to fetch dashboard data", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div className="loading-state">Loading your dashboard...</div>;

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <h1>Welcome back, {user?.name}</h1>
        {user?.role === 'ADMIN' && (
          <Link to="/admin" className="admin-link-btn">
            Admin Panel
          </Link>
        )}
      </div>

      <div className="dashboard-grid">
        {/* Orders Section */}
        <section className="dashboard-card">
          <div className="dashboard-card-header">
            <Package size={24} color="#ff3f6c" />
            <h2>Your Orders</h2>
          </div>
          <div className="dashboard-card-body">
            {(!Array.isArray(orders) || orders.length === 0) ? (
              <div className="empty-state">No recent orders found. Time to go shopping!</div>
            ) : (
              orders.map((order: any) => (
                <div key={order.id} className="item-row">
                  <div className="item-icon" style={{color: '#ff3f6c', backgroundColor: '#ffe4e6'}}>
                     <ListTodo size={20} />
                  </div>
                  <div className="item-content">
                    <p className="item-title">Order #{order.id}</p>
                    <p className="item-subtitle">Placed on {new Date(order.orderDate).toLocaleDateString()}</p>
                    <ul className="item-list">
                      {Array.isArray(order.orderItems) && order.orderItems.map((item: any) => (
                        <li key={item.id}>{item.product?.name || 'Unknown'} (x{item.quantity})</li>
                      ))}
                    </ul>
                  </div>
                  <div className="item-meta">
                    <span className={`status-badge ${order.status}`}>
                      {order.status}
                    </span>
                    <span className="item-price">₹{order.totalAmount?.toFixed(2)}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Bookings Section */}
        <section className="dashboard-card">
          <div className="dashboard-card-header">
            <CalendarCheck size={24} color="#4f46e5" />
            <h2>Your Style Sessions</h2>
          </div>
          <div className="dashboard-card-body">
            {(!Array.isArray(bookings) || bookings.length === 0) ? (
              <div className="empty-state">No active bookings found. Book a stylist today!</div>
            ) : (
              bookings.map((booking: any) => (
                <div key={booking.id} className="item-row">
                   <div className="item-icon">
                     <Clock size={20} />
                  </div>
                  <div className="item-content">
                    <p className="item-title">{booking.serviceOffering?.name || 'Stylist Session'}</p>
                    <p className="item-subtitle">
                       <CalendarCheck size={14} />
                       {booking.sessionDate} at {booking.startTime}
                    </p>
                    <p className="item-subtitle" style={{marginTop: '4px'}}>
                      Duration: {booking.serviceOffering?.durationMinutes || 60} mins
                    </p>
                  </div>
                  <div className="item-meta">
                    <span className={`status-badge ${booking.status}`}>
                      {booking.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
