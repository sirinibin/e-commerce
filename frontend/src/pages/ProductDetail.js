import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const ProductDetail = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchProduct();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchProduct = async () => {
    try {
      const { data } = await api.get(`/products/${id}`);
      setProduct(data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching product:', error);
      setLoading(false);
    }
  };

  const addToCart = async () => {
    if (!user) {
      alert('Please login to add items to cart');
      navigate('/login');
      return;
    }

    try {
      await api.post('/cart', { productId: product.id, quantity });
      alert(`Added ${quantity} ${product.name}(s) to cart!`);
      setQuantity(1);
    } catch (error) {
      console.error('Error adding to cart:', error);
      alert('Failed to add product to cart');
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ marginTop: '40px', textAlign: 'center' }}>
        <h2>Loading product...</h2>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container" style={{ marginTop: '40px', textAlign: 'center' }}>
        <h2>Product not found</h2>
        <button
          onClick={() => navigate('/products')}
          style={{
            padding: '12px 30px',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer',
            fontSize: '16px',
            marginTop: '20px'
          }}
        >
          Back to Products
        </button>
      </div>
    );
  }

  return (
    <div className="container" style={{ marginTop: '40px', maxWidth: '1200px' }}>
      <button
        onClick={() => navigate('/products')}
        style={{
          padding: '10px 20px',
          backgroundColor: '#6c757d',
          color: 'white',
          border: 'none',
          borderRadius: '5px',
          cursor: 'pointer',
          marginBottom: '30px'
        }}
      >
        ← Back to Products
      </button>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '50px' }}>
        {/* Product Image */}
        <div>
          <img
            src={product.image}
            alt={product.name}
            style={{
              width: '100%',
              maxHeight: '500px',
              objectFit: 'cover',
              borderRadius: '12px',
              boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
            }}
          />
        </div>

        {/* Product Details */}
        <div>
          <div style={{ marginBottom: '10px' }}>
            <span style={{
              backgroundColor: '#007bff',
              color: 'white',
              padding: '5px 15px',
              borderRadius: '20px',
              fontSize: '14px',
              fontWeight: 'bold'
            }}>
              {product.category}
            </span>
          </div>

          <h1 style={{ margin: '20px 0 10px 0', fontSize: '32px' }}>{product.name}</h1>

          <p style={{ color: '#666', fontSize: '18px', marginBottom: '20px' }}>
            by {product.brand}
          </p>

          <div style={{
            fontSize: '36px',
            fontWeight: 'bold',
            color: '#28a745',
            marginBottom: '20px'
          }}>
            ${parseFloat(product.price).toFixed(2)}
          </div>

          <div style={{
            padding: '20px',
            backgroundColor: '#f8f9fa',
            borderRadius: '8px',
            marginBottom: '25px'
          }}>
            <p style={{ margin: '0 0 10px 0', fontSize: '16px' }}>
              <strong>Stock:</strong> {product.stock > 0 ? (
                <span style={{ color: '#28a745' }}>{product.stock} available</span>
              ) : (
                <span style={{ color: '#dc3545' }}>Out of stock</span>
              )}
            </p>
            <p style={{ margin: '0', fontSize: '16px' }}>
              <strong>SKU:</strong> {product.id}
            </p>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <h3>Description</h3>
            <p style={{ color: '#666', lineHeight: '1.6', fontSize: '16px' }}>
              {product.description}
            </p>
          </div>

          {/* Quantity Selector */}
          <div style={{ marginBottom: '25px' }}>
            <label style={{ display: 'block', marginBottom: '10px', fontWeight: 'bold' }}>
              Quantity:
            </label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                disabled={quantity <= 1}
                style={{
                  padding: '10px 20px',
                  backgroundColor: quantity <= 1 ? '#dee2e6' : '#6c757d',
                  color: 'white',
                  border: 'none',
                  borderRadius: '5px',
                  cursor: quantity <= 1 ? 'not-allowed' : 'pointer',
                  fontSize: '18px',
                  fontWeight: 'bold'
                }}
              >
                -
              </button>

              <span style={{ fontSize: '24px', fontWeight: 'bold', minWidth: '50px', textAlign: 'center' }}>
                {quantity}
              </span>

              <button
                onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                disabled={quantity >= product.stock}
                style={{
                  padding: '10px 20px',
                  backgroundColor: quantity >= product.stock ? '#dee2e6' : '#6c757d',
                  color: 'white',
                  border: 'none',
                  borderRadius: '5px',
                  cursor: quantity >= product.stock ? 'not-allowed' : 'pointer',
                  fontSize: '18px',
                  fontWeight: 'bold'
                }}
              >
                +
              </button>
            </div>
          </div>

          {/* Add to Cart Button */}
          <button
            onClick={addToCart}
            disabled={product.stock === 0}
            style={{
              width: '100%',
              padding: '18px',
              backgroundColor: product.stock === 0 ? '#6c757d' : '#28a745',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: product.stock === 0 ? 'not-allowed' : 'pointer',
              fontSize: '20px',
              fontWeight: 'bold',
              marginBottom: '15px'
            }}
          >
            {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
          </button>

          <button
            onClick={() => navigate('/cart')}
            style={{
              width: '100%',
              padding: '15px',
              backgroundColor: 'transparent',
              color: '#007bff',
              border: '2px solid #007bff',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '18px',
              fontWeight: 'bold'
            }}
          >
            View Cart
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
