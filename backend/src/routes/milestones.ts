import { Router } from 'express';
import * as milestoneService from '../services/milestoneService.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();

// 获取项目的所有里程碑
router.get('/project/:projectId', asyncHandler(async (req, res) => {
  const milestones = await milestoneService.getMilestonesByProject(req.params.projectId);
  res.json({ success: true, data: milestones });
}));

// 获取单个里程碑
router.get('/:id', asyncHandler(async (req, res) => {
  const milestone = await milestoneService.getMilestoneById(req.params.id);
  if (!milestone) {
    return res.status(404).json({ success: false, error: '里程碑不存在' });
  }
  res.json({ success: true, data: milestone });
}));

// 创建里程碑
router.post('/', asyncHandler(async (req, res) => {
  const milestone = await milestoneService.createMilestone(req.body);
  res.status(201).json({ success: true, data: milestone });
}));

// 更新里程碑
router.put('/:id', asyncHandler(async (req, res) => {
  const milestone = await milestoneService.updateMilestone(req.params.id, req.body);
  if (!milestone) {
    return res.status(404).json({ success: false, error: '里程碑不存在' });
  }
  res.json({ success: true, data: milestone });
}));

// 完成里程碑
router.post('/:id/complete', asyncHandler(async (req, res) => {
  const milestone = await milestoneService.completeMilestone(req.params.id);
  if (!milestone) {
    return res.status(404).json({ success: false, error: '里程碑不存在' });
  }
  res.json({ success: true, data: milestone });
}));

// 删除里程碑
router.delete('/:id', asyncHandler(async (req, res) => {
  const success = await milestoneService.deleteMilestone(req.params.id);
  if (!success) {
    return res.status(404).json({ success: false, error: '里程碑不存在' });
  }
  res.json({ success: true, message: '删除成功' });
}));

export default router;
