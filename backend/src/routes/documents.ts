import { Router } from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();

// ═══════════════════════════════════════════════════════════════
// Mock 数据 - 模拟数据库存储
// ═══════════════════════════════════════════════════════════════

/** 项目文档数据 */
const projectDocs = [
  { id: 'doc-001', name: '地铁3号线施工组织设计.pdf', type: '施工方案', project: '地铁3号线', size: '12.5MB', author: '张建国', date: '2026-03-15', downloads: 45, category: 'pdf', description: '地铁3号线整体施工组织设计方案，包含施工进度、人员配置、设备安排等详细内容。' },
  { id: 'doc-002', name: '城市综合体结构计算书.pdf', type: '技术文档', project: '城市综合体', size: '8.3MB', author: '李明华', date: '2026-03-12', downloads: 32, category: 'pdf', description: '城市综合体主体结构计算书，包含荷载分析、结构验算等内容。' },
  { id: 'doc-003', name: '跨江大桥监理规划.pdf', type: '监理文件', project: '跨江大桥', size: '5.1MB', author: '王志强', date: '2026-03-10', downloads: 28, category: 'pdf', description: '跨江大桥工程监理规划，明确监理范围、监理程序和监理方法。' },
  { id: 'doc-004', name: '住宅小区三期预算书.xlsx', type: '预算文档', project: '住宅小区', size: '2.8MB', author: '陈丽华', date: '2026-03-08', downloads: 56, category: 'xlsx', description: '住宅小区三期工程预算明细，包含材料费、人工费、机械费等。' },
  { id: 'doc-005', name: '工业园区扩建合同.pdf', type: '合同文件', project: '工业园区', size: '15.2MB', author: '刘建国', date: '2026-03-05', downloads: 23, category: 'pdf', description: '工业园区扩建工程施工合同，包含合同条款、付款方式、违约责任等。' },
  { id: 'doc-006', name: '地铁3号线安全专项方案.docx', type: '安全文档', project: '地铁3号线', size: '3.6MB', author: '赵明', date: '2026-03-02', downloads: 18, category: 'docx', description: '地铁3号线施工安全专项方案，包含安全防护措施、应急预案等。' },
  { id: 'doc-007', name: '工程质量验收报告2026Q1.pdf', type: '质量报告', project: '城市综合体', size: '6.2MB', author: '孙伟', date: '2026-02-28', downloads: 40, category: 'pdf', description: '2026年第一季度工程质量验收报告，汇总各项目质量检测情况。' },
];

/** 图纸资料数据 */
const drawingsData = [
  { id: 'draw-001', name: '地铁3号线结构施工图.dwg', type: '结构图', project: '地铁3号线', version: 'V3.2', author: '设计部A', date: '2026-03-18', description: '地铁3号线主体结构施工图纸，包含车站、隧道、桥梁等结构详图。' },
  { id: 'draw-002', name: '城市综合体平面图.dwg', type: '建筑图', project: '城市综合体', version: 'V2.1', author: '设计部B', date: '2026-03-15', description: '城市综合体各层平面图，包含商业、办公、住宅等功能分区。' },
  { id: 'draw-003', name: '跨江大桥基础施工图.dwg', type: '结构图', project: '跨江大桥', version: 'V1.5', author: '设计部A', date: '2026-03-12', description: '跨江大桥基础施工图纸，包含桩基、承台、墩柱等结构详图。' },
  { id: 'draw-004', name: '住宅小区电气图.dwg', type: '电气图', project: '住宅小区', version: 'V2.0', author: '设计部C', date: '2026-03-10', description: '住宅小区电气系统设计图纸，包含配电、照明、弱电等系统。' },
  { id: 'draw-005', name: '工业园区给排水图.dwg', type: '给排水图', project: '工业园区', version: 'V1.2', author: '设计部B', date: '2026-03-08', description: '工业园区给排水系统设计图纸，包含给水、排水、消防等系统。' },
];

/** 变更记录数据 */
const changesData = [
  { 
    id: 'chg-001', 
    title: '地铁3号线A区设计变更', 
    type: '设计变更', 
    project: '地铁3号线', 
    applicant: '张建国', 
    date: '2026-03-20', 
    status: '已审批', 
    impact: '高',
    description: '根据地质勘察报告，A区地下水位较原设计偏高，需要调整基础防水设计方案，增加防水层厚度和排水设施。',
    reason: '地质条件变化，原设计方案无法满足防水要求。',
    approver: '李总工',
    approveDate: '2026-03-22',
    approveComment: '同意变更，需加强施工过程质量控制，确保防水效果。'
  },
  { 
    id: 'chg-002', 
    title: '城市综合体材料替换', 
    type: '材料变更', 
    project: '城市综合体', 
    applicant: '李明华', 
    date: '2026-03-18', 
    status: '审批中', 
    impact: '中',
    description: '因原设计玻璃幕墙供应商停产，拟更换为同等级别的国产玻璃幕墙，性能参数满足设计要求。',
    reason: '原供应商产品停产，需寻找替代材料。'
  },
  { 
    id: 'chg-003', 
    title: '跨江大桥工期调整', 
    type: '工期变更', 
    project: '跨江大桥', 
    applicant: '王志强', 
    date: '2026-03-15', 
    status: '已审批', 
    impact: '低',
    description: '因近期天气良好，施工进度超前，申请将主桥合龙时间提前15天。',
    reason: '施工进度超前，可提前完成节点目标。',
    approver: '项目经理',
    approveDate: '2026-03-16',
    approveComment: '同意调整，注意质量安全，不可因赶工影响工程质量。'
  },
  { 
    id: 'chg-004', 
    title: '住宅小区户型修改', 
    type: '设计变更', 
    project: '住宅小区', 
    applicant: '陈丽华', 
    date: '2026-03-12', 
    status: '已驳回', 
    impact: '高',
    description: '业主要求将部分三居室改为四居室，需要调整结构布局和管线走向。',
    reason: '业主需求变更。'
  },
  { 
    id: 'chg-005', 
    title: '工业园区增加设备间', 
    type: '设计变更', 
    project: '工业园区', 
    applicant: '刘建国', 
    date: '2026-03-10', 
    status: '审批中', 
    impact: '中',
    description: '为满足生产工艺需求，需在2号厂房增加一个设备间，面积约50平方米。',
    reason: '生产工艺调整，需要额外设备空间。'
  },
];

// GET /api/documents — 获取项目文档
router.get('/', asyncHandler(async (req, res) => {
  const { search, type, project } = req.query;
  let docs = [...projectDocs];
  if (search) docs = docs.filter(d => d.name.toLowerCase().includes(String(search).toLowerCase()) || d.project.includes(String(search)));
  if (type && type !== 'all') docs = docs.filter(d => d.type === String(type));
  if (project && project !== 'all') docs = docs.filter(d => d.project === String(project));
  res.json({ success: true, data: docs });
}));

// GET /api/documents/stats — 统计信息
router.get('/stats', asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: {
      totalDocs: 156,
      drawings: 89,
      changes: 34,
      storage: '2.4GB',
      monthlyNew: 18,
      recentUploads: projectDocs.slice(0, 3),
    },
  });
}));

// POST /api/documents — 新增文档
router.post('/', asyncHandler(async (req, res) => {
  const { name, type, project, size = '未知', author = '当前用户' } = req.body;
  if (!name || !type || !project) {
    return res.status(400).json({ success: false, error: '文档名称、类型和项目不能为空' });
  }
  const newDoc = {
    id: `doc-${Date.now()}`,
    name,
    type,
    project,
    size,
    author,
    date: new Date().toISOString().split('T')[0],
    downloads: 0,
    category: name.endsWith('.pdf') ? 'pdf' : name.endsWith('.xlsx') ? 'xlsx' : 'docx',
  };
  projectDocs.unshift(newDoc);
  res.status(201).json({ success: true, data: newDoc });
}));

// DELETE /api/documents/:id — 删除文档
router.delete('/:id', asyncHandler(async (req, res) => {
  const idx = projectDocs.findIndex(d => d.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ success: false, error: '文档不存在' });
  }
  const [removed] = projectDocs.splice(idx, 1);
  res.json({ success: true, data: removed });
}));

// GET /api/documents/drawings — 图纸列表
router.get('/drawings', asyncHandler(async (req, res) => {
  res.json({ success: true, data: drawingsData });
}));

// GET /api/documents/changes — 变更记录
router.get('/changes', asyncHandler(async (req, res) => {
  res.json({ success: true, data: changesData });
}));

// POST /api/documents/changes — 新增变更
router.post('/changes', asyncHandler(async (req, res) => {
  const { title, type, project, applicant, impact = '中' } = req.body;
  if (!title || !type || !project || !applicant) {
    return res.status(400).json({ success: false, error: '必填字段不能为空' });
  }
  const newChange = {
    id: `chg-${Date.now()}`,
    title,
    type,
    project,
    applicant,
    date: new Date().toISOString().split('T')[0],
    status: '审批中',
    impact,
  };
  changesData.unshift(newChange);
  res.status(201).json({ success: true, data: newChange });
}));

// POST /api/documents/upload — 上传文件
router.post('/upload', asyncHandler(async (req, res) => {
  // 注意：这是一个模拟的文件上传接口
  // 实际项目中应该使用 multer 等中间件处理文件上传
  // 这里我们接收前端传来的文件信息并创建文档记录
  
  const { name, type, project, size, description, author } = req.body;
  
  if (!name || !type || !project) {
    return res.status(400).json({ success: false, error: '文档名称、类型和项目不能为空' });
  }
  
  // 从文件名推断文件类型
  const fileName = name.toLowerCase();
  let category = 'docx';
  if (fileName.endsWith('.pdf')) category = 'pdf';
  else if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls')) category = 'xlsx';
  else if (fileName.endsWith('.docx') || fileName.endsWith('.doc')) category = 'docx';
  else if (fileName.endsWith('.dwg')) category = 'dwg';
  
  const newDoc = {
    id: `doc-${Date.now()}`,
    name,
    type,
    project,
    size: size || '未知',
    author: author || '当前用户',
    date: new Date().toISOString().split('T')[0],
    downloads: 0,
    category,
    description: description || '',
  };
  
  projectDocs.unshift(newDoc);
  
  res.status(201).json({ 
    success: true, 
    data: newDoc,
    message: '文件上传成功' 
  });
}));

export { router as documentRoutes };
