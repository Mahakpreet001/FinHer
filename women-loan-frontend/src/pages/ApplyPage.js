import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './ApplyPage.css';

const SCHEMES = [
  { id: 'mudra', name: 'Mahila Udyam Nidhi', interest: 10, maxAmount: 1000000, desc: 'Up to ₹10 Lakhs for small scale industries' },
  { id: 'standup', name: 'Stand-Up India Scheme', interest: 8, maxAmount: 10000000, desc: '₹10 Lakh to ₹1 Crore for greenfield enterprises' },
  { id: 'annapurna', name: 'Annapurna Scheme', interest: 12, maxAmount: 50000, desc: 'Up to ₹50,000 for food catering businesses' },
  { id: 'general', name: 'General Business Loan', interest: 14, maxAmount: 2000000, desc: 'Standard business expansion loan' }
];

const ApplyPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    business: '',
    loanAmount: '',
    aadharNumber: '',
    password: '',
    tenure: '24', // Default 2 years
    annualIncome: '',
    vintage: '',
    accountNumber: '',
    ifsc: ''
  });

  const [selectedScheme, setSelectedScheme] = useState(SCHEMES[0].id);
  const [endDate, setEndDate] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Check auth state on mount
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    const token = localStorage.getItem('token');

    if (user && token) {
      setIsLoggedIn(true);
      setFormData(prev => ({
        ...prev,
        fullName: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        business: user.business_name || '',
        aadharNumber: user.aadhar_number || ''
      }));
    }
  }, []);

  // Calculate End Date whenever tenure changes
  useEffect(() => {
    const months = parseInt(formData.tenure);
    if (!isNaN(months)) {
      const date = new Date();
      date.setMonth(date.getMonth() + months);
      setEndDate(date.toLocaleDateString(undefined, {
        year: 'numeric', month: 'long', day: 'numeric', weekday: 'long'
      }));
    }
  }, [formData.tenure]);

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

    const scheme = SCHEMES.find(s => s.id === selectedScheme);

    // Validation
    const phoneRegex = /^[6-9]\d{9}$/;
    if (!phoneRegex.test(formData.phone)) {
      setError('Invalid Phone Number (10 digits required, starting with 6-9)');
      setLoading(false);
      return;
    }

    const aadharRegex = /^\d{12}$/;
    if (!aadharRegex.test(formData.aadharNumber)) {
      setError('Invalid Aadhar Number (12 digits required)');
      setLoading(false);
      return;
    }

    if (parseFloat(formData.annualIncome) <= 0) {
      setError('Annual Income must be greater than 0');
      setLoading(false);
      return;
    }

    if (parseInt(formData.vintage) < 0) {
      setError('Business Age cannot be negative');
      setLoading(false);
      return;
    }

    const accountRegex = /^\d{9,18}$/;
    if (!accountRegex.test(formData.accountNumber)) {
      setError('Invalid Bank Account Number (9-18 digits)');
      setLoading(false);
      return;
    }

    const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;
    if (!ifscRegex.test(formData.ifsc)) {
      setError('Invalid IFSC Code (e.g., SBIN0001234)');
      setLoading(false);
      return;
    }

    // Check Loan Amount against Scheme Limit
    if (parseFloat(formData.loanAmount) > scheme.maxAmount) {
      setError(`Maximum limit for ${scheme.name} is ₹${scheme.maxAmount.toLocaleString()}`);
      setLoading(false);
      return;
    }

    try {
      let token = localStorage.getItem('token');

      // If NOT logged in, we must Register + Login first
      if (!isLoggedIn) {
        // Step 1: Register
        const registerResponse = await fetch('http://localhost:5000/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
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
        if (!registerResponse.ok) throw new Error(registerData.error || 'Registration failed');

        // Step 2: Login to get token
        const loginResponse = await fetch('http://localhost:5000/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: formData.email,
            password: formData.password
          })
        });

        const loginData = await loginResponse.json();
        if (!loginResponse.ok) throw new Error(loginData.error || 'Login failed');

        token = loginData.token;
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(loginData.user));
        setIsLoggedIn(true);
      }

      // Step 3: Apply for Loan with Enhanced Details
      const loanResponse = await fetch('http://localhost:5000/api/applications/apply', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          loan_amount: parseFloat(formData.loanAmount),
          interest_rate: scheme.interest,
          tenure_months: parseInt(formData.tenure),
          purpose: `Scheme: ${scheme.name} | Business: ${formData.business}`,
          annual_income: parseFloat(formData.annualIncome),
          business_vintage: parseInt(formData.vintage),
          bank_account_no: formData.accountNumber,
          ifsc_code: formData.ifsc
        })
      });

      const loanData = await loanResponse.json();
      if (!loanResponse.ok) throw new Error(loanData.error || 'Loan application failed');

      setSubmitted(true);
      setTimeout(() => navigate('/dashboard'), 3000);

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
        <h1>{isLoggedIn ? 'Complete Your Application' : 'Apply for Your Business Loan'}</h1>

        {error && <div className="error-message">❌ {error}</div>}

        {!submitted ? (
          <form className="loan-application-form" onSubmit={handleSubmit}>

            {/* Scheme Selection */}
            <div className="section-title">Step 1: Loan & Scheme Details</div>
            <div className="form-group">
              <label htmlFor="scheme">Select Loan Scheme *</label>
              <select
                id="scheme"
                value={selectedScheme}
                onChange={(e) => setSelectedScheme(e.target.value)}
                className="scheme-select"
              >
                {SCHEMES.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.name} (Result: {s.interest}%)
                  </option>
                ))}
              </select>
              <small className="scheme-desc">
                {SCHEMES.find(s => s.id === selectedScheme)?.desc}
              </small>
            </div>

            <div className="form-row">
              <div className="form-group half">
                <label htmlFor="loanAmount">Loan Amount (₹) *</label>
                <input
                  type="number"
                  id="loanAmount"
                  value={formData.loanAmount}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group half">
                <label htmlFor="tenure">Duration (Months) *</label>
                <select
                  id="tenure"
                  value={formData.tenure}
                  onChange={handleChange}
                >
                  <option value="12">12 Months (1 Year)</option>
                  <option value="24">24 Months (2 Years)</option>
                  <option value="36">36 Months (3 Years)</option>
                  <option value="48">48 Months (4 Years)</option>
                  <option value="60">60 Months (5 Years)</option>
                </select>
              </div>
            </div>

            {/* Date Display */}
            <div className="date-display">
              <span className="date-label">📅 Estimated Loan Clearance Date:</span>
              <span className="date-value">{endDate}</span>
            </div>

            <div className="section-title">Step 2: Personal & Business Info</div>
            <div className="form-group">
              <label htmlFor="fullName">Full Name *</label>
              <input
                type="text"
                id="fullName"
                value={formData.fullName}
                onChange={handleChange}
                required
                disabled={isLoggedIn}
                className={isLoggedIn ? 'input-disabled' : ''}
              />
            </div>

            <div className="form-row">
              <div className="form-group half">
                <label htmlFor="email">Email Address *</label>
                <input
                  type="email"
                  id="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  disabled={isLoggedIn}
                  className={isLoggedIn ? 'input-disabled' : ''}
                />
              </div>
              <div className="form-group half">
                <label htmlFor="phone">Phone Number *</label>
                <input
                  type="tel"
                  id="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                />
              </div>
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

            {/* NEW SECTION: Financials */}
            <div className="section-title">Step 3: Financial Details</div>
            <div className="form-row">
              <div className="form-group half">
                <label htmlFor="annualIncome">Annual Income (₹) *</label>
                <input
                  type="number"
                  id="annualIncome"
                  value={formData.annualIncome}
                  onChange={handleChange}
                  placeholder="e.g. 500000"
                  required
                />
              </div>
              <div className="form-group half">
                <label htmlFor="vintage">Business Age (Years) *</label>
                <input
                  type="number"
                  id="vintage"
                  value={formData.vintage}
                  onChange={handleChange}
                  placeholder="e.g. 2"
                  required
                />
              </div>
            </div>

            <div className="section-title">Step 4: Bank Details (For Disbursement)</div>
            <div className="form-row">
              <div className="form-group half">
                <label htmlFor="accountNumber">Account Number *</label>
                <input
                  type="text"
                  id="accountNumber"
                  value={formData.accountNumber}
                  onChange={handleChange}
                  placeholder="XXXXXXXXXXXX"
                  required
                />
              </div>
              <div className="form-group half">
                <label htmlFor="ifsc">IFSC Code *</label>
                <input
                  type="text"
                  id="ifsc"
                  value={formData.ifsc}
                  onChange={handleChange}
                  placeholder="SBIN000XXXX"
                  required
                />
              </div>
            </div>

            {!isLoggedIn && (
              <>
                <div className="section-title">Step 5: Account Security</div>
                <div className="form-group">
                  <label htmlFor="password">Create Password *</label>
                  <input
                    type="password"
                    id="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                  />
                  <small>You will use this to login and track your application.</small>
                </div>
              </>
            )}

            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? 'Submitting...' : '🚀 Submit Application'}
            </button>
          </form>
        ) : (
          <div className="success-message">
            <h2>🎉 Application Submitted!</h2>
            <p>Thank you, {formData.fullName}.</p>
            <p>Your application for <strong>{SCHEMES.find(s => s.id === selectedScheme)?.name}</strong> has been received.</p>
            <p>Redirecting you to your dashboard...</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ApplyPage;