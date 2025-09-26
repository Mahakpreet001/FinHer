// src/pages/ApplyPage.js
import React, { useState } from 'react';
import './ApplyPage.css';



const ApplyPage = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    business: '',
    loanAmount: '',
  });

  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.id]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Normally yahan API call hoti hai
    console.log('Form Submitted:', formData);
    setSubmitted(true);

    setTimeout(() => setSubmitted(false), 4000); // 4 sec baad message gayab
  };

  return (
    <div className="apply-page">
      <div className="apply-container">
        <h1>Apply for Your Business Loan</h1>
        <p className="subtitle">
          Fill out the form below to get started. It's quick, easy, and 100% paperless.
        </p>

        {!submitted ? (
          <form className="loan-application-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="fullName">Full Name *</label>
              <input
                type="text"
                id="fullName"
                placeholder="Enter your full name"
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
                placeholder="Enter your email"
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
                placeholder="Enter your phone number"
                value={formData.phone}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="business">Business Name *</label>
              <input
                type="text"
                id="business"
                placeholder="Enter your business name"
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
                placeholder="E.g., 500000"
                value={formData.loanAmount}
                onChange={handleChange}
                required
              />
            </div>

            <button type="submit" className="submit-btn">
              🚀 Submit Application
            </button>
          </form>
        ) : (
          <div className="success-message">
            🎉 Thank you, {formData.fullName || "Applicant"}! <br />
            Your application has been submitted successfully. <br />
            We’ll get back to you within <strong>24 hours</strong>.
          </div>
        )}

        <p className="note">
          We'll get back to you within 24 hours. Your information is secure and confidential.
        </p>
      </div>
    </div>
  );
};

export default ApplyPage;
