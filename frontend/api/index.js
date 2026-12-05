import app from '../../backend/src/app.js';
import { connectDB } from '../../backend/src/config/db.js';

let dbPromise = null;

export default async function handler(req, res) {
  if (!dbPromise) {
    dbPromise = connectDB().catch((err) => {
      dbPromise = null;
      throw err;
    });
  }
  await dbPromise;
  return app(req, res);
}
