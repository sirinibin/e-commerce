import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import api from '../utils/api';

const stripePromise = loadStripe(process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY);

const CheckoutForm = () => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'US'
  });

  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();

  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async () => {
    try {
      const { data } = await api.get('/cart');
      setCartItems(data);
    } catch (error) {
      console.error('Error fetching cart:', error);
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
    const shipping = 10;
    const tax = calculateTax();
    return subtotal + shipping + tax;
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    if (cartItems.length === 0) {
      alert('Your cart is empty');
      return;
    }

    setLoading(true);

    try {
      // Create order
      const shippingAddress = `${formData.address}, ${formData.city}, ${formData.state} ${formData.zipCode}, ${formData.country}`;

      console.log('Creating order...');
      const { data: order } = await api.post('/orders', {
        shippingAddress,
        paymentMethod: 'stripe'
      });

      console.log('Order created:', order);

      if (!order.stripePaymentIntentId) {
        console.error('No payment intent ID received');
        alert('Payment setup failed. Please try again.');
        setLoading(false);
        return;
      }

      // Process payment with Stripe
      console.log('Processing payment with Stripe...');
      const result = await stripe.confirmCardPayment(
        order.stripePaymentIntentId,
        {
          payment_method: {
            card: elements.getElement(CardElement),
            billing_details: {
              name: formData.fullName,
              email: formData.email,
              phone: formData.phone,
              address: {
                line1: formData.address,
                city: formData.city,
                state: formData.state,
                postal_code: formData.zipCode,
                country: formData.country
              }
            }
          }
        }
      );

      console.log('Stripe result:', result);

      if (result.error) {
        console.error('Payment error:', result.error);
        alert(`Payment failed: ${result.error.message}`);
        setLoading(false);
        return;
      }

      if (result.paymentIntent && result.paymentIntent.status === 'succeeded') {
        console.log('Payment succeeded!');
        alert(`Order placed successfully! Order Number: ${order.orderNumber}`);
        navigate('/orders');
      } else {
        console.error('Unexpected payment status:', result.paymentIntent?.status);
        alert('Payment processing incomplete. Please contact support.');
        setLoading(false);
      }
    } catch (error) {
      console.error('Checkout error:', error);
      console.error('Error details:', error.response?.data || error.message);
      alert(`Failed to process order: ${error.response?.data?.message || error.message}`);
      setLoading(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="container" style={{ marginTop: '40px', textAlign: 'center' }}>
        <h1>Checkout</h1>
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
      <h1>Checkout</h1>

      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '40px', marginTop: '30px' }}>
        {/* Checkout Form */}
        <div>
          <form onSubmit={handleSubmit}>
            <div style={{ backgroundColor: '#f8f9fa', padding: '25px', borderRadius: '8px', marginBottom: '20px' }}>
              <h2 style={{ marginTop: 0 }}>Shipping Information</h2>

              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Full Name *</label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                  style={{
                    width: '100%',
                    padding: '10px',
                    borderRadius: '5px',
                    border: '1px solid #ced4da',
                    fontSize: '16px'
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Email *</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    style={{
                      width: '100%',
                      padding: '10px',
                      borderRadius: '5px',
                      border: '1px solid #ced4da',
                      fontSize: '16px'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Phone *</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                    style={{
                      width: '100%',
                      padding: '10px',
                      borderRadius: '5px',
                      border: '1px solid #ced4da',
                      fontSize: '16px'
                    }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Address *</label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  required
                  style={{
                    width: '100%',
                    padding: '10px',
                    borderRadius: '5px',
                    border: '1px solid #ced4da',
                    fontSize: '16px'
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '15px', marginBottom: '15px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>City *</label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    required
                    style={{
                      width: '100%',
                      padding: '10px',
                      borderRadius: '5px',
                      border: '1px solid #ced4da',
                      fontSize: '16px'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>State *</label>
                  <input
                    type="text"
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    required
                    style={{
                      width: '100%',
                      padding: '10px',
                      borderRadius: '5px',
                      border: '1px solid #ced4da',
                      fontSize: '16px'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>ZIP Code *</label>
                  <input
                    type="text"
                    name="zipCode"
                    value={formData.zipCode}
                    onChange={handleChange}
                    required
                    style={{
                      width: '100%',
                      padding: '10px',
                      borderRadius: '5px',
                      border: '1px solid #ced4da',
                      fontSize: '16px'
                    }}
                  />
                </div>
              </div>
            </div>

            <div style={{ backgroundColor: '#f8f9fa', padding: '25px', borderRadius: '8px', marginBottom: '20px' }}>
              <h2 style={{ marginTop: 0 }}>Payment Information</h2>

              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '10px', fontWeight: 'bold' }}>Card Details *</label>
                <div style={{
                  padding: '12px',
                  border: '1px solid #ced4da',
                  borderRadius: '5px',
                  backgroundColor: 'white'
                }}>
                  <CardElement options={{
                    style: {
                      base: {
                        fontSize: '16px',
                        color: '#424770',
                        '::placeholder': {
                          color: '#aab7c4',
                        },
                      },
                      invalid: {
                        color: '#9e2146',
                      },
                    },
                  }} />
                </div>
                <p style={{ fontSize: '14px', color: '#666', marginTop: '10px' }}>
                  Test card: 4242 4242 4242 4242 | Any future date | Any CVC
                </p>
              </div>
            </div>

            <button
              type="submit"
              disabled={!stripe || loading}
              style={{
                width: '100%',
                padding: '15px',
                backgroundColor: loading ? '#6c757d' : '#28a745',
                color: 'white',
                border: 'none',
                borderRadius: '5px',
                cursor: loading ? 'not-allowed' : 'pointer',
                fontSize: '18px',
                fontWeight: 'bold'
              }}
            >
              {loading ? 'Processing...' : 'Place Order'}
            </button>
          </form>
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

            <div style={{ maxHeight: '300px', overflowY: 'auto', marginBottom: '20px' }}>
              {cartItems.map(item => (
                <div key={item.id} style={{
                  display: 'flex',
                  gap: '15px',
                  marginBottom: '15px',
                  paddingBottom: '15px',
                  borderBottom: '1px solid #dee2e6'
                }}>
                  <img
                    src={item.Product.image}
                    alt={item.Product.name}
                    style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '5px' }}
                  />
                  <div style={{ flex: 1 }}>
                    <p style={{ margin: '0 0 5px 0', fontWeight: 'bold', fontSize: '14px' }}>
                      {item.Product.name}
                    </p>
                    <p style={{ margin: 0, fontSize: '14px', color: '#666' }}>
                      Qty: {item.quantity} × ${parseFloat(item.Product.price).toFixed(2)}
                    </p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ margin: 0, fontWeight: 'bold' }}>
                      ${(parseFloat(item.Product.price) * item.quantity).toFixed(2)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ borderTop: '2px solid #dee2e6', paddingTop: '15px' }}>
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

              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '20px',
                fontWeight: 'bold',
                marginTop: '15px',
                paddingTop: '15px',
                borderTop: '2px solid #dee2e6'
              }}>
                <span>Total:</span>
                <span style={{ color: '#28a745' }}>${calculateTotal().toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const Checkout = () => {
  return (
    <Elements stripe={stripePromise}>
      <CheckoutForm />
    </Elements>
  );
};

export default Checkout;
