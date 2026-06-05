import { Router } from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();

const hazards: any[] = [
  { id: 'haz-001', title: '脚手架松动', level: 'high', location: '地铁3号线A区', reporter: '王师傅', date: '2026-03-20', status: 'pending', description: '4层脚手架连接件松动，存在坠落风险' },
  { id: 'haz-002', title: '电缆裸露', level: 'high', location: '城市综合体B区', reporter: '李师傅', date: '2026-03-19', status: 'fixing', description: '施工用电缆绝缘层破损，存在触电风险' },
  { id: 'haz-003', title: '安全帽佩戴不规范', level: 'medium', location: '跨江大桥工地', reporter: '张师傅', date: '2026-03-18', status: 'fixed', description: '多名工人未正确佩戴安全帽，已完成整改培训' },
  { id: 'haz-004', title: '消防通道堵塞', level: 'medium', location: '住宅小区三期', reporter: '刘师傅', date: '2026-03-17', status: 'fixed', description: '建材堆放占用消防通道，已清理完毕' },
  { id: 'haz-005', title: '临边防护缺失', level: 'high', location: '工业园区扩建', reporter: '陈师傅', date: '2026-03-16', status: 'fixing', description: '楼层临边未安装防护栏杆，正在安装中' },
];

let inspections: any[] = [
  { id: 'insp-001', type: '日常巡检', location: '地铁3号线', inspector: '安全员A', date: '2026-03-20', result: 'passed', issues: 0, items: [], score: 95, remark: '' },
  { id: 'insp-002', type: '专项检查', location: '城市综合体', inspector: '安全员B', date: '2026-03-19', result: 'failed', issues: 2, items: ['脚手架未固定', '防护网破损'], score: 72, remark: '需整改后复查' },
  { id: 'insp-003', type: '周检', location: '跨江大桥', inspector: '安全员C', date: '2026-03-18', result: 'passed', issues: 0, items: [], score: 98, remark: '' },
  { id: 'insp-004', type: '日常巡检', location: '住宅小区', inspector: '安全员A', date: '2026-03-17', result: 'passed', issues: 1, items: ['消防器材过期'], score: 88, remark: '已记录' },
  { id: 'insp-005', type: '月检', location: '工业园区', inspector: '安全员D', date: '2026-03-15', result: 'failed', issues: 3, items: ['消防通道堵塞', '电箱未锁', '高处无防护'], score: 65, remark: '重大隐患，需立即整改' },
];

// 整改任务
let rectifications: any[] = [
  { id: 'rect-001', hazardId: 'haz-001', hazardTitle: '脚手架松动', location: '地铁3号线A区', assignee: '赵工', deadline: '2026-04-02', status: 'in_progress', priority: 'high', createdAt: '2026-03-20', description: '对4层脚手架连接件进行全面检查和加固', progress: 40, comments: [] },
  { id: 'rect-002', hazardId: 'haz-002', hazardTitle: '电缆裸露', location: '城市综合体B区', assignee: '钱电工', deadline: '2026-03-31', status: 'in_progress', priority: 'high', createdAt: '2026-03-19', description: '更换破损绝缘层，做好防水处理', progress: 70, comments: [{ user: '项目经理', text: '已购买材料', time: '2026-03-21' }] },
  { id: 'rect-003', hazardId: 'haz-003', hazardTitle: '安全帽佩戴不规范', location: '跨江大桥工地', assignee: '孙安全', deadline: '2026-03-25', status: 'completed', priority: 'medium', createdAt: '2026-03-18', description: '开展安全培训并签署安全责任书', progress: 100, comments: [] },
  { id: 'rect-004', hazardId: 'haz-005', hazardTitle: '临边防护缺失', location: '工业园区扩建', assignee: '周工', deadline: '2026-04-05', status: 'pending', priority: 'high', createdAt: '2026-03-16', description: '安装符合标准的临边防护栏杆', progress: 0, comments: [] },
];

const incidents = [
  { id: 'inc-001', type: '轻微伤', description: '手部擦伤', location: '地铁3号线', date: '2026-03-15', status: 'resolved' },
  { id: 'inc-002', type: '设备损坏', description: '塔吊故障停机', location: '城市综合体', date: '2026-03-10', status: 'resolved' },
];

const safetyStats = {
  totalHazards: hazards.length,
  pending: hazards.filter(h => h.status === 'pending').length,
  fixing: hazards.filter(h => h.status === 'fixing').length,
  fixed: hazards.filter(h => h.status === 'fixed').length,
  safeDays: 156,
  monthlyTrend: [
    { month: '1月', hazards: 8, incidents: 1 },
    { month: '2月', hazards: 5, incidents: 0 },
    { month: '3月', hazards: 10, incidents: 2 },
    { month: '4月', hazards: 3, incidents: 0 },
  ],
  levelDistribution: [
    { name: '高风险', value: 30, color: '#ef4444' },
    { name: '中风险', value: 45, color: '#f59e0b' },
    { name: '低风险', value: 25, color: '#22c55e' },
  ],
  monthlyInspections: { total: 24, passed: 21, failed: 3, passRate: 87.5 },
};

// 获取隐患列表
router.get('/hazards', asyncHandler(async (req, res) => {
  const { level, status, search } = req.query;
  let result = [...hazards];
  if (level && level !== 'all') result = result.filter(h => h.level === level);
  if (status && status !== 'all') result = result.filter(h => h.status === status);
  if (search) {
    const q = String(search).toLowerCase();
    result = result.filter(h => h.title.toLowerCase().includes(q) || h.location.toLowerCase().includes(q));
  }
  res.json({ success: true, data: result });
}));

// 上报隐患
router.post('/hazards', asyncHandler(async (req, res) => {
  const { title, level, location, reporter, description } = req.body;
  if (!title || !level || !location || !reporter) {
    return res.status(400).json({ success: false, error: '标题、等级、位置和上报人为必填项' });
  }
  const newHazard = {
    id: `haz-${Date.now()}`,
    title,
    level,
    location,
    reporter,
    description: description || '',
    date: new Date().toISOString().split('T')[0],
    status: 'pending',
  };
  hazards.unshift(newHazard);
  res.json({ success: true, data: newHazard });
}));

// 更新隐患状态
router.patch('/hazards/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const hazard = hazards.find(h => h.id === id);
  if (!hazard) return res.status(404).json({ success: false, error: '隐患不存在' });
  // 只允许更新指定字段，防止覆盖 id 等关键属性
  const allowedFields = ['title', 'level', 'status', 'location', 'reporter', 'description', 'date'];
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      (hazard as any)[field] = req.body[field];
    }
  }
  res.json({ success: true, data: hazard });
}));

// 获取检查记录
router.get('/inspections', asyncHandler(async (req, res) => {
  const { result, type } = req.query;
  let data = [...inspections];
  if (result && result !== 'all') data = data.filter(i => i.result === result);
  if (type && type !== 'all') data = data.filter(i => i.type === type);
  res.json({ success: true, data });
}));

// 新增巡检记录
router.post('/inspections', asyncHandler(async (req, res) => {
  const { type, location, inspector, result, issues, items, score, remark } = req.body;
  if (!type || !location || !inspector || !result) {
    return res.status(400).json({ success: false, error: '类型、地点、检查人和结果为必填项' });
  }
  const newInsp = {
    id: `insp-${Date.now()}`,
    type, location, inspector, result,
    date: new Date().toISOString().split('T')[0],
    issues: issues || 0,
    items: items || [],
    score: score || (result === 'passed' ? 90 : 60),
    remark: remark || '',
  };
  inspections.unshift(newInsp);
  res.json({ success: true, data: newInsp });
}));

// 获取整改任务列表
router.get('/rectifications', asyncHandler(async (req, res) => {
  const { status, priority } = req.query;
  let data = [...rectifications];
  if (status && status !== 'all') data = data.filter(r => r.status === status);
  if (priority && priority !== 'all') data = data.filter(r => r.priority === priority);
  res.json({ success: true, data });
}));

// 新建整改任务
router.post('/rectifications', asyncHandler(async (req, res) => {
  const { hazardId, hazardTitle, location, assignee, deadline, priority, description } = req.body;
  if (!hazardTitle || !assignee || !deadline) {
    return res.status(400).json({ success: false, error: '隐患名称、责任人和截止日期为必填项' });
  }
  const newRect = {
    id: `rect-${Date.now()}`,
    hazardId: hazardId || '',
    hazardTitle, location: location || '', assignee, deadline, priority: priority || 'medium',
    status: 'pending',
    createdAt: new Date().toISOString().split('T')[0],
    description: description || '',
    progress: 0,
    comments: [],
  };
  rectifications.unshift(newRect);
  res.json({ success: true, data: newRect });
}));

// 更新整改任务
router.patch('/rectifications/:id', asyncHandler(async (req, res) => {
  const rect = rectifications.find(r => r.id === req.params.id);
  if (!rect) return res.status(404).json({ success: false, error: '整改任务不存在' });
  const { status, progress, comment } = req.body;
  // 只允许更新指定字段
  if (status) rect.status = status;
  if (progress !== undefined) rect.progress = Math.min(100, Math.max(0, progress));
  if (comment) {
    rect.comments.push({ user: comment.user || '操作员', text: comment.text, time: new Date().toISOString().split('T')[0] });
  }
  // 移除危险的 Object.assign — 不再允许 req.body 中任意字段覆盖
  res.json({ success: true, data: rect });
}));

// 获取整改统计
router.get('/rectifications/stats', asyncHandler(async (req, res) => {
  const total = rectifications.length;
  const pending = rectifications.filter(r => r.status === 'pending').length;
  const inProgress = rectifications.filter(r => r.status === 'in_progress').length;
  const completed = rectifications.filter(r => r.status === 'completed').length;
  const overdue = rectifications.filter(r => r.status !== 'completed' && new Date(r.deadline) < new Date()).length;
  res.json({ success: true, data: { total, pending, inProgress, completed, overdue, completionRate: total > 0 ? Math.round(completed / total * 100) : 0 } });
}));

// 获取事故记录
router.get('/incidents', asyncHandler(async (req, res) => {
  res.json({ success: true, data: incidents });
}));

// 获取安全统计
router.get('/stats', asyncHandler(async (req, res) => {
  res.json({ success: true, data: safetyStats });
}));

export { router as safetyRoutes };
