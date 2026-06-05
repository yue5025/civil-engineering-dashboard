import { Router } from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();

const employees = [
  { id: 'emp-001', name: '张建国', code: 'EMP-001', position: '项目经理', department: '工程部', phone: '138****1234', status: 'active', joinDate: '2020-03-15' },
  { id: 'emp-002', name: '李明华', code: 'EMP-002', position: '技术主管', department: '技术部', phone: '139****5678', status: 'active', joinDate: '2019-06-20' },
  { id: 'emp-003', name: '王志强', code: 'EMP-003', position: '安全员', department: '安全部', phone: '137****9012', status: 'active', joinDate: '2021-01-10' },
  { id: 'emp-004', name: '陈丽华', code: 'EMP-004', position: '资料员', department: '行政部', phone: '136****3456', status: 'on_leave', joinDate: '2022-08-05' },
  { id: 'emp-005', name: '刘建国', code: 'EMP-005', position: '施工员', department: '工程部', phone: '135****7890', status: 'active', joinDate: '2020-11-22' },
  { id: 'emp-006', name: '赵云峰', code: 'EMP-006', position: '质检员', department: '质量部', phone: '134****2345', status: 'active', joinDate: '2021-05-18' },
  { id: 'emp-007', name: '孙晓梅', code: 'EMP-007', position: '会计', department: '财务部', phone: '133****6789', status: 'active', joinDate: '2023-02-01' },
];

const teams = [
  { id: 'team-001', name: '钢筋班组', leader: '赵师傅', members: 12, project: '地铁3号线', status: 'working', specialty: '钢筋加工与绑扎' },
  { id: 'team-002', name: '混凝土班组', leader: '钱师傅', members: 8, project: '城市综合体', status: 'working', specialty: '混凝土浇筑' },
  { id: 'team-003', name: '木工班组', leader: '孙师傅', members: 15, project: '跨江大桥', status: 'standby', specialty: '模板工程' },
  { id: 'team-004', name: '电焊班组', leader: '李师傅', members: 6, project: '住宅小区', status: 'working', specialty: '焊接作业' },
  { id: 'team-005', name: '架子班组', leader: '周师傅', members: 10, project: '工业园区', status: 'working', specialty: '脚手架搭建' },
];

const attendanceSummary = {
  total: 245,
  present: 238,
  absent: 7,
  late: 3,
  earlyLeave: 1,
  onLeave: 7,
  attendanceRate: 97.1,
  weeklyTrend: [
    { date: '03-23', present: 238, absent: 7 },
    { date: '03-24', present: 240, absent: 5 },
    { date: '03-25', present: 235, absent: 10 },
    { date: '03-26', present: 242, absent: 3 },
    { date: '03-27', present: 238, absent: 7 },
    { date: '03-28', present: 239, absent: 6 },
    { date: '03-29', present: 241, absent: 4 },
  ],
  departmentDistribution: [
    { name: '工程部', value: 45, color: '#3b82f6' },
    { name: '技术部', value: 25, color: '#22c55e' },
    { name: '安全部', value: 15, color: '#f59e0b' },
    { name: '行政部', value: 10, color: '#8b5cf6' },
    { name: '其他', value: 5, color: '#6b7280' },
  ],
};

// 获取所有员工
router.get('/employees', asyncHandler(async (req, res) => {
  const { search, department, status } = req.query;
  let result = [...employees];
  if (search) {
    const q = String(search).toLowerCase();
    result = result.filter(e => e.name.toLowerCase().includes(q) || e.code.toLowerCase().includes(q));
  }
  if (department && department !== 'all') result = result.filter(e => e.department === department);
  if (status && status !== 'all') result = result.filter(e => e.status === status);
  res.json({ success: true, data: result });
}));

// 获取班组列表
router.get('/teams', asyncHandler(async (req, res) => {
  res.json({ success: true, data: teams });
}));

// 获取考勤统计
router.get('/attendance', asyncHandler(async (req, res) => {
  res.json({ success: true, data: attendanceSummary });
}));

// 新增员工
router.post('/employees', asyncHandler(async (req, res) => {
  const { name, position, department, phone } = req.body;
  if (!name || !position || !department) {
    return res.status(400).json({ success: false, error: '姓名、职位和部门为必填项' });
  }
  const newEmployee = {
    id: `emp-${Date.now()}`,
    name,
    code: `EMP-${String(employees.length + 1).padStart(3, '0')}`,
    position,
    department,
    phone: phone || '',
    status: 'active',
    joinDate: new Date().toISOString().split('T')[0],
  };
  employees.push(newEmployee);
  res.json({ success: true, data: newEmployee });
}));

export { router as personnelRoutes };
