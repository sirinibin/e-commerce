import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';

const Cart = () => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async () => {
    try {
      const { data } = await api.get('/cart');
      setCartItems(data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching cart:', error);
      setLoading(false);
    }
  };

  const updateQuantity = async (itemId, newQuantity) => {
    if (newQuantity < 1) return;

    try {
      await api.put(`/cart/${itemId}`, { quantity: newQuantity });
      fetchCart();
    } catch (error) {
      console.error('Error updating quantity:', error);
      alert('Failed to update quantity');
    }
  };

  const removeItem = async (itemId) => {
    try {
      await api.delete(`/cart/${itemId}`);
      fetchCart();
    } catch (error) {
      console.error('Error removing item:', error);
      alert('Failed to remove item');
    }
  };

  const clearCart = async () => {
    if (!window.confirm('Are you sure you want to clear your cart?')) return;

    try {
      await api.delete('/cart');
      setCartItems([]);
    } catch (error) {
      console.error('Error clearing cart:', error);
      alert('Failed to clear cart');
    }
  };

  const calculateSubtotal = () => {
    return cartItems.reduce((sum, item) => sum + parseFloat(item.Product.price) * item.quantity, 0);
  };

  const calculateTax = () => {
    return calculateSubtotal() * 0.1;
  };

  const calculateTotal = () => {
    const subtotal = calculateSubtotal();
    const shipping = subtotal > 0 ? 10 : 0;
    const tax = calculateTax();
    return subtotal + shipping + tax;
  };

  if (loading) {
    return (
      <div className="container" style={{ marginTop: '40px', textAlign: 'center' }}>
        <h2>Loading cart...</h2>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="container" style={{ marginTop: '40px', textAlign: 'center' }}>
        <h1>Shopping Cart</h1>
        <p style={{ fontSize: '18px', color: '#666', margin: '20px 0' }}>Your cart is empty</p>
        <button
          onClick={() => navigate('/products')}
          style={{
            padding: '12px 30px',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer',
            fontSize: '16px'
          }}
        >
          Continue Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="container" style={{ marginTop: '40px', maxWidth: '1200px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <h1>Shopping Cart</h1>
        <button
          onClick={clearCart}
          style={{
            padding: '10px 20px',
            backgroundColor: '#dc3545',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer'
          }}
        >
          Clear Cart
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '30px' }}>
        {/* Cart Items */}
        <div>
          {cartItems.map(item => (
            <div key={item.id} style={{
              display: 'flex',
              gap: '20px',
              padding: '20px',
              backgroundColor: '#f8f9fa',
              borderRadius: '8px',
              marginBottom: '15px'
            }}>
              <img
                src={item.Product.image}
                alt={item.Product.name}
                style={{ width: '120px', height: '120px', objectFit: 'cover', borderRadius: '8px' }}
              />

              <div style={{ flex: 1 }}>
                <h3 style={{ margin: '0 0 10px 0' }}>{item.Product.name}</h3>
                <p style={{ color: '#666', margin: '5px 0' }}>{item.Product.category}</p>
                <p style={{ fontSize: '20px', fontWeight: 'bold', color: '#007bff', margin: '10px 0' }}>
                  ${parseFloat(item.Product.price).toFixed(2)}
                </p>

                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginTop: '15px' }}>
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    style={{
                      padding: '5px 15px',
                      backgroundColor: '#6c757d',
                      color: 'white',
                      border: 'none',
                      borderRadius: '5px',
                      cursor: 'pointer'
                    }}
                  >
                    -
                  </button>

                  <span style={{ fontSize: '18px', fontWeight: 'bold', minWidth: '30px', textAlign: 'center' }}>
                    {item.quantity}
                  </span>

                  <button
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    style={{
                      padding: '5px 15px',
                      backgroundColor: '#6c757d',
                      color: 'white',
                      border: 'none',
                      borderRadius: '5px',
                      cursor: 'pointer'
                    }}
                  >
                    +
                  </button>

                  <button
                    onClick={() => removeItem(item.id)}
                    style={{
                      padding: '5px 15px',
                      backgroundColor: '#dc3545',
                      color: 'white',
                      border: 'none',
                      borderRadius: '5px',
                      cursor: 'pointer',
                      marginLeft: '20px'
                    }}
                  >
                    Remove
                  </button>
                </div>
              </div>

              <div style={{ textAlign: 'right' }}>
                <p style={{ fontSize: '20px', fontWeight: 'bold' }}>
                  ${(parseFloat(item.Product.price) * item.quantity).toFixed(2)}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <div>
          <div style={{
            backgroundColor: '#f8f9fa',
            padding: '25px',
            borderRadius: '8px',
            position: 'sticky',
            top: '20px'
          }}>
            <h2 style={{ marginTop: 0 }}>Order Summary</h2>

            <div style={{ borderBottom: '1px solid #dee2e6', paddingBottom: '15px', marginBottom: '15px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', margin: '10px 0' }}>
                <span>Subtotal:</span>
                <span>${calculateSubtotal().toFixed(2)}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', margin: '10px 0' }}>
                <span>Shipping:</span>
                <span>$10.00</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', margin: '10px 0' }}>
                <span>Tax (10%):</span>
                <span>${calculateTax().toFixed(2)}</span>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '20px', fontWeight: 'bold', marginBottom: '20px' }}>
              <span>Total:</span>
              <span style={{ color: '#007bff' }}>${calculateTotal().toFixed(2)}</span>
            </div>

            <button
              onClick={() => navigate('/checkout')}
              style={{
                width: '100%',
                padding: '15px',
                backgroundColor: '#28a745',
                color: 'white',
                border: 'none',
                borderRadius: '5px',
                cursor: 'pointer',
                fontSize: '18px',
                fontWeight: 'bold'
              }}
            >
              Proceed to Checkout
            </button>

            <button
              onClick={() => navigate('/products')}
              style={{
                width: '100%',
                padding: '12px',
                backgroundColor: 'transparent',
                color: '#007bff',
                border: '1px solid #007bff',
                borderRadius: '5px',
                cursor: 'pointer',
                fontSize: '16px',
                marginTop: '10px'
              }}
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
