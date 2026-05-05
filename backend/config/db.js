const mysql = require('mysql2');

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'Rajashekar09@#',  // మీ password ఇదేనా?
  database: 'hirehub'
});

db.connect((err) => {
  if (err) {
    console.log('DB Error:', err);
  } else {
    console.log('✅ MySQL Connected Successfully!');
    console.log('📀 Database: hirehub');
  }
});

module.exports = db;