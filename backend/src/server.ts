import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server } from 'socket.io';
import routes from './routes';
import { errorHandler } from './middleware/error.middleware';

// Load environment variables
dotenv.config();

const app: Express = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors({
  origin: true, // Berdasarkan request origin
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files
app.use('/uploads', express.static('uploads'));

// Socket.IO for real-time chat and notifications
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('join-chat', (userId: string) => {
    socket.join(`user-${userId}`);
    console.log(`User ${userId} joined chat`);
  });

  socket.on('send-message', (data: any) => {
    io.to(`user-${data.receiverId}`).emit('new-message', data);
  });

  socket.on('join-forum', (forumId: string) => {
    socket.join(`forum-${forumId}`);
    console.log(`User joined forum ${forumId}`);
  });

  socket.on('send-forum-message', (data: any) => {
    io.to(`forum-${data.forumId}`).emit('new-forum-message', data);
  });

  socket.on('typing', (data: { senderId: string, receiverId: string, isTyping: boolean }) => {
    socket.to(`user-${data.receiverId}`).emit('user-typing', data);
  });

  socket.on('status-update', (data: { userId: string, status: 'online' | 'offline' }) => {
    socket.broadcast.emit('user-status', data);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Make io accessible to routes
app.set('io', io);

// API Routes
app.use('/api', routes);

// Global Error Handler
app.use(errorHandler);

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'OK',
    message: 'Medicare Backend Server is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Error handling middleware
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 5005;
httpServer.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`);
  console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔗 API Base URL: http://localhost:${PORT}/api`);
  console.log(`💬 WebSocket Server ready for real-time communication`);
});

export { io };
