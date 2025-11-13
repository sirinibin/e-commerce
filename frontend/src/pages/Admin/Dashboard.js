import React, { useState, useEffect } from 'react';
import api from '../../utils/api';

const Dashboard = () => {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('orders'); // 'orders' or 'products'

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      console.log('Fetching admin data...');
      const [ordersRes, productsRes] = await Promise.all([
        api.get('/orders/admin/orders'),
        api.get('/products')
      ]);
      console.log('Admin orders received:', ordersRes.data);
      console.log('Products received:', productsRes.data);
      setOrders(ordersRes.data);
      setProducts(productsRes.data.products || productsRes.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching admin data:', error);
      console.error('Error details:', error.response?.data);
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      console.log('Updating order status:', orderId, 'to', newStatus);
      await api.put(`/orders/admin/orders/${orderId}`, { status: newStatus });
      alert('Order status updated successfully!');
      fetchData(); // Refresh data
    } catch (error) {
      console.error('Error updating order:', error);
      console.error('Error details:', error.response?.data);
      alert('Failed to update order status');
    }
  };

  const calculateStats = () => {
    const totalRevenue = orders.reduce((sum, order) => sum + parseFloat(order.totalAmount || 0), 0);
    const pendingOrders = orders.filter(o => o.status === 'pending').length;
    const completedOrders = orders.filter(o => o.status === 'delivered').length;

    return {
      totalOrders: orders.length,
      totalRevenue: totalRevenue.toFixed(2),
      pendingOrders,
      completedOrders,
      totalProducts: products.length
    };
  };

  if (loading) {
    return (
      <div className="container" style={{ marginTop: '40px', textAlign: 'center' }}>
        <h2>Loading admin dashboard...</h2>
      </div>
    );
  }

  const stats = calculateStats();

  return (
    <div className="container" style={{ marginTop: '40px', maxWidth: '1400px' }}>
      <h1>Admin Dashboard</h1>

      {/* Statistics Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginTop: '30px', marginBottom: '40px' }}>
        <div style={{ backgroundColor: '#007bff', color: 'white', padding: '20px', borderRadius: '8px', textAlign: 'center' }}>
          <h3 style={{ margin: '0 0 10px 0', fontSize: '16px' }}>Total Orders</h3>
          <p style={{ margin: 0, fontSize: '32px', fontWeight: 'bold' }}>{stats.totalOrders}</p>
        </div>

        <div style={{ backgroundColor: '#28a745', color: 'white', padding: '20px', borderRadius: '8px', textAlign: 'center' }}>
          <h3 style={{ margin: '0 0 10px 0', fontSize: '16px' }}>Total Revenue</h3>
          <p style={{ margin: 0, fontSize: '32px', fontWeight: 'bold' }}>${stats.totalRevenue}</p>
        </div>

        <div style={{ backgroundColor: '#ffc107', color: 'white', padding: '20px', borderRadius: '8px', textAlign: 'center' }}>
          <h3 style={{ margin: '0 0 10px 0', fontSize: '16px' }}>Pending Orders</h3>
          <p style={{ margin: 0, fontSize: '32px', fontWeight: 'bold' }}>{stats.pendingOrders}</p>
        </div>

        <div style={{ backgroundColor: '#17a2b8', color: 'white', padding: '20px', borderRadius: '8px', textAlign: 'center' }}>
          <h3 style={{ margin: '0 0 10px 0', fontSize: '16px' }}>Completed Orders</h3>
          <p style={{ margin: 0, fontSize: '32px', fontWeight: 'bold' }}>{stats.completedOrders}</p>
        </div>

        <div style={{ backgroundColor: '#6c757d', color: 'white', padding: '20px', borderRadius: '8px', textAlign: 'center' }}>
          <h3 style={{ margin: '0 0 10px 0', fontSize: '16px' }}>Total Products</h3>
          <p style={{ margin: 0, fontSize: '32px', fontWeight: 'bold' }}>{stats.totalProducts}</p>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ borderBottom: '2px solid #dee2e6', marginBottom: '20px' }}>
        <button
          onClick={() => setActiveTab('orders')}
          style={{
            padding: '12px 30px',
            backgroundColor: activeTab === 'orders' ? '#007bff' : 'transparent',
            color: activeTab === 'orders' ? 'white' : '#007bff',
            border: 'none',
            borderBottom: activeTab === 'orders' ? '3px solid #007bff' : 'none',
            cursor: 'pointer',
            fontSize: '16px',
            fontWeight: 'bold',
            marginRight: '10px'
          }}
        >
          Orders Management
        </button>

        <button
          onClick={() => setActiveTab('products')}
          style={{
            padding: '12px 30px',
            backgroundColor: activeTab === 'products' ? '#007bff' : 'transparent',
            color: activeTab === 'products' ? 'white' : '#007bff',
            border: 'none',
            borderBottom: activeTab === 'products' ? '3px solid #007bff' : 'none',
            cursor: 'pointer',
            fontSize: '16px',
            fontWeight: 'bold'
          }}
        >
          Products Overview
        </button>
      </div>

      {/* Orders Tab */}
      {activeTab === 'orders' && (
        <div>
          <h2>All Orders</h2>

          {orders.length === 0 ? (
            <p style={{ textAlign: 'center', color: '#666', fontSize: '18px', marginTop: '40px' }}>
              No orders yet
            </p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'white', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f8f9fa', borderBottom: '2px solid #dee2e6' }}>
                    <th style={{ padding: '15px', textAlign: 'left' }}>Order #</th>
                    <th style={{ padding: '15px', textAlign: 'left' }}>Date</th>
                    <th style={{ padding: '15px', textAlign: 'left' }}>Customer</th>
                    <th style={{ padding: '15px', textAlign: 'left' }}>Items</th>
                    <th style={{ padding: '15px', textAlign: 'left' }}>Total</th>
                    <th style={{ padding: '15px', textAlign: 'left' }}>Status</th>
                    <th style={{ padding: '15px', textAlign: 'left' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map(order => (
                    <tr key={order.id} style={{ borderBottom: '1px solid #dee2e6' }}>
                      <td style={{ padding: '15px', fontWeight: 'bold' }}>{order.orderNumber}</td>
                      <td style={{ padding: '15px' }}>{new Date(order.createdAt).toLocaleDateString()}</td>
                      <td style={{ padding: '15px' }}>User #{order.userId}</td>
                      <td style={{ padding: '15px' }}>{order.OrderItems?.length || 0} items</td>
                      <td style={{ padding: '15px', fontWeight: 'bold', color: '#28a745' }}>
                        ${parseFloat(order.totalAmount).toFixed(2)}
                      </td>
                      <td style={{ padding: '15px' }}>
                        <span style={{
                          padding: '5px 12px',
                          borderRadius: '20px',
                          fontSize: '14px',
                          fontWeight: 'bold',
                          backgroundColor:
                            order.status === 'delivered' ? '#d4edda' :
                              order.status === 'shipped' ? '#cce5ff' :
                                order.status === 'processing' ? '#fff3cd' :
                                  '#f8d7da',
                          color:
                            order.status === 'delivered' ? '#155724' :
                              order.status === 'shipped' ? '#004085' :
                                order.status === 'processing' ? '#856404' :
                                  '#721c24'
                        }}>
                          {order.status}
                        </span>
                      </td>
                      <td style={{ padding: '15px' }}>
                        <select
                          value={order.status}
                          onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                          style={{
                            padding: '8px 12px',
                            borderRadius: '5px',
                            border: '1px solid #ced4da',
                            fontSize: '14px',
                            cursor: 'pointer'
                          }}
                        >
                          <option value="pending">Pending</option>
                          <option value="processing">Processing</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Products Tab */}
      {activeTab === 'products' && (
        <div>
          <h2>Products Overview</h2>

          {products.length === 0 ? (
            <p style={{ textAlign: 'center', color: '#666', fontSize: '18px', marginTop: '40px' }}>
              No products found
            </p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'white', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f8f9fa', borderBottom: '2px solid #dee2e6' }}>
                    <th style={{ padding: '15px', textAlign: 'left' }}>Image</th>
                    <th style={{ padding: '15px', textAlign: 'left' }}>Name</th>
                    <th style={{ padding: '15px', textAlign: 'left' }}>Category</th>
                    <th style={{ padding: '15px', textAlign: 'left' }}>Brand</th>
                    <th style={{ padding: '15px', textAlign: 'left' }}>Price</th>
                    <th style={{ padding: '15px', textAlign: 'left' }}>Stock</th>
                    <th style={{ padding: '15px', textAlign: 'left' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map(product => (
                    <tr key={product.id} style={{ borderBottom: '1px solid #dee2e6' }}>
                      <td style={{ padding: '15px' }}>
                        <img
                          src={product.image}
                          alt={product.name}
                          style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '5px' }}
                        />
                      </td>
                      <td style={{ padding: '15px', fontWeight: 'bold' }}>{product.name}</td>
                      <td style={{ padding: '15px' }}>{product.category}</td>
                      <td style={{ padding: '15px' }}>{product.brand}</td>
                      <td style={{ padding: '15px', fontWeight: 'bold', color: '#28a745' }}>
                        ${parseFloat(product.price).toFixed(2)}
                      </td>
                      <td style={{ padding: '15px' }}>
                        <span style={{
                          color: product.stock > 10 ? '#28a745' : product.stock > 0 ? '#ffc107' : '#dc3545',
                          fontWeight: 'bold'
                        }}>
                          {product.stock} units
                        </span>
                      </td>
                      <td style={{ padding: '15px' }}>
                        <span style={{
                          padding: '5px 12px',
                          borderRadius: '20px',
                          fontSize: '14px',
                          fontWeight: 'bold',
                          backgroundColor: product.stock > 0 ? '#d4edda' : '#f8d7da',
                          color: product.stock > 0 ? '#155724' : '#721c24'
                        }}>
                          {product.stock > 0 ? 'In Stock' : 'Out of Stock'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
