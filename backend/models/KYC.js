const mongoose = require('mongoose');

const kycSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  fullName: {
    type: String,
    required: true
  },
  dateOfBirth: {
    type: Date,
    required: true
  },
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String
  },
  phoneNumber: {
    type: String,
    required: true
  },
  idType: {
    type: String,
    enum: ['passport', 'driverLicense', 'nationalId', 'other'],
    required: true
  },
  idNumber: {
    type: String,
    required: true
  },
  documentFront: {
    type: String, // IPFS hash
    required: true
  },
  documentBack: {
    type: String // IPFS hash
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('KYC', kycSchema);