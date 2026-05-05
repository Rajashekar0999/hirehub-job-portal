
const db = require('./config/db');

// Test query
db.query('SELECT * FROM users', (err, results) => {
    if (err) {
        console.log('❌ Query error:', err);
    } else {
        console.log('✅ Database query successful!');
        console.log('📊 Total users:', results.length);
        console.log('👥 Users:', results);
    }

    // Close connection
    db.end();
});