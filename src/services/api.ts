import type { 
  ApiResponse, PaginatedResponse, DashboardStats, Project, ProgressData, CostData,
  Milestone, Task, ProjectLog, ProjectRisk, CreateMilestoneRequest, CreateTaskRequest, CreateRiskRequest
} from '../../shared/types';
import { getAccessToken, refreshAccessToken, clearTokens } from '@/contexts/AuthContext';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

// 请求拦截器（自动携带 Token，401 时自动刷新）
async function fetchApi<T>(url: string, options: RequestInit = {}): Promise<T> {
  const token = getAccessToken();
  
  let response = await fetch(`${API_BASE_URL}${url}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
      ...options.headers,
    },
  });

  // 401 时尝试刷新 Token
  if (response.status === 401 && !url.startsWith('/auth/')) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      const newToken = getAccessToken();
      response = await fetch(`${API_BASE_URL}${url}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...(newToken && { 'Authorization': `Bearer ${newToken}` }),
          ...options.headers,
        },
      });
    } else {
      // 刷新失败，清理状态并刷新页面跳转到登录
      clearTokens();
      window.location.href = '/';
      throw new Error('登录已过期，请重新登录');
    }
  }

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: '请求失败' }));
    throw new Error(error.error || `HTTP ${response.status}`);
  }

  return response.json();
}

// ========== 认证 API ==========
export const authApi = {
  login: (username: string, password: string) =>
    fetchApi<ApiResponse<{ user: any; accessToken: string; refreshToken: string }>>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),

  refresh: (refreshToken: string) =>
    fetchApi<ApiResponse<{ accessToken: string }>>('/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    }),
  
  getMe: () =>
    fetchApi<ApiResponse<any>>('/auth/me'),
  
  logout: () =>
    fetchApi<ApiResponse<void>>('/auth/logout', { method: 'POST' }),

  changePassword: (oldPassword: string, newPassword: string) =>
    fetchApi<ApiResponse<void>>('/auth/password', {
      method: 'POST',
      body: JSON.stringify({ oldPassword, newPassword }),
    }),
};

// ========== 仪表板 API ==========
export const dashboardApi = {
  getStats: () =>
    fetchApi<ApiResponse<DashboardStats>>('/dashboard/stats'),
  
  getProgressTrend: () =>
    fetchApi<ApiResponse<ProgressData[]>>('/dashboard/progress-trend'),
  
  getCostDistribution: () =>
    fetchApi<ApiResponse<CostData[]>>('/dashboard/cost-distribution'),
  
  getEquipmentStatus: () =>
    fetchApi<ApiResponse<any[]>>('/dashboard/equipment-status'),
  
  getRecentActivities: () =>
    fetchApi<ApiResponse<any[]>>('/dashboard/recent-activities'),
  
  getAlerts: () =>
    fetchApi<ApiResponse<any[]>>('/dashboard/alerts'),
};

// ========== 项目 API ==========
export const projectApi = {
  getProjects: (params?: { status?: string; page?: number; pageSize?: number; search?: string }) => {
    const cleanParams: Record<string, string> = {};
    if (params?.status && params.status !== 'all') cleanParams.status = params.status;
    if (params?.page) cleanParams.page = String(params.page);
    if (params?.pageSize) cleanParams.pageSize = String(params.pageSize);
    if (params?.search) cleanParams.search = params.search;
    const query = new URLSearchParams(cleanParams).toString();
    return fetchApi<ApiResponse<PaginatedResponse<Project>>>(`/projects${query ? '?' + query : ''}`);
  },
  
  getProject: (id: string) =>
    fetchApi<ApiResponse<Project>>(`/projects/${id}`),
  
  createProject: (data: any) =>
    fetchApi<ApiResponse<Project>>('/projects', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  
  updateProject: (id: string, data: any) =>
    fetchApi<ApiResponse<Project>>(`/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  
  deleteProject: (id: string) =>
    fetchApi<ApiResponse<void>>(`/projects/${id}`, { method: 'DELETE' }),
  
  getProgress: (id: string) =>
    fetchApi<ApiResponse<any>>(`/projects/${id}/progress`),
  
  getCosts: (id: string) =>
    fetchApi<ApiResponse<any>>(`/projects/${id}/costs`),
};

// ========== 里程碑 API ==========
export const milestoneApi = {
  getByProject: (projectId: string) =>
    fetchApi<ApiResponse<Milestone[]>>(`/milestones/project/${projectId}`),

  getById: (id: string) =>
    fetchApi<ApiResponse<Milestone>>(`/milestones/${id}`),

  create: (data: CreateMilestoneRequest) =>
    fetchApi<ApiResponse<Milestone>>('/milestones', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  update: (id: string, data: Partial<Milestone>) =>
    fetchApi<ApiResponse<Milestone>>(`/milestones/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  complete: (id: string) =>
    fetchApi<ApiResponse<Milestone>>(`/milestones/${id}/complete`, { method: 'POST' }),

  delete: (id: string) =>
    fetchApi<ApiResponse<void>>(`/milestones/${id}`, { method: 'DELETE' }),
};

// ========== 任务 API ==========
export const taskApi = {
  getByProject: (projectId: string) =>
    fetchApi<ApiResponse<Task[]>>(`/tasks/project/${projectId}`),

  getByMilestone: (milestoneId: string) =>
    fetchApi<ApiResponse<Task[]>>(`/tasks/milestone/${milestoneId}`),

  getStats: (projectId: string) =>
    fetchApi<ApiResponse<any>>(`/tasks/project/${projectId}/stats`),

  getById: (id: string) =>
    fetchApi<ApiResponse<Task>>(`/tasks/${id}`),

  create: (data: CreateTaskRequest) =>
    fetchApi<ApiResponse<Task>>('/tasks', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  update: (id: string, data: Partial<Task>) =>
    fetchApi<ApiResponse<Task>>(`/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  updateStatus: (id: string, status: Task['status']) =>
    fetchApi<ApiResponse<Task>>(`/tasks/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  delete: (id: string) =>
    fetchApi<ApiResponse<void>>(`/tasks/${id}`, { method: 'DELETE' }),
};

// ========== 项目日志 API ==========
export const projectLogApi = {
  getByProject: (projectId: string, limit?: number) =>
    fetchApi<ApiResponse<ProjectLog[]>>(`/project-logs/project/${projectId}${limit ? `?limit=${limit}` : ''}`),

  getByType: (projectId: string, type: ProjectLog['type']) =>
    fetchApi<ApiResponse<ProjectLog[]>>(`/project-logs/project/${projectId}/type/${type}`),

  getStats: (projectId: string) =>
    fetchApi<ApiResponse<any>>(`/project-logs/project/${projectId}/stats`),

  getRecent: (limit?: number) =>
    fetchApi<ApiResponse<ProjectLog[]>>(`/project-logs/recent${limit ? `?limit=${limit}` : ''}`),

  create: (data: Omit<ProjectLog, 'id' | 'createdAt'>) =>
    fetchApi<ApiResponse<ProjectLog>>('/project-logs', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};

// ========== 风险 API ==========
export const riskApi = {
  getByProject: (projectId: string) =>
    fetchApi<ApiResponse<ProjectRisk[]>>(`/risks/project/${projectId}`),

  getStats: (projectId: string) =>
    fetchApi<ApiResponse<any>>(`/risks/project/${projectId}/stats`),

  getMatrix: (projectId: string) =>
    fetchApi<ApiResponse<any>>(`/risks/project/${projectId}/matrix`),

  getById: (id: string) =>
    fetchApi<ApiResponse<ProjectRisk>>(`/risks/${id}`),

  create: (data: CreateRiskRequest) =>
    fetchApi<ApiResponse<ProjectRisk>>('/risks', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  update: (id: string, data: Partial<ProjectRisk>) =>
    fetchApi<ApiResponse<ProjectRisk>>(`/risks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  resolve: (id: string) =>
    fetchApi<ApiResponse<ProjectRisk>>(`/risks/${id}/resolve`, { method: 'POST' }),

  delete: (id: string) =>
    fetchApi<ApiResponse<void>>(`/risks/${id}`, { method: 'DELETE' }),
};

// ========== 设备 API ==========
export const equipmentApi = {
  getEquipment: (params?: { status?: string; type?: string; search?: string }) => {
    const query = new URLSearchParams();
    if (params?.status && params.status !== 'all') query.set('status', params.status);
    if (params?.type && params.type !== 'all') query.set('type', params.type);
    if (params?.search) query.set('search', params.search);
    const qs = query.toString();
    return fetchApi<ApiResponse<any[]>>(`/equipment${qs ? '?' + qs : ''}`);
  },

  getStats: () =>
    fetchApi<ApiResponse<any>>('/equipment/stats'),

  getMaintenance: () =>
    fetchApi<ApiResponse<any[]>>('/equipment/maintenance'),

  getUsage: () =>
    fetchApi<ApiResponse<any[]>>('/equipment/usage'),
};

// ========== 人员 API ==========
export const personnelApi = {
  getEmployees: (params?: { search?: string; department?: string; status?: string }) => {
    const query = new URLSearchParams();
    if (params?.search) query.set('search', params.search);
    if (params?.department && params.department !== 'all') query.set('department', params.department);
    if (params?.status && params.status !== 'all') query.set('status', params.status);
    const qs = query.toString();
    return fetchApi<ApiResponse<any[]>>(`/personnel/employees${qs ? '?' + qs : ''}`);
  },

  getTeams: () =>
    fetchApi<ApiResponse<any[]>>('/personnel/teams'),

  getAttendance: () =>
    fetchApi<ApiResponse<any>>('/personnel/attendance'),

  createEmployee: (data: any) =>
    fetchApi<ApiResponse<any>>('/personnel/employees', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};

// ========== 安全 API ==========
export const safetyApi = {
  getHazards: (params?: { level?: string; status?: string; search?: string }) => {
    const query = new URLSearchParams();
    if (params?.level && params.level !== 'all') query.set('level', params.level);
    if (params?.status && params.status !== 'all') query.set('status', params.status);
    if (params?.search) query.set('search', params.search);
    const qs = query.toString();
    return fetchApi<ApiResponse<any[]>>(`/safety/hazards${qs ? '?' + qs : ''}`);
  },

  createHazard: (data: any) =>
    fetchApi<ApiResponse<any>>('/safety/hazards', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateHazard: (id: string, data: any) =>
    fetchApi<ApiResponse<any>>(`/safety/hazards/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  getInspections: (params?: { result?: string; type?: string }) => {
    const query = new URLSearchParams();
    if (params?.result && params.result !== 'all') query.set('result', params.result);
    if (params?.type && params.type !== 'all') query.set('type', params.type);
    const qs = query.toString();
    return fetchApi<ApiResponse<any[]>>(`/safety/inspections${qs ? '?' + qs : ''}`);
  },

  createInspection: (data: any) =>
    fetchApi<ApiResponse<any>>('/safety/inspections', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getRectifications: (params?: { status?: string; priority?: string }) => {
    const query = new URLSearchParams();
    if (params?.status && params.status !== 'all') query.set('status', params.status);
    if (params?.priority && params.priority !== 'all') query.set('priority', params.priority);
    const qs = query.toString();
    return fetchApi<ApiResponse<any[]>>(`/safety/rectifications${qs ? '?' + qs : ''}`);
  },

  createRectification: (data: any) =>
    fetchApi<ApiResponse<any>>('/safety/rectifications', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateRectification: (id: string, data: any) =>
    fetchApi<ApiResponse<any>>(`/safety/rectifications/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  getRectificationStats: () =>
    fetchApi<ApiResponse<any>>('/safety/rectifications/stats'),

  getIncidents: () =>
    fetchApi<ApiResponse<any[]>>('/safety/incidents'),

  getStats: () =>
    fetchApi<ApiResponse<any>>('/safety/stats'),
};

// ========== 数据分析 API ==========
export const analyticsApi = {
  getProgress: () =>
    fetchApi<ApiResponse<any>>('/analytics/progress'),

  getCosts: () =>
    fetchApi<ApiResponse<any>>('/analytics/costs'),

  getEfficiency: () =>
    fetchApi<ApiResponse<any>>('/analytics/efficiency'),
};

// ========== 文档 API ==========
export const documentApi = {
  getDocuments: (params?: { search?: string; type?: string; project?: string }) => {
    const query = new URLSearchParams();
    if (params?.search) query.set('search', params.search);
    if (params?.type && params.type !== 'all') query.set('type', params.type);
    if (params?.project && params.project !== 'all') query.set('project', params.project);
    const qs = query.toString();
    return fetchApi<ApiResponse<any[]>>(`/documents${qs ? '?' + qs : ''}`);
  },

  getStats: () =>
    fetchApi<ApiResponse<any>>('/documents/stats'),

  createDocument: (data: any) =>
    fetchApi<ApiResponse<any>>('/documents', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  deleteDocument: (id: string) =>
    fetchApi<ApiResponse<any>>(`/documents/${id}`, {
      method: 'DELETE',
    }),

  getDrawings: () =>
    fetchApi<ApiResponse<any[]>>('/documents/drawings'),

  getChanges: () =>
    fetchApi<ApiResponse<any[]>>('/documents/changes'),

  createChange: (data: any) =>
    fetchApi<ApiResponse<any>>('/documents/changes', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  uploadDocument: (formData: FormData) => {
    const token = getAccessToken();
    return fetch(`${API_BASE_URL}/documents/upload`, {
      method: 'POST',
      headers: {
        ...(token && { 'Authorization': `Bearer ${token}` }),
      },
      body: formData,
    }).then(async (response) => {
      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: '上传失败' }));
        throw new Error(error.error || `HTTP ${response.status}`);
      }
      return response.json();
    });
  },
};

// ========== 通知中心 API ==========
export const notificationApi = {
  getAll: (params?: { category?: string; isRead?: boolean; status?: string }) => {
    const query = new URLSearchParams();
    if (params?.category && params.category !== 'all') query.set('category', params.category);
    if (params?.isRead !== undefined) query.set('isRead', String(params.isRead));
    if (params?.status && params.status !== 'all') query.set('status', params.status);
    const qs = query.toString();
    return fetchApi<{ success: boolean; data: any[]; meta: { total: number; unreadCount: number } }>(`/notifications${qs ? '?' + qs : ''}`);
  },

  getUnreadCount: () =>
    fetchApi<ApiResponse<{ count: number }>>('/notifications/unread-count'),

  markRead: (id: string) =>
    fetchApi<ApiResponse<any>>(`/notifications/${id}/read`, { method: 'PATCH' }),

  markAllRead: () =>
    fetchApi<ApiResponse<any>>('/notifications/read-all', { method: 'POST' }),

  handle: (id: string, status: string, specialNote?: string) =>
    fetchApi<ApiResponse<any>>(`/notifications/${id}/handle`, {
      method: 'PATCH',
      body: JSON.stringify({ status, specialNote }),
    }),

  delete: (id: string) =>
    fetchApi<ApiResponse<any>>(`/notifications/${id}`, { method: 'DELETE' }),

  clearAll: () =>
    fetchApi<ApiResponse<any>>('/notifications', { method: 'DELETE' }),

  create: (data: any) =>
    fetchApi<ApiResponse<any>>('/notifications', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  reset: () =>
    fetchApi<ApiResponse<any[]>>('/notifications/reset', { method: 'POST' }),
};

// ========== 工作流 API ==========
export const workflowApi = {
  getDefinitions: () =>
    fetchApi<ApiResponse<any[]>>('/workflow/definitions'),

  getDefinition: (id: string) =>
    fetchApi<ApiResponse<any>>(`/workflow/definitions/${id}`),

  startWorkflow: (data: {
    definitionKey: string;
    businessKey: string;
    businessType: string;
    businessName: string;
    startedBy: string;
    variables?: Record<string, any>;
  }) =>
    fetchApi<ApiResponse<any>>('/workflow/instances', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getInstance: (id: string) =>
    fetchApi<ApiResponse<any>>(`/workflow/instances/${id}`),

  getInstanceTasks: (id: string) =>
    fetchApi<ApiResponse<any[]>>(`/workflow/instances/${id}/tasks`),

  getTodoTasks: (userId?: string) =>
    fetchApi<ApiResponse<any[]>>(`/workflow/tasks/todo${userId ? `?userId=${userId}` : ''}`),

  getDoneTasks: (userId?: string) =>
    fetchApi<ApiResponse<any[]>>(`/workflow/tasks/done${userId ? `?userId=${userId}` : ''}`),

  getMyStarted: (userId?: string) =>
    fetchApi<ApiResponse<any[]>>(`/workflow/my-started${userId ? `?userId=${userId}` : ''}`),

  getTaskStats: (userId?: string) =>
    fetchApi<ApiResponse<{ todo: number; done: number; started: number }>>(
      `/workflow/tasks/stats${userId ? `?userId=${userId}` : ''}`
    ),

  approveTask: (taskId: string, data: { userId: string; comment: string; formData?: Record<string, any> }) =>
    fetchApi<ApiResponse<void>>(`/workflow/tasks/${taskId}/approve`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  rejectTask: (taskId: string, data: { userId: string; comment: string }) =>
    fetchApi<ApiResponse<void>>(`/workflow/tasks/${taskId}/reject`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  transferTask: (taskId: string, data: { userId: string; targetUserId: string; comment: string }) =>
    fetchApi<ApiResponse<void>>(`/workflow/tasks/${taskId}/transfer`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};

// ========== 甘特图 API ==========
export const ganttApi = {
  getTasks: (projectId: string) =>
    fetchApi<ApiResponse<any[]>>(`/gantt/projects/${projectId}/tasks`),

  createTask: (data: Record<string, any>) =>
    fetchApi<ApiResponse<any>>('/gantt/tasks', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateTask: (taskId: string, data: Record<string, any>) =>
    fetchApi<ApiResponse<void>>(`/gantt/tasks/${taskId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  deleteTask: (taskId: string) =>
    fetchApi<ApiResponse<void>>(`/gantt/tasks/${taskId}`, {
      method: 'DELETE',
    }),
};

// ========== AI 助手 API ==========
// 读取 AI 配置中的 API Key
function getAiApiKey(): string {
  try {
    const cfg = localStorage.getItem('ai_config');
    if (cfg) return JSON.parse(cfg).apiKey || '';
  } catch { /* ignore */ }
  return '';
}

export const aiApi = {
  chat: (messages: Array<{ role: string; content: string }>, conversationId?: string, model?: string) => {
    const apiKey = getAiApiKey();
    return fetchApi<ApiResponse<any>>('/ai/chat', {
      method: 'POST',
      body: JSON.stringify({ messages, conversationId, model }),
      headers: apiKey ? { 'x-api-key': apiKey } : {},
    });
  },

  getStatus: () => {
    const apiKey = getAiApiKey();
    return fetchApi<ApiResponse<any>>('/ai/status', {
      headers: apiKey ? { 'x-api-key': apiKey } : {},
    });
  },

  getSuggestions: () =>
    fetchApi<ApiResponse<any[]>>('/ai/suggestions'),
};
