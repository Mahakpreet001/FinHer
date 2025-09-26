import React, { useState } from 'react';
import './ApplyPage.css';

const ApplyPage = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    business: '',
    loanAmount: '',
    aadharNumber: '',
    password: ''
  });

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.id]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Step 1: Register user
      const registerResponse = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.fullName,
          email: formData.email,
          password: formData.password,
          phone: formData.phone,
          aadhar_number: formData.aadharNumber,
          business_name: formData.business
        })
      });

      const registerData = await registerResponse.json();

      if (!registerResponse.ok) {
        throw new Error(registerData.error || 'Registration failed');
      }

      // Step 2: Login user
      const loginResponse = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password
        })
      });

      const loginData = await loginResponse.json();

      if (!loginResponse.ok) {
        throw new Error(loginData.error || 'Login failed');
      }

      // Save token
      localStorage.setItem('token', loginData.token);
      localStorage.setItem('user', JSON.stringify(loginData.user));

      // Step 3: Apply for loan
      const loanResponse = await fetch('http://localhost:5000/api/applications/apply', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${loginData.token}`
        },
        body: JSON.stringify({
          loan_amount: parseFloat(formData.loanAmount),
          interest_rate: 12,
          tenure_months: 24,
          purpose: `Business loan for ${formData.business}`
        })
      });

      const loanData = await loanResponse.json();

      if (!loanResponse.ok) {
        throw new Error(loanData.error || 'Loan application failed');
      }

      setSubmitted(true);
      setTimeout(() => setSubmitted(false), 5000);

    } catch (error) {
      setError(error.message);
      console.error('Application error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="apply-page">
      <div className="apply-container">
        <h1>Apply for Your Business Loan</h1>
        
        {error && <div className="error-message">❌ {error}</div>}
        
        {!submitted ? (
          <form className="loan-application-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="fullName">Full Name *</label>
              <input
                type="text"
                id="fullName"
                value={formData.fullName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email Address *</label>
              <input
                type="email"
                id="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="phone">Phone Number *</label>
              <input
                type="tel"
                id="phone"
                value={formData.phone}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="aadharNumber">Aadhar Number *</label>
              <input
                type="text"
                id="aadharNumber"
                value={formData.aadharNumber}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="business">Business Name *</label>
              <input
                type="text"
                id="business"
                value={formData.business}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="loanAmount">Desired Loan Amount (₹) *</label>
              <input
                type="number"
                id="loanAmount"
                value={formData.loanAmount}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Create Password *</label>
              <input
                type="password"
                id="password"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>

            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? 'Submitting...' : '🚀 Submit Application'}
            </button>
          </form>
        ) : (
          <div className="success-message">
            🎉 Thank you, {formData.fullName}! <br />
            Your loan application has been submitted successfully. <br />
            Application ID will be sent to your email.
          </div>
        )}
      </div>
    </div>
  );
};

export default ApplyPage;