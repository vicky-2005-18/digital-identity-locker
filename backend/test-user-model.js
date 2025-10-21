const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./models/User');

mongoose.connect('mongodb://localhost:27017/digital-identity-locker')
.then(async () => {
  console.log('MongoDB connected');
  
  try {
    const user = await User.create({
      name: 'Test User Model',
      email: 'test-model@example.com',
      password: 'password123',
      role: 'user'
    });
    console.log('User created successfully:', user.email);
  } catch (err) {
    console.log('Error creating user:', err.message);
  } finally {
    await mongoose.connection.close();
    process.exit(0);
  }
})
.catch(err => {
  console.log('MongoDB connection error:', err);
  process.exit(1);
});