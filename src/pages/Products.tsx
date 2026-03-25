import { useEffect, useState, useMemo } from 'react';
import { useNavigate, useLocation } from "react-router-dom";
import api from '../api';
import "./Products.css";
import { ProductGrid } from '../components/ProductGrid';
import type { Product } from '../types';

export const Products = () => {
    const navigate = useNavigate();
    const location = useLocation();
    
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const initialCategory = location.state?.category || "";
    const [selectedCategory, setSelectedCategory] = useState(initialCategory);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await api.get('/products');
                setProducts(response.data);
            } catch (error) {
                console.error("Failed to fetch products", error);
            } finally {
                setLoading(false);
            }
        };
        fetchProducts();
    }, []);

    // Also update selected category if navigation state changes while on the page
    useEffect(() => {
        if (location.state?.category) {
            setSelectedCategory(location.state.category);
        }
    }, [location.state?.category]);

    const categories = useMemo(() => Array.from(new Set(products.map(p => p.category))), [products]);

    const handleCategoryFilter = (category: string) => {
        setSelectedCategory(category === selectedCategory ? "" : category);
    };

    const filteredProducts = selectedCategory
        ? products.filter((product) => product.category === selectedCategory)
        : products;

    if (loading) return <div className="text-center py-20" style={{marginTop: '100px'}}>Loading premium products...</div>;

    return (
        <div className="products-page">
            <div className="page-header">
                <h1>Our Collection</h1>
                <button className="btn btn-link" onClick={() => navigate("/cart")}>
                    View Cart
                </button>
            </div>

            {/* Category Filter */}
            <div className="category-filter">
                <button
                    className={`category-filter-btn ${selectedCategory === "" ? "active" : ""}`}
                    onClick={() => handleCategoryFilter("")}
                >
                    All Categories
                </button>

                {categories.map((category) => (
                    <button
                        key={category}
                        className={`category-filter-btn ${selectedCategory === category ? "active" : ""}`}
                        onClick={() => handleCategoryFilter(category)}
                    >
                        {category}
                    </button>
                ))}
            </div>

            {/* Product Grid */}
            <div style={{ marginTop: '20px' }}>
                <ProductGrid products={filteredProducts} />
            </div>
        </div>
    );
};
