// src/components/Navbar.js
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Navbar.css';
import logo from '../assets/logo.jpg';

const Navbar = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
    window.location.reload();
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-logo">
        <img
          src={logo}
          alt="WomenLoan Logo"
          style={{ width: '40px', marginRight: '10px', borderRadius: '50%' }}
        />
        <span className="brand-name">WomenLoan</span>
      </Link>

      <ul className="navbar-links">
        <li><Link to="/">Home</Link></li>

        {user ? (
          <>
            {user.role === 'admin' ? (
              <>
                <li><Link to="/admin" className="admin-link">🛡️ Admin Portal</Link></li>
                <li><Link to="/admin/loans" className="admin-link">💰 Manage Repayments</Link></li>
              </>
            ) : (
              <>
                <li><Link to="/dashboard">Dashboard</Link></li>
                <li><Link to="/apply">Apply Loan</Link></li>
                <li><Link to="/repayments">My Repayments</Link></li>
              </>
            )}
            <li><span>Welcome, {user.name}</span></li>
            <li><button onClick={handleLogout} className="logout-nav-btn">Logout</button></li>
          </>
        ) : (
          <>
            <li><Link to="/apply">Apply</Link></li>
            <li><Link to="/login">Login</Link></li>
            <li><Link to="/signup" className="signup-btn">Sign Up</Link></li>
          </>
        )}
      </ul>
    </nav>
  );
};

export default Navbar;