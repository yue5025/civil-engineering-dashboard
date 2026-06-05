import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';

import { projectRoutes } from './routes/projects.js';
import { equipmentRoutes } from './routes/equipment.js';
import { personnelRoutes } from './routes/personnel.js';
import { safetyRoutes } from './routes/safety.js';
import { analyticsRoutes } from './routes/analytics.js';
import { documentRoutes } from './routes/documents.js';
import { aiRoutes } from './routes/ai.js';
import { authRoutes } from './routes/auth.js';
import { dashboardRoutes } from './routes/dashboard.js';
import { notificationRoutes } from './routes/notifications.js';
import { workflowRoutes } from './routes/workflow.js';
import { ganttRoutes } from './routes/gantt.js';
import milestoneRoutes from './routes/milestones.js';
import taskRoutes from './routes/tasks.js';
import projectLogRoutes from './routes/projectLogs.js';
import riskRoutes from './routes/risks.js';
import { errorHandler } from './middleware/errorHandler.js';
import { optionalAuth } from './middleware/auth.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// 安全中间件
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }
}));

// CORS 配置
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));

// 请求日志
app.use(morgan('dev'));

// 请求体解析
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// 速率限制 - 放宽限制以便开发测试
const limiter = rateLimit({
  windowMs: 60 * 1000, // 1分钟
  max: 300, // 每个IP 300个请求
  message: { success: false, error: '请求过于频繁，请稍后再试' },
  skip: (req) => req.method === 'GET' // GET请求不限制
});
app.use('/api/', limiter);

// 健康检查
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API 路由
app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/projects', optionalAuth, projectRoutes);
app.use('/api/equipment', optionalAuth, equipmentRoutes);
app.use('/api/personnel', optionalAuth, personnelRoutes);
app.use('/api/safety', optionalAuth, safetyRoutes);
app.use('/api/analytics', optionalAuth, analyticsRoutes);
app.use('/api/documents', optionalAuth, documentRoutes);
app.use('/api/ai', optionalAuth, aiRoutes);
app.use('/api/milestones', optionalAuth, milestoneRoutes);
app.use('/api/tasks', optionalAuth, taskRoutes);
app.use('/api/project-logs', optionalAuth, projectLogRoutes);
app.use('/api/risks', optionalAuth, riskRoutes);
app.use('/api/notifications', optionalAuth, notificationRoutes);
app.use('/api/workflow', optionalAuth, workflowRoutes);
app.use('/api/gantt', optionalAuth, ganttRoutes);

// 404 处理
app.use((req, res) => {
  res.status(404).json({ success: false, error: '接口不存在' });
});

// 错误处理
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 服务器运行在 http://localhost:${PORT}`);
  console.log(`📊 API 文档: http://localhost:${PORT}/health`);
});

export default app;
