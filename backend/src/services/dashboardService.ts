import { DashboardStats, ProgressData, CostData } from '../../../shared/types.js';

// 模拟数据存储
const mockStats: DashboardStats = {
  totalProjects: 12,
  activeProjects: 8,
  completedProjects: 3,
  totalEquipment: 45,
  operationalEquipment: 38,
  totalEmployees: 156,
  activeEmployees: 142,
  pendingIncidents: 5,
  monthlySpending: 2850000,
  budgetUtilization: 78
};

const mockProgressTrend: ProgressData[] = [
  { month: '1月', planned: 15, actual: 12 },
  { month: '2月', planned: 25, actual: 23 },
  { month: '3月', planned: 40, actual: 38 },
  { month: '4月', planned: 55, actual: 52 },
  { month: '5月', planned: 70, actual: 68 },
  { month: '6月', planned: 85, actual: 82 }
];

const mockCostDistribution = [
  { category: '人工成本', budget: 1200000, actual: 1150000 },
  { category: '材料费用', budget: 2000000, actual: 1850000 },
  { category: '设备租赁', budget: 800000, actual: 720000 },
  { category: '其他费用', budget: 300000, actual: 280000 }
];

const mockEquipmentStatus = [
  { name: '运行中', value: 38, color: '#22c55e' },
  { name: '维护中', value: 4, color: '#f59e0b' },
  { name: '闲置', value: 2, color: '#6b7280' },
  { name: '故障', value: 1, color: '#ef4444' }
];

const mockActivities = [
  { id: '1', type: 'project', title: '地铁3号线项目进度更新', time: '10分钟前', user: '张工程师' },
  { id: '2', type: 'safety', title: 'A3工地安全巡检完成', time: '30分钟前', user: '李安全员' },
  { id: '3', type: 'equipment', title: '塔吊#2维护完成', time: '1小时前', user: '王技师' },
  { id: '4', type: 'personnel', title: '新员工入职：陈明', time: '2小时前', user: 'HR部门' }
];

const mockAlerts = [
  { id: '1', severity: 'high', title: 'A3工地安全隐患', message: '发现未授权人员进入', time: '5分钟前' },
  { id: '2', severity: 'medium', title: '设备维护提醒', message: '塔吊#2需要例行维护', time: '1小时前' },
  { id: '3', severity: 'low', title: '项目进度更新', message: '地铁3号线进度达到75%', time: '3小时前' }
];

// 服务方法
export const getStats = async (): Promise<DashboardStats> => {
  // 这里应该从数据库获取真实数据
  return { ...mockStats };
};

export const getProgressTrend = async (): Promise<ProgressData[]> => {
  return [...mockProgressTrend];
};

export const getCostDistribution = async (): Promise<CostData[]> => {
  return [...mockCostDistribution];
};

export const getEquipmentStatus = async () => {
  return [...mockEquipmentStatus];
};

export const getRecentActivities = async () => {
  return [...mockActivities];
};

export const getAlerts = async () => {
  return [...mockAlerts];
};
