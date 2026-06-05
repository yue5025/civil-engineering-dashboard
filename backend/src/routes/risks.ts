import { Router } from 'express';
import * as riskService from '../services/riskService.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();

// 获取项目的所有风险
router.get('/project/:projectId', asyncHandler(async (req, res) => {
  const risks = await riskService.getRisksByProject(req.params.projectId);
  res.json({ success: true, data: risks });
}));

// 获取风险统计
router.get('/project/:projectId/stats', asyncHandler(async (req, res) => {
  const stats = await riskService.getRiskStatsByProject(req.params.projectId);
  res.json({ success: true, data: stats });
}));

// 获取风险矩阵
router.get('/project/:projectId/matrix', asyncHandler(async (req, res) => {
  const matrix = await riskService.getRiskMatrix(req.params.projectId);
  res.json({ success: true, data: matrix });
}));

// 获取单个风险
router.get('/:id', asyncHandler(async (req, res) => {
  const risk = await riskService.getRiskById(req.params.id);
  if (!risk) {
    return res.status(404).json({ success: false, error: '风险不存在' });
  }
  res.json({ success: true, data: risk });
}));

// 创建风险
router.post('/', asyncHandler(async (req, res) => {
  const risk = await riskService.createRisk(req.body);
  res.status(201).json({ success: true, data: risk });
}));

// 更新风险
router.put('/:id', asyncHandler(async (req, res) => {
  const risk = await riskService.updateRisk(req.params.id, req.body);
  if (!risk) {
    return res.status(404).json({ success: false, error: '风险不存在' });
  }
  res.json({ success: true, data: risk });
}));

// 解决风险
router.post('/:id/resolve', asyncHandler(async (req, res) => {
  const risk = await riskService.resolveRisk(req.params.id);
  if (!risk) {
    return res.status(404).json({ success: false, error: '风险不存在' });
  }
  res.json({ success: true, data: risk });
}));

// 删除风险
router.delete('/:id', asyncHandler(async (req, res) => {
  const success = await riskService.deleteRisk(req.params.id);
  if (!success) {
    return res.status(404).json({ success: false, error: '风险不存在' });
  }
  res.json({ success: true, message: '删除成功' });
}));

export default router;
