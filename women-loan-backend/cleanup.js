const db = require('./config/database');
require('dotenv').config();

const cleanup = async () => {
    try {
        console.log('Starting cleanup...');

        // Get the IDs of the last 4 loans
        const keepRes = await db.query('SELECT id FROM loans ORDER BY id DESC LIMIT 4');

        if (keepRes.rows.length === 0) {
            console.log('No loans found.');
            process.exit(0);
        }

        const keepIds = keepRes.rows.map(r => r.id);
        console.log('Keeping Loan IDs:', keepIds);

        // Delete Installments for loans NOT in the keep list
        // Note: We use parameterized query with ANY for array if possible, or string injection if trusted (ids are safe integers)
        // PostgreSQL handles `NOT IN (...)` fine.

        const idString = keepIds.join(',');

        const instRes = await db.query(`DELETE FROM installments WHERE loan_id NOT IN (${idString})`);
        console.log(`Deleted ${instRes.rowCount} installments.`);

        const loanRes = await db.query(`DELETE FROM loans WHERE id NOT IN (${idString})`);
        console.log(`Deleted ${loanRes.rowCount} loans.`);

        console.log('Cleanup complete.');
        process.exit(0);
    } catch (error) {
        console.error('Error during cleanup:', error);
        process.exit(1);
    }
};

cleanup();
