import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const testConnection = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      console.error('❌ MONGODB_URI not found in .env file');
      process.exit(1);
    }

    console.log('🔄 Testing MongoDB connection...');
    console.log('📍 Connection string format:', process.env.MONGODB_URI.replace(/:[^:@]+@/, ':****@'));
    
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Successfully connected to MongoDB Atlas!');
    
    // Test a simple operation
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log(`📊 Found ${collections.length} collections in database`);
    
    await mongoose.connection.close();
    console.log('✅ Connection test passed!');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Connection test failed!');
    console.error('Error:', error.message);
    
    if (error.code === 8000 || error.message.includes('Authentication failed')) {
      console.error('\n🔐 AUTHENTICATION ERROR');
      console.error('Possible solutions:');
      console.error('1. Verify the database user exists in MongoDB Atlas');
      console.error('2. Check if the password is correct');
      console.error('3. If password has special characters, URL encode them');
      console.error('4. Go to MongoDB Atlas → Database Access to verify');
    }
    
    process.exit(1);
  }
};

testConnection();

