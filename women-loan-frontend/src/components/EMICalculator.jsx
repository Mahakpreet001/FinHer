import React, { useState } from 'react';
import './EMICalculator.css';

function EMICalculator() {
  const [loanAmount, setLoanAmount] = useState(1000000);
  const [interestRate, setInterestRate] = useState(20);
  const [tenure, setTenure] = useState(2);

  // Flat Interest Calculations
  const flatInterest = (loanAmount * interestRate * tenure) / 100;
  const flatTotal = loanAmount + flatInterest;
  const flatEMI = flatTotal / (tenure * 12);

  // Reducing Interest Calculations
  const monthlyRate = interestRate / 12 / 100;
  const months = tenure * 12;
  const reducingEMI = loanAmount * monthlyRate * Math.pow(1 + monthlyRate, months) / (Math.pow(1 + monthlyRate, months) - 1);
  const reducingTotal = reducingEMI * months;
  const reducingInterest = reducingTotal - loanAmount;
  const savings = flatTotal - reducingTotal;

  return (
    <div className="emi-container">
      <h2 className="emi-title">Business Loan EMI Calculator</h2>

      <div className="sliders">
        <label>
          Loan Amount: ₹{loanAmount.toLocaleString()}
          <input type="range" min="100000" max="2000000" step="10000" value={loanAmount} onChange={(e) => setLoanAmount(Number(e.target.value))} />
        </label>

        <label>
          Interest Rate: {interestRate}%
          <input type="range" min="5" max="30" step="1" value={interestRate} onChange={(e) => setInterestRate(Number(e.target.value))} />
        </label>

        <label>
          Tenure: {tenure} year(s)
          <input type="range" min="1" max="5" step="1" value={tenure} onChange={(e) => setTenure(Number(e.target.value))} />
        </label>
      </div>

      <div className="emi-results">
        <div className="emi-box">
          <h3>📊 Flat Interest Rate</h3>
          <p><strong>Monthly EMI:</strong> ₹{flatEMI.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
          <p><strong>Total Interest:</strong> ₹{flatInterest.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
          <p><strong>Total Amount:</strong> ₹{flatTotal.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
        </div>

        <div className="emi-box">
          <h3>📉 Reducing Interest Rate</h3>
          <p><strong>Monthly EMI:</strong> ₹{reducingEMI.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
          <p><strong>Total Interest:</strong> ₹{reducingInterest.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
          <p><strong>Total Amount:</strong> ₹{reducingTotal.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
          <p className="savings">🎉 Save ₹{savings.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
        </div>
      </div>
    </div>
  );
}

export default EMICalculator;