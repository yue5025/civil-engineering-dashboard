import { ProjectLog } from '../../../shared/types.js';
import { generateId } from '../utils/helpers.js';

// 模拟项目日志数据
let projectLogs: ProjectLog[] = [
  {
    id: 'log-001',
    projectId: 'proj-001',
    type: 'milestone',
    action: '里程碑完成',
    description: '设计阶段完成里程碑已达成',
    actorId: 'user-001',
    actorName: '张伟',
    metadata: { milestoneId: 'ms-001', milestoneName: '设计阶段完成' },
    createdAt: '2024-03-20T10:00:00Z'
  },
  {
    id: 'log-002',
    projectId: 'proj-001',
    type: 'milestone',
    action: '里程碑完成',
    description: '基础施工完成里程碑已达成',
    actorId: 'user-001',
    actorName: '张伟',
    metadata: { milestoneId: 'ms-002', milestoneName: '基础施工完成' },
    createdAt: '2024-09-05T16:00:00Z'
  },
  {
    id: 'log-003',
    projectId: 'proj-001',
    type: 'task',
    action: '任务创建',
    description: '创建了任务：车站主体结构钢筋绑扎',
    actorId: 'user-001',
    actorName: '张伟',
    metadata: { taskId: 'task-001', taskName: '车站主体结构钢筋绑扎' },
    createdAt: '2024-11-15T08:00:00Z'
  },
  {
    id: 'log-004',
    projectId: 'proj-001',
    type: 'task',
    action: '任务完成',
    description: '完成了任务：施工图纸审核',
    actorId: 'user-003',
    actorName: '王工',
    metadata: { taskId: 'task-003', taskName: '施工图纸审核' },
    createdAt: '2024-11-09T16:00:00Z'
  },
  {
    id: 'log-005',
    projectId: 'proj-001',
    type: 'member',
    action: '成员添加',
    description: '陈工被添加到项目',
    actorId: 'user-001',
    actorName: '张伟',
    metadata: { memberId: 'emp-009', memberName: '陈工', role: '结构工程师' },
    createdAt: '2024-10-01T09:00:00Z'
  },
  {
    id: 'log-006',
    projectId: 'proj-001',
    type: 'cost',
    action: '成本更新',
    description: '项目支出更新：新增设备采购费用 ¥120万',
    actorId: 'user-002',
    actorName: '财务员',
    metadata: { amount: 1200000, category: '设备采购' },
    createdAt: '2024-12-15T14:00:00Z'
  },
  {
    id: 'log-007',
    projectId: 'proj-002',
    type: 'milestone',
    action: '里程碑延期',
    description: '主体结构施工里程碑延期至2025-08-31',
    actorId: 'user-004',
    actorName: '李强',
    metadata: { milestoneId: 'ms-007', milestoneName: '主体结构施工', oldDate: '2025-06-30', newDate: '2025-08-31' },
    createdAt: '2025-01-05T11:00:00Z'
  },
  {
    id: 'log-008',
    projectId: 'proj-002',
    type: 'task',
    action: '任务更新',
    description: '钢结构安装任务进度更新至25%',
    actorId: 'user-005',
    actorName: '赵工',
    metadata: { taskId: 'task-004', taskName: '钢结构安装', progress: 25 },
    createdAt: '2025-01-05T15:00:00Z'
  },
  {
    id: 'log-009',
    projectId: 'proj-003',
    type: 'milestone',
    action: '里程碑完成',
    description: '主塔封顶里程碑已达成',
    actorId: 'user-006',
    actorName: '王芳',
    metadata: { milestoneId: 'ms-008', milestoneName: '主塔封顶' },
    createdAt: '2024-08-20T18:00:00Z'
  },
  {
    id: 'log-010',
    projectId: 'proj-003',
    type: 'document',
    action: '文档上传',
    description: '上传了文档：主桥合龙施工方案.pdf',
    actorId: 'user-006',
    actorName: '王芳',
    metadata: { documentId: 'doc-001', documentName: '主桥合龙施工方案.pdf' },
    createdAt: '2024-12-25T10:00:00Z'
  },
  {
    id: 'log-011',
    projectId: 'proj-004',
    type: 'other',
    action: '项目创建',
    description: '项目住宅小区二期已创建',
    actorId: 'user-007',
    actorName: '赵敏',
    metadata: {},
    createdAt: '2024-05-10T14:30:00Z'
  },
  {
    id: 'log-012',
    projectId: 'proj-005',
    type: 'other',
    action: '项目完成',
    description: '项目工业园区改造已完工',
    actorId: 'user-008',
    actorName: '刘洋',
    metadata: {},
    createdAt: '2024-05-30T17:00:00Z'
  }
];

export const getLogsByProject = async (projectId: string, limit?: number): Promise<ProjectLog[]> => {
  const logs = projectLogs
    .filter(l => l.projectId === projectId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  
  return limit ? logs.slice(0, limit) : logs;
};

export const getLogsByType = async (projectId: string, type: ProjectLog['type']): Promise<ProjectLog[]> => {
  return projectLogs
    .filter(l => l.projectId === projectId && l.type === type)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

export const createLog = async (data: Omit<ProjectLog, 'id' | 'createdAt'>): Promise<ProjectLog> => {
  const newLog: ProjectLog = {
    id: generateId('log'),
    ...data,
    createdAt: new Date().toISOString()
  };
  projectLogs.push(newLog);
  return newLog;
};

export const getRecentLogs = async (limit: number = 10): Promise<ProjectLog[]> => {
  return projectLogs
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, limit);
};

export const getLogStatsByProject = async (projectId: string) => {
  const logs = projectLogs.filter(l => l.projectId === projectId);
  return {
    total: logs.length,
    milestone: logs.filter(l => l.type === 'milestone').length,
    task: logs.filter(l => l.type === 'task').length,
    member: logs.filter(l => l.type === 'member').length,
    document: logs.filter(l => l.type === 'document').length,
    cost: logs.filter(l => l.type === 'cost').length,
    other: logs.filter(l => l.type === 'other').length
  };
};
