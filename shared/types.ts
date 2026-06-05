// 共享类型定义 - 前后端共用

// ========== 项目相关 ==========
export interface Project {
  id: string;
  name: string;
  type: string;
  status: 'planning' | 'in_progress' | 'completed' | 'delayed';
  progress: number;
  budget: number;
  spent: number;
  startDate: string;
  endDate: string;
  manager: string;
  location: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
  // 扩展字段
  workers?: number;
  priority?: 'low' | 'medium' | 'high';
  parentId?: string;
  tags?: string[];
}

export interface CreateProjectRequest {
  name: string;
  type: string;
  budget: number;
  startDate: string;
  endDate: string;
  manager: string;
  location: string;
  description?: string;
  priority?: 'low' | 'medium' | 'high';
  tags?: string[];
}

// 项目里程碑
export interface Milestone {
  id: string;
  projectId: string;
  name: string;
  description?: string;
  plannedDate: string;
  actualDate?: string;
  status: 'pending' | 'in_progress' | 'completed' | 'delayed';
  progress: number;
  dependencies?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateMilestoneRequest {
  projectId: string;
  name: string;
  description?: string;
  plannedDate: string;
  dependencies?: string[];
}

// 项目任务
export interface Task {
  id: string;
  projectId: string;
  milestoneId?: string;
  name: string;
  description?: string;
  assigneeId?: string;
  assigneeName?: string;
  status: 'todo' | 'in_progress' | 'review' | 'done';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  startDate?: string;
  dueDate?: string;
  completedAt?: string;
  estimatedHours?: number;
  actualHours?: number;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskRequest {
  projectId: string;
  milestoneId?: string;
  name: string;
  description?: string;
  assigneeId?: string;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  dueDate?: string;
  estimatedHours?: number;
  tags?: string[];
}

// 项目成员
export interface ProjectMember {
  id: string;
  projectId: string;
  employeeId: string;
  name: string;
  role: string;
  joinDate: string;
  leaveDate?: string;
  isActive: boolean;
  permissions: ('view' | 'edit' | 'admin')[];
  createdAt: string;
  updatedAt: string;
}

// 项目日志/活动
export interface ProjectLog {
  id: string;
  projectId: string;
  type: 'milestone' | 'task' | 'member' | 'document' | 'cost' | 'other';
  action: string;
  description: string;
  actorId: string;
  actorName: string;
  metadata?: Record<string, any>;
  createdAt: string;
}

// 项目风险
export interface ProjectRisk {
  id: string;
  projectId: string;
  title: string;
  description: string;
  category: 'technical' | 'schedule' | 'cost' | 'safety' | 'resource' | 'external';
  probability: 'low' | 'medium' | 'high';
  impact: 'low' | 'medium' | 'high';
  status: 'identified' | 'mitigating' | 'resolved' | 'occurred';
  mitigationPlan?: string;
  ownerId?: string;
  ownerName?: string;
  identifiedAt: string;
  resolvedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRiskRequest {
  projectId: string;
  title: string;
  description: string;
  category: 'technical' | 'schedule' | 'cost' | 'safety' | 'resource' | 'external';
  probability: 'low' | 'medium' | 'high';
  impact: 'low' | 'medium' | 'high';
  mitigationPlan?: string;
  ownerId?: string;
}

// ========== 设备相关 ==========
export interface Equipment {
  id: string;
  name: string;
  type: string;
  model: string;
  status: 'operational' | 'maintenance' | 'standby' | 'fault' | 'offline' | 'retired';
  location: string;
  projectId?: string;
  operator?: string;
  runtime?: number;
  efficiency: number;
  temperature?: number;
  lastMaintenance: string;
  nextMaintenance: string;
  code?: string;
  manager?: string;
  createdAt?: string;
  updatedAt?: string;
}

// ========== 人员相关 ==========
export interface Employee {
  id: string;
  name: string;
  role?: string;
  position?: string;
  department: string;
  phone: string;
  email?: string;
  code?: string;
  status: 'active' | 'inactive' | 'on_leave';
  joinDate: string;
  projectId?: string;
  certifications?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface Team {
  id: string;
  name: string;
  leader?: string;
  leaderId?: string;
  members?: number;
  memberIds?: string[];
  project?: string;
  projectId?: string;
  specialty: string;
  status?: string;
  createdAt?: string;
  updatedAt?: string;
}

// ========== 安全相关 ==========
export interface SafetyIncident {
  id: string;
  type: 'hazard' | 'violation' | 'accident' | 'near_miss';
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'reported' | 'investigating' | 'resolved' | 'closed';
  location: string;
  projectId?: string;
  reporterId: string;
  assigneeId?: string;
  description: string;
  reportedAt: string;
  resolvedAt?: string;
  createdAt: string;
  updatedAt: string;
}

// ========== 文档相关 ==========
export interface Document {
  id: string;
  name: string;
  type: 'contract' | 'drawing' | 'report' | 'manual' | 'other';
  projectId?: string;
  uploadedBy: string;
  fileUrl: string;
  fileSize: number;
  version: number;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

// ========== 统计相关 ==========
export interface DashboardStats {
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  totalEquipment: number;
  operationalEquipment: number;
  totalEmployees: number;
  activeEmployees: number;
  pendingIncidents: number;
  monthlySpending: number;
  budgetUtilization: number;
}

export interface ProgressData {
  month: string;
  planned: number;
  actual: number;
}

export interface CostData {
  category: string;
  budget: number;
  actual: number;
}

// ========== API 响应类型 ==========
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// ========== 用户相关 ==========
export interface User {
  id: string;
  username: string;
  email: string;
  name: string;
  role: 'admin' | 'manager' | 'engineer' | 'viewer';
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  user: User;
  token: string;
}

// ========== 安全管理相关 ==========
export interface SafetyHazard {
  id: string;
  title: string;
  level: 'high' | 'medium' | 'low';
  status: 'pending' | 'fixing' | 'fixed';
  location: string;
  reporter: string;
  description: string;
  date: string;
  projectId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SafetyInspection {
  id: string;
  type: string;
  location: string;
  inspector: string;
  result: 'passed' | 'failed' | 'partial';
  issues: number;
  score: number;
  items: string | string[];
  remark: string;
  date: string;
  projectId?: string;
  createdAt?: string;
}

export interface Rectification {
  id: string;
  hazardTitle: string;
  hazardId?: string;
  location: string;
  assignee: string;
  deadline: string;
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'in_progress' | 'completed' | 'overdue';
  progress: number;
  description: string;
  comments: Array<{ user: string; text: string; time: string }>;
  createdAt: string;
  updatedAt: string;
}

// ========== 工作流相关 ==========
export interface WorkflowTask {
  id: string;
  instanceId: string;
  nodeId: string;
  nodeName: string;
  businessType: string;
  businessId: string;
  assignee: string;
  assigneeName: string;
  status: 'pending' | 'approved' | 'rejected' | 'transferred';
  comment?: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkflowInstance {
  id: string;
  name: string;
  businessType: string;
  businessId: string;
  status: 'running' | 'completed' | 'rejected' | 'cancelled';
  initiatorId: string;
  initiatorName: string;
  currentNodeName: string;
  tasks: WorkflowTask[];
  history: Array<{ node: string; user: string; action: string; comment: string; time: string }>;
  createdAt: string;
  updatedAt: string;
}

// ========== 设备扩展类型 ==========
export interface MaintenanceRecord {
  id: string;
  equipment?: string;
  equipmentId?: string;
  equipmentName?: string;
  type: string;
  status: string;
  description?: string;
  technician: string;
  cost: number;
  date?: string;
  startDate?: string;
  endDate?: string;
  createdAt?: string;
}

export interface EquipmentUsageRecord {
  id: string;
  equipment?: string;
  equipmentId?: string;
  equipmentName?: string;
  date: string;
  hours: number;
  workload?: string;
  fuelConsumption?: number;
  operator: string;
  status?: string;
}

// ========== 通知 ==========
export interface SystemNotification {
  id: string;
  title: string;
  content: string;
  type: 'info' | 'warning' | 'success' | 'error';
  isRead: boolean;
  priority: 'low' | 'medium' | 'high';
  action?: string;
  actionLabel?: string;
  createdAt: string;
}

// ========== 人员扩展类型 ==========
export interface AttendanceRecord {
  total: number;
  present: number;
  absent: number;
  leave: number;
  late?: number;
  earlyLeave?: number;
  onLeave?: number;
  attendanceRate?: number;
  weeklyTrend?: Array<{ date: string; present: number; absent: number }>;
  departmentDistribution?: Array<{ name: string; value: number; color: string }>;
  departments?: Array<{ name: string; present: number; absent: number }>;
}

export interface EmployeeDetail {
  id: string;
  name: string;
  code?: string;
  role?: string;
  position: string;
  department: string;
  phone: string;
  email?: string;
  status: 'active' | 'inactive' | 'on_leave';
  joinDate: string;
  certifications?: string[];
  skills?: string[];
  projectId?: string;
}

// ========== 图表公共类型 ==========
export interface ChartEntry {
  name: string;
  value: number;
  color: string;
}

// ========== 设备统计 ==========
export interface EquipmentStats {
  total: number;
  operational: number;
  standby: number;
  maintenance: number;
  fault: number;
  utilizationData?: Array<{ time: string; rate: number }>;
  typeDistribution: ChartEntry[];
  fuelData?: Array<{ day: string; consumption: number }>;
  maintenanceSchedule?: Array<{ month: string; planned: number; completed: number }>;
}

// ========== 安全统计 ==========
export interface SafetyStats {
  totalHazards: number;
  pending: number;
  fixing: number;
  fixed: number;
  safeDays: number;
  monthlyTrend?: Array<{ month: string; hazards: number; incidents: number }>;
  levelDistribution: ChartEntry[];
  monthlyInspections?: { total: number; passed: number; failed: number; passRate: number };
}

// ========== 整改统计 ==========
export interface RectificationStats {
  total: number;
  pending: number;
  inProgress: number;
  completed: number;
  overdue: number;
  completionRate: number;
}

// ========== 安全事故（路由实际返回） ==========
export interface SafetyIncidentRecord {
  id: string;
  type: string;
  description: string;
  location: string;
  date: string;
  status: string;
}

// ========== 人员统计 ==========
export interface PersonnelStats {
  total: number;
  present: number;
  absent: number;
  late: number;
  earlyLeave: number;
  onLeave: number;
  attendanceRate: number;
  weeklyTrend: Array<{ date: string; present: number; absent: number }>;
  departmentDistribution: ChartEntry[];
}
