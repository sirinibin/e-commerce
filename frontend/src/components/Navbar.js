import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);

  const styles = {
    nav: {
      backgroundColor: '#2d3748',
      color: 'white',
      padding: '15px 0'
    },
    container: {
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '0 20px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    },
    logo: {
      fontSize: '24px',
      fontWeight: 'bold',
      color: 'white',
      textDecoration: 'none'
    },
    navLinks: {
      display: 'flex',
      gap: '20px',
      listStyle: 'none'
    },
    link: {
      color: 'white',
      textDecoration: 'none'
    },
    button: {
      background: 'none',
      border: 'none',
      color: 'white',
      cursor: 'pointer',
      fontSize: '16px'
    }
  };

  return (
    <nav style={styles.nav}>
      <div style={styles.container}>
        <Link to="/" style={styles.logo}>TechHub Store</Link>
        <ul style={styles.navLinks}>
          <li><Link to="/products" style={styles.link}>Products</Link></li>
          <li><Link to="/cart" style={styles.link}>Cart</Link></li>
          {user ? (
            <>
              <li><Link to="/orders" style={styles.link}>Orders</Link></li>
              <li><Link to="/profile" style={styles.link}>Profile</Link></li>
              {user.isAdmin && <li><Link to="/admin" style={styles.link}>Admin</Link></li>}
              <li><button onClick={logout} style={styles.button}>Logout</button></li>
            </>
          ) : (
            <>
              <li><Link to="/login" style={styles.link}>Login</Link></li>
              <li><Link to="/register" style={styles.link}>Register</Link></li>
            </>
          )}
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
