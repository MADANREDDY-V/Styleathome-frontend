import { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import api from '../api';
import { SAMPLE_PRODUCTS } from '../data/sampleProducts';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { ShoppingCart, Calendar } from 'lucide-react';

export const ProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [item, setItem] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);
  
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const isTypeService = queryParams.get('type') === 'service';

  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const endpoint = isTypeService ? `/services/${id}` : `/products/${id}`;
        const response = await api.get(endpoint);
        setItem(response.data);
      } catch (error) {
        console.error("Failed to fetch details", error);
        if (!isTypeService) {
          const fallback = SAMPLE_PRODUCTS.find((p) => p.id === Number(id));
          setItem(fallback ?? null);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [id, isTypeService]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) return navigate('/login');
    setAddingToCart(true);
    try {
      await addToCart(Number(id), 1);
      alert("Added to cart successfully!");
    } catch (error) {
      alert("Failed to add to cart");
    } finally {
      setAddingToCart(false);
    }
  };

  const handleBookSession = () => {
    if (!isAuthenticated) return navigate('/login');
    // For hybrid feature: If it's a product, we route them to a generic booking page or modal
    // If it's a service, we route them to its specific booking slots
    navigate(`/book?${isTypeService ? `serviceId=${id}` : `relatedProductId=${id}`}`);
  };

  if (loading) return <div className="text-center py-20">Loading details...</div>;
  if (!item) return <div className="text-center py-20">Item not found.</div>;

  return (
    <div className="bg-white min-h-screen pt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="lg:grid lg:grid-cols-2 lg:gap-x-8 xl:gap-x-16">
          <div className="lg:max-w-lg lg:self-end">
            <div className="mt-4">
              <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">{item.name}</h1>
            </div>
            <section aria-labelledby="information-heading" className="mt-4">
              <h2 id="information-heading" className="sr-only">Product information</h2>
              <div className="flex items-center">
                <p className="text-2xl text-gray-900 sm:text-3xl">${item.price?.toFixed(2)}</p>
                {isTypeService && (
                  <div className="ml-4 pl-4 border-l border-gray-300">
                    <p className="text-sm text-gray-500">{item.durationMinutes} min session</p>
                  </div>
                )}
              </div>
              <div className="mt-6 space-y-6 text-base text-gray-500">
                <p>{item.description}</p>
              </div>
            </section>
          </div>

          <div className="mt-10 lg:mt-0 lg:col-start-2 lg:row-span-2 lg:self-center">
            <div className="aspect-w-1 aspect-h-1 rounded-lg overflow-hidden bg-gray-100 placeholder-image">
              {item.imageUrl ? (
                <img src={item.imageUrl} alt={item.name} className="w-full h-full object-center object-cover" />
              ) : (
                <div className="w-full h-96 flex items-center justify-center text-gray-400">No Image Available</div>
              )}
            </div>
          </div>

          <div className="mt-10 lg:max-w-lg lg:col-start-1 lg:row-start-2 lg:self-start border-t border-gray-200 pt-8">
            <div className="space-y-4">
              {!isTypeService && (
                <button
                  onClick={handleAddToCart}
                  disabled={addingToCart}
                  className="w-full bg-primary-600 border border-transparent rounded-md shadow-sm py-3 px-4 text-base font-medium text-white hover:bg-primary-700 flex justify-center items-center"
                >
                  <ShoppingCart className="mr-2 h-5 w-5" />
                  {addingToCart ? "Adding..." : "Add to Cart"}
                </button>
              )}
              
              <button
                onClick={handleBookSession}
                className={`w-full border rounded-md shadow-sm py-3 px-4 text-base font-medium flex justify-center items-center ${isTypeService ? 'bg-primary-600 border-transparent text-white hover:bg-primary-700' : 'bg-white border-primary-600 text-primary-600 hover:bg-primary-50'}`}
              >
                <Calendar className="mr-2 h-5 w-5" />
                Book a Session
              </button>
              {!isTypeService && (
                  <p className="text-sm text-gray-500 text-center mt-2">Need advice before buying? Book a consultation session!</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
