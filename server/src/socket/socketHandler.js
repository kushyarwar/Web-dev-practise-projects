import { Server } from 'socket.io';
import { verifyAccessToken } from '../utils/jwt.js';
import User from '../models/User.js';

// Store online users
const onlineUsers = new Map(); // userId -> socketId

export const initializeSocket = (server) => {
  const io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      credentials: true
    }
  });

  // Authentication middleware for Socket.IO
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;

      if (!token) {
        return next(new Error('Authentication error'));
      }

      const decoded = verifyAccessToken(token);
      const user = await User.findById(decoded.userId);

      if (!user || !user.isActive) {
        return next(new Error('User not found or inactive'));
      }

      socket.userId = user._id.toString();
      socket.username = user.username;

      next();
    } catch (error) {
      console.error('Socket auth error:', error);
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`✅ User connected: ${socket.username} (${socket.userId})`);

    // Add user to online users
    onlineUsers.set(socket.userId, socket.id);

    // Broadcast online status
    socket.broadcast.emit('user-online', {
      userId: socket.userId,
      username: socket.username
    });

    // Send list of online users to the newly connected user
    socket.emit('online-users', Array.from(onlineUsers.keys()));

    // Handle user joining their own room (for notifications)
    socket.join(socket.userId);

    // Handle notification event
    socket.on('send-notification', (data) => {
      const { recipientId, notification } = data;

      // Send notification to recipient if they're online
      if (onlineUsers.has(recipientId)) {
        io.to(recipientId).emit('notification', notification);
      }
    });

    // Handle typing indicator
    socket.on('typing', (data) => {
      const { recipientId } = data;

      if (onlineUsers.has(recipientId)) {
        io.to(recipientId).emit('user-typing', {
          userId: socket.userId,
          username: socket.username
        });
      }
    });

    // Handle stop typing
    socket.on('stop-typing', (data) => {
      const { recipientId } = data;

      if (onlineUsers.has(recipientId)) {
        io.to(recipientId).emit('user-stop-typing', {
          userId: socket.userId
        });
      }
    });

    // Handle disconnection
    socket.on('disconnect', () => {
      console.log(`❌ User disconnected: ${socket.username} (${socket.userId})`);

      // Remove from online users
      onlineUsers.delete(socket.userId);

      // Broadcast offline status
      socket.broadcast.emit('user-offline', {
        userId: socket.userId
      });

      // Update last seen in database
      User.findByIdAndUpdate(socket.userId, {
        lastSeen: new Date()
      }).catch(err => console.error('Error updating last seen:', err));
    });

    // Handle errors
    socket.on('error', (error) => {
      console.error('Socket error:', error);
    });
  });

  return io;
};

// Helper function to emit notification to a user
export const emitNotification = (io, recipientId, notification) => {
  io.to(recipientId.toString()).emit('notification', notification);
};

// Helper function to get online users
export const getOnlineUsers = () => {
  return Array.from(onlineUsers.keys());
};

// Helper function to check if user is online
export const isUserOnline = (userId) => {
  return onlineUsers.has(userId.toString());
};
