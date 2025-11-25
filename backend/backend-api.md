# One Chat Backend API Documentation

## Overview
This document outlines the backend API structure for the One Chat system. The backend should be implemented using Node.js with Express.js framework.

## Technology Stack
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB or PostgreSQL
- **Authentication**: JWT (JSON Web Tokens)
- **Real-time Communication**: Socket.io
- **AI Integration**: OpenAI API or similar

## Project Structure
```
backend/
├── src/
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── chatController.js
│   │   ├── companyController.js
│   │   └── reportController.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Company.js
│   │   ├── Store.js
│   │   ├── Chat.js
│   │   └── Message.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── users.js
│   │   ├── chats.js
│   │   ├── companies.js
│   │   └── reports.js
│   ├── middleware/
│   │   ├── auth.js
│   │   ├── roleCheck.js
│   │   └── validation.js
│   ├── services/
│   │   ├── aiService.js
│   │   ├── notificationService.js
│   │   └── emailService.js
│   ├── utils/
│   │   ├── database.js
│   │   ├── encryption.js
│   │   └── helpers.js
│   └── app.js
├── package.json
├── .env
└── README.md
```

## API Endpoints

### Authentication Routes (`/api/auth`)

#### POST `/api/auth/register`
Register a new user
```json
{
  "username": "string",
  "email": "string",
  "password": "string",
  "role": "customer|agent|admin|superadmin",
  "companyName": "string (optional)",
  "storeName": "string (optional)"
}
```

#### POST `/api/auth/login`
Login user
```json
{
  "username": "string",
  "password": "string"
}
```

#### POST `/api/auth/logout`
Logout user (requires authentication)

#### POST `/api/auth/refresh`
Refresh JWT token

### User Management Routes (`/api/users`)

#### GET `/api/users`
Get all users (admin only)
- Query params: `page`, `limit`, `role`, `company`

#### GET `/api/users/:id`
Get user by ID

#### PUT `/api/users/:id`
Update user (admin or self)

#### DELETE `/api/users/:id`
Delete user (admin only)

#### POST `/api/users/:id/change-role`
Change user role (superadmin only)

### Company Management Routes (`/api/companies`)

#### GET `/api/companies`
Get all companies

#### POST `/api/companies`
Create new company (superadmin only)
```json
{
  "companyName": "string",
  "companyOwner": "string",
  "companyEmail": "string"
}
```

#### PUT `/api/companies/:id`
Update company (superadmin only)

#### DELETE `/api/companies/:id`
Delete company (superadmin only)

### Store Management Routes (`/api/stores`)

#### GET `/api/stores`
Get all stores

#### POST `/api/stores`
Create new store
```json
{
  "storeName": "string",
  "companyId": "string",
  "manager": "string"
}
```

#### PUT `/api/stores/:id`
Update store

#### DELETE `/api/stores/:id`
Delete store

### Chat Routes (`/api/chats`)

#### GET `/api/chats`
Get all chats for user
- Query params: `status`, `channel`, `page`, `limit`

#### GET `/api/chats/:id`
Get specific chat

#### POST `/api/chats`
Create new chat
```json
{
  "customerId": "string",
  "channel": "facebook|whatsapp|line|website",
  "initialMessage": "string"
}
```

#### PUT `/api/chats/:id/status`
Update chat status
```json
{
  "status": "new|active|pending|resolved"
}
```

#### POST `/api/chats/:id/messages`
Send message
```json
{
  "content": "string",
  "type": "admin|customer|ai",
  "templateId": "string (optional)"
}
```

#### GET `/api/chats/:id/messages`
Get chat messages

### AI Integration Routes (`/api/ai`)

#### POST `/api/ai/generate-response`
Generate AI response
```json
{
  "message": "string",
  "context": "string (optional)",
  "customerId": "string"
}
```

#### GET `/api/ai/templates`
Get response templates

#### POST `/api/ai/templates`
Create new template (admin only)

#### PUT `/api/ai/templates/:id`
Update template (admin only)

#### DELETE `/api/ai/templates/:id`
Delete template (admin only)

### Report Routes (`/api/reports`)

#### GET `/api/reports/dashboard`
Get dashboard statistics

#### GET `/api/reports/chat-analytics`
Get chat analytics
- Query params: `startDate`, `endDate`, `companyId`

#### GET `/api/reports/ai-usage`
Get AI usage statistics

#### GET `/api/reports/user-activity`
Get user activity report

## Database Models

### User Model
```javascript
{
  _id: ObjectId,
  username: String,
  email: String,
  password: String (hashed),
  role: String, // customer, agent, admin, superadmin
  companyId: ObjectId (optional),
  storeId: ObjectId (optional),
  isOnline: Boolean,
  lastSeen: Date,
  createdAt: Date,
  updatedAt: Date
}
```

### Company Model
```javascript
{
  _id: ObjectId,
  companyName: String,
  companyOwner: String,
  companyEmail: String,
  superAdminId: ObjectId,
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Store Model
```javascript
{
  _id: ObjectId,
  storeName: String,
  companyId: ObjectId,
  manager: String,
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Chat Model
```javascript
{
  _id: ObjectId,
  customerId: ObjectId,
  assignedAgentId: ObjectId,
  channel: String, // facebook, whatsapp, line, website
  status: String, // new, active, pending, resolved
  priority: String, // low, medium, high
  tags: [String],
  createdAt: Date,
  updatedAt: Date,
  resolvedAt: Date (optional)
}
```

### Message Model
```javascript
{
  _id: ObjectId,
  chatId: ObjectId,
  senderId: ObjectId,
  senderType: String, // admin, customer, ai
  content: String,
  messageType: String, // text, image, file, template
  templateId: ObjectId (optional),
  isRead: Boolean,
  createdAt: Date
}
```

## Authentication & Authorization

### JWT Token Structure
```javascript
{
  userId: String,
  username: String,
  role: String,
  companyId: String (optional),
  iat: Number,
  exp: Number
}
```

### Role Permissions
- **Customer**: Can only view their own chats
- **Agent**: Can view assigned chats, respond to messages
- **Admin**: Can manage users, view all chats, access reports
- **SuperAdmin**: Full system access, can manage companies

## Real-time Features (Socket.io)

### Events
- `user:online` - User comes online
- `user:offline` - User goes offline
- `chat:new` - New chat created
- `chat:assigned` - Chat assigned to agent
- `message:new` - New message received
- `message:typing` - User is typing
- `notification:new` - New notification

## Environment Variables
```env
NODE_ENV=development
PORT=3000
MONGODB_URI=mongodb://localhost:27017/onechat
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=24h
OPENAI_API_KEY=your_openai_api_key
EMAIL_SERVICE_API_KEY=your_email_api_key
```

## Installation & Setup

1. **Install Dependencies**
```bash
npm install express mongoose jsonwebtoken bcryptjs cors helmet morgan socket.io
npm install -D nodemon
```

2. **Create package.json**
```json
{
  "name": "onechat-backend",
  "version": "1.0.0",
  "description": "One Chat Backend API",
  "main": "src/app.js",
  "scripts": {
    "start": "node src/app.js",
    "dev": "nodemon src/app.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "mongoose": "^7.0.0",
    "jsonwebtoken": "^9.0.0",
    "bcryptjs": "^2.4.3",
    "cors": "^2.8.5",
    "helmet": "^6.0.0",
    "morgan": "^1.10.0",
    "socket.io": "^4.6.0"
  }
}
```

3. **Basic Express Server Setup**
```javascript
// src/app.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { createServer } = require('http');
const { Server } = require('socket.io');

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/chats', require('./routes/chats'));
app.use('/api/companies', require('./routes/companies'));
app.use('/api/reports', require('./routes/reports'));

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);
  
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Database connection
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
```

## Security Considerations

1. **Password Hashing**: Use bcryptjs for password hashing
2. **JWT Security**: Use strong JWT secrets and appropriate expiration times
3. **Input Validation**: Validate all input data
4. **Rate Limiting**: Implement rate limiting for API endpoints
5. **CORS**: Configure CORS properly for production
6. **HTTPS**: Use HTTPS in production
7. **SQL Injection**: Use parameterized queries (MongoDB is NoSQL, but still validate inputs)

## Testing

### Unit Tests
- Test individual functions and methods
- Use Jest or Mocha for testing framework

### Integration Tests
- Test API endpoints
- Test database operations
- Test authentication flows

### Load Testing
- Test system performance under load
- Use tools like Artillery or k6

## Deployment

### Docker Setup
```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

### Environment Setup
- Use environment variables for configuration
- Set up proper logging
- Configure monitoring and alerting
- Set up database backups

This backend structure provides a solid foundation for the One Chat system with all the required features including user management, chat functionality, AI integration, and reporting capabilities.
