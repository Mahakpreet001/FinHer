import React from 'react';
import './EligibilitySection.css';

function EligibilitySection() {
  return (
    <div className="eligibility-container">
      <h2 className="eligibility-title">Eligibility & Documents</h2>
      <div className="eligibility-table-wrapper">
        <table className="eligibility-table">
          <thead>
            <tr>
              <th>Eligibility Criteria</th>
              <th>Documents Required</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Women-only owned businesses</td>
              <td>PAN Card / Aadhar Card & Selfie</td>
            </tr>
            <tr>
              <td>Indian citizen</td>
              <td>Address proof: Aadhar / PAN / DL / Voter ID</td>
            </tr>
            <tr>
              <td>Above 18 years</td>
              <td>Business Proof: Registration / Udhyam / GST</td>
            </tr>
            <tr>
              <td>Business Vintage 1+ year</td>
              <td>Latest 6 months bank statement</td>
            </tr>
            <tr>
              <td>CIBIL Score 700+</td>
              <td>—</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default EligibilitySection;