const db = require('./config/database');
require('dotenv').config();

const reset = async () => {
    try {
        console.log('Resetting database...');

        // TRUNCATE removes all rows. RESTART IDENTITY resets the serial counter to 1.
        // CASCADE ensures dependent rows (installments) are also deleted if not explicitly listed (though we list both).
        await db.query('TRUNCATE TABLE installments, loans RESTART IDENTITY CASCADE');

        console.log('✅ Loans and Installments deleted.');
        console.log('✅ Loan IDs reset to start from 1.');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error during reset:', error);
        process.exit(1);
    }
};

reset();
