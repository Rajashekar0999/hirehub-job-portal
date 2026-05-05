const express = require('express');
const cors = require('cors');
const app = express();
const jobRoutes = require("./routes/jobs");
// Middleware
app.use(cors());
app.use(express.json());

// Import database
require('./config/db');

// Routes
const authRoutes = require('./routes/auth');
app.use('/api/auth', authRoutes);
app.use("/api/jobs", jobRoutes);
// Test route
app.get('/', (req, res) => {
  res.send('Server is running...');
});

// Start server
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
  console.log(`📌 API endpoints:`);
  console.log(`   POST   http://localhost:${PORT}/api/auth/register`);
  console.log(`   POST   http://localhost:${PORT}/api/auth/login`);
  console.log(`   GET    http://localhost:${PORT}/api/auth/dashboard`);
  console.log(`   GET    http://localhost:${PORT}/api/auth/verify`);
});