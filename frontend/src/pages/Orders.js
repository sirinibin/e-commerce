import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      console.log('Fetching user orders...');
      const { data } = await api.get('/orders/my-orders');
      console.log('Orders received:', data);
      setOrders(data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching orders:', error);
      console.error('Error details:', error.response?.data);
      setLoading(false);
    }
  };

  const toggleOrderDetails = (orderId) => {
    setExpandedOrder(expandedOrder === orderId ? null : orderId);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'delivered':
        return { bg: '#d4edda', color: '#155724' };
      case 'shipped':
        return { bg: '#cce5ff', color: '#004085' };
      case 'processing':
        return { bg: '#fff3cd', color: '#856404' };
      case 'cancelled':
        return { bg: '#f8d7da', color: '#721c24' };
      default:
        return { bg: '#e2e3e5', color: '#383d41' };
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ marginTop: '40px', textAlign: 'center' }}>
        <h2>Loading your orders...</h2>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="container" style={{ marginTop: '40px', textAlign: 'center' }}>
        <h1>My Orders</h1>
        <p style={{ fontSize: '18px', color: '#666', margin: '30px 0' }}>
          You haven't placed any orders yet
        </p>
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
          Start Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="container" style={{ marginTop: '40px', maxWidth: '1200px' }}>
      <h1>My Orders</h1>
      <p style={{ color: '#666', marginBottom: '30px' }}>
        Track and manage your orders
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {orders.map(order => {
          const statusColors = getStatusColor(order.status);
          const isExpanded = expandedOrder === order.id;

          return (
            <div
              key={order.id}
              style={{
                backgroundColor: 'white',
                border: '1px solid #dee2e6',
                borderRadius: '8px',
                overflow: 'hidden',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
              }}
            >
              {/* Order Header */}
              <div
                onClick={() => toggleOrderDetails(order.id)}
                style={{
                  padding: '20px',
                  cursor: 'pointer',
                  backgroundColor: '#f8f9fa',
                  borderBottom: isExpanded ? '1px solid #dee2e6' : 'none'
                }}
              >
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', alignItems: 'center' }}>
                  <div>
                    <p style={{ margin: '0 0 5px 0', fontSize: '12px', color: '#666', textTransform: 'uppercase' }}>
                      Order Number
                    </p>
                    <p style={{ margin: 0, fontWeight: 'bold', fontSize: '16px' }}>
                      {order.orderNumber}
                    </p>
                  </div>

                  <div>
                    <p style={{ margin: '0 0 5px 0', fontSize: '12px', color: '#666', textTransform: 'uppercase' }}>
                      Date
                    </p>
                    <p style={{ margin: 0, fontSize: '16px' }}>
                      {new Date(order.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  </div>

                  <div>
                    <p style={{ margin: '0 0 5px 0', fontSize: '12px', color: '#666', textTransform: 'uppercase' }}>
                      Total
                    </p>
                    <p style={{ margin: 0, fontWeight: 'bold', fontSize: '18px', color: '#28a745' }}>
                      ${parseFloat(order.totalAmount).toFixed(2)}
                    </p>
                  </div>

                  <div>
                    <p style={{ margin: '0 0 5px 0', fontSize: '12px', color: '#666', textTransform: 'uppercase' }}>
                      Status
                    </p>
                    <span
                      style={{
                        display: 'inline-block',
                        padding: '5px 15px',
                        borderRadius: '20px',
                        fontSize: '14px',
                        fontWeight: 'bold',
                        backgroundColor: statusColors.bg,
                        color: statusColors.color,
                        textTransform: 'capitalize'
                      }}
                    >
                      {order.status}
                    </span>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <button
                      style={{
                        padding: '8px 15px',
                        backgroundColor: '#007bff',
                        color: 'white',
                        border: 'none',
                        borderRadius: '5px',
                        cursor: 'pointer',
                        fontSize: '14px'
                      }}
                    >
                      {isExpanded ? 'Hide Details ▲' : 'View Details ▼'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Order Details (Expanded) */}
              {isExpanded && (
                <div style={{ padding: '20px' }}>
                  {/* Shipping Address */}
                  <div style={{ marginBottom: '20px' }}>
                    <h3 style={{ margin: '0 0 10px 0', fontSize: '16px', fontWeight: 'bold' }}>
                      Shipping Address
                    </h3>
                    <p style={{ margin: 0, color: '#666' }}>
                      {order.shippingAddress}
                    </p>
                  </div>

                  {/* Order Summary */}
                  <div style={{ marginBottom: '20px' }}>
                    <h3 style={{ margin: '0 0 10px 0', fontSize: '16px', fontWeight: 'bold' }}>
                      Order Summary
                    </h3>
                    <div style={{ display: 'flex', justifyContent: 'space-between', margin: '5px 0' }}>
                      <span>Subtotal:</span>
                      <span>${(parseFloat(order.totalAmount) - parseFloat(order.shippingCost || 10) - parseFloat(order.taxAmount || 0)).toFixed(2)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', margin: '5px 0' }}>
                      <span>Shipping:</span>
                      <span>${parseFloat(order.shippingCost || 10).toFixed(2)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', margin: '5px 0' }}>
                      <span>Tax:</span>
                      <span>${parseFloat(order.taxAmount || 0).toFixed(2)}</span>
                    </div>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      margin: '10px 0 0 0',
                      paddingTop: '10px',
                      borderTop: '2px solid #dee2e6',
                      fontSize: '18px',
                      fontWeight: 'bold'
                    }}>
                      <span>Total:</span>
                      <span style={{ color: '#28a745' }}>${parseFloat(order.totalAmount).toFixed(2)}</span>
                    </div>
                  </div>

                  {/* Order Items */}
                  <div>
                    <h3 style={{ margin: '0 0 15px 0', fontSize: '16px', fontWeight: 'bold' }}>
                      Items ({order.OrderItems?.length || 0})
                    </h3>

                    {order.OrderItems && order.OrderItems.length > 0 ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        {order.OrderItems.map((item, index) => (
                          <div
                            key={index}
                            style={{
                              display: 'flex',
                              gap: '15px',
                              padding: '15px',
                              backgroundColor: '#f8f9fa',
                              borderRadius: '8px'
                            }}
                          >
                            <img
                              src={item.productImage}
                              alt={item.productName}
                              style={{
                                width: '80px',
                                height: '80px',
                                objectFit: 'cover',
                                borderRadius: '5px'
                              }}
                            />
                            <div style={{ flex: 1 }}>
                              <h4 style={{ margin: '0 0 5px 0' }}>{item.productName}</h4>
                              <p style={{ margin: '5px 0', color: '#666' }}>
                                Quantity: {item.quantity}
                              </p>
                              <p style={{ margin: '5px 0', fontWeight: 'bold' }}>
                                ${parseFloat(item.price).toFixed(2)} each
                              </p>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                              <p style={{ margin: 0, fontSize: '18px', fontWeight: 'bold', color: '#007bff' }}>
                                ${(parseFloat(item.price) * item.quantity).toFixed(2)}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p style={{ color: '#666', fontStyle: 'italic' }}>No items found</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Orders;
