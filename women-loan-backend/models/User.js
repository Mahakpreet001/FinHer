const db = require('../config/database');
const bcrypt = require('bcryptjs');

class User {
    static async findByEmail(email) {
        const result = await db.query('SELECT * FROM users WHERE email = $1', [email]);
        return result.rows[0];
    }

    static async findById(id) {
        const result = await db.query('SELECT * FROM users WHERE id = $1', [id]);
        return result.rows[0];
    }

    static async create(userData) {
        const { name, email, password, phone, aadhar_number, business_name, role } = userData;

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Determine role (keep basic logic here or pass it in)
        // If role is passed, use it, otherwise default to 'user'
        // Special check for hardcoded admin email can be here or in controller. 
        // Putting it here makes it central.
        const finalRole = role || (email === 'admin@womenloan.com' ? 'admin' : 'user');

        const result = await db.query(
            `INSERT INTO users (name, email, password, phone, aadhar_number, business_name, role)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, name, email, role, phone, business_name, created_at`,
            [name, email, hashedPassword, phone, aadhar_number || null, business_name || null, finalRole]
        );

        return result.rows[0];
    }

    static async validatePassword(password, hashedPassword) {
        return await bcrypt.compare(password, hashedPassword);
    }
}

module.exports = User;
