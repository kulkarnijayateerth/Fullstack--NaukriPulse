import mongoose from 'mongoose';

/**
 * Connects to MongoDB using the provided connection string.
 */
export async function connectDB(uri = process.env.MONGODB_URI) {
  if (!uri) {
    throw new Error('MONGODB_URI is not configured in environment variables.');
  }

  mongoose.set('strictQuery', true);
  const conn = await mongoose.connect(uri);

  // Drop legacy Google OAuth unique index if present from earlier schema versions.
  try {
    const usersCollection = conn.connection.collection('users');
    const indexes = await usersCollection.indexes();
    if (indexes.some((idx) => idx.name === 'googleId_1')) {
      await usersCollection.dropIndex('googleId_1');
    }
  } catch {
    // Collection may not exist yet on fresh databases.
  }

  return conn;
}
