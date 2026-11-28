import mongoose from 'mongoose';

/** Raw collection callers must not treat a not-yet-connected Mongo handle as ready. */
export function requireMongoDb(): NonNullable<typeof mongoose.connection.db> {
  const db = mongoose.connection.db;
  if (!db) throw new Error('MongoDB connection is not ready');
  return db;
}
