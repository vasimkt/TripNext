const mongoose = require('mongoose');

let memoryServer = null;

/**
 * Connects to MongoDB Atlas (via MONGODB_URI) or spins up an in-memory
 * MongoDB instance when USE_MEMORY_DB=true for instant local demos/tests.
 */
async function connectDB(options = {}) {
  if (mongoose.connection.readyState === 1) {
    return { mode: memoryServer ? 'memory' : 'atlas' };
  }

  const useMemory = options.useMemory || process.env.USE_MEMORY_DB === 'true';

  if (useMemory) {
    const memPkg = 'mongodb-memory-server';
    const { MongoMemoryServer } = require(memPkg);
    memoryServer = await MongoMemoryServer.create();
    const uri = memoryServer.getUri('tripnext');
    await mongoose.connect(uri);
    console.log(`[TripNext DB] Connected to In-Memory MongoDB (${uri})`);
    return { mode: 'memory', uri };
  }

  const uri = process.env.MONGODB_URI;
  if (!uri || uri.includes('<username>')) {
    throw new Error(
      'MONGODB_URI is missing or still contains placeholder values. Set a valid MongoDB Atlas URI in backend/.env or run `npm run dev:demo` for in-memory demo mode.'
    );
  }

  const conn = await mongoose.connect(uri);
  console.log(`[TripNext DB] Connected to MongoDB: ${conn.connection.host}`);
  return { mode: 'atlas', host: conn.connection.host };
}

async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

module.exports = { connectDB, disconnectDB };
