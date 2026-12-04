import 'dotenv/config';
import app from './app.js';
import { connectDB } from './config/db.js';

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  try {
    await connectDB();
    console.log('Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`NaukriPulse API listening on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start NaukriPulse server:', error.message);
    process.exit(1);
  }
}

startServer();
