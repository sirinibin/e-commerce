import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getProducts } from '../utils/api';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const loadProducts = async () => {
    try {
      const data = await getProducts({ search });
      setProducts(data.products);
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (productId) => {
    if (!user) {
      alert('Please login to add items to cart');
      navigate('/login');
      return;
    }

    try {
      await api.post('/cart', { productId, quantity: 1 });
      alert('Product added to cart!');
    } catch (error) {
      console.error('Error adding to cart:', error);
      alert('Failed to add product to cart');
    }
  };

  if (loading) return <div className="container" style={{ marginTop: '40px' }}>Loading...</div>;

  return (
    <div className="container" style={{ marginTop: '40px' }}>
      <h1>Our Products</h1>
      <input
        type="text"
        placeholder="Search products..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ maxWidth: '400px', marginBottom: '30px' }}
      />

      <div className="grid">
        {products.map(product => (
          <div key={product.id} className="card">
            <img src={product.image} alt={product.name} style={{ width: '100%', height: '200px', objectFit: 'cover', borderRadius: '8px', marginBottom: '15px' }} />
            <h3>{product.name}</h3>
            <p style={{ color: '#718096', marginBottom: '10px' }}>{product.brand}</p>
            <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#3182ce', marginBottom: '15px' }}>
              ${product.price}
            </p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <Link to={`/products/${product.id}`} className="btn btn-primary" style={{ textDecoration: 'none', flex: 1, textAlign: 'center' }}>
                View Details
              </Link>
              <button
                onClick={() => addToCart(product.id)}
                className="btn"
                style={{
                  flex: 1,
                  backgroundColor: '#28a745',
                  color: 'white',
                  border: 'none',
                  padding: '12px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '16px',
                  fontWeight: 'bold'
                }}
              >
                Add to Cart
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Products;
