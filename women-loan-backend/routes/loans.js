const express = require('express');
const db = require('../config/database');
const auth = require('../middleware/auth');

const router = express.Router();

// Get all loans (for admin)
router.get('/', async (req, res) => {
  try {
    const result = await db.query(
      `SELECT loans.*, users.name, users.email, users.phone 
       FROM loans 
       JOIN users ON loans.user_id = users.id 
       ORDER BY loans.application_date DESC`
    );

    res.json({
      success: true,
      loans: result.rows
    });
  } catch (error) {
    console.error('Get loans error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get user's installments
router.get('/my-installments', auth, async (req, res) => {
  try {
    const result = await db.query(`
      SELECT i.*, l.purpose, l.loan_amount 
      FROM installments i
      JOIN loans l ON i.loan_id = l.id
      WHERE l.user_id = $1
      ORDER BY i.due_date ASC
    `, [req.user.id]);

    res.json({ success: true, installments: result.rows });
  } catch (error) {
    console.error('Error fetching installments:', error);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
});

module.exports = router;