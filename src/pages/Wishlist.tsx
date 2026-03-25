import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { Heart } from 'lucide-react';
import api from '../api';
import './Products.css';

export const Wishlist = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { wishlistItems, toggleWishlist } = useWishlist();

  useEffect(() => {
    const fetchWishlist = async () => {
      try {
        const response = await api.get('/products');
        const list = response.data.filter((p: any) => wishlistItems.includes(p.id));
        setProducts(list);
      } catch (error) {
        console.error("Failed to fetch products for wishlist", error);
      } finally {
        setLoading(false);
      }
    };

    fetchWishlist();
  }, [wishlistItems]);

  const handleAddToCart = async (e: React.MouseEvent, productId: number) => {
    e.stopPropagation();
    try {
      await addToCart(productId, 1);
      alert("Added to cart successfully!");
    } catch (error) {
      alert("Please login to add items to your cart.");
    }
  };

  if (loading) return <div className="text-center py-20" style={{marginTop: '100px'}}>Loading your wishlist...</div>;

  return (
    <div className="products-page">
      <div className="products-header" style={{backgroundColor: '#faf5ff', color: '#6b21a8', padding: '60px 20px', textAlign: 'center'}}>
        <h1 style={{fontSize: '3rem', margin: '0 0 10px 0'}}>Your Wishlist</h1>
        <p style={{fontSize: '1.2rem', color: '#7e22ce', maxWidth: '600px', margin: '0 auto'}}>All your favorite curated items, saved in one place.</p>
      </div>

      <div className="products-container" style={{maxWidth: '1200px', margin: '0 auto', padding: '40px 20px'}}>
        {products.length === 0 ? (
          <div className="text-center py-10">
             <h3 style={{fontSize: '1.5rem', color: '#374151', marginBottom: '15px'}}>Your wishlist is incredibly empty.</h3>
             <button onClick={() => navigate('/products')} style={{padding: '10px 25px', backgroundColor: '#6b21a8', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer'}}>Discover Fashion</button>
          </div>
        ) : (
          <div className="products-grid" style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '30px'}}>
            {products.map((product) => (
              <div 
                key={product.id} 
                className="product-card"
                onClick={() => navigate(`/products/${product.id}`)}
                style={{cursor: 'pointer', border: '1px solid #eee', borderRadius: '12px', overflow: 'hidden', transition: 'all 0.3s ease', position: 'relative'}}
              >
                <div style={{position: 'relative', height: '350px'}}>
                  <img 
                    src={product.imageUrl} 
                    alt={product.name}
                    style={{width: '100%', height: '100%', objectFit: 'cover'}} 
                  />
                  <button 
                    onClick={(e) => { e.stopPropagation(); toggleWishlist(product.id); }}
                    className="wishlist-btn"
                    style={{
                      position: 'absolute', top: '15px', right: '15px', background: 'white', 
                      border: 'none', borderRadius: '50%', width: '40px', height: '40px', 
                      display: 'flex', alignItems: 'center', justifyContent: 'center', 
                      cursor: 'pointer', boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
                    }}
                  >
                    <Heart size={20} fill="#ff3f6c" color="#ff3f6c" />
                  </button>
                </div>
                <div className="product-info" style={{padding: '20px'}}>
                  <p style={{color: '#666', textTransform: 'uppercase', fontSize: '0.8rem', letterSpacing: '1px', marginBottom: '8px'}}>{product.category}</p>
                  <h3 style={{margin: '0 0 10px 0', fontSize: '1.2rem', color: '#111827'}}>{product.name}</h3>
                  <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                    <span style={{fontSize: '1.25rem', fontWeight: 'bold', color: '#111827'}}>
                      ₹{Number(product.price).toFixed(2)}
                    </span>
                    <button 
                      className="btn btn-primary"
                      onClick={(e) => handleAddToCart(e, product.id)}
                      style={{padding: '8px 20px', borderRadius: '6px', backgroundColor: '#6b21a8'}}
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Wishlist;
