const path = require('path');
const express = require('express');
const helmet = require('helmet');
const morgan = require('morgan');

const indexRoutes = require('./routes/index');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const app = express();

// Basic security headers (allow Google Fonts & Chart.js CDN when needed later)
app.use(
  helmet({
    contentSecurityPolicy: false,
  })
);

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: false, limit: '100kb' }));

// View engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Static assets
app.use(express.static(path.join(__dirname, 'public')));

// Routes
app.use('/', indexRoutes);

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
