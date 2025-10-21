const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const { initBlockchain } = require('./utils/blockchain');
require('dotenv').config();

// Set NODE_ENV to production to enable real blockchain transactions
process.env.NODE_ENV = 'production';

const app = express();
const PORT = process.env.PORT || 5003;  // Changed from 5002 to 5003 to avoid conflicts

// Middleware
app.use(cors());
app.use(express.json());

// Fix Mongoose deprecation warning
mongoose.set('strictQuery', false);

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/digital-identity-locker';
mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('MongoDB connected'))
.catch(err => console.log('MongoDB connection error:', err));

// Initialize blockchain
const blockchainInitialized = initBlockchain();
if (blockchainInitialized) {
  console.log('Blockchain initialized successfully');
} else {
  console.log('Blockchain initialization failed - running in simulation mode');
}

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/documents', require('./routes/documents'));
app.use('/api/kyc', require('./routes/kyc'));

// Health check endpoint
app.get('/', (req, res) => {
  res.json({ message: 'Digital Identity Locker API is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});