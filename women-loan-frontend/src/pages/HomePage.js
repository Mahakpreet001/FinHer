import React from 'react';
import { useNavigate } from 'react-router-dom'; // ✅ Import useNavigate
import './HomePage.css';
import womanImg from '../assets/woman.png';
import EligibilitySection from '../components/EligibilitySection';
import EMICalculator from '../components/EMICalculator';

const HomePage = () => {
  // ✅ useNavigate hook ko initialize karo
  const navigate = useNavigate();

  // ✅ Function jo apply page par le jayegi
  const handleApplyClick = () => {
    navigate('/apply'); // '/apply' route par redirect karega
  };

  return (
    <div className="homepage">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-text">
          <h1>Make Your Business Dream a Reality</h1>
          <p>Business Loan for Women – Paperless, MSME Loan, No Co-Guarantor, Collateral-Free</p>
          {/* ✅ onClick handler add karo */}
          <button className="apply-btn" onClick={handleApplyClick}>Apply Now</button>
        </div>
        <div className="hero-image">
          <img src={womanImg} alt="Empowered Woman" />
        </div>
      </section>

      {/* Benefits Grid */}
      <section className="benefits-grid">
        <div className="benefit-card">
          <h3>📄 100% Paperless Process</h3>
          <p>No paperwork, no hassle—apply digitally in minutes.</p>
        </div>
        <div className="benefit-card">
          <h3>🔒 No Collateral Required</h3>
          <p>Your dreams don't need guarantees. We trust your vision.</p>
        </div>
        <div className="benefit-card">
          <h3>💼 MSME Loans for Women</h3>
          <p>Specially designed loans to support women-led businesses.</p>
        </div>
        <div className="benefit-card">
          <h3>👩‍💼 Apply Without Male Co-Signer</h3>
          <p>Independent applications—your name, your power.</p>
        </div>
      </section>

      {/* Info Boxes Section */}
      <section className="interactive-boxes">
        <div className="info-box">
          <h3>💡 Easy Loan Application</h3>
          <p>
            Our loan application process is designed to be simple, fast, and stress-free. Whether you're starting a new business or expanding an existing one, you can apply in just a few steps. No complicated paperwork, no long queues—just a smooth digital experience tailored for women entrepreneurs.
          </p>
          {/* ✅ onClick handler add karo */}
          <button className="apply-btn" onClick={handleApplyClick}>Apply Now</button>
        </div>

        <div className="info-box">
          <h3>📊 Track Your Progress</h3>
          <p>
            Stay informed and in control with our real-time loan tracking system. From application status to repayment schedules, everything is transparent and accessible. No more guesswork—just clear insights into your financial journey.
          </p>
          {/* ✅ Redirect to Dashboard or Admin Portal */}
          <button className="apply-btn" onClick={() => {
            const user = JSON.parse(localStorage.getItem('user'));
            if (user && user.role === 'admin') {
              navigate('/admin');
            } else {
              navigate('/dashboard');
            }
          }}>Track</button>
        </div>

        <div className="info-box">
          <h3>🤝 Women-Centric Support</h3>
          <p>
            We understand the unique challenges women face in business, and our support system reflects that. Connect with experts who truly get your goals, and join a community that celebrates your wins.
          </p>
          {/* ✅ Redirect to Support */}
          <button className="apply-btn" onClick={() => navigate('/support')}>Support</button>
        </div>
      </section>

      {/* Eligibility Section */}
      <EligibilitySection />

      {/* EMI Calculator Section */}
      <EMICalculator />
    </div>
  );
};

export default HomePage;