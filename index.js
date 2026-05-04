import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import pool from './config/database.js';
import Message from './models/Message.js';

// Routes
import authRoutes from './routes/authRoutes.js';
import serviceRoutes from './routes/serviceRoutes.js';
import providerRoutes from './routes/providerRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';

const app = express();
const httpServer = createServer(app);
// Parse CORS origins from environment
const corsOrigins = process.env.CORS_ORIGIN 
  ? process.env.CORS_ORIGIN.split(',').map(origin => origin.trim())
  : ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175'];

const corsOptions = {
  origin: corsOrigins,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  optionsSuccessStatus: 200
};

// Socket.io with proper CORS
const io = new Server(httpServer, {
  cors: corsOptions
});

// Middleware - CORS configuration from environment
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/providers', providerRoutes);
app.use('/api/bookings', bookingRoutes);

// Health check endpoints
app.get('/', (req, res) => {
  res.json({ 
    success: true, 
    message: 'Fixora API is running 🚀',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

app.get('/api/health', (req, res) => {
  res.json({ 
    success: true, 
    message: 'Server is healthy',
    database: 'connected',
    timestamp: new Date().toISOString()
  });
});

// Socket.IO for real-time chat
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join_booking', (bookingId) => {
    socket.join(`booking_${bookingId}`);
    console.log(`User joined booking room: ${bookingId}`);
  });

  socket.on('send_message', async (data) => {
    try {
      const { senderId, receiverId, bookingId, message } = data;
      
      const newMessage = await Message.create({
        senderId,
        receiverId,
        bookingId,
        message
      });

      io.to(`booking_${bookingId}`).emit('receive_message', newMessage);
    } catch (error) {
      console.error('Message error:', error);
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    success: false, 
    message: 'Something went wrong!' 
  });
});

const PORT = process.env.PORT || 5000;
const HOST = process.env.HOST || '0.0.0.0';

// Start server on configured host
httpServer.listen(PORT, HOST, () => {
  console.log(`🚀 Server running on ${HOST}:${PORT}`);
  console.log(`📡 Local: http://localhost:${PORT}`);
  console.log(`📱 Android Emulator: http://10.0.2.2:${PORT}`);
  console.log(`🌐 CORS: ${process.env.CORS_ORIGIN || '*'}`);
  console.log(`📡 Socket.IO ready for real-time chat`);
});

// Graceful shutdown to prevent EADDRINUSE errors on restarts
const gracefulShutdown = () => {
  console.log('Received kill signal, shutting down gracefully...');
  httpServer.close(() => {
    console.log('Closed out remaining connections.');
    process.exit(0);
  });
  
  // Force close after 5 seconds if not closed gracefully
  setTimeout(() => {
    console.error('Could not close connections in time, forcefully shutting down');
    process.exit(1);
  }, 5000);
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

// For nodemon restarts
process.once('SIGUSR2', () => {
  console.log('Nodemon restart signal received...');
  httpServer.close(() => {
    console.log('Port released for nodemon restart');
    process.kill(process.pid, 'SIGUSR2');
  });
});