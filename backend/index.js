import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import http from 'http';
import { Server } from 'socket.io';
import connectDB from './src/config/db.js';
import authRoutes from './src/routes/authRoutes.js';
import codingRoutes from './src/routes/codingRoutes.js';
import studentRoutes from './src/routes/studentRoutes.js';
import mockTestRoutes from './src/routes/mockTestRoutes.js';
import aiRoutes from './src/routes/aiRoutes.js';
import resumeRoutes from './src/routes/resumeRoutes.js';
import proctorRoutes from './src/routes/proctorRoutes.js';
import adminRoutes from './src/routes/adminRoutes.js';
import materialRoutes from './src/routes/materialRoutes.js';
import aptitudeRoutes from './src/routes/aptitudeRoutes.js';
import jobRoutes from './src/routes/jobRoutes.js';
import dailyQuizRoutes from './src/routes/dailyQuizRoutes.js';
import dashboardRoutes from './src/routes/dashboardRoutes.js';
import { errorHandler } from './src/middleware/errorMiddleware.js';

// Load env vars
import collegeRoutes from './src/routes/collegeRoutes.js';
import companyRoutes from './src/routes/companyRoutes.js';
import pistonRunnerRoutes from './src/routes/pistonRunner.js';
import emailRoutes from './src/routes/emailRoutes.js';
import templateRoutes from './src/routes/templateRoutes.js';
import mockInterviewRoutes from './src/routes/mockInterviewRoutes.js';
import analyticsRoutes from './src/routes/analyticsRoutes.js';
import uploadRoutes from './src/routes/uploadRoutes.js';

dotenv.config();

// Connect to database
connectDB();

const app = express();
const server = http.createServer(app);

// Initialize Socket.io
const io = new Server(server, {
  cors: {
    origin: '*', // Allow all origins for now, secure in production
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  },
});

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

// Make io accessible in routes
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Basic Route
app.get('/', (req, res) => {
  res.send('AI Placement System API is running');
});

app.use('/api/auth', authRoutes);
app.use('/api/coding', codingRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/mock-tests', mockTestRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/resume', resumeRoutes);
app.use('/api/proctor', proctorRoutes);
app.use('/api/college', collegeRoutes);
app.use('/api/company', companyRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/materials', materialRoutes);
app.use('/api/aptitude', aptitudeRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/daily-quiz', dailyQuizRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/piston', pistonRunnerRoutes);
app.use('/api/notify', emailRoutes);


app.use('/api/templates', templateRoutes);
app.use('/api/mock-interviews', mockInterviewRoutes);
app.use('/api/student/performance', (req, res, next) => {
  // Reroute specific frontend call to the new route
  // Actually, better to just mount it at /api/analytics and update frontend
  req.url = '/student'; // Rewriting url for sub-router
  next();
}, analyticsRoutes);
import notificationRoutes from './src/routes/notificationRoutes.js';

app.use('/api/analytics', analyticsRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/notifications', notificationRoutes);

// Serve uploads
app.use('/uploads', express.static('uploads'));

// Error Handler
app.use(errorHandler);

// Socket.io Connection
io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  socket.on('join_exam', (examId) => {
    socket.join(examId);
    console.log(`User joined exam: ${examId}`);
  });

  socket.on('proctor_alert', (data) => {
    io.to('admin_room').emit('cheat_alert', data);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
