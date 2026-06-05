import { Task, CreateTaskRequest } from '../../../shared/types.js';
import { generateId } from '../utils/helpers.js';

// 模拟任务数据
let tasks: Task[] = [
  {
    id: 'task-001',
    projectId: 'proj-001',
    milestoneId: 'ms-003',
    name: '车站主体结构钢筋绑扎',
    description: '完成第3标段钢筋绑扎工作',
    assigneeId: 'emp-001',
    assigneeName: '张工',
    status: 'in_progress',
    priority: 'high',
    startDate: '2024-12-01',
    dueDate: '2025-01-31',
    estimatedHours: 320,
    actualHours: 180,
    tags: ['结构', '钢筋'],
    createdAt: '2024-11-15T08:00:00Z',
    updatedAt: '2025-01-10T17:00:00Z'
  },
  {
    id: 'task-002',
    projectId: 'proj-001',
    milestoneId: 'ms-003',
    name: '混凝土浇筑',
    description: '主体结构混凝土浇筑',
    assigneeId: 'emp-002',
    assigneeName: '李工',
    status: 'todo',
    priority: 'high',
    dueDate: '2025-02-15',
    estimatedHours: 240,
    tags: ['结构', '混凝土'],
    createdAt: '2024-11-15T08:00:00Z',
    updatedAt: '2024-11-15T08:00:00Z'
  },
  {
    id: 'task-003',
    projectId: 'proj-001',
    name: '施工图纸审核',
    description: '审核最新版施工图纸',
    assigneeId: 'emp-003',
    assigneeName: '王工',
    status: 'done',
    priority: 'medium',
    startDate: '2024-11-01',
    dueDate: '2024-11-10',
    completedAt: '2024-11-09T16:00:00Z',
    estimatedHours: 40,
    actualHours: 36,
    tags: ['图纸', '审核'],
    createdAt: '2024-10-25T09:00:00Z',
    updatedAt: '2024-11-09T16:00:00Z'
  },
  {
    id: 'task-004',
    projectId: 'proj-002',
    milestoneId: 'ms-007',
    name: '钢结构安装',
    description: '裙楼钢结构吊装安装',
    assigneeId: 'emp-004',
    assigneeName: '赵工',
    status: 'in_progress',
    priority: 'high',
    startDate: '2024-11-15',
    dueDate: '2025-02-28',
    estimatedHours: 480,
    actualHours: 120,
    tags: ['钢结构', '安装'],
    createdAt: '2024-11-01T10:00:00Z',
    updatedAt: '2025-01-05T15:00:00Z'
  },
  {
    id: 'task-005',
    projectId: 'proj-002',
    name: '幕墙深化设计',
    description: '完成幕墙深化设计图纸',
    assigneeId: 'emp-005',
    assigneeName: '刘工',
    status: 'review',
    priority: 'medium',
    startDate: '2024-12-01',
    dueDate: '2025-01-15',
    estimatedHours: 120,
    actualHours: 110,
    tags: ['幕墙', '设计'],
    createdAt: '2024-11-20T14:00:00Z',
    updatedAt: '2025-01-12T10:00:00Z'
  },
  {
    id: 'task-006',
    projectId: 'proj-003',
    milestoneId: 'ms-009',
    name: '斜拉索张拉',
    description: '主桥斜拉索张拉施工',
    assigneeId: 'emp-006',
    assigneeName: '陈工',
    status: 'in_progress',
    priority: 'urgent',
    startDate: '2025-01-01',
    dueDate: '2025-03-15',
    estimatedHours: 360,
    actualHours: 80,
    tags: ['斜拉索', '张拉'],
    createdAt: '2024-12-20T09:00:00Z',
    updatedAt: '2025-01-15T18:00:00Z'
  },
  {
    id: 'task-007',
    projectId: 'proj-003',
    name: '桥面排水系统安装',
    description: '安装桥面排水管道',
    assigneeId: 'emp-007',
    assigneeName: '周工',
    status: 'todo',
    priority: 'low',
    dueDate: '2025-04-30',
    estimatedHours: 80,
    tags: ['排水', '安装'],
    createdAt: '2025-01-05T11:00:00Z',
    updatedAt: '2025-01-05T11:00:00Z'
  },
  {
    id: 'task-008',
    projectId: 'proj-004',
    name: '场地平整',
    description: '施工场地三通一平',
    assigneeId: 'emp-008',
    assigneeName: '吴工',
    status: 'done',
    priority: 'medium',
    startDate: '2024-07-01',
    dueDate: '2024-08-15',
    completedAt: '2024-08-10T17:00:00Z',
    estimatedHours: 160,
    actualHours: 150,
    tags: ['场地', '平整'],
    createdAt: '2024-06-15T08:00:00Z',
    updatedAt: '2024-08-10T17:00:00Z'
  }
];

export const getTasksByProject = async (projectId: string): Promise<Task[]> => {
  return tasks.filter(t => t.projectId === projectId).sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
};

export const getTasksByMilestone = async (milestoneId: string): Promise<Task[]> => {
  return tasks.filter(t => t.milestoneId === milestoneId);
};

export const getTaskById = async (id: string): Promise<Task | null> => {
  return tasks.find(t => t.id === id) || null;
};

export const createTask = async (data: CreateTaskRequest): Promise<Task> => {
  const newTask: Task = {
    id: generateId('task'),
    ...data,
    status: 'todo',
    priority: data.priority || 'medium',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  tasks.push(newTask);
  return newTask;
};

export const updateTask = async (id: string, data: Partial<Task>): Promise<Task | null> => {
  const index = tasks.findIndex(t => t.id === id);
  if (index === -1) return null;

  tasks[index] = {
    ...tasks[index],
    ...data,
    updatedAt: new Date().toISOString()
  };
  return tasks[index];
};

export const deleteTask = async (id: string): Promise<boolean> => {
  const index = tasks.findIndex(t => t.id === id);
  if (index === -1) return false;
  tasks.splice(index, 1);
  return true;
};

export const updateTaskStatus = async (id: string, status: Task['status']): Promise<Task | null> => {
  const index = tasks.findIndex(t => t.id === id);
  if (index === -1) return null;

  const updates: Partial<Task> = { status };
  if (status === 'done') {
    updates.completedAt = new Date().toISOString();
  }

  tasks[index] = {
    ...tasks[index],
    ...updates,
    updatedAt: new Date().toISOString()
  };
  return tasks[index];
};

export const getTaskStatsByProject = async (projectId: string) => {
  const projectTasks = tasks.filter(t => t.projectId === projectId);
  return {
    total: projectTasks.length,
    todo: projectTasks.filter(t => t.status === 'todo').length,
    inProgress: projectTasks.filter(t => t.status === 'in_progress').length,
    review: projectTasks.filter(t => t.status === 'review').length,
    done: projectTasks.filter(t => t.status === 'done').length,
    urgent: projectTasks.filter(t => t.priority === 'urgent' && t.status !== 'done').length,
    overdue: projectTasks.filter(t => 
      t.status !== 'done' && 
      t.dueDate && 
      new Date(t.dueDate) < new Date()
    ).length
  };
};
