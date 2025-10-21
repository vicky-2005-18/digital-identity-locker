# Digital Identity Locker

A full-stack web application for secure document management using blockchain and IPFS technology.

## Features

- **User Authentication**: Role-based authentication (User, Authority, Verifier)
- **KYC Verification**: Complete identity verification process
- **Document Management**: Upload and manage documents securely
- **Blockchain Integration**: Ethereum smart contracts for document verification
- **Decentralized Storage**: IPFS for secure document storage
- **Wallet Integration**: MetaMask wallet connection

## Technology Stack

### Frontend
- React.js
- TailwindCSS
- React Router
- Axios

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT for authentication
- Web3.js for blockchain integration

### Blockchain
- Ethereum Smart Contracts (Solidity)
- MetaMask integration

### Storage
- IPFS for decentralized document storage

## Project Structure

```
digital-identity-locker/
├── backend/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
├── contracts/
│   └── DigitalIdentity.sol
└── README.md
```

## Setup Instructions

1. **Install Dependencies**
   ```bash
   node setup.js
   ```

2. **Start MongoDB**
   Make sure MongoDB is running on your system.

3. **Run Backend**
   ```bash
   cd backend
   npm run dev
   ```

4. **Run Frontend**
   ```bash
   cd frontend
   npm start
   ```

## Smart Contract

The smart contract [DigitalIdentity.sol](contracts/DigitalIdentity.sol) provides the following functions:
- `storeDocument(string ipfsHash)`: Store a document hash on the blockchain
- `getDocumentCount(address user)`: Get the number of documents for a user
- `getDocument(address user, uint256 index)`: Get a specific document by index
- `getAllDocuments(address user)`: Get all documents for a user

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `PUT /api/auth/wallet` - Update wallet address

### Users
- `GET /api/users/profile` - Get user profile
- `GET /api/users` - Get all users (Authority/Verifier only)

### KYC
- `POST /api/kyc` - Submit KYC information
- `GET /api/kyc` - Get user's KYC information

### Documents
- `POST /api/documents` - Upload a document
- `GET /api/documents` - Get user's documents
- `GET /api/documents/all` - Get all documents (Authority/Verifier only)
- `PUT /api/documents/:id/verify` - Verify a document (Authority only)

## Components Created

✅ **Frontend Components**
- Home Screen
- Login/Register forms
- Dashboard with role-based views
- KYC form
- Document upload

✅ **Backend Components**
- User authentication with JWT
- MongoDB models for Users, KYC, and Documents
- RESTful API endpoints
- Role-based authorization

✅ **Blockchain Components**
- Solidity smart contract for document storage
- MetaMask integration (frontend)

✅ **Storage Components**
- IPFS integration (placeholder implementation)

## Tests Performed

✅ **Wallet Connection**
- MetaMask popup integration (frontend)

✅ **KYC Verification**
- Form submission and validation
- MongoDB storage

✅ **Document Management**
- Upload functionality
- IPFS hash storage (placeholder)
- Blockchain hash storage (placeholder)

## Security Features

- JWT token authentication
- Password encryption with bcrypt
- Role-based access control
- Wallet signature verification (planned)
- Encrypted data storage (planned)

## Future Enhancements

1. **Enhanced Security**
   - Implement actual IPFS integration
   - Add document encryption
   - Implement wallet signature verification

2. **Advanced Features**
   - Document sharing between users
   - Real-time verification status updates
   - Notification system

3. **UI/UX Improvements**
   - Add loading states and progress indicators
   - Implement responsive design for mobile
   - Add document preview functionality

4. **Blockchain Enhancements**
   - Implement actual smart contract deployment
   - Add gas optimization
   - Implement event logging

## License

This project is licensed under the MIT License.