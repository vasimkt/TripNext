require('dotenv').config();
const app = require('./app');
const { connectDB } = require('./config/db');
const { seedDatabaseIfEmpty } = require('./utils/seedData');

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB();
    if (process.env.AUTO_SEED !== 'false') {
      await seedDatabaseIfEmpty();
    }

    app.listen(PORT, () => {
      console.log(`[TripNext Server] Running on http://localhost:${PORT} (${process.env.NODE_ENV || 'development'})`);
    });
  } catch (err) {
    console.error('[TripNext Server] Failed to start:', err.message);
    process.exit(1);
  }
}

startServer();
