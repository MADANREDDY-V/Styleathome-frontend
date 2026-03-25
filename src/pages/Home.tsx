import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import SessionBookingSection from "../components/SessionBookingSection";
import "./Home.css";

const IMG_MENS = "https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&q=80&w=600";
const IMG_WOMENS = "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=600";
const IMG_KIDS = "https://images.unsplash.com/photo-1519244703995-f4e0f30006d5?auto=format&fit=crop&q=80&w=600";
const IMG_FOOTWEAR = "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&q=80&w=600";
const IMG_ACCESSORIES = "https://images.unsplash.com/photo-1523206489230-c012c64b2b48?auto=format&fit=crop&q=80&w=600";
const IMG_NEW_ARRIVALS = "https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&q=80&w=600";
const IMG_HERO = "https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&q=80&w=1920";
const IMG_STREETWEAR = "https://images.unsplash.com/photo-1523398002811-999aa8d08739?auto=format&fit=crop&q=80&w=800";
const IMG_SUMMER = "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&q=80&w=800";

const TRENDING_PRODUCTS = [
  {
    id: 1, 
    name: "Classic White Sneakers",
    category: "Footwear",
    price: 2499.00,
    mrp: 3999.00,
    rating: 4.8,
    reviews: 124,
    imageUrl: "/images/orig_white_sneakers.png",
    description: "Premium casual white sneakers for men."
  },
  {
    id: 2,
    name: "Oversized Graphic Tee",
    category: "Tops",
    price: 899.00,
    mrp: 1499.00,
    rating: 4.5,
    reviews: 89,
    imageUrl: "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&q=80&w=400",
    description: "Trend"
  },
  {
    id: 3,
    name: "Classic Leather Jacket",
    category: "Outerwear",
    price: 5499.00,
    mrp: 8999.00,
    rating: 4.9,
    reviews: 312,
    imageUrl: "/images/orig_leather_jacket.png",
    description: "Classic black leather biker jacket."
  },
  {
    id: 4,
    name: "Urban Denim Jeans",
    category: "Pants",
    price: 1899.00,
    mrp: 2999.00,
    rating: 4.7,
    reviews: 56,
    imageUrl: "/images/mens_jeans.png",
    description: "Trend"
  }
];

const REVIEWS = [
  { id: 1, name: "Sarah M.", text: "Absolutely love the quality! My order arrived in exactly 2 days. The fitting is perfect.", rating: 5 },
  { id: 2, name: "Rahul T.", text: "The premium showcase at home was a game changer for me. Highly recommend the bespoke styling.", rating: 5 },
  { id: 3, name: "Priya K.", text: "Best ethnic collection I've found online. The unboxing experience feels so luxurious.", rating: 4 },
  { id: 4, name: "Aman D.", text: "Great streetwear options and the returns policy is genuinely hassle-free.", rating: 5 },
];

export const Home = () => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const calculateDiscount = (price: number, mrp: number) => {
    return Math.round(((mrp - price) / mrp) * 100);
  };

  return (
    <div className="home-page-premium">
      {/* 1. HERO SECTION */}
      <section className="premium-hero" style={{ backgroundImage: `url(${IMG_HERO})` }}>
        <div className="hero-overlay"></div>
        <div className="hero-content fade-in-up">
          <span className="hero-badge">New Season 2026</span>
          <h1>Elevate Your Everyday Style</h1>
          <p>Discover curated premium fashion that speaks your language. Shop the latest trends or book a personal stylist session at home.</p>
          <div className="hero-actions">
            <button className="btn-hero-primary" onClick={() => navigate("/products")}>Shop Products</button>
            <button className="btn-hero-secondary" onClick={() => navigate("/services")}>Book Services</button>
          </div>
        </div>
      </section>

      {/* NEW: SESSION BOOKING (High Priority Placement) */}
      <SessionBookingSection />

      {/* 2. SHOP BY CATEGORY */}
      <section className="category-section section-padding">
        <div className="section-header">
          <h2>Shop by Category</h2>
          <p>Explore our wide range of fashion aesthetics</p>
        </div>
        <div className="category-grid">
          <div className="cat-card" onClick={() => navigate('/products', { state: { category: 'Men' } })}>
            <img src={IMG_MENS} alt="Men's Fashion" />
            <div className="cat-card-content"><h3>Men</h3></div>
          </div>
          <div className="cat-card" onClick={() => navigate('/products', { state: { category: 'Women' } })}>
            <img src={IMG_WOMENS} alt="Women's Fashion" />
            <div className="cat-card-content"><h3>Women</h3></div>
          </div>
          <div className="cat-card" onClick={() => navigate('/products', { state: { category: 'Kids' } })}>
            <img src={IMG_KIDS} alt="Kids Fashion" />
            <div className="cat-card-content"><h3>Kids</h3></div>
          </div>
          <div className="cat-card" onClick={() => navigate('/products', { state: { category: 'Footwear' } })}>
            <img src={IMG_FOOTWEAR} alt="Footwear" />
            <div className="cat-card-content"><h3>Footwear</h3></div>
          </div>
          <div className="cat-card" onClick={() => navigate('/products', { state: { category: 'Accessories' } })}>
            <img src={IMG_ACCESSORIES} alt="Accessories" />
            <div className="cat-card-content"><h3>Accessories</h3></div>
          </div>
          <div className="cat-card" onClick={() => navigate('/products')}>
            <img src={IMG_NEW_ARRIVALS} alt="New Arrivals" />
            <div className="cat-card-content"><h3>New Arrivals</h3></div>
          </div>
        </div>
      </section>

      {/* 3. TRENDING PRODUCTS */}
      <section className="trending-section section-padding">
        <div className="section-header">
          <h2>Trending Right Now</h2>
          <p>Handpicked favorites from our community</p>
        </div>
        <div className="product-grid">
          {TRENDING_PRODUCTS.map((product) => {
            const isWished = isInWishlist(product.id);
            return (
              <div key={product.id} className="modern-product-card">
                <div className="modern-image-container">
                  <img src={product.imageUrl} alt={product.name} />
                  <span className="modern-discount-badge">{calculateDiscount(product.price, product.mrp)}% OFF</span>
                  <button
                    className={`modern-wishlist-btn ${isWished ? 'active' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleWishlist(product.id);
                    }}
                  >
                    ❤
                  </button>
                  <div className="modern-rating-badge">
                    {product.rating} ★ | {product.reviews}
                  </div>
                </div>
                <div className="modern-product-info">
                  <span className="modern-brand-name">{product.category}</span>
                  <h3 className="modern-product-title">{product.name}</h3>
                  <div className="modern-price-row">
                    <span className="price">₹{product.price.toFixed(2)}</span>
                    <span className="original-price">₹{product.mrp.toFixed(2)}</span>
                  </div>
                  <button
                    className="btn-add-to-cart"
                    onClick={async () => {
                      try {
                        await addToCart(product.id, 1);
                        alert("Added to cart successfully!");
                      } catch (err) {
                        alert("Please login to add items to your cart.");
                      }
                    }}
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. FEATURED COLLECTIONS */}
      <section className="collections-section section-padding">
        <div className="collection-split">
          <div className="col-banner" onClick={() => navigate('/products', { state: { category: 'Men' } })}>
            <img src={IMG_STREETWEAR} alt="Streetwear Collection" />
            <div className="col-text">
              <span className="col-tag">Men's Edit</span>
              <h2>Urban Streetwear</h2>
              <span className="col-link">Explore Collection &rarr;</span>
            </div>
          </div>
          <div className="col-banner" onClick={() => navigate('/products', { state: { category: 'Women' } })}>
            <img src={IMG_SUMMER} alt="Summer Collection" />
            <div className="col-text">
              <span className="col-tag">Women's Edit</span>
              <h2>Summer Breeze</h2>
              <span className="col-link">Explore Collection &rarr;</span>
            </div>
          </div>
        </div>
      </section>

      {/* 6. WHY CHOOSE US */}
      <section className="trust-features section-padding">
        <div className="feature-item">
          <div className="feature-icon">🚚</div>
          <h4>Fast Delivery</h4>
          <p>Within 2-3 business days</p>
        </div>
        <div className="feature-item">
          <div className="feature-icon">🔄</div>
          <h4>Easy Returns</h4>
          <p>15-day return policy</p>
        </div>
        <div className="feature-item">
          <div className="feature-icon">💳</div>
          <h4>Secure Payments</h4>
          <p>100% encrypted checkout</p>
        </div>
        <div className="feature-item">
          <div className="feature-icon">💎</div>
          <h4>Authentic Products</h4>
          <p>Sourced directly from brands</p>
        </div>
      </section>

      {/* 7. CUSTOMER REVIEWS */}
      <section className="reviews-section section-padding" style={{ backgroundColor: "#f9f9fa" }}>
        <div className="section-header">
          <h2>What Our Customers Say</h2>
          <p>Don't just take our word for it</p>
        </div>
        <div className="reviews-carousel">
          {REVIEWS.map(review => (
            <div key={review.id} className="review-card">
              <div className="review-stars">{"★".repeat(review.rating)}</div>
              <p className="review-text">"{review.text}"</p>
              <div className="review-author">- {review.name}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
