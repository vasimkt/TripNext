const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const authRoutes = require('./routes/authRoutes');
const destinationRoutes = require('./routes/destinationRoutes');
const agencyRoutes = require('./routes/agencyRoutes');
const packageRoutes = require('./routes/packageRoutes');
const tripPlanRoutes = require('./routes/tripPlanRoutes');
const expenseRoutes = require('./routes/expenseRoutes');
const adminRoutes = require('./routes/adminRoutes');
const { submitContactMessage } = require('./controllers/adminController');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const app = express();

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: false,
  })
);
app.use(
  cors({
    origin: process.env.CLIENT_URL ? process.env.CLIENT_URL.split(',') : true,
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    service: 'TripNext API',
    status: 'healthy',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/destinations', destinationRoutes);
app.use('/api/agencies', agencyRoutes);
app.use('/api/packages', packageRoutes);
app.use('/api/trips', tripPlanRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/admin', adminRoutes);
app.post('/api/contact', submitContactMessage);

// Serve built React frontend in unified production deployments (Render / Railway / Docker)
if (!process.env.VERCEL && process.env.NODE_ENV === 'production') {
  const distFolder = ['frontend', 'dist'].join(path.sep);
  const frontendDist = path.resolve(__dirname, '..', '..', distFolder);
  if (fs.existsSync(frontendDist)) {
    app.use(express.static(frontendDist));
    app.get(/^\/(?!api).*/, (_req, res) => {
      res.sendFile(path.join(frontendDist, 'index.html'));
    });
  }
}

app.use(notFound);
app.use(errorHandler);

module.exports = app;
