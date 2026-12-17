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
