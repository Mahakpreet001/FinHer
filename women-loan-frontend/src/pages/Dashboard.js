// src/pages/Dashboard.js
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Dashboard.css';

const Dashboard = () => {
  const [user, setUser] = useState(null);
  const [applications, setApplications] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) {
      navigate('/login');
      return;
    }
    setUser(JSON.parse(userData));
    fetchApplications();
  }, [navigate]);

  const fetchApplications = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/applications/my-applications', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setApplications(data.applications || []);
      }
    } catch (error) {
      console.error('Error fetching applications:', error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  const handleApplyLoan = () => {
    navigate('/apply');
  };

  // Helper to calculate clearance date
  const getClearanceDate = (startDate, tenureMonths) => {
    const date = new Date(startDate);
    date.setMonth(date.getMonth() + tenureMonths);
    return date.toLocaleDateString(undefined, {
      year: 'numeric', month: 'long', day: 'numeric'
    });
  };

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Welcome, {user.name}!</h1>
        <button onClick={handleLogout} className="logout-btn">Logout</button>
      </div>

      <div className="dashboard-content">
        <div className="user-info">
          <h3>Your Profile</h3>
          <p><strong>Name:</strong> {user.name}</p>
          <p><strong>Email:</strong> {user.email}</p>
          <p><strong>Phone:</strong> {user.phone}</p>
        </div>

        <div className="quick-actions">
          <button onClick={handleApplyLoan} className="action-btn">
            🚀 Apply for New Loan
          </button>
        </div>

        <div className="applications-section">
          <h3>Your Loan Applications</h3>
          {applications.length === 0 ? (
            <p>No applications yet. <button onClick={handleApplyLoan}>Apply now!</button></p>
          ) : (
            <div className="applications-list">
              {applications.map(app => (
                <div key={app.id} className="application-card">
                  <div className="card-header">
                    <h4>Application #{app.id}</h4>
                    <span className={`status-${app.status}`}>{app.status}</span>
                  </div>

                  <div className="card-body">
                    <p><strong>Business:</strong> {user.business_name}</p>
                    <p><strong>Amount:</strong> ₹{parseFloat(app.loan_amount).toLocaleString()}</p>
                    <p><strong>Interest Rate:</strong> {app.interest_rate}%</p>
                    <p><strong>Purpose:</strong> {app.purpose}</p>
                    <div className="date-info">
                      <p><strong>Applied on:</strong> {new Date(app.application_date).toLocaleDateString()}</p>
                      <p className="clearance-date"><strong>📅 Clearance Date:</strong> {getClearanceDate(app.application_date, app.tenure_months)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;