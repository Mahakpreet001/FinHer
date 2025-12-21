import React, { useState } from 'react';
import './Support.css';

const SupportPage = () => {
    const [formData, setFormData] = useState({ name: '', email: '', message: '' });
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        // Simulate submission
        setSubmitted(true);
        setTimeout(() => setSubmitted(false), 3000);
        setFormData({ name: '', email: '', message: '' });
    };

    return (
        <div className="support-container">
            <header className="support-header">
                <h1>🤝 We're Here to Help</h1>
                <p>Expert support tailored for women entrepreneurs.</p>
            </header>

            <div className="support-content">
                <div className="contact-info">
                    <div className="contact-card">
                        <h3>📞 Call Us</h3>
                        <p>1800-123-4567</p>
                        <small>Mon-Fri, 9am - 6pm</small>
                    </div>
                    <div className="contact-card">
                        <h3>📧 Email Us</h3>
                        <p>support@womenloan.com</p>
                        <small>We reply within 24 hours</small>
                    </div>
                    <div className="contact-card">
                        <h3>📍 Visit Us</h3>
                        <p>123 Startup Hub, Tech Park</p>
                        <small>New Delhi, India</small>
                    </div>
                </div>

                <div className="support-form-section">
                    <h2>Send us a Message</h2>
                    {submitted ? (
                        <div className="success-message">
                            <h3>✅ Message Sent!</h3>
                            <p>We'll get back to you shortly.</p>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="support-form">
                            <div className="form-group">
                                <label>Name</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Email</label>
                                <input
                                    type="email"
                                    value={formData.email}
                                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Message</label>
                                <textarea
                                    rows="5"
                                    value={formData.message}
                                    onChange={e => setFormData({ ...formData, message: e.target.value })}
                                    required
                                ></textarea>
                            </div>
                            <button type="submit" className="submit-btn">Send Message</button>
                        </form>
                    )}
                </div>

                <div className="faq-section">
                    <h2>Frequently Asked Questions</h2>
                    <div className="faq-item">
                        <h4>How long does approval take?</h4>
                        <p>Typically 24-48 hours after document verification.</p>
                    </div>
                    <div className="faq-item">
                        <h4>Can I apply without a co-guarantor?</h4>
                        <p>Yes! Our loans are 100% collateral-free and require no male co-guarantor.</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SupportPage;
