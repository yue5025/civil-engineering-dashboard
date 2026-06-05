import { ProjectRisk, CreateRiskRequest } from '../../../shared/types.js';
import { generateId } from '../utils/helpers.js';

// 模拟风险数据
let risks: ProjectRisk[] = [
  {
    id: 'risk-001',
    projectId: 'proj-001',
    title: '地质条件复杂',
    description: '部分标段地质条件比预期复杂，可能影响基础施工进度',
    category: 'technical',
    probability: 'medium',
    impact: 'high',
    status: 'mitigating',
    mitigationPlan: '增加地质勘察频次，调整施工方案，准备备用设备',
    ownerId: 'emp-001',
    ownerName: '张工',
    identifiedAt: '2024-02-15',
    createdAt: '2024-02-15T09:00:00Z',
    updatedAt: '2024-03-01T10:00:00Z'
  },
  {
    id: 'risk-002',
    projectId: 'proj-001',
    title: '雨季施工影响',
    description: '夏季雨季可能影响户外施工进度',
    category: 'external',
    probability: 'high',
    impact: 'medium',
    status: 'mitigating',
    mitigationPlan: '制定雨季施工预案，准备防雨设备，调整施工计划',
    ownerId: 'emp-002',
    ownerName: '李工',
    identifiedAt: '2024-03-01',
    createdAt: '2024-03-01T08:00:00Z',
    updatedAt: '2024-04-01T14:00:00Z'
  },
  {
    id: 'risk-003',
    projectId: 'proj-002',
    title: '钢材价格上涨',
    description: '近期钢材市场价格波动较大，可能超出预算',
    category: 'cost',
    probability: 'high',
    impact: 'high',
    status: 'identified',
    mitigationPlan: '提前锁定钢材价格，寻找替代供应商',
    ownerId: 'emp-004',
    ownerName: '赵工',
    identifiedAt: '2024-11-01',
    createdAt: '2024-11-01T10:00:00Z',
    updatedAt: '2024-11-01T10:00:00Z'
  },
  {
    id: 'risk-004',
    projectId: 'proj-002',
    title: '关键技术人员短缺',
    description: '钢结构专业工程师人手不足',
    category: 'resource',
    probability: 'medium',
    impact: 'medium',
    status: 'mitigating',
    mitigationPlan: '招聘临时工程师，安排加班，外包部分工作',
    ownerId: 'emp-005',
    ownerName: '刘工',
    identifiedAt: '2024-10-15',
    createdAt: '2024-10-15T11:00:00Z',
    updatedAt: '2024-11-01T09:00:00Z'
  },
  {
    id: 'risk-005',
    projectId: 'proj-003',
    title: '主桥合龙精度控制',
    description: '主跨合龙对温度、风力敏感，精度控制难度大',
    category: 'technical',
    probability: 'medium',
    impact: 'high',
    status: 'mitigating',
    mitigationPlan: '加强监测，选择合适天气窗口，准备调整措施',
    ownerId: 'emp-006',
    ownerName: '陈工',
    identifiedAt: '2024-12-01',
    createdAt: '2024-12-01T09:00:00Z',
    updatedAt: '2025-01-10T16:00:00Z'
  },
  {
    id: 'risk-006',
    projectId: 'proj-003',
    title: '通航安全风险',
    description: '施工期间需保障长江通航安全',
    category: 'safety',
    probability: 'low',
    impact: 'high',
    status: 'mitigating',
    mitigationPlan: '与海事部门协调，设置警示标志，安排护航船只',
    ownerId: 'emp-007',
    ownerName: '周工',
    identifiedAt: '2023-05-20',
    createdAt: '2023-05-20T10:00:00Z',
    updatedAt: '2024-06-01T11:00:00Z'
  },
  {
    id: 'risk-007',
    projectId: 'proj-004',
    title: '工期紧张',
    description: '项目工期较紧，存在延期风险',
    category: 'schedule',
    probability: 'high',
    impact: 'medium',
    status: 'identified',
    mitigationPlan: '优化施工组织，增加作业班次，提前准备材料',
    ownerId: 'emp-008',
    ownerName: '吴工',
    identifiedAt: '2024-06-01',
    createdAt: '2024-06-01T08:00:00Z',
    updatedAt: '2024-06-01T08:00:00Z'
  }
];

export const getRisksByProject = async (projectId: string): Promise<ProjectRisk[]> => {
  return risks.filter(r => r.projectId === projectId).sort((a, b) => {
    // 按风险等级排序：高概率高影响 > 高概率中影响 > ...
    const priorityMap = { high: 3, medium: 2, low: 1 };
    const aPriority = priorityMap[a.probability] * priorityMap[a.impact];
    const bPriority = priorityMap[b.probability] * priorityMap[b.impact];
    return bPriority - aPriority;
  });
};

export const getRiskById = async (id: string): Promise<ProjectRisk | null> => {
  return risks.find(r => r.id === id) || null;
};

export const createRisk = async (data: CreateRiskRequest): Promise<ProjectRisk> => {
  const newRisk: ProjectRisk = {
    id: generateId('risk'),
    ...data,
    status: 'identified',
    identifiedAt: new Date().toISOString().slice(0, 10),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  risks.push(newRisk);
  return newRisk;
};

export const updateRisk = async (id: string, data: Partial<ProjectRisk>): Promise<ProjectRisk | null> => {
  const index = risks.findIndex(r => r.id === id);
  if (index === -1) return null;

  risks[index] = {
    ...risks[index],
    ...data,
    updatedAt: new Date().toISOString()
  };
  return risks[index];
};

export const deleteRisk = async (id: string): Promise<boolean> => {
  const index = risks.findIndex(r => r.id === id);
  if (index === -1) return false;
  risks.splice(index, 1);
  return true;
};

export const resolveRisk = async (id: string): Promise<ProjectRisk | null> => {
  const index = risks.findIndex(r => r.id === id);
  if (index === -1) return null;

  risks[index] = {
    ...risks[index],
    status: 'resolved',
    resolvedAt: new Date().toISOString().slice(0, 10),
    updatedAt: new Date().toISOString()
  };
  return risks[index];
};

export const getRiskStatsByProject = async (projectId: string) => {
  const projectRisks = risks.filter(r => r.projectId === projectId);
  const highRisk = projectRisks.filter(r => r.probability === 'high' && r.impact === 'high').length;
  const mediumRisk = projectRisks.filter(r => 
    (r.probability === 'high' && r.impact === 'medium') ||
    (r.probability === 'medium' && r.impact === 'high') ||
    (r.probability === 'medium' && r.impact === 'medium')
  ).length;
  
  return {
    total: projectRisks.length,
    identified: projectRisks.filter(r => r.status === 'identified').length,
    mitigating: projectRisks.filter(r => r.status === 'mitigating').length,
    resolved: projectRisks.filter(r => r.status === 'resolved').length,
    occurred: projectRisks.filter(r => r.status === 'occurred').length,
    highRisk,
    mediumRisk,
    lowRisk: projectRisks.length - highRisk - mediumRisk
  };
};

export const getRiskMatrix = async (projectId: string) => {
  const projectRisks = risks.filter(r => r.projectId === projectId);
  return {
    highHigh: projectRisks.filter(r => r.probability === 'high' && r.impact === 'high').length,
    highMedium: projectRisks.filter(r => r.probability === 'high' && r.impact === 'medium').length,
    highLow: projectRisks.filter(r => r.probability === 'high' && r.impact === 'low').length,
    mediumHigh: projectRisks.filter(r => r.probability === 'medium' && r.impact === 'high').length,
    mediumMedium: projectRisks.filter(r => r.probability === 'medium' && r.impact === 'medium').length,
    mediumLow: projectRisks.filter(r => r.probability === 'medium' && r.impact === 'low').length,
    lowHigh: projectRisks.filter(r => r.probability === 'low' && r.impact === 'high').length,
    lowMedium: projectRisks.filter(r => r.probability === 'low' && r.impact === 'medium').length,
    lowLow: projectRisks.filter(r => r.probability === 'low' && r.impact === 'low').length
  };
};
