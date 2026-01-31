import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.js';
import documentRoutes from './routes/documents.js';
import shareRoutes from './routes/share.js';
import adminRoutes from './routes/admin.js';

dotenv.config();

// Check for required environment variables
if (!process.env.MONGODB_URI) {
  console.error('❌ Error: MONGODB_URI is not defined in .env file');
  console.error('Please create a .env file in the backend directory with your MongoDB connection string.');
  console.error('See ENV_SETUP.md for instructions.');
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/docs', documentRoutes);
app.use('/api/share', shareRoutes);
app.use('/api/admin', adminRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Connect Vault API is running' });
});

// Connect to MongoDB
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('✅ Connected to MongoDB Atlas');
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error('\n❌ MongoDB connection error:', error.message);
    
    if (error.code === 8000 || error.message.includes('Authentication failed')) {
      console.error('\n🔐 Authentication Failed - Possible causes:');
      console.error('1. Wrong username or password in connection string');
      console.error('2. Password contains special characters - try URL encoding it');
      console.error('3. Database user does not exist in MongoDB Atlas');
      console.error('4. Check MongoDB Atlas → Database Access → Verify user exists');
      console.error('\n💡 Tips:');
      console.error('   - If password has special characters, URL encode them');
      console.error('   - Example: @ becomes %40, # becomes %23');
      console.error('   - Go to MongoDB Atlas → Database Access to verify credentials');
    } else if (error.message.includes('ENOTFOUND') || error.message.includes('getaddrinfo')) {
      console.error('\n🌐 Network Error - Possible causes:');
      console.error('1. Check your internet connection');
      console.error('2. Verify the cluster URL is correct');
    } else if (error.message.includes('IP')) {
      console.error('\n🚫 IP Whitelist Error:');
      console.error('1. Go to MongoDB Atlas → Network Access');
      console.error('2. Add your current IP address (or 0.0.0.0/0 for all IPs)');
    }
    
    console.error('\n📝 Current connection string format:');
    console.error('   mongodb+srv://USERNAME:PASSWORD@cluster.mongodb.net/database');
    console.error('   (Password will be hidden for security)\n');
    
    process.exit(1);
  });

