require('dotenv').config();

const express = require('express');
const path = require('path');
const session = require('express-session');

const authRoutes = require('./routes/auth');
const dashboardRoutes = require('./routes/dashboard');
const uploadRoutes = require('./routes/upload');
const filesRoutes = require('./routes/files');
const trainingRoutes = require('./routes/training');
const { requireAuth } = require('./middleware/auth');

const app = express();
const port = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(
  session({
    name: 'cloudDocumentPortal.sid',
    secret: process.env.SESSION_SECRET || 'development-only-session-secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 1000 * 60 * 60
    }
  })
);

app.use((req, res, next) => {
  res.locals.currentUser = req.session.user || null;
  res.locals.bugMode = process.env.BUG_MODE === 'true';
  res.locals.currentPath = req.path;
  next();
});

app.get('/', (req, res) => {
  if (req.session.user) {
    return res.redirect('/dashboard');
  }
  return res.redirect('/login');
});

app.use(authRoutes);
app.use('/dashboard', requireAuth, dashboardRoutes);
app.use('/upload', requireAuth, uploadRoutes);
app.use('/files', requireAuth, filesRoutes);
app.use('/', requireAuth, trainingRoutes);

app.use((req, res) => {
  res.status(404).render('error', {
    title: 'Page not found',
    message: 'The page you requested could not be found.'
  });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).render('error', {
    title: 'Server error',
    message: 'Something went wrong. Please try again later.'
  });
});

if (require.main === module) {
  app.listen(port, () => {
    console.log(`Cloud Document Portal running at http://localhost:${port}`);
  });
}

module.exports = app;
