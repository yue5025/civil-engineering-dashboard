import { Milestone, CreateMilestoneRequest } from '../../../shared/types.js';
import { generateId } from '../utils/helpers.js';

// 模拟里程碑数据
let milestones: Milestone[] = [
  {
    id: 'ms-001',
    projectId: 'proj-001',
    name: '设计阶段完成',
    description: '完成初步设计和施工图设计',
    plannedDate: '2024-03-15',
    actualDate: '2024-03-20',
    status: 'completed',
    progress: 100,
    createdAt: '2024-01-10T08:00:00Z',
    updatedAt: '2024-03-20T10:00:00Z'
  },
  {
    id: 'ms-002',
    projectId: 'proj-001',
    name: '基础施工完成',
    description: '完成车站主体结构基础施工',
    plannedDate: '2024-08-30',
    actualDate: '2024-09-05',
    status: 'completed',
    progress: 100,
    dependencies: ['ms-001'],
    createdAt: '2024-01-10T08:00:00Z',
    updatedAt: '2024-09-05T16:00:00Z'
  },
  {
    id: 'ms-003',
    projectId: 'proj-001',
    name: '主体结构封顶',
    description: '完成车站主体结构封顶',
    plannedDate: '2025-03-31',
    status: 'in_progress',
    progress: 65,
    dependencies: ['ms-002'],
    createdAt: '2024-01-10T08:00:00Z',
    updatedAt: '2025-01-15T09:00:00Z'
  },
  {
    id: 'ms-004',
    projectId: 'proj-001',
    name: '轨道铺设完成',
    description: '完成轨道铺设和调试',
    plannedDate: '2025-09-30',
    status: 'pending',
    progress: 0,
    dependencies: ['ms-003'],
    createdAt: '2024-01-10T08:00:00Z',
    updatedAt: '2024-01-10T08:00:00Z'
  },
  {
    id: 'ms-005',
    projectId: 'proj-001',
    name: '竣工验收',
    description: '完成项目竣工验收',
    plannedDate: '2026-05-30',
    status: 'pending',
    progress: 0,
    dependencies: ['ms-004'],
    createdAt: '2024-01-10T08:00:00Z',
    updatedAt: '2024-01-10T08:00:00Z'
  },
  {
    id: 'ms-006',
    projectId: 'proj-002',
    name: '地基基础工程',
    description: '完成地基处理和基础施工',
    plannedDate: '2024-06-30',
    actualDate: '2024-07-10',
    status: 'completed',
    progress: 100,
    createdAt: '2024-03-01T09:00:00Z',
    updatedAt: '2024-07-10T14:00:00Z'
  },
  {
    id: 'ms-007',
    projectId: 'proj-002',
    name: '主体结构施工',
    description: '完成主体结构施工',
    plannedDate: '2025-06-30',
    status: 'in_progress',
    progress: 35,
    dependencies: ['ms-006'],
    createdAt: '2024-03-01T09:00:00Z',
    updatedAt: '2025-01-10T10:00:00Z'
  },
  {
    id: 'ms-008',
    projectId: 'proj-003',
    name: '主塔封顶',
    description: '完成南北主塔封顶',
    plannedDate: '2024-08-15',
    actualDate: '2024-08-20',
    status: 'completed',
    progress: 100,
    createdAt: '2023-06-01T10:00:00Z',
    updatedAt: '2024-08-20T18:00:00Z'
  },
  {
    id: 'ms-009',
    projectId: 'proj-003',
    name: '主桥合龙',
    description: '完成主桥合龙施工',
    plannedDate: '2025-03-31',
    status: 'in_progress',
    progress: 80,
    dependencies: ['ms-008'],
    createdAt: '2023-06-01T10:00:00Z',
    updatedAt: '2025-01-20T11:00:00Z'
  },
  {
    id: 'ms-010',
    projectId: 'proj-003',
    name: '桥面铺装完成',
    description: '完成桥面铺装和附属设施',
    plannedDate: '2025-07-31',
    status: 'pending',
    progress: 0,
    dependencies: ['ms-009'],
    createdAt: '2023-06-01T10:00:00Z',
    updatedAt: '2023-06-01T10:00:00Z'
  }
];

export const getMilestonesByProject = async (projectId: string): Promise<Milestone[]> => {
  return milestones.filter(m => m.projectId === projectId).sort((a, b) => 
    new Date(a.plannedDate).getTime() - new Date(b.plannedDate).getTime()
  );
};

export const getMilestoneById = async (id: string): Promise<Milestone | null> => {
  return milestones.find(m => m.id === id) || null;
};

export const createMilestone = async (data: CreateMilestoneRequest): Promise<Milestone> => {
  const newMilestone: Milestone = {
    id: generateId('ms'),
    ...data,
    status: 'pending',
    progress: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  milestones.push(newMilestone);
  return newMilestone;
};

export const updateMilestone = async (id: string, data: Partial<Milestone>): Promise<Milestone | null> => {
  const index = milestones.findIndex(m => m.id === id);
  if (index === -1) return null;

  milestones[index] = {
    ...milestones[index],
    ...data,
    updatedAt: new Date().toISOString()
  };
  return milestones[index];
};

export const deleteMilestone = async (id: string): Promise<boolean> => {
  const index = milestones.findIndex(m => m.id === id);
  if (index === -1) return false;
  milestones.splice(index, 1);
  return true;
};

export const completeMilestone = async (id: string): Promise<Milestone | null> => {
  const index = milestones.findIndex(m => m.id === id);
  if (index === -1) return null;

  milestones[index] = {
    ...milestones[index],
    status: 'completed',
    progress: 100,
    actualDate: new Date().toISOString().slice(0, 10),
    updatedAt: new Date().toISOString()
  };
  return milestones[index];
};
