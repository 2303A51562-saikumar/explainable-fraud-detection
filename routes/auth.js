const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { redirectIfAuth } = require('../middleware/auth');

// GET /login
router.get('/login', redirectIfAuth, (req, res) => {
  res.sendFile('login.html', { root: './public/pages' });
});

// GET /register
router.get('/register', redirectIfAuth, (req, res) => {
  res.sendFile('register.html', { root: './public/pages' });
});

// POST /api/auth/register
router.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    const user = await User.create({ name, email, password, role: role || 'analyst' });

    req.session.userId = user._id;
    req.session.userName = user.name;
    req.session.userRole = user.role;

    res.status(201).json({ success: true, message: 'Account created', redirect: '/dashboard' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/auth/login
router.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    req.session.userId = user._id;
    req.session.userName = user.name;
    req.session.userRole = user.role;
    req.session.userEmail = user.email;

    res.json({ success: true, message: 'Login successful', redirect: '/dashboard' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/auth/logout
router.post('/api/auth/logout', (req, res) => {
  req.session.destroy(err => {
    if (err) return res.status(500).json({ success: false, message: 'Logout failed' });
    res.clearCookie('connect.sid');
    res.json({ success: true, redirect: '/login' });
  });
});

// GET /api/auth/me — current user info
router.get('/api/auth/me', (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ success: false, message: 'Not authenticated' });
  }
  res.json({
    success: true,
    user: {
      id: req.session.userId,
      name: req.session.userName,
      role: req.session.userRole,
      email: req.session.userEmail
    }
  });
});

module.exports = router;
