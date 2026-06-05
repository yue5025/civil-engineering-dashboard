// 甘特图服务 — Mock 数据

export interface GanttTask {
  id: string;
  text: string;
  start_date: string;
  end_date: string;
  duration: number;
  progress: number;
  parent: string | null;
  type: 'task' | 'milestone' | 'project';
  assignee?: string;
  priority: 'high' | 'medium' | 'low';
  status: 'not_started' | 'in_progress' | 'completed' | 'delayed';
  dependencies?: string[];
  color?: string;
}

const tasks: GanttTask[] = [
  // 项目总览
  {
    id: 'proj-1', text: '地铁3号线延伸工程', start_date: '2026-01-15', end_date: '2026-12-31',
    duration: 350, progress: 0.38, parent: null, type: 'project', status: 'in_progress',
  },
  // 阶段1：地基基础
  {
    id: 'p1', text: '第一阶段：地基基础', start_date: '2026-01-15', end_date: '2026-04-30',
    duration: 105, progress: 1, parent: 'proj-1', type: 'project', status: 'completed',
  },
  {
    id: 't1', text: '地质勘察', start_date: '2026-01-15', end_date: '2026-02-10',
    duration: 26, progress: 1, parent: 'p1', type: 'task', assignee: '张工',
    priority: 'high', status: 'completed', dependencies: [],
  },
  {
    id: 't2', text: '桩基施工', start_date: '2026-02-11', end_date: '2026-03-20',
    duration: 37, progress: 1, parent: 'p1', type: 'task', assignee: '李工',
    priority: 'high', status: 'completed', dependencies: ['t1'],
  },
  {
    id: 't3', text: '基坑开挖', start_date: '2026-03-15', end_date: '2026-04-30',
    duration: 46, progress: 1, parent: 'p1', type: 'task', assignee: '王工',
    priority: 'medium', status: 'completed', dependencies: ['t2'],
  },
  // 阶段2：主体结构
  {
    id: 'p2', text: '第二阶段：主体结构', start_date: '2026-04-15', end_date: '2026-08-31',
    duration: 138, progress: 0.55, parent: 'proj-1', type: 'project', status: 'in_progress',
  },
  {
    id: 't4', text: '底板浇筑', start_date: '2026-04-15', end_date: '2026-05-10',
    duration: 25, progress: 1, parent: 'p2', type: 'task', assignee: '赵工',
    priority: 'high', status: 'completed', dependencies: ['t3'],
  },
  {
    id: 't5', text: '侧墙施工', start_date: '2026-05-05', end_date: '2026-06-30',
    duration: 56, progress: 0.85, parent: 'p2', type: 'task', assignee: '孙工',
    priority: 'high', status: 'in_progress', dependencies: ['t4'],
  },
  {
    id: 't6', text: '顶板施工', start_date: '2026-06-15', end_date: '2026-08-15',
    duration: 61, progress: 0.2, parent: 'p2', type: 'task', assignee: '周工',
    priority: 'medium', status: 'in_progress', dependencies: ['t5'],
  },
  {
    id: 'm1', text: '主体结构封顶', start_date: '2026-08-15', end_date: '2026-08-31',
    duration: 16, progress: 0, parent: 'p2', type: 'milestone', status: 'not_started',
    dependencies: ['t6'],
  },
  // 阶段3：装饰装修
  {
    id: 'p3', text: '第三阶段：装饰装修', start_date: '2026-08-01', end_date: '2026-11-15',
    duration: 106, progress: 0, parent: 'proj-1', type: 'project', status: 'not_started',
  },
  {
    id: 't7', text: '防水施工', start_date: '2026-08-01', end_date: '2026-09-10',
    duration: 40, progress: 0, parent: 'p3', type: 'task', assignee: '吴工',
    priority: 'medium', status: 'not_started', dependencies: ['t6'],
  },
  {
    id: 't8', text: '机电安装', start_date: '2026-08-15', end_date: '2026-10-20',
    duration: 66, progress: 0, parent: 'p3', type: 'task', assignee: '郑工',
    priority: 'medium', status: 'not_started', dependencies: ['t6'],
  },
  {
    id: 't9', text: '装饰装修', start_date: '2026-09-20', end_date: '2026-11-15',
    duration: 56, progress: 0, parent: 'p3', type: 'task', assignee: '陈工',
    priority: 'low', status: 'not_started', dependencies: ['t7'],
  },
  // 阶段4：竣工验收
  {
    id: 'p4', text: '第四阶段：竣工验收', start_date: '2026-11-01', end_date: '2026-12-31',
    duration: 60, progress: 0, parent: 'proj-1', type: 'project', status: 'not_started',
  },
  {
    id: 't10', text: '设备调试', start_date: '2026-11-01', end_date: '2026-11-30',
    duration: 29, progress: 0, parent: 'p4', type: 'task', assignee: '郑工',
    priority: 'medium', status: 'not_started', dependencies: ['t8'],
  },
  {
    id: 't11', text: '联调联试', start_date: '2026-12-01', end_date: '2026-12-20',
    duration: 19, progress: 0, parent: 'p4', type: 'task', assignee: '李工',
    priority: 'high', status: 'not_started', dependencies: ['t10'],
  },
  {
    id: 'm2', text: '竣工验收', start_date: '2026-12-31', end_date: '2026-12-31',
    duration: 0, progress: 0, parent: 'p4', type: 'milestone', status: 'not_started',
    dependencies: ['t11'],
  },
];

export function getGanttTasks(projectId?: string): GanttTask[] {
  // 在实际项目中会根据 projectId 筛选
  return tasks;
}

export function getGanttTask(id: string): GanttTask | undefined {
  return tasks.find(t => t.id === id);
}

export function updateTask(id: string, data: Partial<GanttTask>): GanttTask | null {
  const index = tasks.findIndex(t => t.id === id);
  if (index === -1) return null;
  tasks[index] = { ...tasks[index], ...data };
  return tasks[index];
}

export function createTask(data: Omit<GanttTask, 'id'>): GanttTask {
  const id = `t-${Date.now()}`;
  const task: GanttTask = { ...data, id };
  tasks.push(task);
  return task;
}

export function deleteTask(id: string): boolean {
  const index = tasks.findIndex(t => t.id === id);
  if (index === -1) return false;
  tasks.splice(index, 1);
  return true;
}
