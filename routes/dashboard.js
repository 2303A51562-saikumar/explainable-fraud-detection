const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/auth');

// GET / — redirect to dashboard or login
router.get('/', (req, res) => {
  if (req.session && req.session.userId) {
    return res.redirect('/dashboard');
  }
  res.redirect('/login');
});

// GET /dashboard
router.get('/dashboard', requireAuth, (req, res) => {
  res.sendFile('dashboard.html', { root: './public/pages' });
});

module.exports = router;
