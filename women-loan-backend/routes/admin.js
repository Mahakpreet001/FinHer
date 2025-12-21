const express = require('express');
const router = express.Router();
const db = require('../config/database');
const auth = require('../middleware/auth');

// Middleware to check if user is admin
const isAdmin = (req, res, next) => {
    // Role is now embedded in the token by auth.js
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403).json({ success: false, error: 'Access denied. Admin only.' });
    }
};

// Get all applications (Admin only)
router.get('/all-applications', auth, isAdmin, async (req, res) => {
    try {
        const result = await db.query(`
            SELECT
            l.*,
            u.name as applicant_name,
            u.email as applicant_email,
            u.phone as applicant_phone,
            u.aadhar_number,
            u.business_name
      FROM loans l
      JOIN users u ON l.user_id = u.id
      ORDER BY l.application_date DESC
            `);

        res.json({
            success: true,
            count: result.rows.length,
            applications: result.rows
        });
    } catch (error) {
        console.error('Error fetching all applications:', error);
        res.status(500).json({ success: false, error: 'Server Error' });
    }
});

// Update application status
router.put('/application/:id/status', auth, isAdmin, async (req, res) => {
    try {
        const { status } = req.body;
        const { id } = req.params;

        if (!['approved', 'rejected', 'pending'].includes(status)) {
            return res.status(400).json({ success: false, error: 'Invalid status' });
        }

        const result = await db.query(
            'UPDATE loans SET status = $1 WHERE id = $2 RETURNING *',
            [status, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, error: 'Application not found' });
        }

        const loan = result.rows[0];

        // If Approved, Generate Installments
        if (status === 'approved') {
            // Check if installments already exist to avoid duplicates
            const check = await db.query('SELECT * FROM installments WHERE loan_id = $1', [id]);

            if (check.rows.length === 0) {
                const P = parseFloat(loan.loan_amount);
                const r = parseFloat(loan.interest_rate) / 12 / 100;
                const n = parseInt(loan.tenure_months);

                // EMI Formula
                const emi = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
                const emiAmount = emi.toFixed(2);

                const today = new Date();

                for (let i = 1; i <= n; i++) {
                    const dueDate = new Date(today);
                    dueDate.setMonth(today.getMonth() + i);

                    await db.query(
                        `INSERT INTO installments (loan_id, amount, due_date, status)
                         VALUES ($1, $2, $3, 'pending')`,
                        [id, emiAmount, dueDate]
                    );
                }
                console.log(`Generated ${n} installments for Loan #${id}`);
            }
        }

        res.json({
            success: true,
            application: loan
        });
    } catch (error) {
        console.error('Error updating status:', error);
        res.status(500).json({ success: false, error: 'Server Error' });
    }
});

// Get approved loans for repayment tracking
router.get('/approved-loans', auth, isAdmin, async (req, res) => {
    try {
        const result = await db.query(`
            SELECT l.*, u.name as applicant_name, u.email
            FROM loans l
            JOIN users u ON l.user_id = u.id
            WHERE l.status IN ('approved', 'cleared')
            ORDER BY l.application_date ASC
        `);
        res.json({ success: true, loans: result.rows });
    } catch (error) {
        console.error('Error fetching approved loans:', error);
        res.status(500).json({ success: false, error: 'Server Error' });
    }
});

// Get installments for a loan
router.get('/loan/:id/installments', auth, isAdmin, async (req, res) => {
    try {
        const result = await db.query(
            'SELECT * FROM installments WHERE loan_id = $1 ORDER BY due_date ASC',
            [req.params.id]
        );
        res.json({ success: true, installments: result.rows });
    } catch (error) {
        console.error('Error fetching installments:', error);
        res.status(500).json({ success: false, error: 'Server Error' });
    }
});

// Mark installment as paid
router.put('/installment/:id/pay', auth, isAdmin, async (req, res) => {
    try {
        const result = await db.query(
            `UPDATE installments 
             SET status = 'paid', paid_date = CURRENT_DATE 
             WHERE id = $1 RETURNING *`,
            [req.params.id]
        );
        const installment = result.rows[0];
        const loanId = installment.loan_id;

        // Check if all installments are paid
        const pendingCheck = await db.query(
            "SELECT COUNT(*) FROM installments WHERE loan_id = $1 AND status != 'paid'",
            [loanId]
        );

        let loanStatus = 'approved';
        if (parseInt(pendingCheck.rows[0].count) === 0) {
            await db.query("UPDATE loans SET status = 'cleared' WHERE id = $1", [loanId]);
            loanStatus = 'cleared';
        }

        res.json({
            success: true,
            installment: installment,
            loanStatus: loanStatus
        });
    } catch (error) {
        console.error('Error paying installment:', error);
        res.status(500).json({ success: false, error: 'Server Error' });
    }
});

module.exports = router;
