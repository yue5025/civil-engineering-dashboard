import { Router } from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();

export interface SystemNotification {
  id: string;
  title: string;
  content: string;
  type: 'alert' | 'warning' | 'info' | 'success';
  category: 'safety' | 'equipment' | 'project' | 'personnel' | 'system';
  time: string;
  createdAt: string;
  isRead: boolean;
  status: 'pending' | 'resolved' | 'communicated' | 'special';
  specialNote?: string;
  link?: { view: string; subView?: string };
}

// 默认示例数据
const defaultNotifications: SystemNotification[] = [
  {
    id: 'notif-001',
    title: '高风险安全隐患待处理',
    content: 'A3工地脚手架松动，存在坠落风险，请立即安排安全员现场处置。',
    type: 'alert',
    category: 'safety',
    time: '2分钟前',
    createdAt: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
    isRead: false,
    status: 'pending',
    link: { view: 'safety', subView: 'hazards' },
  },
  {
    id: 'notif-002',
    title: '设备维护提醒',
    content: '塔吊 #2 距上次保养已超过 30 天，建议今日安排维保人员检查。',
    type: 'warning',
    category: 'equipment',
    time: '1小时前',
    createdAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
    isRead: false,
    status: 'pending',
    link: { view: 'equipment', subView: 'maintenance' },
  },
  {
    id: 'notif-003',
    title: '项目里程碑即将到期',
    content: '地铁3号线项目「主体结构完工」里程碑将于 3 天后到期，当前完成率 82%。',
    type: 'warning',
    category: 'project',
    time: '3小时前',
    createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    isRead: false,
    status: 'pending',
    link: { view: 'projects', subView: 'progress' },
  },
  {
    id: 'notif-004',
    title: '项目进度更新',
    content: '城市综合体项目进度已达到 75%，完成阶段性目标，项目进展顺利。',
    type: 'info',
    category: 'project',
    time: '5小时前',
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    isRead: true,
    status: 'pending',
    link: { view: 'projects' },
  },
  {
    id: 'notif-005',
    title: '安全巡检不合格',
    content: '工业园区月度安全检查发现 3 项问题，请查看详细整改报告并安排整改。',
    type: 'warning',
    category: 'safety',
    time: '昨天',
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    isRead: true,
    status: 'communicated',
    link: { view: 'safety', subView: 'inspections' },
  },
];

// 内存存储（实际项目可替换为数据库）
let notifications: SystemNotification[] = [...defaultNotifications];

let nextId = 6;

function formatTimeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return '刚刚';
  if (mins < 60) return `${mins}分钟前`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}小时前`;
  const days = Math.floor(hours / 24);
  if (days === 1) return '昨天';
  return `${days}天前`;
}

// 获取通知列表
router.get('/', asyncHandler(async (req, res) => {
  const { category, isRead, status } = req.query;
  let result = notifications.map(n => ({ ...n, time: formatTimeAgo(n.createdAt) }));
  if (category && category !== 'all') result = result.filter(n => n.category === category);
  if (isRead !== undefined) result = result.filter(n => String(n.isRead) === String(isRead));
  if (status && status !== 'all') result = result.filter(n => n.status === status);
  
  const unreadCount = notifications.filter(n => !n.isRead).length;
  res.json({ success: true, data: result, meta: { total: result.length, unreadCount } });
}));

// 获取未读数量
router.get('/unread-count', asyncHandler(async (req, res) => {
  const count = notifications.filter(n => !n.isRead).length;
  res.json({ success: true, data: { count } });
}));

// 标记单条为已读
router.patch('/:id/read', asyncHandler(async (req, res) => {
  const n = notifications.find(n => n.id === req.params.id);
  if (!n) return res.status(404).json({ success: false, error: '通知不存在' });
  n.isRead = true;
  res.json({ success: true, data: { ...n, time: formatTimeAgo(n.createdAt) } });
}));

// 标记全部已读
router.post('/read-all', asyncHandler(async (req, res) => {
  notifications.forEach(n => n.isRead = true);
  res.json({ success: true, data: { message: '全部已读' } });
}));

// 处理通知（更新状态）
router.patch('/:id/handle', asyncHandler(async (req, res) => {
  const n = notifications.find(n => n.id === req.params.id);
  if (!n) return res.status(404).json({ success: false, error: '通知不存在' });
  const { status, specialNote } = req.body;
  if (!['resolved', 'communicated', 'special'].includes(status)) {
    return res.status(400).json({ success: false, error: '无效的处理状态' });
  }
  n.status = status;
  n.isRead = true;
  if (status === 'special' && specialNote) n.specialNote = specialNote;
  res.json({ success: true, data: { ...n, time: formatTimeAgo(n.createdAt) } });
}));

// 删除单条通知
router.delete('/:id', asyncHandler(async (req, res) => {
  const idx = notifications.findIndex(n => n.id === req.params.id);
  if (idx === -1) return res.status(404).json({ success: false, error: '通知不存在' });
  notifications.splice(idx, 1);
  res.json({ success: true, data: { message: '已删除' } });
}));

// 清空所有通知
router.delete('/', asyncHandler(async (req, res) => {
  notifications = [];
  res.json({ success: true, data: { message: '已清空' } });
}));

// 重置/恢复示例数据
router.post('/reset', asyncHandler(async (req, res) => {
  notifications = [...defaultNotifications];
  nextId = 6;
  const result = notifications.map(n => ({ ...n, time: formatTimeAgo(n.createdAt) }));
  res.json({ success: true, data: result, meta: { total: result.length, unreadCount: result.filter(n => !n.isRead).length } });
}));

// 系统推送新通知（内部调用或管理员）
router.post('/', asyncHandler(async (req, res) => {
  const { title, content, type, category, link } = req.body;
  if (!title || !content || !type || !category) {
    return res.status(400).json({ success: false, error: '标题、内容、类型和分类为必填项' });
  }
  const now = new Date().toISOString();
  const n: SystemNotification = {
    id: `notif-${String(nextId++).padStart(3, '0')}`,
    title, content, type, category,
    time: '刚刚',
    createdAt: now,
    isRead: false,
    status: 'pending',
    link,
  };
  notifications.unshift(n);
  res.json({ success: true, data: { ...n, time: formatTimeAgo(n.createdAt) } });
}));

export { router as notificationRoutes };
