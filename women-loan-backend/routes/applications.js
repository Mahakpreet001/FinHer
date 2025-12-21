const express = require('express');
const db = require('../config/database');
const auth = require('../middleware/auth');

const router = express.Router();

// Apply for loan
router.post('/apply', auth, async (req, res) => {
  try {
    const {
      loan_amount, interest_rate, tenure_months, purpose,
      annual_income, business_vintage, bank_account_no, ifsc_code
    } = req.body;
    const user_id = req.user.id;

    // Validation
    if (!loan_amount || !tenure_months) {
      return res.status(400).json({ success: false, error: 'Please provide all required fields' });
    }

    const result = await db.query(
      `INSERT INTO loans (
        user_id, loan_amount, interest_rate, tenure_months, purpose,
        annual_income, business_vintage, bank_account_no, ifsc_code
      )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [
        user_id, loan_amount, interest_rate || 12, tenure_months, purpose || 'Business loan',
        annual_income || 0, business_vintage || 0, bank_account_no || '', ifsc_code || ''
      ]
    );

    res.status(201).json({
      success: true,
      message: 'Loan application submitted successfully',
      application: result.rows[0]
    });
  } catch (error) {
    console.error('Loan application error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get user's loan applications
router.get('/my-applications', auth, async (req, res) => {
  try {
    const result = await db.query(
      `SELECT * FROM loans 
       WHERE user_id = $1 
       ORDER BY application_date DESC`,
      [req.user.id]
    );

    res.json({
      success: true,
      applications: result.rows
    });
  } catch (error) {
    console.error('Get applications error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;