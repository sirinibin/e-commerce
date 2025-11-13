import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div className="container" style={{ marginTop: '40px' }}>
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h1 style={{ fontSize: '48px', marginBottom: '20px' }}>Welcome to TechHub Store</h1>
        <p style={{ fontSize: '20px', color: '#718096', marginBottom: '30px' }}>
          Your one-stop shop for premium electronics
        </p>
        <Link to="/products" className="btn btn-primary" style={{ fontSize: '18px', padding: '15px 40px', textDecoration: 'none', display: 'inline-block' }}>
          Shop Now
        </Link>
      </div>
      
      <div style={{ marginTop: '60px' }}>
        <h2 style={{ marginBottom: '30px' }}>Why Choose Us?</h2>
        <div className="grid">
          <div className="card">
            <h3>✓ Premium Quality</h3>
            <p>Only the best brands and products</p>
          </div>
          <div className="card">
            <h3>🚚 Fast Shipping</h3>
            <p>Get your order in 2-3 business days</p>
          </div>
          <div className="card">
            <h3>🔒 Secure Payments</h3>
            <p>Safe and encrypted transactions</p>
          </div>
          <div className="card">
            <h3>💯 Satisfaction Guaranteed</h3>
            <p>30-day money-back guarantee</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
