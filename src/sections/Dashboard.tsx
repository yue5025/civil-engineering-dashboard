import { useState, useEffect, useCallback, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AIAnalyzeButton } from '@/components/ai/AIAnalyzeButton';
import { buildProjectSummaryMessages } from '@/lib/ai';
import { useApi } from '@/hooks/useApi';
import { dashboardApi } from '@/services/api';
import { CHART_TOOLTIP_STYLE } from '@/lib/chart';
import type { DashboardStats, ProgressData, CostData } from '../../shared/types';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Building2,
  Users,
  Truck,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  Activity,
  MapPin,
  HardHat,
  X,
  Info,
  Bell,
  ShieldCheck,
  Loader2,
  RefreshCw,
  Eye,
  Wallet,
  Calendar,
} from 'lucide-react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

// Mock data for charts
const progressData = [
  { month: '1月', planned: 20, actual: 18 },
  { month: '2月', planned: 35, actual: 32 },
  { month: '3月', planned: 50, actual: 48 },
  { month: '4月', planned: 65, actual: 62 },
  { month: '5月', planned: 80, actual: 78 },
  { month: '6月', planned: 100, actual: 85 },
];

const safetyData = [
  { name: '安全', value: 85, color: '#22c55e' },
  { name: '警告', value: 10, color: '#f59e0b' },
  { name: '危险', value: 5, color: '#ef4444' },
];

const equipmentData = [
  { name: '运行中', value: 42, color: '#3b82f6' },
  { name: '待机', value: 15, color: '#22c55e' },
  { name: '维护中', value: 8, color: '#f59e0b' },
  { name: '故障', value: 3, color: '#ef4444' },
];

const recentAlerts = [
  {
    id: 1,
    type: 'warning',
    title: '设备维护提醒',
    message: '塔吊 #2 需要例行维护检查',
    time: '1小时前',
    location: 'A3工地',
  },
  {
    id: 2,
    type: 'danger',
    title: '安全警报',
    message: '检测到未授权人员进入施工区域',
    time: '2小时前',
    location: 'B1工地',
  },
  {
    id: 3,
    type: 'info',
    title: '进度更新',
    message: '地铁3号线项目进度达到75%',
    time: '3小时前',
    location: '地铁3号线',
  },
  {
    id: 4,
    type: 'success',
    title: '质量检查通过',
    message: '混凝土强度检测全部合格',
    time: '5小时前',
    location: 'C2工地',
  },
];

const allAlerts = [
  ...recentAlerts,
  {
    id: 5,
    type: 'warning',
    title: '材料库存不足',
    message: '钢筋库存低于安全库存线',
    time: '6小时前',
    location: 'A1仓库',
  },
  {
    id: 6,
    type: 'info',
    title: '人员调配通知',
    message: '新增20名施工人员已分配至跨江大桥项目',
    time: '8小时前',
    location: '跨江大桥',
  },
  {
    id: 7,
    type: 'success',
    title: '安全检查完成',
    message: '月度安全检查全部通过',
    time: '1天前',
    location: '全部工地',
  },
  {
    id: 8,
    type: 'warning',
    title: '天气预警',
    message: '明日有暴雨预警，请做好防护措施',
    time: '1天前',
    location: '全市范围',
  },
];

const projects = [
  {
    id: 1,
    name: '地铁3号线延长段',
    progress: 78,
    status: '进行中',
    workers: 245,
    deadline: '2026-08-30',
    manager: '张建国',
    budget: '8.5亿',
    location: '市中心区',
  },
  {
    id: 2,
    name: '城市综合体A区',
    progress: 45,
    status: '进行中',
    workers: 189,
    deadline: '2026-12-15',
    manager: '李明华',
    budget: '4.2亿',
    location: '滨江新区',
  },
  {
    id: 3,
    name: '跨江大桥北段',
    progress: 92,
    status: '收尾',
    workers: 67,
    deadline: '2026-05-20',
    manager: '王志强',
    budget: '12亿',
    location: '跨江通道',
  },
  {
    id: 4,
    name: '住宅小区三期',
    progress: 12,
    status: '开工',
    workers: 56,
    deadline: '2027-03-30',
    manager: '陈丽华',
    budget: '2.8亿',
    location: '城东新区',
  },
];

const allProjects = [
  ...projects,
  {
    id: 5,
    name: '工业园区扩建',
    progress: 65,
    status: '进行中',
    workers: 134,
    deadline: '2026-10-30',
    manager: '刘建国',
    budget: '5.6亿',
    location: '工业园区',
  },
  {
    id: 6,
    name: '市政道路改造',
    progress: 30,
    status: '延期',
    workers: 89,
    deadline: '2026-09-30',
    manager: '赵伟',
    budget: '1.5亿',
    location: '主城区',
  },
];

// ─── 全部警报弹窗 ─────────────────────────────────────────────────────────────
function AllAlertsDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const getIcon = (type: string) => {
    switch (type) {
      case 'danger': return <AlertTriangle className="w-4 h-4 text-red-500" />;
      case 'warning': return <Bell className="w-4 h-4 text-yellow-500" />;
      case 'success': return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      default: return <Info className="w-4 h-4 text-blue-500" />;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[80vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Bell className="w-5 h-5" />
            全部警报
          </DialogTitle>
          <DialogDescription>最近的安全和系统通知</DialogDescription>
        </DialogHeader>
        <div className="space-y-3 mt-4 overflow-y-auto max-h-[60vh] pr-2">
          {allAlerts.map((alert) => (
            <div
              key={alert.id}
              className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
            >
              <div className="mt-0.5">{getIcon(alert.type)}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-medium text-sm truncate">{alert.title}</p>
                  <span className="text-xs text-muted-foreground shrink-0">{alert.time}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">{alert.message}</p>
                <div className="flex items-center gap-1 mt-1">
                  <MapPin className="w-3 h-3 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">{alert.location}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="flex justify-end mt-4">
          <Button variant="outline" onClick={onClose}>关闭</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── 项目详情弹窗 ─────────────────────────────────────────────────────────────
function ProjectDetailDialog({
  project,
  open,
  onClose,
}: {
  project: typeof projects[0] | null;
  open: boolean;
  onClose: () => void;
}) {
  if (!project) return null;
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <HardHat className="w-5 h-5 text-blue-500" />
            {project.name}
          </DialogTitle>
          <DialogDescription>项目详细信息</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 mt-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 rounded-lg bg-muted/50">
              <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
                <Activity className="w-4 h-4" />
                项目进度
              </div>
              <p className="text-2xl font-bold">{project.progress}%</p>
              <Progress value={project.progress} className="h-1.5 mt-2" />
            </div>
            <div className="p-3 rounded-lg bg-muted/50">
              <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
                <Users className="w-4 h-4" />
                现场人员
              </div>
              <p className="text-2xl font-bold">{project.workers}人</p>
            </div>
            <div className="p-3 rounded-lg bg-muted/50">
              <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
                <Wallet className="w-4 h-4" />
                项目预算
              </div>
              <p className="text-lg font-semibold">{project.budget}</p>
            </div>
            <div className="p-3 rounded-lg bg-muted/50">
              <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
                <Calendar className="w-4 h-4" />
                截止日期
              </div>
              <p className="text-lg font-semibold">{project.deadline}</p>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="w-4 h-4" />
                项目位置
              </div>
              <span className="font-medium">{project.location}</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
              <div className="flex items-center gap-2 text-muted-foreground">
                <ShieldCheck className="w-4 h-4" />
                项目经理
              </div>
              <span className="font-medium">{project.manager}</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
              <div className="flex items-center gap-2 text-muted-foreground">
                <CheckCircle2 className="w-4 h-4" />
                项目状态
              </div>
              <Badge
                variant={
                  project.status === '进行中'
                    ? 'default'
                    : project.status === '收尾'
                    ? 'secondary'
                    : project.status === '延期'
                    ? 'destructive'
                    : 'outline'
                }
              >
                {project.status}
              </Badge>
            </div>
          </div>
        </div>
        <DialogFooter className="mt-4">
          <Button variant="outline" onClick={onClose}>关闭</Button>
          <Button>
            <Eye className="w-4 h-4 mr-2" />
            查看详情
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── 全部项目弹窗 ─────────────────────────────────────────────────────────────
function AllProjectsDialog({
  open,
  onClose,
  onSelectProject,
}: {
  open: boolean;
  onClose: () => void;
  onSelectProject: (p: typeof projects[0]) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Building2 className="w-5 h-5" />
            全部项目
          </DialogTitle>
          <DialogDescription>所有工程项目概览，点击项目查看详情</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 mt-4 overflow-y-auto max-h-[60vh] pr-2">
          {allProjects.map((project) => (
            <div
              key={project.id}
              className="p-4 rounded-lg bg-muted/50 space-y-3 cursor-pointer hover:bg-muted transition-colors"
              onClick={() => { onSelectProject(project); onClose(); }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <HardHat className="w-4 h-4 text-muted-foreground" />
                  <span className="font-medium">{project.name}</span>
                </div>
                <Badge
                  variant={
                    project.status === '进行中'
                      ? 'default'
                      : project.status === '收尾'
                      ? 'secondary'
                      : project.status === '延期'
                      ? 'destructive'
                      : 'outline'
                  }
                >
                  {project.status}
                </Badge>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-muted-foreground" />
                  <span className="text-muted-foreground">人员:</span>
                  <span>{project.workers}人</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-muted-foreground" />
                  <span className="text-muted-foreground">截止:</span>
                  <span>{project.deadline}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-muted-foreground" />
                  <span className="text-muted-foreground">位置:</span>
                  <span>{project.location}</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-muted-foreground" />
                  <span className="text-muted-foreground">经理:</span>
                  <span>{project.manager}</span>
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span>项目进度</span>
                  <span>{project.progress}%</span>
                </div>
                <Progress value={project.progress} className="h-2" />
              </div>
            </div>
          ))}
        </div>
        <div className="flex justify-end mt-4">
          <Button variant="outline" onClick={onClose}>关闭</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function Dashboard() {
  const [timeRange, setTimeRange] = useState('week');
  const [showAllAlerts, setShowAllAlerts] = useState(false);
  const [showAllProjects, setShowAllProjects] = useState(false);
  const [selectedProject, setSelectedProject] = useState<typeof projects[0] | null>(null);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());
  const [autoRefresh, setAutoRefresh] = useState(true);

  // 从 API 获取数据
  const { data: statsData, loading: statsLoading, error: statsError, refetch: refetchStats } = useApi(
    () => dashboardApi.getStats(),
    { immediate: true }
  );

  const { data: progressTrendData, refetch: refetchProgress } = useApi(
    () => dashboardApi.getProgressTrend(),
    { immediate: true, deps: [timeRange] }
  );

  const { data: equipmentStatusData, refetch: refetchEquipment } = useApi(
    () => dashboardApi.getEquipmentStatus(),
    { immediate: true }
  );

  const { data: alertsData, refetch: refetchAlerts } = useApi(
    () => dashboardApi.getAlerts(),
    { immediate: true }
  );

  // 手动刷新所有数据
  const handleRefresh = useCallback(async () => {
    await Promise.all([
      refetchStats(),
      refetchProgress(),
      refetchEquipment(),
      refetchAlerts(),
    ]);
    setLastRefresh(new Date());
  }, [refetchStats, refetchProgress, refetchEquipment, refetchAlerts]);

  // 自动刷新（每30秒）
  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(() => {
      handleRefresh();
    }, 30000);
    return () => clearInterval(interval);
  }, [autoRefresh, handleRefresh]);

  // 使用 API 数据，或在加载/错误时使用默认值
  const fallbackStats = { activeProjects: 8, activeEmployees: 1284, operationalEquipment: 68, pendingIncidents: 3 };
  const sd = statsData || fallbackStats;

  // 使用 API 数据或默认数据
  const displayProgressData = progressTrendData || progressData;
  const displayEquipmentData = equipmentStatusData || equipmentData;
  const displayAlerts = alertsData || recentAlerts;

  // 稳定的 stats 引用，避免子组件不必要的重渲染
  const stats = useMemo(() => [
    {
      title: '在建项目',
      value: String(sd.activeProjects),
      change: '+2',
      trend: 'up' as const,
      icon: Building2,
      color: 'bg-blue-500',
      onClick: () => setShowAllProjects(true),
    },
    {
      title: '现场人员',
      value: String(sd.activeEmployees),
      change: `+${Math.floor(sd.activeEmployees * 0.05)}`,
      trend: 'up' as const,
      icon: Users,
      color: 'bg-green-500',
      onClick: () => {},
    },
    {
      title: '设备运行',
      value: String(sd.operationalEquipment),
      change: '-3',
      trend: 'down' as const,
      icon: Truck,
      color: 'bg-orange-500',
      onClick: () => {},
    },
    {
      title: '安全事件',
      value: String(sd.pendingIncidents),
      change: '-2',
      trend: 'up' as const,
      icon: AlertTriangle,
      color: 'bg-red-500',
      onClick: () => setShowAllAlerts(true),
    },
  ], [sd.activeProjects, sd.activeEmployees, sd.operationalEquipment, sd.pendingIncidents]);

  if (statsLoading && !statsData) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
        <span className="ml-2 text-muted-foreground">加载中...</span>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-6 animate-fade-in">
      {/* 顶部工具栏 */}
      <div className="flex items-center justify-between">
        {/* API 错误提示 */}
        {statsError && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-yellow-50 dark:bg-yellow-950 border border-yellow-200 dark:border-yellow-800 text-yellow-800 dark:text-yellow-200 text-sm flex-1">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>后端连接失败，当前显示示例数据。错误：{statsError.message}</span>
          </div>
        )}
        {!statsError && <div />}
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">
            上次更新: {lastRefresh.toLocaleTimeString('zh-CN')}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={statsLoading}
            className="gap-1"
          >
            <RefreshCw className={`w-4 h-4 ${statsLoading ? 'animate-spin' : ''}`} />
            刷新
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <Card
            key={stat.title}
            className={`animate-slide-in-up transition-all hover:shadow-md hover:-translate-y-0.5 cursor-pointer ${stat.onClick ? '' : ''}`}
            style={{ animationDelay: `${index * 100}ms` }}
            onClick={stat.onClick}
          >
            <CardContent className="p-4 md:p-6">
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                  <p className="text-2xl md:text-3xl font-bold">{stat.value}</p>
                  <div className="flex items-center gap-1 text-xs">
                    {stat.trend === 'up' ? (
                      <TrendingUp className="w-3 h-3 text-green-500" />
                    ) : (
                      <TrendingDown className="w-3 h-3 text-red-500" />
                    )}
                    <span
                      className={
                        stat.trend === 'up' ? 'text-green-500' : 'text-red-500'
                      }
                    >
                      {stat.change}
                    </span>
                    <span className="text-muted-foreground">较上周</span>
                  </div>
                </div>
                <div className={`${stat.color} p-2 rounded-lg`}>
                  <stat.icon className="w-5 h-5 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Progress Chart */}
        <Card className="lg:col-span-2 animate-slide-in-up" style={{ animationDelay: '200ms' }}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle>项目进度趋势</CardTitle>
              <CardDescription>计划进度 vs 实际进度</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <AIAnalyzeButton
                label="AI 总结"
                description="基于当前项目进度数据，智能生成管理总结和建议"
                buildMessages={() => buildProjectSummaryMessages({ projects, progressData, stats: { total: 12, onsite: 1284, equipment: 68, incidents: 3 } })}
                badgeType="project"
              />
              <Tabs value={timeRange} onValueChange={setTimeRange}>
                <TabsList className="h-8">
                  <TabsTrigger value="week" className="text-xs">周</TabsTrigger>
                  <TabsTrigger value="month" className="text-xs">月</TabsTrigger>
                  <TabsTrigger value="year" className="text-xs">年</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={displayProgressData}>
                  <defs>
                    <linearGradient id="colorPlannedDash" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorActualDash" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22c55e" stopOpacity={0.1} />
                      <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="month" className="text-xs" />
                  <YAxis className="text-xs" />
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                  <Area
                    type="monotone"
                    dataKey="planned"
                    stroke="#3b82f6"
                    fillOpacity={1}
                    fill="url(#colorPlannedDash)"
                    strokeWidth={2}
                    name="计划进度"
                  />
                  <Area
                    type="monotone"
                    dataKey="actual"
                    stroke="#22c55e"
                    fillOpacity={1}
                    fill="url(#colorActualDash)"
                    strokeWidth={2}
                    name="实际进度"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Safety & Equipment Status */}
        <div className="space-y-6">
          <Card className="animate-slide-in-up" style={{ animationDelay: '300ms' }}>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">安全状态分布</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-40">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={safetyData}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={70}
                      dataKey="value"
                    >
                      {safetyData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex justify-center gap-4 mt-2">
                {safetyData.map((item) => (
                  <div key={item.name} className="flex items-center gap-1">
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-xs text-muted-foreground">
                      {item.name} {item.value}%
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="animate-slide-in-up" style={{ animationDelay: '400ms' }}>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">设备状态</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-40">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={equipmentData}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={70}
                      dataKey="value"
                    >
                      {equipmentData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-2">
                {equipmentData.map((item) => (
                  <div key={item.name} className="flex items-center gap-1">
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-xs text-muted-foreground">
                      {item.name} {item.value}台
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Alerts */}
        <Card className="animate-slide-in-up" style={{ animationDelay: '500ms' }}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle>实时警报</CardTitle>
              <CardDescription>最近的安全和系统通知</CardDescription>
            </div>
            <Button variant="ghost" size="sm" className="text-xs" onClick={() => setShowAllAlerts(true)}>
              查看全部
              <ArrowUpRight className="w-3 h-3 ml-1" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                >
                  <div
                    className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                      alert.type === 'danger'
                        ? 'bg-red-500'
                        : alert.type === 'warning'
                        ? 'bg-yellow-500'
                        : alert.type === 'success'
                        ? 'bg-green-500'
                        : 'bg-blue-500'
                    }`}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-medium text-sm truncate">{alert.title}</p>
                      <span className="text-xs text-muted-foreground shrink-0">
                        {alert.time}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {alert.message}
                    </p>
                    <div className="flex items-center gap-1 mt-1">
                      <MapPin className="w-3 h-3 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">
                        {alert.location}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Project List */}
        <Card className="animate-slide-in-up" style={{ animationDelay: '600ms' }}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle>项目概览</CardTitle>
              <CardDescription>进行中的工程项目，点击查看详情</CardDescription>
            </div>
            <Button variant="ghost" size="sm" className="text-xs" onClick={() => setShowAllProjects(true)}>
              查看全部
              <ArrowUpRight className="w-3 h-3 ml-1" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {projects.map((project) => (
                <div
                  key={project.id}
                  className="space-y-2 p-3 -mx-3 rounded-lg hover:bg-muted/50 cursor-pointer transition-colors"
                  onClick={() => setSelectedProject(project)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <HardHat className="w-4 h-4 text-muted-foreground" />
                      <span className="font-medium text-sm">{project.name}</span>
                    </div>
                    <Badge
                      variant={
                        project.status === '进行中'
                          ? 'default'
                          : project.status === '收尾'
                          ? 'secondary'
                          : 'outline'
                      }
                      className="text-xs"
                    >
                      {project.status}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Activity className="w-3 h-3" />
                      <span>进度 {project.progress}%</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      <span>{project.workers}人</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>{project.deadline}</span>
                    </div>
                  </div>
                  <Progress value={project.progress} className="h-1.5" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 弹窗 */}
      <AllAlertsDialog open={showAllAlerts} onClose={() => setShowAllAlerts(false)} />
      <AllProjectsDialog
        open={showAllProjects}
        onClose={() => setShowAllProjects(false)}
        onSelectProject={setSelectedProject}
      />
      <ProjectDetailDialog
        project={selectedProject}
        open={!!selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  );
}
