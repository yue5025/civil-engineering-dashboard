import { Router } from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';
import { getGanttTasks, getGanttTask, updateTask, createTask, deleteTask } from '../services/ganttService.js';

const router = Router();

// 获取甘特图数据
router.get('/projects/:id/tasks', asyncHandler(async (req, res) => {
  const tasks = getGanttTasks(req.params.id);
  res.json({ success: true, data: tasks });
}));

// 获取单个任务
router.get('/tasks/:id', asyncHandler(async (req, res) => {
  const task = getGanttTask(req.params.id);
  if (!task) {
    res.status(404).json({ success: false, error: '任务不存在' });
    return;
  }
  res.json({ success: true, data: task });
}));

// 更新任务
router.put('/tasks/:id', asyncHandler(async (req, res) => {
  const task = updateTask(req.params.id, req.body);
  if (!task) {
    res.status(404).json({ success: false, error: '任务不存在' });
    return;
  }
  res.json({ success: true, data: task });
}));

// 创建任务
router.post('/tasks', asyncHandler(async (req, res) => {
  const task = createTask(req.body);
  res.status(201).json({ success: true, data: task });
}));

// 删除任务
router.delete('/tasks/:id', asyncHandler(async (req, res) => {
  const success = deleteTask(req.params.id);
  if (!success) {
    res.status(404).json({ success: false, error: '任务不存在' });
    return;
  }
  res.json({ success: true, message: '删除成功' });
}));

export { router as ganttRoutes };
