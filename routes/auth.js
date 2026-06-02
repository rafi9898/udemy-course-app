const express = require('express');
const { redirectIfAuthenticated } = require('../middleware/auth');
const { authenticate, toSessionUser } = require('../services/authService');

const router = express.Router();

router.get('/login', redirectIfAuthenticated, (req, res) => {
  res.render('auth/login', {
    title: 'Login',
    error: null
  });
});

router.post('/login', redirectIfAuthenticated, (req, res) => {
  const { email, password } = req.body;
  const user = authenticate(email, password);

  if (!user) {
    return res.status(401).render('auth/login', {
      title: 'Login',
      error: 'Invalid email or password.'
    });
  }

  req.session.user = toSessionUser(user);
  return res.redirect('/dashboard');
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('cloudDocumentPortal.sid');
    res.redirect('/login');
  });
});

module.exports = router;
