import { Project, CreateProjectRequest, PaginatedResponse } from '../../../shared/types.js';
import { generateId } from '../utils/helpers.js';

// 模拟项目数据
let projects: Project[] = [
  {
    id: 'proj-001',
    name: '地铁3号线延伸工程',
    type: '轨道交通',
    status: 'in_progress',
    progress: 78,
    budget: 50000000,
    spent: 38000000,
    startDate: '2024-01-15',
    endDate: '2026-06-30',
    manager: '张伟',
    location: '市中心区',
    description: '地铁3号线北延伸段建设工程',
    createdAt: '2024-01-10T08:00:00Z',
    updatedAt: '2024-06-15T10:30:00Z'
  },
  {
    id: 'proj-002',
    name: '城市综合体建设',
    type: '商业建筑',
    status: 'in_progress',
    progress: 45,
    budget: 120000000,
    spent: 52000000,
    startDate: '2024-03-01',
    endDate: '2027-12-31',
    manager: '李强',
    location: '新区CBD',
    description: '包含购物中心、写字楼、酒店的综合商业体',
    createdAt: '2024-02-20T09:00:00Z',
    updatedAt: '2024-06-14T16:45:00Z'
  },
  {
    id: 'proj-003',
    name: '跨江大桥工程',
    type: '桥梁工程',
    status: 'in_progress',
    progress: 92,
    budget: 80000000,
    spent: 72000000,
    startDate: '2023-06-01',
    endDate: '2025-08-30',
    manager: '王芳',
    location: '长江大桥段',
    description: '双塔斜拉桥，主跨580米',
    createdAt: '2023-05-15T10:00:00Z',
    updatedAt: '2024-06-15T08:20:00Z'
  },
  {
    id: 'proj-004',
    name: '住宅小区二期',
    type: '住宅建筑',
    status: 'planning',
    progress: 12,
    budget: 35000000,
    spent: 3200000,
    startDate: '2024-08-01',
    endDate: '2026-12-31',
    manager: '赵敏',
    location: '城南新区',
    description: '12栋高层住宅及配套设施',
    createdAt: '2024-05-10T14:30:00Z',
    updatedAt: '2024-06-10T11:00:00Z'
  },
  {
    id: 'proj-005',
    name: '工业园区改造',
    type: '工业建筑',
    status: 'completed',
    progress: 100,
    budget: 25000000,
    spent: 24800000,
    startDate: '2023-03-01',
    endDate: '2024-05-30',
    manager: '刘洋',
    location: '工业园区A区',
    description: '老旧厂房改造升级工程',
    createdAt: '2023-02-15T09:00:00Z',
    updatedAt: '2024-05-30T17:00:00Z'
  }
];

export const getProjects = async (options: {
  status?: string;
  page: number;
  pageSize: number;
  search?: string;
}): Promise<PaginatedResponse<Project>> => {
  let filtered = [...projects];

  // 状态筛选
  if (options.status && options.status !== 'all') {
    filtered = filtered.filter(p => p.status === options.status);
  }

  // 搜索
  if (options.search) {
    const searchLower = options.search.toLowerCase();
    filtered = filtered.filter(p => 
      p.name.toLowerCase().includes(searchLower) ||
      p.manager.toLowerCase().includes(searchLower) ||
      p.location.toLowerCase().includes(searchLower)
    );
  }

  // 分页
  const total = filtered.length;
  const start = (options.page - 1) * options.pageSize;
  const end = start + options.pageSize;
  const data = filtered.slice(start, end);

  return {
    data,
    total,
    page: options.page,
    pageSize: options.pageSize,
    totalPages: Math.ceil(total / options.pageSize)
  };
};

export const getProjectById = async (id: string): Promise<Project | null> => {
  return projects.find(p => p.id === id) || null;
};

export const createProject = async (data: CreateProjectRequest): Promise<Project> => {
  const newProject: Project = {
    id: generateId('proj'),
    ...data,
    status: 'planning',
    progress: 0,
    spent: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  projects.push(newProject);
  return newProject;
};

export const updateProject = async (id: string, data: Partial<Project>): Promise<Project | null> => {
  const index = projects.findIndex(p => p.id === id);
  if (index === -1) return null;

  projects[index] = {
    ...projects[index],
    ...data,
    updatedAt: new Date().toISOString()
  };
  return projects[index];
};

export const deleteProject = async (id: string): Promise<boolean> => {
  const index = projects.findIndex(p => p.id === id);
  if (index === -1) return false;
  projects.splice(index, 1);
  return true;
};

export const getProjectProgress = async (id: string) => {
  const project = await getProjectById(id);
  if (!project) return null;

  return {
    projectId: id,
    overall: project.progress,
    phases: [
      { name: '设计阶段', progress: 100, status: 'completed' },
      { name: '基础施工', progress: 100, status: 'completed' },
      { name: '主体结构', progress: project.progress > 50 ? 100 : project.progress * 2, status: project.progress > 50 ? 'completed' : 'in_progress' },
      { name: '装修工程', progress: project.progress > 80 ? (project.progress - 80) * 5 : 0, status: project.progress > 80 ? 'in_progress' : 'pending' },
      { name: '竣工验收', progress: 0, status: 'pending' }
    ]
  };
};

export const getProjectCosts = async (id: string) => {
  const project = await getProjectById(id);
  if (!project) return null;

  return {
    projectId: id,
    budget: project.budget,
    spent: project.spent,
    remaining: project.budget - project.spent,
    utilization: Math.round((project.spent / project.budget) * 100),
    breakdown: [
      { category: '人工成本', budget: project.budget * 0.3, spent: project.spent * 0.35 },
      { category: '材料费用', budget: project.budget * 0.4, spent: project.spent * 0.38 },
      { category: '设备租赁', budget: project.budget * 0.15, spent: project.spent * 0.12 },
      { category: '其他费用', budget: project.budget * 0.15, spent: project.spent * 0.15 }
    ]
  };
};
