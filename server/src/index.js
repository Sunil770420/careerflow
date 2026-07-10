import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import authRoutes from './routes/auth.routes.js';
import applicationRoutes from './routes/application.routes.js';
import interviewRoutes from './routes/interview.routes.js';
import resumeRoutes from './routes/resume.routes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());
app.use(morgan('dev'));
app.use('/api/interviews', interviewRoutes);
app.use('/api/resumes', resumeRoutes);
app.get('/api/health', (req, res) => {
  res.json({ message: 'CareerFlow API is healthy' });
});

app.get('/', (req, res) => {
  res.json({ message: 'CareerFlow API is running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/applications', applicationRoutes);

connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
});
const allowedOrigins = [
  process.env.CLIENT_URL,
  'http://localhost:5173'
].filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true
  })
);
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: [process.env.CLIENT_URL, 'http://localhost:5173'].filter(Boolean),
    credentials: true
  })
);

app.use(express.json());
