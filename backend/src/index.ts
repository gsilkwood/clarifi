import 'express-async-errors';
import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '.env.local' });

import authRoutes from './routes/auth';
import healthRoutes from './routes/health';
import loanRoutes from './routes/loans';
import documentRoutes from './routes/documents';
import workflowRoutes from './routes/workflows';
import aiRoutes from './routes/ai';
import crmRoutes from './routes/crm';
import reportsRoutes from './routes/reports';
import { commsQueueService } from './services/commsQueueService';
import { errorHandler } from './middleware/errorHandler';

const app: Express = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:3000' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/loans', loanRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/admin/workflow', workflowRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/crm', crmRoutes);
app.use('/api/admin/reports', reportsRoutes);

// Default route
app.get('/', (_req: Request, res: Response) => {
  res.json({ message: 'ClariFi API Server', version: '1.0.0' });
});

// Error handling middleware (must be last)
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
  setInterval(() => {
    void commsQueueService.processAll();
  }, 5000);
});

export default app;
