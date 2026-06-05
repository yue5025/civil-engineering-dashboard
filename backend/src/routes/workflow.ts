import { Router } from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';
import {
  initializeWorkflowDefinitions,
  getDefinitions,
  getDefinition,
  startWorkflow,
  getTodoTasks,
  getDoneTasks,
  getMyStartedInstances,
  approveTask,
  rejectTask,
  transferTask,
  getInstanceDetail,
  getInstanceTasks,
  getTaskStats,
} from '../services/workflowService.js';

const router = Router();

// 初始化
initializeWorkflowDefinitions();

// ===== 流程定义 =====
router.get('/definitions', asyncHandler(async (_req, res) => {
  res.json({ success: true, data: getDefinitions() });
}));

router.get('/definitions/:id', asyncHandler(async (req, res) => {
  const def = getDefinition(req.params.id);
  if (!def) {
    res.status(404).json({ success: false, error: '流程定义不存在' });
    return;
  }
  res.json({ success: true, data: def });
}));

// ===== 流程实例 =====
router.post('/instances', asyncHandler(async (req, res) => {
  // userId 从认证中间件获取，这里临时用请求体
  const { definitionKey, businessKey, businessType, businessName, startedBy, variables } = req.body;
  const result = startWorkflow({ definitionKey, businessKey, businessType, businessName, startedBy, variables });
  if (!result.success) {
    res.status(400).json(result);
    return;
  }
  res.status(201).json({ success: true, data: result.data });
}));

router.get('/instances/:id', asyncHandler(async (req, res) => {
  const instance = getInstanceDetail(req.params.id);
  if (!instance) {
    res.status(404).json({ success: false, error: '流程实例不存在' });
    return;
  }
  res.json({ success: true, data: instance });
}));

router.get('/instances/:id/tasks', asyncHandler(async (req, res) => {
  const tasks = getInstanceTasks(req.params.id);
  res.json({ success: true, data: tasks });
}));

// ===== 待办任务 =====
router.get('/tasks/todo', asyncHandler(async (req, res) => {
  const userId = req.query.userId as string | undefined;
  const tasks = getTodoTasks(userId);
  res.json({ success: true, data: tasks });
}));

router.get('/tasks/done', asyncHandler(async (req, res) => {
  const userId = req.query.userId as string | undefined;
  const tasks = getDoneTasks(userId);
  res.json({ success: true, data: tasks });
}));

router.get('/tasks/stats', asyncHandler(async (req, res) => {
  const userId = req.query.userId as string | undefined;
  const stats = getTaskStats(userId);
  res.json({ success: true, data: stats });
}));

router.get('/my-started', asyncHandler(async (req, res) => {
  const userId = req.query.userId as string | undefined;
  const instances = getMyStartedInstances(userId);
  res.json({ success: true, data: instances });
}));

// ===== 审批操作 =====
router.post('/tasks/:id/approve', asyncHandler(async (req, res) => {
  const { userId, comment, formData } = req.body;
  const result = approveTask({ taskId: req.params.id, userId, comment, formData });
  if (!result.success) {
    res.status(400).json(result);
    return;
  }
  res.json({ success: true, message: '审批通过' });
}));

router.post('/tasks/:id/reject', asyncHandler(async (req, res) => {
  const { userId, comment } = req.body;
  const result = rejectTask({ taskId: req.params.id, userId, comment });
  if (!result.success) {
    res.status(400).json(result);
    return;
  }
  res.json({ success: true, message: '已驳回' });
}));

router.post('/tasks/:id/transfer', asyncHandler(async (req, res) => {
  const { userId, targetUserId, comment } = req.body;
  const result = transferTask({ taskId: req.params.id, userId, targetUserId, comment });
  if (!result.success) {
    res.status(400).json(result);
    return;
  }
  res.json({ success: true, message: '已转交' });
}));

export { router as workflowRoutes };
