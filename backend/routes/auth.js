const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const router = express.Router();

// ========== REGISTER (SIGNUP) ==========
router.post('/register', async (req, res) => {
    const { username, email, password } = req.body;

    console.log('📝 Signup attempt:', { username, email });

    // Validation
    if (!username || !email || !password) {
        return res.status(400).json({
            success: false,
            message: 'All fields are required'
        });
    }

    if (password.length < 6) {
        return res.status(400).json({
            success: false,
            message: 'Password must be at least 6 characters'
        });
    }

    try {
        // Check if user already exists
        const checkSql = "SELECT * FROM users WHERE email = ? OR username = ?";
        db.query(checkSql, [email, username], async (err, results) => {
            if (err) {
                console.log('❌ Database error:', err);
                return res.status(500).json({
                    success: false,
                    message: 'Database error'
                });
            }

            if (results.length > 0) {
                return res.status(400).json({
                    success: false,
                    message: 'User already exists with this email or username'
                });
            }

            // Hash password
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);

            // Insert new user
            const insertSql = "INSERT INTO users (username, email, password) VALUES (?, ?, ?)";
            db.query(insertSql, [username, email, hashedPassword], (err, result) => {
                if (err) {
                    console.log('❌ Insert error:', err);
                    return res.status(500).json({
                        success: false,
                        message: 'Error creating user'
                    });
                }

                console.log('✅ User registered successfully:', email);
                res.json({
                    success: true,
                    message: 'User registered successfully'
                });
            });
        });
    } catch (error) {
        console.log('❌ Server error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// ========== LOGIN ==========
router.post('/login', (req, res) => {
    const { email, password } = req.body;

    console.log('🔐 Login attempt:', { email });

    if (!email || !password) {
        return res.status(400).json({
            success: false,
            message: 'Email and password required'
        });
    }

    const sql = "SELECT * FROM users WHERE email = ?";

    db.query(sql, [email], async (err, results) => {
        if (err) {
            console.log('❌ Database error:', err);
            return res.status(500).json({
                success: false,
                message: 'Database error'
            });
        }

        if (results.length === 0) {
            console.log('❌ User not found:', email);
            return res.status(400).json({
                success: false,
                message: 'User not found. Please signup first.'
            });
        }

        const user = results[0];

        // Compare password
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            console.log('❌ Invalid password for:', email);
            return res.status(400).json({
                success: false,
                message: 'Invalid password'
            });
        }

        // Create JWT token
        const token = jwt.sign(
            {
                id: user.id,
                email: user.email,
                username: user.username
            },
            'secretkey',
            { expiresIn: '7d' }
        );

        console.log('✅ Login successful:', email);
        res.json({
            success: true,
            message: 'Login successful',
            token: token,
            user: {
                id: user.id,
                username: user.username,
                email: user.email
            }
        });
    });
});

// ========== DASHBOARD (Protected Route) ==========
router.get('/dashboard', (req, res) => {
    const authHeader = req.headers.authorization;

    console.log('📊 Dashboard access attempt');

    if (!authHeader) {
        return res.status(401).json({
            success: false,
            message: 'No token provided'
        });
    }

    try {
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, 'secretkey');

        // Get user info
        const sql = "SELECT id, username, email, created_at FROM users WHERE id = ?";
        db.query(sql, [decoded.id], (err, results) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: 'Database error'
                });
            }

            if (results.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found'
                });
            }

            const user = results[0];
            res.json({
                success: true,
                message: `Welcome ${user.username} to HireHub Dashboard!`,
                user: user,
                stats: {
                    totalUsers: 0  // You can add count query here
                }
            });
        });
    } catch (err) {
        console.log('❌ Token error:', err);
        return res.status(401).json({
            success: false,
            message: 'Invalid or expired token'
        });
    }
});

// ========== VERIFY TOKEN (For page refresh) ==========
router.get('/verify', (req, res) => {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({
            valid: false,
            message: 'No token'
        });
    }

    try {
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, 'secretkey');

        // Get fresh user data
        const sql = "SELECT id, username, email FROM users WHERE id = ?";
        db.query(sql, [decoded.id], (err, results) => {
            if (err || results.length === 0) {
                return res.status(401).json({
                    valid: false
                });
            }

            console.log('✅ Token verified for user:', results[0].email);
            res.json({
                valid: true,
                user: results[0]
            });
        });
    } catch (err) {
        console.log('❌ Token verification failed:', err.message);
        res.status(401).json({
            valid: false
        });
    }
});

// ========== GET ALL USERS (Testing purpose) ==========
router.get('/users', (req, res) => {
    const sql = "SELECT id, username, email, created_at FROM users ORDER BY id DESC";
    db.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Database error'
            });
        }

        res.json({
            success: true,
            count: results.length,
            users: results
        });
    });
});

module.exports = router;