import { useState } from "react";
import { Link, useNavigate, NavLink } from 'react-router-dom';
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useSessionCart } from "../context/SessionCartContext";
import "./Header.css";

export function Navbar() {
  const navigate = useNavigate();
  const { isAuthenticated, logout, user } = useAuth();
  const { itemCount } = useCart();
  const { sessionItemCount } = useSessionCart();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const handleProfileClick = (e: React.MouseEvent) => {
    if (window.innerWidth <= 900) {
      e.preventDefault();
      setIsDropdownOpen(!isDropdownOpen);
    }
  };

  const handleLogout = () => {
    logout();
    setIsDropdownOpen(false);
    navigate('/');
  };

  const handleLogin = () => {
    setIsDropdownOpen(false);
    navigate('/login');
  };
  
  const totalCartItems = itemCount + sessionItemCount;

  return (
    <header className="header">
      <div className="logo">
        <Link to="/">StyleAtHome</Link>
      </div>

      <nav className="nav">
        <Link to="/">Home</Link>
        <NavLink to="/men" className={({ isActive }) => `block px-3 py-2 rounded-md font-medium text-base ${isActive ? 'text-primary-600 bg-primary-50' : 'text-gray-700 hover:text-primary-600 hover:bg-gray-50'}`}>Men</NavLink>
        <NavLink to="/women" className={({ isActive }) => `block px-3 py-2 rounded-md font-medium text-base ${isActive ? 'text-primary-600 bg-primary-50' : 'text-gray-700 hover:text-primary-600 hover:bg-gray-50'}`}>Women</NavLink>
        <Link to="/services">Services</Link>
      </nav>
      
      <div className="search-container">
        <svg
          className="search-icon"
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>

        <input
          type="text"
          placeholder="Search for products, brands and more"
        />
      </div>

      <div className="actions">
        <div className="action-item profile-container" onMouseEnter={() => window.innerWidth > 900 && setIsDropdownOpen(true)} onMouseLeave={() => window.innerWidth > 900 && setIsDropdownOpen(false)}>
          <div className="action-item-content" onClick={handleProfileClick}>
            <svg viewBox="0 0 24 24" className="action-icon">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 20c0-4 4-6 8-6s8 2 8 6" />
            </svg>
            <span>Profile</span>
          </div>

          <div className={`profile-dropdown ${isDropdownOpen ? 'open' : ''}`}>
            {!isAuthenticated ? (
              <div className="dropdown-content">
                <div className="dropdown-welcome">
                  <h4>Welcome to StyleAtHome</h4>
                  <p>Login to access your orders & wishlist</p>
                </div>
                <button className="btn btn-primary drop-btn" onClick={handleLogin}>
                  Login / Signup
                </button>
                <hr className="drop-divider" />
                <ul className="drop-links">
                  <li><Link to="/login" onClick={() => setIsDropdownOpen(false)}>Orders</Link></li>
                  <li><Link to="/login" onClick={() => setIsDropdownOpen(false)}>Wishlist</Link></li>
                  <li><Link to="/login" onClick={() => setIsDropdownOpen(false)}>Gift Cards</Link></li>
                  <li><Link to="/login" onClick={() => setIsDropdownOpen(false)}>Contact Us</Link></li>
                </ul>
              </div>
            ) : (
              <div className="dropdown-content">
                <div className="dropdown-welcome">
                  <h4>Hello, {user?.name?.split(' ')[0] || 'User'}</h4>
                  <p>{user?.email || 'Premium Member'}</p>
                </div>
                <hr className="drop-divider" />
                <ul className="drop-links">
                  <li><Link to="/dashboard" onClick={() => setIsDropdownOpen(false)}>My Profile</Link></li>
                  <li><Link to="/dashboard" onClick={() => setIsDropdownOpen(false)}>My Orders</Link></li>
                  <li><Link to="/dashboard" onClick={() => setIsDropdownOpen(false)}>Saved Addresses</Link></li>
                  {user?.role === 'ADMIN' && (
                    <li><Link to="/admin" onClick={() => setIsDropdownOpen(false)}>Admin Dashboard</Link></li>
                  )}
                </ul>
                <hr className="drop-divider" />
                <button className="btn-text drop-logout flex items-center gap-2" onClick={handleLogout}>Log Out</button>
              </div>
            )}
          </div>
        </div>

        <Link to="/wishlist" className="action-item">
          <svg viewBox="0 0 24 24" className="action-icon">
            <path d="M12 21s-7-4.35-9-8.5C1.5 8 4 5 7.5 5c2 0 3.5 1.5 4.5 3 1-1.5 2.5-3 4.5-3C20 5 22.5 8 21 12.5 19 16.65 12 21 12 21z" />
          </svg>
          <span>Wishlist</span>
        </Link>

        <Link to="/cart" className="action-item relative">
          <svg viewBox="0 0 24 24" className="action-icon">
            <path d="M6 7h12l-1 14H7L6 7z" />
            <path d="M9 7a3 3 0 0 1 6 0" />
          </svg>
          <span>Cart</span>
          {totalCartItems > 0 && (
            <span className="absolute -top-1 -right-1 bg-pink-600 text-white text-[10px] font-bold h-4 w-4 rounded-full flex items-center justify-center">
              {totalCartItems > 99 ? '99+' : totalCartItems}
            </span>
          )}
        </Link>
      </div>
    </header>
  );
}
