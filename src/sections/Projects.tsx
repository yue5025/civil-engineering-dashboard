import { useState, useEffect, type ComponentType } from 'react';
import { GanttChart } from './GanttChart';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import {
  Building2, Search, Plus, MapPin, Users, Calendar, TrendingUp, Filter,
  Eye, CheckCircle2, AlertTriangle, User, Clock, FolderKanban, ClipboardList,
  Wallet, PieChart, ArrowUpRight, ArrowDownRight, Loader2, RefreshCw,
  Edit3, Trash2, FileText, HardHat, Package, Activity, X, Save, Edit,
  MoreHorizontal, CheckSquare, Play, Pause, Download, Flag,
  Target, ListTodo, History, ShieldAlert, ChevronRight, Circle,
  CheckCircle, AlertCircle, Timer, ArrowRight, LayoutGrid, BarChart3
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart as RePieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import { useApi, useMutation } from '@/hooks/useApi';
import { projectApi, milestoneApi, taskApi, projectLogApi, riskApi } from '@/services/api';
import type { Milestone, Task, ProjectLog, ProjectRisk, Project } from '../../shared/types';

// ─── 数据定义 ─────────────────────────────────────────────────────────────

const projectStatusMap: Record<string, { label: string; color: string }> = {
  in_progress: { label: '进行中', color: 'bg-blue-100 text-blue-700' },
  planning: { label: '规划中', color: 'bg-gray-100 text-gray-700' },
  completed: { label: '已完成', color: 'bg-green-100 text-green-700' },
  delayed: { label: '延期', color: 'bg-red-100 text-red-700' },
};

const projectStatusColorMap: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  in_progress: 'default',
  planning: 'outline',
  completed: 'secondary',
  delayed: 'destructive',
};

const projectTypeMap: Record<string, string> = {
  residential: '住宅建筑',
  commercial: '商业建筑',
  infrastructure: '基础设施',
  industrial: '工业建筑',
  renovation: '装修改造',
};

const priorityMap: Record<string, { label: string; color: string }> = {
  high: { label: '高', color: 'text-red-600 bg-red-50' },
  medium: { label: '中', color: 'text-yellow-600 bg-yellow-50' },
  low: { label: '低', color: 'text-green-600 bg-green-50' },
};

const taskStatusMap: Record<string, { label: string; icon: ComponentType<{ className?: string }>; color: string }> = {
  todo: { label: '待办', icon: Circle, color: 'text-gray-500' },
  in_progress: { label: '进行中', icon: Play, color: 'text-blue-500' },
  review: { label: '审核中', icon: Timer, color: 'text-yellow-500' },
  done: { label: '已完成', icon: CheckCircle, color: 'text-green-500' },
};

const taskPriorityMap: Record<string, { label: string; color: string }> = {
  urgent: { label: '紧急', color: 'text-red-600 bg-red-100' },
  high: { label: '高', color: 'text-orange-600 bg-orange-100' },
  medium: { label: '中', color: 'text-blue-600 bg-blue-100' },
  low: { label: '低', color: 'text-gray-600 bg-gray-100' },
};

const riskCategoryMap: Record<string, string> = {
  technical: '技术风险',
  schedule: '进度风险',
  cost: '成本风险',
  safety: '安全风险',
  resource: '资源风险',
  external: '外部风险',
};

const riskLevelMap: Record<string, { label: string; color: string }> = {
  high: { label: '高', color: 'text-red-600 bg-red-100' },
  medium: { label: '中', color: 'text-yellow-600 bg-yellow-100' },
  low: { label: '低', color: 'text-green-600 bg-green-100' },
};

const logTypeMap: Record<string, { label: string; icon: ComponentType<{ className?: string }>; color: string }> = {
  milestone: { label: '里程碑', icon: Flag, color: 'text-blue-500' },
  task: { label: '任务', icon: ListTodo, color: 'text-green-500' },
  member: { label: '成员', icon: User, color: 'text-purple-500' },
  document: { label: '文档', icon: FileText, color: 'text-orange-500' },
  cost: { label: '成本', icon: Wallet, color: 'text-red-500' },
  other: { label: '其他', icon: Activity, color: 'text-gray-500' },
};

// API 项目数据 → 前端视图数据
function mapApiProject(p: Project) {
  return {
    id: p.id,
    name: p.name,
    code: `${p.type?.slice(0, 2).toUpperCase() || 'PROJ'}-${p.id.slice(-4)}`,
    type: p.type || '未知',
    location: p.location || '-',
    manager: p.manager || '-',
    progress: p.progress ?? 0,
    budget: p.budget ?? 0,
    spent: p.spent ?? 0,
    workers: p.workers ?? 0,
    startDate: p.startDate?.slice(0, 10) || '-',
    endDate: p.endDate?.slice(0, 10) || '-',
    status: projectStatusMap[p.status] || p.status || '未知',
    statusKey: p.status || 'planning',
    priority: p.priority || 'medium',
    description: p.description || '',
  };
}

type ViewProject = ReturnType<typeof mapApiProject>;

// ─── 工具函数 ─────────────────────────────────────────────────────────────

function formatDate(dateStr: string) {
  if (!dateStr || dateStr === '-') return '-';
  const date = new Date(dateStr);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function formatCurrency(amount: number) {
  return `¥${(amount / 10000).toFixed(0)}万`;
}

function getDaysLeft(endDate: string) {
  if (!endDate || endDate === '-') return null;
  const end = new Date(endDate).getTime();
  const now = Date.now();
  const days = Math.ceil((end - now) / (1000 * 60 * 60 * 24));
  return days;
}

// CSV 导出辅助函数
function convertToCSV(data: Record<string, unknown>[], fields: string[]): string {
  if (data.length === 0) return '';
  const headers = fields.join(',');
  const rows = data.map(row => 
    fields.map(field => {
      const value = row[field];
      if (value === null || value === undefined) return '';
      const str = String(value);
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    }).join(',')
  );
  return [headers, ...rows].join('\n');
}

function downloadCSV(csv: string, filename: string) {
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}

// ─── 新建/编辑项目弹窗 ────────────────────────────────────────────────────
interface CreateProjectDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  editProject?: ViewProject | null;
}

function CreateProjectDialog({ open, onClose, onSuccess, editProject }: CreateProjectDialogProps) {
  const [form, setForm] = useState({
    name: '', type: '商业建筑', budget: '', startDate: '', endDate: '', manager: '', location: '', description: '', priority: 'medium'
  });

  const { mutate: createMutate, loading: createLoading, error: createError } = useMutation((data: Record<string, unknown>) => projectApi.createProject(data as Parameters<typeof projectApi.createProject>[0]));
  const { mutate: updateMutate, loading: updateLoading, error: updateError } = useMutation((data: { id: string; data: Record<string, unknown> }) => projectApi.updateProject(data.id, data.data as Parameters<typeof projectApi.updateProject>[1]));

  const loading = createLoading || updateLoading;
  const error = createError || updateError;

  useEffect(() => {
    if (editProject) {
      setForm({
        name: editProject.name,
        type: editProject.type,
        budget: String(editProject.budget / 10000),
        startDate: editProject.startDate !== '-' ? editProject.startDate : '',
        endDate: editProject.endDate !== '-' ? editProject.endDate : '',
        manager: editProject.manager,
        location: editProject.location,
        description: editProject.description || '',
        priority: editProject.priority || 'medium',
      });
    } else {
      setForm({ name: '', type: '商业建筑', budget: '', startDate: '', endDate: '', manager: '', location: '', description: '', priority: 'medium' });
    }
  }, [editProject, open]);

  const handleSubmit = async () => {
    if (!form.name || !form.budget || !form.startDate || !form.endDate || !form.manager || !form.location) {
      return;
    }
    try {
      const payload = {
        ...form,
        budget: parseFloat(form.budget) * 10000,
        startDate: new Date(form.startDate).toISOString(),
        endDate: new Date(form.endDate).toISOString(),
      };
      if (editProject) {
        await updateMutate({ id: editProject.id, data: payload });
      } else {
        await createMutate(payload);
      }
      onSuccess();
      onClose();
      if (!editProject) {
        setForm({ name: '', type: '商业建筑', budget: '', startDate: '', endDate: '', manager: '', location: '', description: '', priority: 'medium' });
      }
    } catch { /* error shown in UI */ }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {editProject ? <Edit className="w-5 h-5 text-blue-500" /> : <Plus className="w-5 h-5 text-blue-500" />}
            {editProject ? '编辑项目' : '新建工程项目'}
          </DialogTitle>
          <DialogDescription>{editProject ? '修改项目信息' : '填写项目基本信息'}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 mt-2">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-1.5">
              <Label>项目名称 *</Label>
              <Input placeholder="请输入项目名称" value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} />
            </div>
            <div className="space-y-1.5">
              <Label>项目类型 *</Label>
              <Select value={form.type} onValueChange={v => setForm(f => ({...f, type: v}))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {['轨道交通','商业建筑','桥梁工程','住宅建筑','工业建筑','市政工程'].map(t => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>优先级</Label>
              <Select value={form.priority} onValueChange={v => setForm(f => ({...f, priority: v}))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="high">高</SelectItem>
                  <SelectItem value="medium">中</SelectItem>
                  <SelectItem value="low">低</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>预算（万元）*</Label>
              <Input type="number" placeholder="如: 5000" value={form.budget} onChange={e => setForm(f => ({...f, budget: e.target.value}))} />
            </div>
            <div className="space-y-1.5">
              <Label>负责人 *</Label>
              <Input placeholder="项目经理姓名" value={form.manager} onChange={e => setForm(f => ({...f, manager: e.target.value}))} />
            </div>
            <div className="space-y-1.5">
              <Label>项目位置 *</Label>
              <Input placeholder="施工地点" value={form.location} onChange={e => setForm(f => ({...f, location: e.target.value}))} />
            </div>
            <div className="space-y-1.5">
              <Label>开工日期 *</Label>
              <Input type="date" value={form.startDate} onChange={e => setForm(f => ({...f, startDate: e.target.value}))} />
            </div>
            <div className="space-y-1.5">
              <Label>竣工日期 *</Label>
              <Input type="date" value={form.endDate} onChange={e => setForm(f => ({...f, endDate: e.target.value}))} />
            </div>
            <div className="col-span-2 space-y-1.5">
              <Label>项目简介</Label>
              <Textarea placeholder="可选，简要描述项目" value={form.description} onChange={e => setForm(f => ({...f, description: e.target.value}))} rows={3} />
            </div>
          </div>
          {error && <p className="text-sm text-red-500">创建失败：{error.message}</p>}
        </div>
        <DialogFooter className="mt-4">
          <Button variant="outline" onClick={onClose}>取消</Button>
          <Button onClick={handleSubmit} disabled={loading} className="bg-accent hover:bg-accent/90">
            {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />创建中...</> : <><Plus className="w-4 h-4 mr-2" />创建项目</>}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── 编辑项目弹窗 ─────────────────────────────────────────────────────────
interface EditProjectModalProps {
  project: ViewProject | null;
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
}

function EditProjectModal({ project, open, onClose, onSaved }: EditProjectModalProps) {
  const [form, setForm] = useState({
    name: '', type: '商业建筑', budget: '', startDate: '', endDate: '', manager: '', location: '', description: '', status: 'planning', progress: 0, priority: 'medium'
  });

  useEffect(() => {
    if (project && open) {
      setForm({
        name: project.name,
        type: project.type,
        budget: (project.budget / 10000).toString(),
        startDate: project.startDate,
        endDate: project.endDate,
        manager: project.manager,
        location: project.location,
        description: project.description,
        status: Object.keys(projectStatusMap).find(key => projectStatusMap[key] === project.status) || 'planning',
        progress: project.progress,
        priority: project.priority,
      });
    }
  }, [project, open]);

  const { mutate, loading, error } = useMutation((data: Record<string, unknown>) => 
    project ? projectApi.updateProject(project.id, data as Parameters<typeof projectApi.updateProject>[1]) : Promise.reject('No project')
  );

  const handleSubmit = async () => {
    if (!form.name || !form.budget || !form.startDate || !form.endDate || !form.manager || !form.location) return;
    try {
      await mutate({
        ...form,
        budget: parseFloat(form.budget) * 10000,
        startDate: new Date(form.startDate).toISOString(),
        endDate: new Date(form.endDate).toISOString(),
      });
      onSaved();
      onClose();
    } catch { /* error shown in UI */ }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Edit3 className="w-5 h-5 text-blue-500" />
            编辑项目
          </DialogTitle>
          <DialogDescription>修改项目信息</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 mt-2">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-1.5">
              <Label>项目名称 *</Label>
              <Input placeholder="请输入项目名称" value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} />
            </div>
            <div className="space-y-1.5">
              <Label>项目类型 *</Label>
              <Select value={form.type} onValueChange={v => setForm(f => ({...f, type: v}))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {['轨道交通','商业建筑','桥梁工程','住宅建筑','工业建筑','市政工程'].map(t => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>项目状态 *</Label>
              <Select value={form.status} onValueChange={v => setForm(f => ({...f, status: v}))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="planning">开工</SelectItem>
                  <SelectItem value="in_progress">进行中</SelectItem>
                  <SelectItem value="completed">已完工</SelectItem>
                  <SelectItem value="delayed">延期</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>优先级</Label>
              <Select value={form.priority} onValueChange={v => setForm(f => ({...f, priority: v}))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="high">高</SelectItem>
                  <SelectItem value="medium">中</SelectItem>
                  <SelectItem value="low">低</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>预算（万元）*</Label>
              <Input type="number" placeholder="如: 5000" value={form.budget} onChange={e => setForm(f => ({...f, budget: e.target.value}))} />
            </div>
            <div className="space-y-1.5">
              <Label>当前进度 (%)</Label>
              <Input type="number" min="0" max="100" value={form.progress} onChange={e => setForm(f => ({...f, progress: parseInt(e.target.value) || 0}))} />
            </div>
            <div className="space-y-1.5">
              <Label>负责人 *</Label>
              <Input placeholder="项目经理姓名" value={form.manager} onChange={e => setForm(f => ({...f, manager: e.target.value}))} />
            </div>
            <div className="space-y-1.5">
              <Label>项目位置 *</Label>
              <Input placeholder="施工地点" value={form.location} onChange={e => setForm(f => ({...f, location: e.target.value}))} />
            </div>
            <div className="space-y-1.5">
              <Label>开工日期 *</Label>
              <Input type="date" value={form.startDate} onChange={e => setForm(f => ({...f, startDate: e.target.value}))} />
            </div>
            <div className="space-y-1.5">
              <Label>竣工日期 *</Label>
              <Input type="date" value={form.endDate} onChange={e => setForm(f => ({...f, endDate: e.target.value}))} />
            </div>
            <div className="col-span-2 space-y-1.5">
              <Label>项目简介</Label>
              <Textarea placeholder="可选，简要描述项目" value={form.description} onChange={e => setForm(f => ({...f, description: e.target.value}))} rows={3} />
            </div>
          </div>
          {error && <p className="text-sm text-red-500">保存失败：{error.message}</p>}
        </div>
        <DialogFooter className="mt-4">
          <Button variant="outline" onClick={onClose}>取消</Button>
          <Button onClick={handleSubmit} disabled={loading} className="bg-accent hover:bg-accent/90">
            {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />保存中...</> : <><Save className="w-4 h-4 mr-2" />保存修改</>}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── 删除确认弹窗 ─────────────────────────────────────────────────────────
interface DeleteConfirmDialogProps {
  project: ViewProject | null;
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

function DeleteConfirmDialog({ project, open, onClose, onConfirm }: DeleteConfirmDialogProps) {
  const { mutate, loading } = useMutation((id: string) => projectApi.deleteProject(id));

  const handleDelete = async () => {
    if (!project) return;
    try {
      await mutate(project.id);
      onConfirm();
      onClose();
    } catch { /* error shown in UI */ }
  };

  return (
    <AlertDialog open={open} onOpenChange={onClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-red-500" />
            确认删除项目
          </AlertDialogTitle>
          <AlertDialogDescription>
            您确定要删除项目 <span className="font-medium text-foreground">"{project?.name}"</span> 吗？
            <br />此操作不可撤销，项目数据将被永久删除。
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onClose}>取消</AlertDialogCancel>
          <AlertDialogAction onClick={handleDelete} disabled={loading} className="bg-red-600 hover:bg-red-700">
            {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />删除中...</> : <><Trash2 className="w-4 h-4 mr-2" />确认删除</>}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

// ─── 项目详情弹窗 ─────────────────────────────────────────────────────────
interface ProjectDetailDialogProps {
  project: ViewProject | null;
  open: boolean;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

function ProjectDetailDialog({ project, open, onClose, onEdit, onDelete }: ProjectDetailDialogProps) {
  if (!project) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-xl flex items-center gap-2">
                <Building2 className="w-6 h-6 text-blue-500" />
                {project.name}
              </DialogTitle>
              <DialogDescription className="mt-1">
                项目编号: {project.code} | 位置: {project.location}
              </DialogDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={onEdit}>
                <Edit className="w-4 h-4 mr-1" />编辑
              </Button>
              <Button variant="destructive" size="sm" onClick={onDelete}>
                <Trash2 className="w-4 h-4 mr-1" />删除
              </Button>
            </div>
          </div>
        </DialogHeader>

        <ScrollArea className="flex-1 pr-4">
          <div className="space-y-6 py-4">
            {/* 项目概览卡片 */}
            <div className="grid grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4">
                  <p className="text-sm text-muted-foreground">项目状态</p>
                  <Badge className={`mt-1 ${projectStatusMap[project.statusKey]?.color || ''}`}>
                    {projectStatusMap[project.statusKey]?.label || project.status}
                  </Badge>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <p className="text-sm text-muted-foreground">项目进度</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Progress value={project.progress} className="w-16 h-2" />
                    <span className="font-medium">{project.progress}%</span>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <p className="text-sm text-muted-foreground">预算/已用</p>
                  <p className="font-medium mt-1">
                    {formatCurrency(project.budget)} / {formatCurrency(project.spent)}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <p className="text-sm text-muted-foreground">负责人</p>
                  <p className="font-medium mt-1">{project.manager}</p>
                </CardContent>
              </Card>
            </div>

            {/* 标签页内容 */}
            <Tabs defaultValue="overview" className="w-full">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="overview">概览</TabsTrigger>
                <TabsTrigger value="milestones">里程碑</TabsTrigger>
                <TabsTrigger value="tasks">任务看板</TabsTrigger>
                <TabsTrigger value="risks">风险</TabsTrigger>
                <TabsTrigger value="timeline">时间线</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-4 mt-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">项目信息</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-muted-foreground">项目类型</Label>
                        <p className="font-medium">{projectTypeMap[project.type] || project.type}</p>
                      </div>
                      <div>
                        <Label className="text-muted-foreground">优先级</Label>
                        <p className="font-medium">{priorityMap[project.priority]?.label || project.priority}</p>
                      </div>
                      <div>
                        <Label className="text-muted-foreground">开工日期</Label>
                        <p className="font-medium">{formatDate(project.startDate)}</p>
                      </div>
                      <div>
                        <Label className="text-muted-foreground">竣工日期</Label>
                        <p className="font-medium">{formatDate(project.endDate)}</p>
                      </div>
                    </div>
                    {project.description && (
                      <div>
                        <Label className="text-muted-foreground">项目描述</Label>
                        <p className="mt-1 text-sm">{project.description}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* 成本进度图表 */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">成本分析</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-48">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={[
                          { name: '预算', value: project.budget / 10000 },
                          { name: '已用', value: project.spent / 10000 },
                          { name: '剩余', value: (project.budget - project.spent) / 10000 },
                        ]}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" />
                          <YAxis />
                          <Tooltip formatter={(v: number) => `¥${v.toFixed(0)}万`} />
                          <Bar dataKey="value" fill="#3b82f6" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="milestones" className="mt-4">
                <MilestoneManager projectId={project.id} />
              </TabsContent>

              <TabsContent value="tasks" className="mt-4">
                <TaskBoard projectId={project.id} />
              </TabsContent>

              <TabsContent value="risks" className="mt-4">
                <RiskManager projectId={project.id} />
              </TabsContent>

              <TabsContent value="timeline" className="mt-4">
                <ProjectTimeline projectId={project.id} />
              </TabsContent>
            </Tabs>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}

// ─── 里程碑管理组件 ────────────────────────────────────────────────────────
function MilestoneManager({ projectId }: { projectId: string }) {
  const { data, loading, refetch } = useApi(() => milestoneApi.getByProject(projectId), { immediate: true });
  const milestones: Milestone[] = data?.data || [];
  const { toast } = useToast();

  const completedCount = milestones.filter(m => m.status === 'completed').length;
  const progress = milestones.length > 0 ? Math.round((completedCount / milestones.length) * 100) : 0;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div>
            <p className="text-sm text-muted-foreground">里程碑进度</p>
            <p className="text-2xl font-bold">{completedCount}/{milestones.length}</p>
          </div>
          <div className="w-32">
            <Progress value={progress} className="h-2" />
            <p className="text-xs text-muted-foreground mt-1">{progress}% 完成</p>
          </div>
        </div>
        <Button size="sm" onClick={refetch} variant="outline">
          <RefreshCw className="w-4 h-4 mr-1" />刷新
        </Button>
      </div>

      <div className="space-y-3">
        {loading ? (
          <div className="space-y-2">
            {[1, 2, 3].map(i => <div key={i} className="h-16 bg-muted rounded animate-pulse" />)}
          </div>
        ) : milestones.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Flag className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>暂无里程碑</p>
          </div>
        ) : (
          milestones.map((milestone, index) => (
            <div key={milestone.id} className="flex items-start gap-3 p-3 rounded-lg border bg-card">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                milestone.status === 'completed' ? 'bg-green-100 text-green-600' :
                milestone.status === 'in_progress' ? 'bg-blue-100 text-blue-600' :
                milestone.status === 'delayed' ? 'bg-red-100 text-red-600' :
                'bg-gray-100 text-gray-600'
              }`}>
                {index + 1}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium">{milestone.name}</span>
                  {milestone.status === 'completed' && <CheckCircle2 className="w-4 h-4 text-green-500" />}
                  {milestone.status === 'delayed' && <AlertCircle className="w-4 h-4 text-red-500" />}
                </div>
                {milestone.description && (
                  <p className="text-sm text-muted-foreground mt-0.5">{milestone.description}</p>
                )}
                <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    计划: {formatDate(milestone.plannedDate)}
                  </span>
                  {milestone.actualDate && (
                    <span className="flex items-center gap-1 text-green-600">
                      <CheckCircle2 className="w-3 h-3" />
                      实际: {formatDate(milestone.actualDate)}
                    </span>
                  )}
                </div>
                {milestone.progress > 0 && milestone.progress < 100 && (
                  <div className="mt-2">
                    <Progress value={milestone.progress} className="h-1.5" />
                  </div>
                )}
              </div>
              <Badge variant={
                milestone.status === 'completed' ? 'secondary' :
                milestone.status === 'in_progress' ? 'default' :
                milestone.status === 'delayed' ? 'destructive' :
                'outline'
              }>
                {milestone.status === 'completed' ? '已完成' :
                 milestone.status === 'in_progress' ? '进行中' :
                 milestone.status === 'delayed' ? '延期' : '待开始'}
              </Badge>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ─── 任务看板组件 ─────────────────────────────────────────────────────────
function TaskBoard({ projectId }: { projectId: string }) {
  const { data, loading, refetch } = useApi(() => taskApi.getByProject(projectId), { immediate: true });
  const { data: statsData } = useApi(() => taskApi.getStats(projectId), { immediate: true });
  const tasks: Task[] = data?.data || [];
  const stats = statsData?.data || { total: 0, todo: 0, inProgress: 0, review: 0, done: 0, urgent: 0, overdue: 0 };
  const { toast } = useToast();

  const columns = [
    { key: 'todo', title: '待办', icon: Circle, color: 'border-gray-200' },
    { key: 'in_progress', title: '进行中', icon: Play, color: 'border-blue-200' },
    { key: 'review', title: '审核中', icon: Timer, color: 'border-yellow-200' },
    { key: 'done', title: '已完成', icon: CheckCircle, color: 'border-green-200' },
  ] as const;

  const handleStatusChange = async (taskId: string, newStatus: Task['status']) => {
    try {
      await taskApi.updateStatus(taskId, newStatus);
      toast({ title: '状态更新成功' });
      refetch();
    } catch {
      toast({ title: '状态更新失败', variant: 'destructive' });
    }
  };

  return (
    <div className="space-y-4">
      {/* 统计卡片 */}
      <div className="grid grid-cols-4 gap-3">
        <Card className="bg-gray-50/50">
          <CardContent className="p-3">
            <p className="text-xs text-muted-foreground">待办</p>
            <p className="text-xl font-bold">{stats.todo}</p>
          </CardContent>
        </Card>
        <Card className="bg-blue-50/50">
          <CardContent className="p-3">
            <p className="text-xs text-muted-foreground">进行中</p>
            <p className="text-xl font-bold text-blue-600">{stats.inProgress}</p>
          </CardContent>
        </Card>
        <Card className="bg-yellow-50/50">
          <CardContent className="p-3">
            <p className="text-xs text-muted-foreground">审核中</p>
            <p className="text-xl font-bold text-yellow-600">{stats.review}</p>
          </CardContent>
        </Card>
        <Card className="bg-green-50/50">
          <CardContent className="p-3">
            <p className="text-xs text-muted-foreground">已完成</p>
            <p className="text-xl font-bold text-green-600">{stats.done}</p>
          </CardContent>
        </Card>
      </div>

      {(stats.urgent > 0 || stats.overdue > 0) && (
        <div className="flex gap-2">
          {stats.urgent > 0 && (
            <Badge variant="destructive" className="gap-1">
              <AlertTriangle className="w-3 h-3" />
              {stats.urgent} 个紧急任务
            </Badge>
          )}
          {stats.overdue > 0 && (
            <Badge variant="outline" className="text-red-600 border-red-200 gap-1">
              <Clock className="w-3 h-3" />
              {stats.overdue} 个已逾期
            </Badge>
          )}
        </div>
      )}

      {/* 看板 */}
      {loading ? (
        <div className="grid grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => <div key={i} className="h-96 bg-muted rounded animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-4">
          {columns.map(column => {
            const columnTasks = tasks.filter(t => t.status === column.key);
            const Icon = column.icon;
            return (
              <div key={column.key} className={`bg-muted/30 rounded-lg p-3 border-t-4 ${column.color}`}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Icon className="w-4 h-4" />
                    <span className="font-medium text-sm">{column.title}</span>
                  </div>
                  <Badge variant="secondary" className="text-xs">{columnTasks.length}</Badge>
                </div>
                <div className="space-y-2">
                  {columnTasks.map(task => (
                    <div key={task.id} className="bg-card p-3 rounded-lg border shadow-sm hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-medium text-sm line-clamp-2">{task.name}</span>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0">
                              <MoreHorizontal className="w-3 h-3" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            {column.key !== 'todo' && (
                              <DropdownMenuItem onClick={() => handleStatusChange(task.id, 'todo')}>移至待办</DropdownMenuItem>
                            )}
                            {column.key !== 'in_progress' && (
                              <DropdownMenuItem onClick={() => handleStatusChange(task.id, 'in_progress')}>移至进行中</DropdownMenuItem>
                            )}
                            {column.key !== 'review' && (
                              <DropdownMenuItem onClick={() => handleStatusChange(task.id, 'review')}>移至审核中</DropdownMenuItem>
                            )}
                            {column.key !== 'done' && (
                              <DropdownMenuItem onClick={() => handleStatusChange(task.id, 'done')}>标记完成</DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                      {task.description && (
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{task.description}</p>
                      )}
                      <div className="flex items-center justify-between mt-2">
                        <Badge className={`text-xs ${taskPriorityMap[task.priority]?.color || ''}`}>
                          {taskPriorityMap[task.priority]?.label || task.priority}
                        </Badge>
                        {task.assigneeName && (
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <User className="w-3 h-3" />
                            {task.assigneeName}
                          </div>
                        )}
                      </div>
                      {task.dueDate && (
                        <div className={`flex items-center gap-1 text-xs mt-2 ${
                          task.status !== 'done' && new Date(task.dueDate) < new Date() ? 'text-red-500' : 'text-muted-foreground'
                        }`}>
                          <Clock className="w-3 h-3" />
                          {formatDate(task.dueDate)}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── 风险管理组件 ─────────────────────────────────────────────────────────
function RiskManager({ projectId }: { projectId: string }) {
  const { data, loading, refetch } = useApi(() => riskApi.getByProject(projectId), { immediate: true });
  const { data: statsData } = useApi(() => riskApi.getStats(projectId), { immediate: true });
  const risks: ProjectRisk[] = data?.data || [];
  const stats = statsData?.data || { total: 0, highRisk: 0, mediumRisk: 0, lowRisk: 0, identified: 0, mitigating: 0, resolved: 0 };
  const { toast } = useToast();

  return (
    <div className="space-y-4">
      {/* 风险统计 */}
      <div className="grid grid-cols-4 gap-3">
        <Card className="border-red-200 bg-red-50/30">
          <CardContent className="p-3">
            <p className="text-xs text-muted-foreground">高风险</p>
            <p className="text-2xl font-bold text-red-600">{stats.highRisk}</p>
          </CardContent>
        </Card>
        <Card className="border-yellow-200 bg-yellow-50/30">
          <CardContent className="p-3">
            <p className="text-xs text-muted-foreground">中风险</p>
            <p className="text-2xl font-bold text-yellow-600">{stats.mediumRisk}</p>
          </CardContent>
        </Card>
        <Card className="border-green-200 bg-green-50/30">
          <CardContent className="p-3">
            <p className="text-xs text-muted-foreground">低风险</p>
            <p className="text-2xl font-bold text-green-600">{stats.lowRisk}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3">
            <p className="text-xs text-muted-foreground">已解决</p>
            <p className="text-2xl font-bold text-blue-600">{stats.resolved}</p>
          </CardContent>
        </Card>
      </div>

      {/* 风险列表 */}
      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3].map(i => <div key={i} className="h-20 bg-muted rounded animate-pulse" />)}
        </div>
      ) : risks.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          <ShieldAlert className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p>暂无风险记录</p>
        </div>
      ) : (
        <div className="space-y-3">
          {risks.map(risk => (
            <div key={risk.id} className="p-4 rounded-lg border bg-card">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium">{risk.title}</span>
                    <Badge variant="outline">{riskCategoryMap[risk.category] || risk.category}</Badge>
                    {risk.status === 'resolved' && <Badge variant="secondary">已解决</Badge>}
                  </div>
                  <p className="text-sm text-muted-foreground">{risk.description}</p>
                  {risk.mitigationPlan && (
                    <div className="mt-2 p-2 bg-muted/50 rounded text-sm">
                      <span className="text-muted-foreground">缓解措施：</span>
                      {risk.mitigationPlan}
                    </div>
                  )}
                  <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                    <span>概率: <span className={riskLevelMap[risk.probability]?.color.split(' ')[0]}>{riskLevelMap[risk.probability]?.label}</span></span>
                    <span>影响: <span className={riskLevelMap[risk.impact]?.color.split(' ')[0]}>{riskLevelMap[risk.impact]?.label}</span></span>
                    {risk.ownerName && <span>负责人: {risk.ownerName}</span>}
                    <span>识别于: {formatDate(risk.identifiedAt)}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {risk.probability === 'high' && risk.impact === 'high' ? (
                    <Badge className="bg-red-100 text-red-600">高危</Badge>
                  ) : risk.probability === 'high' || risk.impact === 'high' ? (
                    <Badge className="bg-yellow-100 text-yellow-600">中危</Badge>
                  ) : (
                    <Badge className="bg-green-100 text-green-600">低危</Badge>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── 项目日志组件 ─────────────────────────────────────────────────────────
function ProjectTimeline({ projectId }: { projectId: string }) {
  const { data, loading } = useApi(() => projectLogApi.getByProject(projectId, 20), { immediate: true });
  const logs: ProjectLog[] = data?.data || [];

  return (
    <div className="space-y-4">
      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3, 4, 5].map(i => <div key={i} className="h-16 bg-muted rounded animate-pulse" />)}
        </div>
      ) : logs.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          <History className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p>暂无活动记录</p>
        </div>
      ) : (
        <div className="relative pl-6 border-l-2 border-muted space-y-4">
          {logs.map((log) => {
            const logType = logTypeMap[log.type] || logTypeMap.other;
            const Icon = logType.icon;
            return (
              <div key={log.id} className="relative">
                <div className={`absolute -left-[31px] w-5 h-5 rounded-full border-2 border-background ${logType.color.replace('text-', 'bg-').replace('500', '100')}`}>
                  <Icon className={`w-3 h-3 ${logType.color} absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2`} />
                </div>
                <div className="pb-4">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant="outline" className="text-xs">{logType.label}</Badge>
                    <span className="text-xs text-muted-foreground">{new Date(log.createdAt).toLocaleString('zh-CN')}</span>
                  </div>
                  <p className="font-medium text-sm">{log.action}</p>
                  <p className="text-sm text-muted-foreground">{log.description}</p>
                  <p className="text-xs text-muted-foreground mt-1">操作人: {log.actorName}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// 主组件：Projects
// ═══════════════════════════════════════════════════════════════════════════

interface ProjectsProps {
  subView?: string;
}

export function Projects({ subView }: ProjectsProps) {
  const [viewMode, setViewMode] = useState<'list' | 'detail'>('list');
  const [selectedProject, setSelectedProject] = useState<ViewProject | null>(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState<ViewProject | null>(null);
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const { toast } = useToast();

  // 获取项目列表
  const { data, loading, error, refetch } = useApi(
    () => projectApi.getProjects({ search: searchQuery, status: statusFilter !== 'all' ? statusFilter : undefined }),
    { immediate: true, deps: [searchQuery, statusFilter] }
  );

  const projects: ViewProject[] = data?.data || [];

  // 根据子视图渲染不同内容
  if (subView === 'progress') {
    return <ProjectProgressView projects={projects} loading={loading} />;
  }
  
  if (subView === 'cost') {
    return <ProjectCostView projects={projects} loading={loading} />;
  }

  if (subView === 'gantt') {
    return <div className="h-full"><GanttChart /></div>;
  }

  // 过滤项目
  const filteredProjects = projects.filter(project => {
    if (typeFilter !== 'all' && project.type !== typeFilter) return false;
    return true;
  });

  // 选择行处理
  const toggleSelectAll = () => {
    if (selectedRows.size === filteredProjects.length) {
      setSelectedRows(new Set());
    } else {
      setSelectedRows(new Set(filteredProjects.map(p => p.id)));
    }
  };

  const toggleSelectRow = (id: string) => {
    const newSet = new Set(selectedRows);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setSelectedRows(newSet);
  };

  // 导出选中项目
  const handleExportSelected = () => {
    const selected = projects.filter(p => selectedRows.has(p.id));
    const csv = convertToCSV(selected, ['name', 'type', 'status', 'manager', 'location', 'progress', 'budget', 'spent']);
    downloadCSV(csv, `projects_export_${new Date().toISOString().split('T')[0]}.csv`);
    toast({ title: `已导出 ${selected.length} 个项目` });
  };

  // 批量删除
  const handleBatchDelete = async () => {
    if (selectedRows.size === 0) return;
    if (!confirm(`确定要删除选中的 ${selectedRows.size} 个项目吗？此操作不可撤销。`)) return;
    
    try {
      await Promise.all(Array.from(selectedRows).map(id => projectApi.deleteProject(id)));
      toast({ title: `成功删除 ${selectedRows.size} 个项目` });
      setSelectedRows(new Set());
      refetch();
    } catch {
      toast({ title: '批量删除失败', variant: 'destructive' });
    }
  };

  // 查看项目详情
  const handleViewDetail = (project: ViewProject) => {
    setSelectedProject(project);
    setDetailDialogOpen(true);
  };

  // 删除项目
  const handleDelete = (project: ViewProject) => {
    setProjectToDelete(project);
    setDeleteDialogOpen(true);
  };

  // 创建成功后刷新
  const handleCreateSuccess = () => {
    setCreateDialogOpen(false);
    refetch();
  };

  // 删除成功后刷新
  const handleDeleteSuccess = () => {
    setDeleteDialogOpen(false);
    setProjectToDelete(null);
    refetch();
  };

  return (
    <div className="p-6 space-y-6">
      {/* 页面标题和操作栏 */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">项目管理</h2>
          <p className="text-muted-foreground">管理所有工程项目，跟踪进度和成本</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={refetch} disabled={loading}>
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            刷新
          </Button>
          <Button size="sm" onClick={() => setCreateDialogOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            新建项目
          </Button>
        </div>
      </div>

      {/* 批量操作工具栏 */}
      {selectedRows.size > 0 && (
        <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg border">
          <span className="text-sm font-medium">已选择 {selectedRows.size} 项</span>
          <Separator orientation="vertical" className="h-4 mx-2" />
          <Button variant="outline" size="sm" onClick={handleExportSelected}>
            <Download className="w-4 h-4 mr-1" />导出
          </Button>
          <Button variant="destructive" size="sm" onClick={handleBatchDelete}>
            <Trash2 className="w-4 h-4 mr-1" />删除
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setSelectedRows(new Set())}>
            取消选择
          </Button>
        </div>
      )}

      {/* 过滤和搜索 */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="搜索项目名称、负责人、位置..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex gap-2">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[140px]">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="状态筛选" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="planning">规划中</SelectItem>
              <SelectItem value="in_progress">进行中</SelectItem>
              <SelectItem value="completed">已完成</SelectItem>
              <SelectItem value="delayed">延期</SelectItem>
            </SelectContent>
          </Select>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="类型筛选" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部类型</SelectItem>
              <SelectItem value="residential">住宅建筑</SelectItem>
              <SelectItem value="commercial">商业建筑</SelectItem>
              <SelectItem value="infrastructure">基础设施</SelectItem>
              <SelectItem value="industrial">工业建筑</SelectItem>
              <SelectItem value="renovation">装修改造</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">总项目数</p>
            <p className="text-2xl font-bold">{projects.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">进行中</p>
            <p className="text-2xl font-bold text-blue-600">
              {projects.filter(p => p.status === 'in_progress').length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">已完成</p>
            <p className="text-2xl font-bold text-green-600">
              {projects.filter(p => p.status === 'completed').length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">延期</p>
            <p className="text-2xl font-bold text-red-600">
              {projects.filter(p => p.status === 'delayed').length}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* 项目列表 */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Building2 className="w-5 h-5" />
            项目列表
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-2">
              {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="h-16 bg-muted rounded animate-pulse" />
              ))}
            </div>
          ) : error ? (
            <div className="text-center py-8 text-red-500">
              <AlertTriangle className="w-12 h-12 mx-auto mb-2" />
              <p>加载失败，请稍后重试</p>
              <Button variant="outline" size="sm" onClick={refetch} className="mt-4">
                重新加载
              </Button>
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Building2 className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>暂无项目数据</p>
              <Button variant="outline" size="sm" onClick={() => setCreateDialogOpen(true)} className="mt-4">
                <Plus className="w-4 h-4 mr-1" />创建第一个项目
              </Button>
            </div>
          ) : (
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-10">
                      <Checkbox
                        checked={selectedRows.size === filteredProjects.length && filteredProjects.length > 0}
                        onCheckedChange={toggleSelectAll}
                      />
                    </TableHead>
                    <TableHead>项目名称</TableHead>
                    <TableHead>类型</TableHead>
                    <TableHead>状态</TableHead>
                    <TableHead>进度</TableHead>
                    <TableHead>负责人</TableHead>
                    <TableHead>预算</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProjects.map((project) => (
                    <TableRow key={project.id} className="cursor-pointer hover:bg-muted/50" onClick={() => handleViewDetail(project)}>
                      <TableCell onClick={(e) => e.stopPropagation()}>
                        <Checkbox
                          checked={selectedRows.has(project.id)}
                          onCheckedChange={() => toggleSelectRow(project.id)}
                        />
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">{project.name}</div>
                        <div className="text-xs text-muted-foreground">{project.location}</div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{projectTypeMap[project.type] || project.type}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={projectStatusMap[project.status]?.color || ''}>
                          {projectStatusMap[project.status]?.label || project.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Progress value={project.progress} className="w-16 h-2" />
                          <span className="text-xs">{project.progress}%</span>
                        </div>
                      </TableCell>
                      <TableCell>{project.manager}</TableCell>
                      <TableCell>¥{(project.budget / 10000).toFixed(0)}万</TableCell>
                      <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleViewDetail(project)}>
                              <Eye className="w-4 h-4 mr-2" />查看详情
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => { setSelectedProject(project); setCreateDialogOpen(true); }}>
                              <Edit className="w-4 h-4 mr-2" />编辑
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => handleDelete(project)} className="text-red-600">
                              <Trash2 className="w-4 h-4 mr-2" />删除
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 创建项目弹窗 */}
      <CreateProjectDialog
        open={createDialogOpen}
        onClose={() => { setCreateDialogOpen(false); setSelectedProject(null); }}
        onSuccess={handleCreateSuccess}
        editProject={selectedProject}
      />

      {/* 项目详情弹窗 */}
      <ProjectDetailDialog
        project={selectedProject}
        open={detailDialogOpen}
        onClose={() => { setDetailDialogOpen(false); setSelectedProject(null); }}
        onEdit={() => { setDetailDialogOpen(false); setCreateDialogOpen(true); }}
        onDelete={() => { setDetailDialogOpen(false); handleDelete(selectedProject!); }}
      />

      {/* 删除确认弹窗 */}
      <DeleteConfirmDialog
        project={projectToDelete}
        open={deleteDialogOpen}
        onClose={() => { setDeleteDialogOpen(false); setProjectToDelete(null); }}
        onConfirm={handleDeleteSuccess}
      />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// 项目进度视图
// ═══════════════════════════════════════════════════════════════════════════

function ProjectProgressView({ projects, loading }: { projects: ViewProject[]; loading: boolean }) {
  const inProgressProjects = projects.filter(p => p.status === 'in_progress' || p.status === 'delayed');
  
  const progressData = inProgressProjects.map(p => ({
    name: p.name.slice(0, 10) + (p.name.length > 10 ? '...' : ''),
    progress: p.progress,
    target: 100,
  }));

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">项目进度</h2>
          <p className="text-muted-foreground">跟踪所有项目的施工进度</p>
        </div>
      </div>

      {/* 进度统计 */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">平均进度</p>
            <p className="text-2xl font-bold">
              {projects.length > 0 ? Math.round(projects.reduce((sum, p) => sum + p.progress, 0) / projects.length) : 0}%
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">进行中</p>
            <p className="text-2xl font-bold text-blue-600">
              {projects.filter(p => p.status === 'in_progress').length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">延期项目</p>
            <p className="text-2xl font-bold text-red-600">
              {projects.filter(p => p.status === 'delayed').length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">已完成</p>
            <p className="text-2xl font-bold text-green-600">
              {projects.filter(p => p.status === 'completed').length}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* 进度图表 */}
      <Card>
        <CardHeader>
          <CardTitle>项目进度对比</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="h-80 bg-muted rounded animate-pulse" />
          ) : progressData.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <BarChart3 className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>暂无进行中的项目</p>
            </div>
          ) : (
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={progressData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" domain={[0, 100]} />
                  <YAxis dataKey="name" type="category" width={100} />
                  <Tooltip formatter={(v: number) => `${v}%`} />
                  <Bar dataKey="progress" fill="#3b82f6" name="当前进度" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 项目进度列表 */}
      <Card>
        <CardHeader>
          <CardTitle>项目进度明细</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-2">
              {[1, 2, 3].map(i => <div key={i} className="h-12 bg-muted rounded animate-pulse" />)}
            </div>
          ) : (
            <div className="space-y-4">
              {projects.map(project => (
                <div key={project.id} className="flex items-center gap-4 p-3 rounded-lg border">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium">{project.name}</span>
                      <Badge className={projectStatusMap[project.statusKey]?.color}>
                        {projectStatusMap[project.statusKey]?.label}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <Progress value={project.progress} className="flex-1 h-2" />
                      <span className="text-sm font-medium w-12 text-right">{project.progress}%</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// 项目成本视图
// ═══════════════════════════════════════════════════════════════════════════

function ProjectCostView({ projects, loading }: { projects: ViewProject[]; loading: boolean }) {
  const totalBudget = projects.reduce((sum, p) => sum + p.budget, 0);
  const totalSpent = projects.reduce((sum, p) => sum + p.spent, 0);
  const remainingBudget = totalBudget - totalSpent;

  const costData = projects.map(p => ({
    name: p.name.slice(0, 10) + (p.name.length > 10 ? '...' : ''),
    budget: p.budget / 10000,
    spent: p.spent / 10000,
    remaining: (p.budget - p.spent) / 10000,
  }));

  const pieData = [
    { name: '已支出', value: totalSpent, color: '#3b82f6' },
    { name: '剩余预算', value: remainingBudget, color: '#10b981' },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">成本控制</h2>
          <p className="text-muted-foreground">项目预算与成本分析</p>
        </div>
      </div>

      {/* 成本统计 */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">总预算</p>
            <p className="text-2xl font-bold">{formatCurrency(totalBudget)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">已支出</p>
            <p className="text-2xl font-bold text-blue-600">{formatCurrency(totalSpent)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">剩余预算</p>
            <p className="text-2xl font-bold text-green-600">{formatCurrency(remainingBudget)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">预算执行率</p>
            <p className="text-2xl font-bold">
              {totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0}%
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* 成本对比图表 */}
        <Card>
          <CardHeader>
            <CardTitle>项目成本对比</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="h-64 bg-muted rounded animate-pulse" />
            ) : costData.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <BarChart3 className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>暂无项目数据</p>
              </div>
            ) : (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={costData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip formatter={(v: number) => `¥${v.toFixed(0)}万`} />
                    <Bar dataKey="budget" fill="#94a3b8" name="预算" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="spent" fill="#3b82f6" name="已支出" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        {/* 预算分布饼图 */}
        <Card>
          <CardHeader>
            <CardTitle>预算分布</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="h-64 bg-muted rounded animate-pulse" />
            ) : (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <RePieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v: number) => formatCurrency(v)} />
                  </RePieChart>
                </ResponsiveContainer>
                <div className="flex justify-center gap-4 mt-4">
                  {pieData.map(item => (
                    <div key={item.name} className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="text-sm">{item.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* 成本明细表 */}
      <Card>
        <CardHeader>
          <CardTitle>项目成本明细</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-2">
              {[1, 2, 3].map(i => <div key={i} className="h-12 bg-muted rounded animate-pulse" />)}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>项目名称</TableHead>
                  <TableHead>预算</TableHead>
                  <TableHead>已支出</TableHead>
                  <TableHead>剩余</TableHead>
                  <TableHead>执行率</TableHead>
                  <TableHead>状态</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {projects.map(project => {
                  const executionRate = project.budget > 0 ? (project.spent / project.budget) * 100 : 0;
                  return (
                    <TableRow key={project.id}>
                      <TableCell className="font-medium">{project.name}</TableCell>
                      <TableCell>{formatCurrency(project.budget)}</TableCell>
                      <TableCell>{formatCurrency(project.spent)}</TableCell>
                      <TableCell>{formatCurrency(project.budget - project.spent)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Progress value={executionRate} className="w-20 h-2" />
                          <span className="text-sm">{executionRate.toFixed(1)}%</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={projectStatusMap[project.statusKey]?.color}>
                          {projectStatusMap[project.statusKey]?.label}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
