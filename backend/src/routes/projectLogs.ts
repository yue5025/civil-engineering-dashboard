import { Router } from 'express';
import * as projectLogService from '../services/projectLogService.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();

// 获取项目的所有日志
router.get('/project/:projectId', asyncHandler(async (req, res) => {
  const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
  const logs = await projectLogService.getLogsByProject(req.params.projectId, limit);
  res.json({ success: true, data: logs });
}));

// 获取项目特定类型的日志
router.get('/project/:projectId/type/:type', asyncHandler(async (req, res) => {
  const logs = await projectLogService.getLogsByType(req.params.projectId, req.params.type as 'milestone' | 'task' | 'member' | 'document' | 'cost' | 'other');
  res.json({ success: true, data: logs });
}));

// 获取日志统计
router.get('/project/:projectId/stats', asyncHandler(async (req, res) => {
  const stats = await projectLogService.getLogStatsByProject(req.params.projectId);
  res.json({ success: true, data: stats });
}));

// 获取最近日志
router.get('/recent', asyncHandler(async (req, res) => {
  const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
  const logs = await projectLogService.getRecentLogs(limit);
  res.json({ success: true, data: logs });
}));

// 创建日志
router.post('/', asyncHandler(async (req, res) => {
  const log = await projectLogService.createLog(req.body);
  res.status(201).json({ success: true, data: log });
}));

export default router;
