const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { createServer } = require('http');
const { Server } = require('socket.io');
require('dotenv').config();

const { testConnection } = require('./utils/database');
const { query } = require('./utils/database');

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CORS_ORIGIN || "http://localhost:8080",
    methods: ["GET", "POST", "PUT", "DELETE"]
  }
});

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || "http://localhost:8080",
  credentials: true
}));
app.use(morgan('combined'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/chats', require('./routes/chats'));
app.use('/api/companies', require('./routes/companies'));
app.use('/api/reports', require('./routes/reports'));
app.use('/api/ai', require('./routes/ai'));
app.use('/api/auto-response', require('./routes/autoResponse'));
app.use('/api/customer', require('./routes/customerMessages'));

// Health check endpoint
app.get('/api/health', async (req, res) => {
  const dbStatus = await testConnection();
  res.json({ 
    status: 'ok', 
    message: 'One Chat Backend API is running',
    database: dbStatus ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString()
  });
});

// Socket.io connection handling
const connectedUsers = new Map();

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // User joins
  socket.on('user:join', async (data) => {
    if (data.userId) {
      connectedUsers.set(socket.id, data.userId);
      await query('UPDATE users SET is_online = TRUE WHERE id = ?', [data.userId]);
      socket.broadcast.emit('user:online', { userId: data.userId });
    }
  });

  // New message
  socket.on('message:new', async (data) => {
    try {
      const result = await query(
        'INSERT INTO messages (chat_id, sender_id, sender_type, content) VALUES (?, ?, ?, ?)',
        [data.chatId, data.senderId, data.senderType || 'admin', data.content]
      );

      const messages = await query('SELECT * FROM messages WHERE id = ?', [result.insertId]);
      io.emit('message:new', messages[0]);
    } catch (error) {
      console.error('Socket message error:', error);
    }
  });

  // Typing indicator
  socket.on('typing:start', (data) => {
    socket.broadcast.emit('typing:indicator', {
      chatId: data.chatId,
      userId: data.userId
    });
  });

  socket.on('typing:stop', (data) => {
    socket.broadcast.emit('typing:stop', {
      chatId: data.chatId,
      userId: data.userId
    });
  });

  // New chat notification
  socket.on('chat:new', (data) => {
    socket.broadcast.emit('chat:new', data);
  });

  // Disconnect
  socket.on('disconnect', async () => {
    const userId = connectedUsers.get(socket.id);
    if (userId) {
      await query('UPDATE users SET is_online = FALSE, last_seen = NOW() WHERE id = ?', [userId]);
      socket.broadcast.emit('user:offline', { userId });
      connectedUsers.delete(socket.id);
    }
    console.log('User disconnected:', socket.id);
  });
});

// Database connection
const connectDB = async () => {
  const connected = await testConnection();
  if (connected) {
    console.log('✅ Database connection established');
  } else {
    console.log('⚠️  Database connection failed - check your .env configuration');
  }
};

connectDB();

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    error: 'Something went wrong!',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`One Chat Backend Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = { app, io };

