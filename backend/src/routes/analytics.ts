import { Router } from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();

const progressData = {
  overall: 58.4,
  planCompletionRate: 96.5,
  delayedProjects: 1,
  aheadProjects: 2,
  trend: [
    { month: '1月', planned: 15, actual: 12 },
    { month: '2月', planned: 25, actual: 23 },
    { month: '3月', planned: 40, actual: 38 },
    { month: '4月', planned: 55, actual: 52 },
    { month: '5月', planned: 70, actual: 68 },
    { month: '6月', planned: 85, actual: 82 },
  ],
  projects: [
    { name: '地铁3号线', progress: 78, planned: 80, status: 'behind' },
    { name: '城市综合体', progress: 45, planned: 50, status: 'behind' },
    { name: '跨江大桥', progress: 92, planned: 90, status: 'ahead' },
    { name: '住宅小区', progress: 12, planned: 15, status: 'normal' },
    { name: '工业园区', progress: 65, planned: 60, status: 'ahead' },
  ],
};

const costData = {
  totalBudget: 250000000,
  totalActual: 243000000,
  executionRate: 97.2,
  savings: 4500000,
  overBudgetProjects: 1,
  structure: [
    { name: '人工成本', value: 35, amount: 8750, color: '#3b82f6' },
    { name: '材料成本', value: 40, amount: 10000, color: '#22c55e' },
    { name: '设备租赁', value: 15, amount: 3750, color: '#f59e0b' },
    { name: '其他费用', value: 10, amount: 2500, color: '#8b5cf6' },
  ],
  monthlyTrend: [
    { month: '1月', budget: 8000, actual: 7500 },
    { month: '2月', budget: 8500, actual: 8200 },
    { month: '3月', budget: 9000, actual: 9200 },
    { month: '4月', budget: 9500, actual: 9100 },
    { month: '5月', budget: 10000, actual: 9800 },
    { month: '6月', budget: 10500, actual: 10200 },
  ],
  projectCosts: [
    { name: '地铁3号线', budget: 8000, actual: 8200, rate: 102.5 },
    { name: '城市综合体', budget: 6000, actual: 5700, rate: 95.0 },
    { name: '跨江大桥', budget: 12000, actual: 11400, rate: 95.0 },
    { name: '住宅小区', budget: 4500, actual: 4200, rate: 93.3 },
    { name: '工业园区', budget: 7000, actual: 6800, rate: 97.1 },
  ],
};

const efficiencyData = {
  averageEfficiency: 90,
  avgTasksPerPerson: 42.4,
  attendanceRate: 97.1,
  workHourUtilization: 85.6,
  personnel: [
    { name: '张建国', role: '项目经理', efficiency: 95, tasks: 45 },
    { name: '李明华', role: '技术主管', efficiency: 92, tasks: 38 },
    { name: '王志强', role: '安全员', efficiency: 88, tasks: 52 },
    { name: '陈丽华', role: '资料员', efficiency: 90, tasks: 41 },
    { name: '刘建国', role: '施工员', efficiency: 85, tasks: 36 },
  ],
  teams: [
    { team: '钢筋班组', output: 125, target: 120 },
    { team: '混凝土班组', output: 98, target: 100 },
    { team: '木工班组', output: 110, target: 105 },
    { team: '电焊班组', output: 85, target: 90 },
  ],
  monthlyEfficiency: [
    { month: '1月', efficiency: 82 },
    { month: '2月', efficiency: 85 },
    { month: '3月', efficiency: 88 },
    { month: '4月', efficiency: 87 },
    { month: '5月', efficiency: 90 },
    { month: '6月', efficiency: 92 },
  ],
};

// 进度分析
router.get('/progress', asyncHandler(async (req, res) => {
  res.json({ success: true, data: progressData });
}));

// 成本分析
router.get('/costs', asyncHandler(async (req, res) => {
  res.json({ success: true, data: costData });
}));

// 人员效率
router.get('/efficiency', asyncHandler(async (req, res) => {
  res.json({ success: true, data: efficiencyData });
}));

export { router as analyticsRoutes };
