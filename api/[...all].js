const { connectDB } = require('../backend/src/config/db');
const app = require('../backend/src/app');
const { seedDatabaseIfEmpty } = require('../backend/src/utils/seedData');

let connectionPromise = null;

async function ensureConnected() {
  if (!connectionPromise) {
    connectionPromise = connectDB()
      .then(async () => {
        if (process.env.AUTO_SEED !== 'false') {
          await seedDatabaseIfEmpty();
        }
      })
      .catch((err) => {
        connectionPromise = null;
        throw err;
      });
  }
  await connectionPromise;
}

module.exports = async (req, res) => {
  const pathUrl = (req.url || '').split('?')[0];

  if (pathUrl === '/api/health' || pathUrl === '/api/health/') {
    return res.status(200).json({
      success: true,
      service: 'TripNext API',
      status: 'healthy',
      databaseConfigured: Boolean(process.env.MONGODB_URI),
      timestamp: new Date().toISOString(),
    });
  }

  if (!process.env.MONGODB_URI) {
    return res.status(503).json({
      success: false,
      message:
        'Database not connected yet: add MONGODB_URI in Vercel Project Settings -> Environment Variables (or connect MongoDB Atlas from Vercel Marketplace) and redeploy.',
    });
  }

  try {
    await ensureConnected();
    return app(req, res);
  } catch (err) {
    console.error('[TripNext Vercel API Error]:', err.message);
    return res.status(500).json({
      success: false,
      message: err.message || 'Serverless initialization error',
    });
  }
};
