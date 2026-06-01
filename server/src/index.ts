import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import plansRouter from './routes/plans.js';
import versionsRouter from './routes/versions.js';
import usersRouter from './routes/users.js';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/users', usersRouter);
app.use('/api/plans', plansRouter);
app.use('/api/plans', versionsRouter);

// Track connected users per plan for presence indicators
const planUsers = new Map<string, Map<string, { name: string; color: string }>>();

const userColors = [
  '#ef4444', '#f97316', '#eab308', '#22c55e', '#14b8a6',
  '#3b82f6', '#8b5cf6', '#ec4899', '#f43f5e', '#06b6d4',
];

io.on('connection', (socket) => {
  console.log('🔌 Client connected:', socket.id);

  let currentPlanId: string | null = null;
  let currentUser: { id: string; name: string; color: string } | null = null;

  socket.on('join-plan', (data: { planId: string; userId: string; userName: string }) => {
    const { planId, userId, userName } = data;

    // Leave previous plan room if any
    if (currentPlanId) {
      socket.leave(`plan:${currentPlanId}`);
      const users = planUsers.get(currentPlanId);
      if (users) {
        users.delete(socket.id);
        io.to(`plan:${currentPlanId}`).emit('users-changed', Array.from(users.values()));
      }
    }

    currentPlanId = planId;
    const color = userColors[Math.floor(Math.random() * userColors.length)];
    currentUser = { id: userId, name: userName, color };

    // Join the plan room
    socket.join(`plan:${planId}`);

    // Track user presence
    if (!planUsers.has(planId)) {
      planUsers.set(planId, new Map());
    }
    planUsers.get(planId)!.set(socket.id, { name: userName, color });

    // Send the user their assigned color
    socket.emit('your-color', color);

    // Notify others of updated user list
    io.to(`plan:${planId}`).emit('users-changed', Array.from(planUsers.get(planId)!.values()));

    console.log(`👤 ${userName} joined plan ${planId} with color ${color}`);
  });

  socket.on('cell-change', (data: { planId: string; sheetId: string; cellId: string; value: any; userName: string }) => {
    // Broadcast to all other clients in the same plan room
    socket.to(`plan:${data.planId}`).emit('remote-cell-change', {
      sheetId: data.sheetId,
      cellId: data.cellId,
      value: data.value,
      userName: data.userName,
    });
  });

  socket.on('cursor-move', (data: { planId: string; sheetId: string; cellId: string; userName: string; color: string }) => {
    console.log(`📍 ${data.userName} moved cursor to ${data.cellId} on ${data.sheetId}`);
    // Broadcast cursor position to others
    socket.to(`plan:${data.planId}`).emit('remote-cursor', {
      odocketId: socket.id,
      sheetId: data.sheetId,
      cellId: data.cellId,
      userName: data.userName,
      color: data.color,
    });
  });

  socket.on('disconnect', () => {
    console.log('🔌 Client disconnected:', socket.id);

    if (currentPlanId) {
      // Notify others to remove this user's cursor
      io.to(`plan:${currentPlanId}`).emit('cursor-left', socket.id);

      const users = planUsers.get(currentPlanId);
      if (users) {
        users.delete(socket.id);
        io.to(`plan:${currentPlanId}`).emit('users-changed', Array.from(users.values()));

        if (users.size === 0) {
          planUsers.delete(currentPlanId);
        }
      }
    }
  });
});

httpServer.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});
