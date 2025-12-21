const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const loanRoutes = require('./routes/loans');
const applicationRoutes = require('./routes/applications');
const db = require('./config/database');

const app = express();

// CORS
app.use(cors({
  origin: 'http://localhost:3000',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// Function to create tables
const createTables = async () => {
  try {
    // Users table
    await db.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        phone VARCHAR(15),
        aadhar_number VARCHAR(20),
        business_name VARCHAR(100),
        role VARCHAR(20) DEFAULT 'user',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Loans table
    await db.query(`
      CREATE TABLE IF NOT EXISTS loans (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id),
        loan_amount DECIMAL(12,2) NOT NULL,
        interest_rate DECIMAL(5,2) DEFAULT 12,
        tenure_months INTEGER NOT NULL,
        status VARCHAR(20) DEFAULT 'pending',
        purpose TEXT,
        annual_income DECIMAL(12,2),
        business_vintage INTEGER,
        bank_account_no VARCHAR(50),
        ifsc_code VARCHAR(20),
        application_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Safely add columns if they don't exist (Migration logic)
    try {
      await db.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(20) DEFAULT 'user'`);
      await db.query(`ALTER TABLE loans ADD COLUMN IF NOT EXISTS annual_income DECIMAL(12,2)`);
      await db.query(`ALTER TABLE loans ADD COLUMN IF NOT EXISTS business_vintage INTEGER`);
      await db.query(`ALTER TABLE loans ADD COLUMN IF NOT EXISTS bank_account_no VARCHAR(50)`);
      await db.query(`ALTER TABLE loans ADD COLUMN IF NOT EXISTS ifsc_code VARCHAR(20)`);
      console.log('✅ Database schema updated successfully');
    } catch (err) {
      console.log('ℹ️ Schema update skipped or already up to date');
    }

    await db.query(`
      CREATE TABLE IF NOT EXISTS installments (
        id SERIAL PRIMARY KEY,
        loan_id INTEGER REFERENCES loans(id),
        amount DECIMAL(10, 2) NOT NULL,
        due_date DATE NOT NULL,
        status VARCHAR(20) DEFAULT 'pending',
        paid_date DATE
      );
    `);

    console.log('✅ Tables checked/created successfully');
  } catch (error) {
    console.error('❌ Table creation error:', error);
  }
};

// Initialize database tables
createTables();

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/loans', loanRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/admin', require('./routes/admin'));

// Test route
app.get('/', (req, res) => {
  res.json({
    message: '🚀 Women Loan Backend API is running!',
    database: 'PostgreSQL - Tables will be created automatically'
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
  console.log(`🔗 http://localhost:${PORT}`);
});