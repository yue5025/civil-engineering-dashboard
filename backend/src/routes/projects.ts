import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler, createError } from '../middleware/errorHandler.js';
import * as projectService from '../services/projectService.js';

const router = Router();

// 验证模式
const createProjectSchema = z.object({
  name: z.string().min(1, '项目名称不能为空'),
  type: z.string().min(1, '项目类型不能为空'),
  budget: z.number().positive('预算必须大于0'),
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
  manager: z.string().min(1, '负责人不能为空'),
  location: z.string().min(1, '地点不能为空'),
  description: z.string().optional()
});

// 获取所有项目
router.get('/', asyncHandler(async (req, res) => {
  const { status, page = '1', pageSize = '10', search } = req.query;
  
  const result = await projectService.getProjects({
    status: status as string,
    page: parseInt(page as string),
    pageSize: parseInt(pageSize as string),
    search: search as string
  });
  
  res.json({ success: true, data: result });
}));

// 获取单个项目
router.get('/:id', asyncHandler(async (req, res) => {
  const project = await projectService.getProjectById(req.params.id);
  if (!project) {
    throw createError('项目不存在', 404);
  }
  res.json({ success: true, data: project });
}));

// 创建项目
router.post('/', asyncHandler(async (req, res) => {
  const validated = createProjectSchema.parse(req.body);
  const project = await projectService.createProject(validated);
  res.status(201).json({ success: true, data: project, message: '项目创建成功' });
}));

// 更新项目
router.put('/:id', asyncHandler(async (req, res) => {
  const project = await projectService.updateProject(req.params.id, req.body);
  if (!project) {
    throw createError('项目不存在', 404);
  }
  res.json({ success: true, data: project, message: '项目更新成功' });
}));

// 删除项目
router.delete('/:id', asyncHandler(async (req, res) => {
  const success = await projectService.deleteProject(req.params.id);
  if (!success) {
    throw createError('项目不存在', 404);
  }
  res.json({ success: true, message: '项目删除成功' });
}));

// 获取项目进度
router.get('/:id/progress', asyncHandler(async (req, res) => {
  const progress = await projectService.getProjectProgress(req.params.id);
  res.json({ success: true, data: progress });
}));

// 获取项目成本
router.get('/:id/costs', asyncHandler(async (req, res) => {
  const costs = await projectService.getProjectCosts(req.params.id);
  res.json({ success: true, data: costs });
}));

export { router as projectRoutes };
