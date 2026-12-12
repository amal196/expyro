import 'dotenv/config';
import app from './app.js';
import connectDB from './config/db.js';

const missing = ['MONGO_URI', 'JWT_SECRET'].filter((key) => !process.env[key]);
if (missing.length) {
  console.error(`Missing in .env: ${missing.join(', ')}`);
  process.exit(1);
}

const PORT = process.env.PORT || 5000;

connectDB()
    .then(() => app.listen(PORT, (err) => {
    if (err) throw err;
    console.log(`API running on port ${PORT}`);
  }))
  .catch((err) => {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  });
