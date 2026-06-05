import { Router } from 'express';
import * as taskService from '../services/taskService.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();

// 获取项目的所有任务
router.get('/project/:projectId', asyncHandler(async (req, res) => {
  const tasks = await taskService.getTasksByProject(req.params.projectId);
  res.json({ success: true, data: tasks });
}));

// 获取里程碑的任务
router.get('/milestone/:milestoneId', asyncHandler(async (req, res) => {
  const tasks = await taskService.getTasksByMilestone(req.params.milestoneId);
  res.json({ success: true, data: tasks });
}));

// 获取任务统计
router.get('/project/:projectId/stats', asyncHandler(async (req, res) => {
  const stats = await taskService.getTaskStatsByProject(req.params.projectId);
  res.json({ success: true, data: stats });
}));

// 获取单个任务
router.get('/:id', asyncHandler(async (req, res) => {
  const task = await taskService.getTaskById(req.params.id);
  if (!task) {
    return res.status(404).json({ success: false, error: '任务不存在' });
  }
  res.json({ success: true, data: task });
}));

// 创建任务
router.post('/', asyncHandler(async (req, res) => {
  const task = await taskService.createTask(req.body);
  res.status(201).json({ success: true, data: task });
}));

// 更新任务
router.put('/:id', asyncHandler(async (req, res) => {
  const task = await taskService.updateTask(req.params.id, req.body);
  if (!task) {
    return res.status(404).json({ success: false, error: '任务不存在' });
  }
  res.json({ success: true, data: task });
}));

// 更新任务状态
router.patch('/:id/status', asyncHandler(async (req, res) => {
  const { status } = req.body;
  const task = await taskService.updateTaskStatus(req.params.id, status);
  if (!task) {
    return res.status(404).json({ success: false, error: '任务不存在' });
  }
  res.json({ success: true, data: task });
}));

// 删除任务
router.delete('/:id', asyncHandler(async (req, res) => {
  const success = await taskService.deleteTask(req.params.id);
  if (!success) {
    return res.status(404).json({ success: false, error: '任务不存在' });
  }
  res.json({ success: true, message: '删除成功' });
}));

export default router;
