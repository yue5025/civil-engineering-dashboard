import { Router } from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';
import * as dashboardService from '../services/dashboardService.js';

const router = Router();

// 获取仪表板统计数据
router.get('/stats', asyncHandler(async (req, res) => {
  const stats = await dashboardService.getStats();
  res.json({ success: true, data: stats });
}));

// 获取进度趋势数据
router.get('/progress-trend', asyncHandler(async (req, res) => {
  const data = await dashboardService.getProgressTrend();
  res.json({ success: true, data });
}));

// 获取成本分布数据
router.get('/cost-distribution', asyncHandler(async (req, res) => {
  const data = await dashboardService.getCostDistribution();
  res.json({ success: true, data });
}));

// 获取设备状态统计
router.get('/equipment-status', asyncHandler(async (req, res) => {
  const data = await dashboardService.getEquipmentStatus();
  res.json({ success: true, data });
}));

// 获取最近活动
router.get('/recent-activities', asyncHandler(async (req, res) => {
  const activities = await dashboardService.getRecentActivities();
  res.json({ success: true, data: activities });
}));

// 获取告警通知
router.get('/alerts', asyncHandler(async (req, res) => {
  const alerts = await dashboardService.getAlerts();
  res.json({ success: true, data: alerts });
}));

export { router as dashboardRoutes };
