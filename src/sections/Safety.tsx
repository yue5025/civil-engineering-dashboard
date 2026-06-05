import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertTriangle,
  ShieldCheck,
  FileBarChart,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  RefreshCw,
  Eye,
  Edit3,
  MapPin,
  User,
  Calendar,
  FileText,
  History,
  Wrench,
  Loader2,
  ArrowRight,
  MoreHorizontal,
  Send,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { safetyApi, workflowApi } from '@/services/api';
import { useMutation } from '@/hooks/useApi';
import { CHART_TOOLTIP_STYLE } from '@/lib/chart';
import type { SafetyHazard, SafetyInspection, Rectification, SafetyStats, RectificationStats, SafetyIncidentRecord } from '../../../shared/types';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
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
import { CheckSquare, X, Download } from 'lucide-react';

const LEVEL_MAP: Record<string, { label: string; variant: 'destructive' | 'default' | 'secondary' }> = {
  high: { label: '高', variant: 'destructive' },
  medium: { label: '中', variant: 'default' },
  low: { label: '低', variant: 'secondary' },
};

const HAZARD_STATUS_MAP: Record<string, { label: string; variant: 'default' | 'secondary' | 'outline' }> = {
  pending: { label: '待整改', variant: 'outline' },
  fixing: { label: '整改中', variant: 'secondary' },
  fixed: { label: '已整改', variant: 'default' },
};

// ─── 隐患详情弹窗 ─────────────────────────────────────────────────────────
interface HazardDetailDialogProps {
  hazard: SafetyHazard;
  open: boolean;
  onClose: () => void;
  onStatusChange: (id: string, status: string) => void;
  onRectify: (hazard: SafetyHazard) => void;
}

function HazardDetailDialog({ hazard, open, onClose, onStatusChange, onRectify }: HazardDetailDialogProps) {
  if (!hazard) return null;

  const lv = LEVEL_MAP[hazard.level] || { label: hazard.level, variant: 'secondary' };
  const st = HAZARD_STATUS_MAP[hazard.status] || { label: hazard.status, variant: 'secondary' };

  // 模拟整改历史
  const rectifyHistory = [
    { date: hazard.date, action: '隐患上报', operator: hazard.reporter, status: 'completed' },
    ...(hazard.status !== 'pending' ? [{ date: '2024-03-16', action: '开始整改', operator: '安全员王工', status: 'completed' }] : []),
    ...(hazard.status === 'fixed' ? [{ date: '2024-03-18', action: '整改完成', operator: '安全员王工', status: 'completed' }] : []),
  ];

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <div className="flex items-start justify-between">
            <div>
              <DialogTitle className="flex items-center gap-2 text-xl">
                <AlertTriangle className="w-6 h-6 text-yellow-500" />
                {hazard.title}
              </DialogTitle>
              <DialogDescription className="mt-1 flex items-center gap-2">
                {hazard.location}
                <Badge variant={lv.variant}>{lv.label}风险</Badge>
                <Badge variant={st.variant}>{st.label}</Badge>
              </DialogDescription>
            </div>
            {hazard.status !== 'fixed' && (
              <Button size="sm" onClick={() => onRectify(hazard)}>
                <Wrench className="w-4 h-4 mr-1" />
                {hazard.status === 'pending' ? '开始整改' : '完成整改'}
              </Button>
            )}
          </div>
        </DialogHeader>

        <Tabs defaultValue="info" className="flex-1 overflow-hidden flex flex-col">
          <TabsList className="grid w-full grid-cols-3 flex-shrink-0">
            <TabsTrigger value="info">基本信息</TabsTrigger>
            <TabsTrigger value="process">整改流程</TabsTrigger>
            <TabsTrigger value="history">处理历史</TabsTrigger>
          </TabsList>

          <div className="flex-1 overflow-y-auto mt-4 pr-2">
            <TabsContent value="info" className="mt-0 space-y-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <FileText className="w-4 h-4 text-blue-500" />
                    隐患描述
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm">{hazard.description || '暂无详细描述'}</p>
                </CardContent>
              </Card>

              <div className="grid grid-cols-2 gap-4">
                <Card>
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-center gap-2 text-sm">
                      <User className="w-4 h-4 text-muted-foreground" />
                      <span className="text-muted-foreground">上报人：</span>
                      <span className="font-medium">{hazard.reporter}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="w-4 h-4 text-muted-foreground" />
                      <span className="text-muted-foreground">上报日期：</span>
                      <span className="font-medium">{hazard.date}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <MapPin className="w-4 h-4 text-muted-foreground" />
                      <span className="text-muted-foreground">具体位置：</span>
                      <span className="font-medium">{hazard.location}</span>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-center gap-2 text-sm">
                      <AlertTriangle className="w-4 h-4 text-muted-foreground" />
                      <span className="text-muted-foreground">风险等级：</span>
                      <Badge variant={lv.variant}>{lv.label}</Badge>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <ShieldCheck className="w-4 h-4 text-muted-foreground" />
                      <span className="text-muted-foreground">当前状态：</span>
                      <Badge variant={st.variant}>{st.label}</Badge>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Clock className="w-4 h-4 text-muted-foreground" />
                      <span className="text-muted-foreground">处理时限：</span>
                      <span className={`font-medium ${hazard.level === 'high' ? 'text-red-600' : hazard.level === 'medium' ? 'text-yellow-600' : ''}`}>
                        {hazard.level === 'high' ? '24小时' : hazard.level === 'medium' ? '72小时' : '7天'}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {hazard.images && hazard.images.length > 0 && (
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm">现场照片</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-4 gap-2">
                      {hazard.images.map((img: string, idx: number) => (
                        <div key={idx} className="aspect-square rounded-lg bg-muted flex items-center justify-center">
                          <span className="text-xs text-muted-foreground">图片 {idx + 1}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="process" className="mt-0 space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">整改流程</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="relative">
                    <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-border" />
                    <div className="space-y-6">
                      {[
                        { step: 1, title: '隐患上报', desc: '发现人上报安全隐患', done: true },
                        { step: 2, title: '风险评估', desc: '安全员评估风险等级', done: hazard.status !== 'pending' },
                        { step: 3, title: '整改实施', desc: '责任部门进行整改', done: hazard.status !== 'pending' },
                        { step: 4, title: '验收确认', desc: '安全员验收整改结果', done: hazard.status === 'fixed' },
                      ].map((item) => (
                        <div key={item.step} className="relative flex items-start gap-4">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium z-10 ${
                            item.done ? 'bg-green-500 text-white' : 'bg-muted text-muted-foreground'
                          }`}>
                            {item.done ? <CheckCircle2 className="w-4 h-4" /> : item.step}
                          </div>
                          <div className="flex-1">
                            <p className={`font-medium ${item.done ? '' : 'text-muted-foreground'}`}>{item.title}</p>
                            <p className="text-sm text-muted-foreground">{item.desc}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {hazard.status !== 'fixed' && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">快速操作</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {hazard.status === 'pending' && (
                      <Button className="w-full" onClick={() => onRectify(hazard)}>
                        <Wrench className="w-4 h-4 mr-2" />
                        开始整改
                      </Button>
                    )}
                    {hazard.status === 'fixing' && (
                      <Button className="w-full" onClick={() => onRectify(hazard)}>
                        <CheckCircle2 className="w-4 h-4 mr-2" />
                        完成整改
                      </Button>
                    )}
                    <div className="grid grid-cols-3 gap-2">
                      <Button variant="outline" size="sm" onClick={() => onStatusChange(hazard.id, 'pending')}>
                        标记待整改
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => onStatusChange(hazard.id, 'fixing')}>
                        标记整改中
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => onStatusChange(hazard.id, 'fixed')}>
                        标记已整改
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="history" className="mt-0 space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm flex items-center gap-2">
                    <History className="w-4 h-4 text-blue-500" />
                    处理历史
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {rectifyHistory.map((record, idx) => (
                      <div key={idx} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                        <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs shrink-0">
                          {record.operator.charAt(0)}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <p className="font-medium text-sm">{record.action}</p>
                            <span className="text-xs text-muted-foreground">{record.date}</span>
                          </div>
                          <p className="text-xs text-muted-foreground">操作人: {record.operator}</p>
                        </div>
                        <Badge variant="outline" className="shrink-0">
                          <CheckCircle2 className="w-3 h-3 mr-1" />
                          完成
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </div>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

// ─── 整改处理弹窗 ─────────────────────────────────────────────────────────
interface RectifyDialogProps {
  hazard: SafetyHazard;
  open: boolean;
  onClose: () => void;
  onSubmit: () => void;
}

function RectifyDialog({ hazard, open, onClose, onSubmit }: RectifyDialogProps) {
  const [form, setForm] = useState({
    action: '',
    responsible: '',
    cost: '',
    description: '',
  });

  useEffect(() => {
    if (open) {
      setForm({ action: '', responsible: '', cost: '', description: '' });
    }
  }, [open]);

  const isComplete = hazard?.status === 'fixing';

  const { mutate, loading } = useMutation(async (data: Record<string, unknown>) => {
    // 模拟 API 调用
    await new Promise(r => setTimeout(r, 800));
    return { success: true };
  });

  const handleSubmit = async () => {
    if (!form.responsible || !form.description) return;
    try {
      await mutate({
        hazardId: hazard?.id,
        ...form,
        type: isComplete ? 'complete' : 'start',
      });
      onSubmit();
      onClose();
    } catch { /* error handled by hook */ }
  };

  if (!hazard) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Wrench className="w-5 h-5 text-blue-500" />
            {isComplete ? '完成整改' : '开始整改'}
          </DialogTitle>
          <DialogDescription>
            {hazard.title}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 mt-2">
          <div className="p-3 rounded-lg bg-muted/50">
            <p className="text-sm text-muted-foreground">隐患信息</p>
            <p className="font-medium">{hazard.title}</p>
            <p className="text-sm text-muted-foreground">位置: {hazard.location}</p>
          </div>

          <div className="space-y-1">
            <Label>整改措施 *</Label>
            <Input 
              placeholder={isComplete ? '描述已完成的整改措施' : '计划采取的整改措施'}
              value={form.action}
              onChange={e => setForm(f => ({...f, action: e.target.value}))}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label>责任人 *</Label>
              <Input 
                placeholder="负责人姓名"
                value={form.responsible}
                onChange={e => setForm(f => ({...f, responsible: e.target.value}))}
              />
            </div>
            <div className="space-y-1">
              <Label>整改费用（元）</Label>
              <Input 
                type="number"
                placeholder="0"
                value={form.cost}
                onChange={e => setForm(f => ({...f, cost: e.target.value}))}
              />
            </div>
          </div>

          <div className="space-y-1">
            <Label>详细说明 *</Label>
            <Textarea 
              placeholder="请详细描述整改情况..."
              value={form.description}
              onChange={e => setForm(f => ({...f, description: e.target.value}))}
              rows={4}
            />
          </div>
        </div>
        <DialogFooter className="mt-4">
          <Button variant="outline" onClick={onClose}>取消</Button>
          <Button onClick={handleSubmit} disabled={loading || !form.responsible || !form.description} className="bg-accent hover:bg-accent/90">
            {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />提交中...</> : <><CheckCircle2 className="w-4 h-4 mr-2" />{isComplete ? '确认完成' : '开始整改'}</>}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── 隐患上报视图 ─────────────────────────────────────────────────────────
function HazardsView() {
  const [hazards, setHazards] = useState<SafetyHazard[]>([]);
  const [stats, setStats] = useState<SafetyStats | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [showReportDialog, setShowReportDialog] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ title: '', level: 'medium', location: '', reporter: '', description: '' });
  const [detailTarget, setDetailTarget] = useState<SafetyHazard | null>(null);
  const [rectifyTarget, setRectifyTarget] = useState<SafetyHazard | null>(null);

  // 批量操作状态
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [batchStatusOpen, setBatchStatusOpen] = useState(false);
  const [batchStatusTarget, setBatchStatusTarget] = useState<string>('');
  const { toast } = useToast();

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [hRes, sRes] = await Promise.all([
        safetyApi.getHazards({ level: levelFilter, status: statusFilter, search: searchQuery }),
        safetyApi.getStats(),
      ]);
      if (hRes.success) setHazards(hRes.data);
      if (sRes.success) setStats(sRes.data);
    } finally {
      setLoading(false);
    }
  }, [levelFilter, statusFilter, searchQuery]);

  useEffect(() => {
    const t = setTimeout(fetchData, 300);
    return () => clearTimeout(t);
  }, [fetchData]);

  const handleReport = async () => {
    if (!form.title || !form.location || !form.reporter) return;
    setSaving(true);
    try {
      const res = await safetyApi.createHazard(form);
      if (res.success) {
        setShowReportDialog(false);
        setForm({ title: '', level: 'medium', location: '', reporter: '', description: '' });
        fetchData();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    await safetyApi.updateHazard(id, { status: newStatus });
    fetchData();
  };

  const handleRectify = (hazard: SafetyHazard) => {
    setRectifyTarget(hazard);
  };

  // 批量操作函数
  const toggleSelectAll = () => {
    if (selectedIds.size === hazards.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(hazards.map((h) => h.id)));
    }
  };

  const toggleSelect = (id: string) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setSelectedIds(newSet);
  };

  const handleBatchStatusChange = async () => {
    if (!batchStatusTarget || selectedIds.size === 0) return;
    try {
      await Promise.all(
        Array.from(selectedIds).map(id => safetyApi.updateHazard(id, { status: batchStatusTarget }))
      );
      toast({ title: '批量修改成功', description: `已将 ${selectedIds.size} 条隐患状态修改为${HAZARD_STATUS_MAP[batchStatusTarget]?.label || batchStatusTarget}` });
      setSelectedIds(new Set());
      fetchData();
    } catch {
      toast({ title: '批量修改失败', variant: 'destructive' });
    }
    setBatchStatusOpen(false);
  };

  const handleExportSelected = () => {
    const selected = hazards.filter((h) => selectedIds.has(h.id));
    const csv = [
      '\ufeff隐患标题,风险等级,位置,上报人,日期,状态,描述',
      ...selected.map((h) => {
        const lv = LEVEL_MAP[h.level]?.label || h.level;
        const st = HAZARD_STATUS_MAP[h.status]?.label || h.status;
        return `"${h.title}","${lv}","${h.location}","${h.reporter}","${h.date}","${st}","${h.description || ''}"`;
      }),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `隐患记录_${new Date().toLocaleDateString()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: '导出成功', description: `已导出 ${selected.length} 条隐患记录` });
    setSelectedIds(new Set());
  };

  const statCards = stats ? [
    { title: '隐患总数', count: stats.totalHazards, icon: AlertTriangle, color: 'bg-yellow-500' },
    { title: '待整改', count: stats.pending, icon: Clock, color: 'bg-orange-500' },
    { title: '已整改', count: stats.fixed, icon: CheckCircle2, color: 'bg-green-500' },
    { title: '安全天数', count: stats.safeDays, icon: ShieldCheck, color: 'bg-blue-500' },
  ] : [];

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {loading && !stats ? Array(4).fill(0).map((_, i) => (
          <Card key={i}><CardContent className="p-4"><Skeleton className="h-16" /></CardContent></Card>
        )) : statCards.map((stat, index) => (
          <Card key={stat.title} className="animate-slide-in-up" style={{ animationDelay: `${index * 100}ms` }}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                  <p className="text-2xl font-bold mt-1">{stat.count}</p>
                </div>
                <div className={`${stat.color} p-2 rounded-lg`}>
                  <stat.icon className="w-5 h-5 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Hazards Table */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-yellow-500" />
              隐患列表
            </CardTitle>
            <div className="flex gap-2 flex-wrap">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input placeholder="搜索隐患..." className="pl-9 w-44" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
              </div>
              <Select value={levelFilter} onValueChange={setLevelFilter}>
                <SelectTrigger className="w-24"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部级别</SelectItem>
                  <SelectItem value="high">高风险</SelectItem>
                  <SelectItem value="medium">中风险</SelectItem>
                  <SelectItem value="low">低风险</SelectItem>
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-24"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部状态</SelectItem>
                  <SelectItem value="pending">待整改</SelectItem>
                  <SelectItem value="fixing">整改中</SelectItem>
                  <SelectItem value="fixed">已整改</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="icon" onClick={fetchData} disabled={loading}>
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </Button>
              <Button size="sm" onClick={() => setShowReportDialog(true)}>
                <Plus className="w-4 h-4 mr-1" />上报隐患
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? <Skeleton className="h-48" /> : (
              <>
                {/* 批量操作工具栏 */}
                {selectedIds.size > 0 && (
                  <div className="flex items-center justify-between p-3 mb-4 bg-accent/10 border border-accent/20 rounded-lg animate-in fade-in slide-in-from-bottom-2">
                    <div className="flex items-center gap-2">
                      <CheckSquare className="w-4 h-4 text-accent" />
                      <span className="text-sm font-medium">已选择 {selectedIds.size} 条隐患</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" onClick={handleExportSelected}>
                        <Download className="w-4 h-4 mr-1" />导出
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="outline" size="sm">批量修改状态</Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                          <DropdownMenuItem onClick={() => { setBatchStatusTarget('pending'); setBatchStatusOpen(true); }}>设为待整改</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => { setBatchStatusTarget('fixing'); setBatchStatusOpen(true); }}>设为整改中</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => { setBatchStatusTarget('fixed'); setBatchStatusOpen(true); }}>设为已整改</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                      <Button variant="ghost" size="sm" onClick={() => setSelectedIds(new Set())}>
                        <X className="w-4 h-4 mr-1" />取消选择
                      </Button>
                    </div>
                  </div>
                )}
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-10">
                        <Checkbox 
                          checked={hazards.length > 0 && selectedIds.size === hazards.length}
                          onCheckedChange={toggleSelectAll}
                        />
                      </TableHead>
                      <TableHead>隐患描述</TableHead>
                      <TableHead>等级</TableHead>
                      <TableHead>位置</TableHead>
                      <TableHead>上报人</TableHead>
                      <TableHead>日期</TableHead>
                      <TableHead>状态</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {hazards.map((hazard) => {
                      const lv = LEVEL_MAP[hazard.level] || { label: hazard.level, variant: 'secondary' as const };
                      const st = HAZARD_STATUS_MAP[hazard.status] || { label: hazard.status, variant: 'secondary' as const };
                      const isSelected = selectedIds.has(hazard.id);
                      return (
                        <TableRow 
                          key={hazard.id} 
                          className={`cursor-pointer hover:bg-muted/50 ${isSelected ? 'bg-accent/5' : ''}`}
                          onClick={() => setDetailTarget(hazard)}
                        >
                          <TableCell onClick={(e) => e.stopPropagation()}>
                            <Checkbox 
                              checked={isSelected}
                              onCheckedChange={() => toggleSelect(hazard.id)}
                            />
                          </TableCell>
                          <TableCell>
                            <div className="font-medium">{hazard.title}</div>
                            {hazard.description && <div className="text-xs text-muted-foreground mt-0.5 max-w-48 truncate">{hazard.description}</div>}
                          </TableCell>
                          <TableCell><Badge variant={lv.variant}>{lv.label}</Badge></TableCell>
                          <TableCell>{hazard.location}</TableCell>
                          <TableCell>{hazard.reporter}</TableCell>
                          <TableCell>{hazard.date}</TableCell>
                          <TableCell onClick={(e) => e.stopPropagation()}>
                            <Select value={hazard.status} onValueChange={(v) => handleUpdateStatus(hazard.id, v)}>
                              <SelectTrigger className="h-7 w-24 text-xs">
                                <Badge variant={st.variant} className="text-xs">{st.label}</Badge>
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="pending">待整改</SelectItem>
                                <SelectItem value="fixing">整改中</SelectItem>
                                <SelectItem value="fixed">已整改</SelectItem>
                              </SelectContent>
                            </Select>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                    {hazards.length === 0 && (
                      <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground py-8">暂无隐患记录</TableCell></TableRow>
                    )}
                  </TableBody>
                </Table>
              </>
            )}
          </CardContent>
        </Card>

        {/* Hazard Level Chart */}
        <Card>
          <CardHeader><CardTitle>隐患等级分布</CardTitle></CardHeader>
          <CardContent>
            {stats ? (
              <>
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={stats.levelDistribution} cx="50%" cy="50%" innerRadius={40} outerRadius={60} paddingAngle={5} dataKey="value">
                        {stats.levelDistribution.map((entry, index: number) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-2 mt-4">
                  {stats.levelDistribution.map((item) => (
                    <div key={item.name} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                        <span className="text-sm">{item.name}</span>
                      </div>
                      <span className="text-sm font-medium">{item.value}%</span>
                    </div>
                  ))}
                </div>
              </>
            ) : <Skeleton className="h-64" />}
          </CardContent>
        </Card>
      </div>

      {/* Report Hazard Dialog */}
      <Dialog open={showReportDialog} onOpenChange={setShowReportDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-yellow-500" />上报安全隐患
            </DialogTitle>
            <DialogDescription>请详细描述发现的安全隐患，以便快速处理</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1">
              <Label>隐患标题 *</Label>
              <Input placeholder="简要描述隐患" value={form.title} onChange={(e) => setForm(f => ({ ...f, title: e.target.value }))} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>风险等级 *</Label>
                <Select value={form.level} onValueChange={(v) => setForm(f => ({ ...f, level: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="high">高风险</SelectItem>
                    <SelectItem value="medium">中风险</SelectItem>
                    <SelectItem value="low">低风险</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>上报人 *</Label>
                <Input placeholder="请输入姓名" value={form.reporter} onChange={(e) => setForm(f => ({ ...f, reporter: e.target.value }))} />
              </div>
            </div>
            <div className="space-y-1">
              <Label>发现位置 *</Label>
              <Input placeholder="请输入工地位置" value={form.location} onChange={(e) => setForm(f => ({ ...f, location: e.target.value }))} />
            </div>
            <div className="space-y-1">
              <Label>详细描述</Label>
              <Textarea placeholder="请详细描述隐患情况..." rows={3} value={form.description} onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowReportDialog(false)}>取消</Button>
            <Button onClick={handleReport} disabled={saving || !form.title || !form.location || !form.reporter}>
              {saving ? '提交中...' : '提交上报'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Hazard Detail Dialog */}
      <HazardDetailDialog 
        hazard={detailTarget} 
        open={!!detailTarget} 
        onClose={() => setDetailTarget(null)}
        onStatusChange={handleUpdateStatus}
        onRectify={handleRectify}
      />

      {/* Rectify Dialog */}
      <RectifyDialog 
        hazard={rectifyTarget} 
        open={!!rectifyTarget} 
        onClose={() => setRectifyTarget(null)}
        onSubmit={fetchData}
      />

      {/* 批量修改状态确认弹窗 */}
      <AlertDialog open={batchStatusOpen} onOpenChange={setBatchStatusOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认批量修改状态</AlertDialogTitle>
            <AlertDialogDescription>
              您确定要将选中的 {selectedIds.size} 条隐患状态修改为「{HAZARD_STATUS_MAP[batchStatusTarget]?.label || batchStatusTarget}」吗？
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setBatchStatusTarget('')}>取消</AlertDialogCancel>
            <AlertDialogAction onClick={handleBatchStatusChange} className="bg-accent hover:bg-accent/90">
              确认修改
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// ─── 安全检查视图 ─────────────────────────────────────────────────────────
function InspectionsView() {
  const [inspections, setInspections] = useState<SafetyInspection[]>([]);
  const [stats, setStats] = useState<SafetyStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [saving, setSaving] = useState(false);
  const [resultFilter, setResultFilter] = useState('all');
  const [form, setForm] = useState({ type: '日常巡检', location: '', inspector: '', result: 'passed', issues: 0, score: 90, items: '', remark: '' });
  const [rectifyInsp, setRectifyInsp] = useState<SafetyInspection | null>(null);
  const [showRectifyDialog, setShowRectifyDialog] = useState(false);
  const [rectifyComment, setRectifyComment] = useState('');
  const [rectifyLoading, setRectifyLoading] = useState(false);
  const { toast } = useToast();

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [iRes, sRes] = await Promise.all([safetyApi.getInspections({ result: resultFilter }), safetyApi.getStats()]);
      if (iRes.success) setInspections(iRes.data);
      if (sRes.success) setStats(sRes.data);
    } finally { setLoading(false); }
  }, [resultFilter]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleCreate = async () => {
    if (!form.location || !form.inspector) return;
    setSaving(true);
    try {
      const res = await safetyApi.createInspection({ ...form, items: form.items ? form.items.split('\n').filter(Boolean) : [] });
      if (res.success) { setShowDialog(false); setForm({ type: '日常巡检', location: '', inspector: '', result: 'passed', issues: 0, score: 90, items: '', remark: '' }); fetchData(); }
    } finally { setSaving(false); }
  };

  const RESULT_MAP: Record<string, { label: string; variant: 'default' | 'destructive' | 'secondary'; color: string }> = {
    passed: { label: '合格', variant: 'default', color: 'text-green-600' },
    failed: { label: '不合格', variant: 'destructive', color: 'text-red-600' },
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {loading && !stats ? Array(4).fill(0).map((_, i) => <Card key={i}><CardContent className="p-6"><Skeleton className="h-16" /></CardContent></Card>) : [
          { label: '本月检查次数', value: stats?.monthlyInspections?.total || 0, icon: ShieldCheck, color: 'bg-blue-500' },
          { label: '合格率', value: `${stats?.monthlyInspections?.passRate || 0}%`, icon: CheckCircle2, color: 'bg-green-500' },
          { label: '不合格次数', value: stats?.monthlyInspections?.failed || 0, icon: AlertTriangle, color: 'bg-red-500' },
          { label: '已整改隐患', value: stats?.fixed || 0, icon: Wrench, color: 'bg-yellow-500' },
        ].map((item, i) => (
          <Card key={i} className="animate-slide-in-up" style={{ animationDelay: `${i * 80}ms` }}>
            <CardContent className="p-4 flex items-center gap-4">
              <div className={`${item.color} p-2.5 rounded-lg`}><item.icon className="w-5 h-5 text-white" /></div>
              <div><p className="text-sm text-muted-foreground">{item.label}</p><p className="text-2xl font-bold">{item.value}</p></div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <CardTitle className="flex items-center gap-2"><ShieldCheck className="w-5 h-5 text-blue-500" />巡检记录</CardTitle>
          <div className="flex gap-2">
            <Select value={resultFilter} onValueChange={setResultFilter}>
              <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部结果</SelectItem>
                <SelectItem value="passed">合格</SelectItem>
                <SelectItem value="failed">不合格</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="icon" onClick={fetchData} disabled={loading}><RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /></Button>
            <Button size="sm" onClick={() => setShowDialog(true)}><Plus className="w-4 h-4 mr-1" />新建巡检</Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? <Skeleton className="h-48" /> : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>检查类型</TableHead><TableHead>检查地点</TableHead><TableHead>检查人员</TableHead>
                  <TableHead>检查日期</TableHead><TableHead>评分</TableHead><TableHead>检查结果</TableHead><TableHead>问题数</TableHead><TableHead>备注</TableHead><TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {inspections.map((insp) => {
                  const r = RESULT_MAP[insp.result] || { label: insp.result, variant: 'secondary' as const, color: '' };
                  return (
                    <TableRow key={insp.id} className="hover:bg-muted/40">
                      <TableCell className="font-medium">{insp.type}</TableCell>
                      <TableCell>{insp.location}</TableCell>
                      <TableCell>{insp.inspector}</TableCell>
                      <TableCell>{insp.date}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className={`font-bold ${insp.score >= 90 ? 'text-green-600' : insp.score >= 70 ? 'text-yellow-600' : 'text-red-600'}`}>{insp.score}</span>
                          <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
                            <div className={`h-full rounded-full ${insp.score >= 90 ? 'bg-green-500' : insp.score >= 70 ? 'bg-yellow-500' : 'bg-red-500'}`} style={{ width: `${insp.score}%` }} />
                          </div>
                        </div>
                      </TableCell>
                      <TableCell><Badge variant={r.variant}>{r.label}</Badge></TableCell>
                      <TableCell>{insp.issues > 0 ? <span className="text-yellow-600 font-medium">{insp.issues}</span> : <span className="text-green-600">0</span>}</TableCell>
                      <TableCell className="text-muted-foreground text-xs max-w-32 truncate">{insp.remark || '-'}</TableCell>
                      <TableCell className="text-right">
                        {insp.result === 'failed' && insp.issues > 0 && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setRectifyInsp(insp);
                              setRectifyComment('');
                              setShowRectifyDialog(true);
                            }}
                          >
                            <Wrench className="w-3.5 h-3.5 mr-1" />
                            发起整改
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
                {inspections.length === 0 && <TableRow><TableCell colSpan={9} className="text-center py-8 text-muted-foreground">暂无巡检记录</TableCell></TableRow>}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* 新建巡检弹窗 */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><ShieldCheck className="w-5 h-5 text-blue-500" />新建巡检记录</DialogTitle>
            <DialogDescription>记录本次安全巡检的详细情况</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>检查类型 *</Label>
                <Select value={form.type} onValueChange={v => setForm(f => ({...f, type: v}))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="日常巡检">日常巡检</SelectItem>
                    <SelectItem value="周检">周检</SelectItem>
                    <SelectItem value="月检">月检</SelectItem>
                    <SelectItem value="专项检查">专项检查</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>检查结果 *</Label>
                <Select value={form.result} onValueChange={v => setForm(f => ({...f, result: v}))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="passed">合格</SelectItem>
                    <SelectItem value="failed">不合格</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>检查地点 *</Label>
                <Input placeholder="工地位置" value={form.location} onChange={e => setForm(f => ({...f, location: e.target.value}))} />
              </div>
              <div className="space-y-1">
                <Label>检查人员 *</Label>
                <Input placeholder="安全员姓名" value={form.inspector} onChange={e => setForm(f => ({...f, inspector: e.target.value}))} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>评分（0-100）</Label>
                <Input type="number" min={0} max={100} value={form.score} onChange={e => setForm(f => ({...f, score: Number(e.target.value)}))} />
              </div>
              <div className="space-y-1">
                <Label>发现问题数</Label>
                <Input type="number" min={0} value={form.issues} onChange={e => setForm(f => ({...f, issues: Number(e.target.value)}))} />
              </div>
            </div>
            <div className="space-y-1">
              <Label>问题清单（每行一条）</Label>
              <Textarea placeholder="消防器材过期&#10;电箱未锁" rows={3} value={form.items} onChange={e => setForm(f => ({...f, items: e.target.value}))} />
            </div>
            <div className="space-y-1">
              <Label>备注</Label>
              <Input placeholder="补充说明" value={form.remark} onChange={e => setForm(f => ({...f, remark: e.target.value}))} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)}>取消</Button>
            <Button onClick={handleCreate} disabled={saving || !form.location || !form.inspector}>
              {saving ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />提交中...</> : '提交记录'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 发起整改流程弹窗 */}
      <Dialog open={showRectifyDialog} onOpenChange={setShowRectifyDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Wrench className="w-5 h-5 text-orange-500" />
              发起隐患整改流程
            </DialogTitle>
            <DialogDescription>
              对巡检发现的隐患发起整改流程，提交后将由相关负责人进行整改。
            </DialogDescription>
          </DialogHeader>
          {rectifyInsp && (
            <div className="space-y-4 py-2">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">检查地点</p>
                  <p className="font-medium">{rectifyInsp.location}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">检查人员</p>
                  <p className="font-medium">{rectifyInsp.inspector}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">检查日期</p>
                  <p className="font-medium">{rectifyInsp.date}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">问题数</p>
                  <p className="font-medium text-red-600">{rectifyInsp.issues} 个</p>
                </div>
              </div>
              <div className="space-y-2">
                <Label>整改说明</Label>
                <Textarea
                  value={rectifyComment}
                  onChange={e => setRectifyComment(e.target.value)}
                  placeholder="请描述整改要求和注意事项（可选）"
                  rows={3}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRectifyDialog(false)}>取消</Button>
            <Button
              onClick={async () => {
                if (!rectifyInsp) return;
                setRectifyLoading(true);
                try {
                  const res = await workflowApi.startWorkflow({
                    definitionKey: 'hazard_rectification',
                    businessKey: rectifyInsp.id,
                    businessType: 'inspection',
                    businessName: `${rectifyInsp.location} - 安全隐患整改`,
                    startedBy: 'admin',
                    variables: {
                      comment: rectifyComment,
                      issues: rectifyInsp.issues,
                      location: rectifyInsp.location,
                    },
                  });
                  if (res.success) {
                    toast({
                      title: '整改流程已发起',
                      description: `${rectifyInsp.location} 的隐患整改流程已提交`,
                    });
                    setShowRectifyDialog(false);
                  }
                } catch {
                  toast({
                    title: '发起失败',
                    description: '发起整改流程失败，请稍后重试',
                    variant: 'destructive',
                  });
                } finally {
                  setRectifyLoading(false);
                }
              }}
              disabled={rectifyLoading}
            >
              {rectifyLoading && <Loader2 className="w-4 h-4 mr-1 animate-spin" />}
              <Send className="w-4 h-4 mr-1" />
              提交整改
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ─── 整改追踪视图 ─────────────────────────────────────────────────────────
const RECT_STATUS_MAP: Record<string, { label: string; color: string; bg: string }> = {
  pending: { label: '待处理', color: 'text-gray-600', bg: 'bg-gray-100 dark:bg-gray-800' },
  in_progress: { label: '整改中', color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-950/30' },
  completed: { label: '已完成', color: 'text-green-600', bg: 'bg-green-50 dark:bg-green-950/30' },
};
const PRIORITY_MAP: Record<string, { label: string; color: string }> = {
  high: { label: '高优先', color: 'text-red-500' },
  medium: { label: '中优先', color: 'text-yellow-500' },
  low: { label: '低优先', color: 'text-green-500' },
};

function RectificationsView() {
  const [rects, setRects] = useState<Rectification[]>([]);
  const [rectStats, setRectStats] = useState<RectificationStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [showCreate, setShowCreate] = useState(false);
  const [selectedRect, setSelectedRect] = useState<Rectification | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ hazardTitle: '', location: '', assignee: '', deadline: '', priority: 'medium', description: '' });
  const [commentText, setCommentText] = useState('');
  const [progressValue, setProgressValue] = useState(0);
  const { toast } = useToast();

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [rRes, sRes] = await Promise.all([
        safetyApi.getRectifications({ status: statusFilter }),
        safetyApi.getRectificationStats(),
      ]);
      if (rRes.success) setRects(rRes.data);
      if (sRes.success) setRectStats(sRes.data);
    } finally { setLoading(false); }
  }, [statusFilter]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleCreate = async () => {
    if (!form.hazardTitle || !form.assignee || !form.deadline) return;
    setSaving(true);
    try {
      const res = await safetyApi.createRectification(form);
      if (res.success) {
        setShowCreate(false);
        setForm({ hazardTitle: '', location: '', assignee: '', deadline: '', priority: 'medium', description: '' });
        fetchData();
        toast({ title: '整改任务已创建' });
      }
    } finally { setSaving(false); }
  };

  const handleUpdateStatus = async (id: string, status: string) => {
    await safetyApi.updateRectification(id, { status, progress: status === 'completed' ? 100 : status === 'in_progress' ? 50 : 0 });
    fetchData();
    setSelectedRect(null);
    toast({ title: `状态已更新为「${RECT_STATUS_MAP[status]?.label}」` });
  };

  const handleAddComment = async () => {
    if (!selectedRect || !commentText.trim()) return;
    await safetyApi.updateRectification(selectedRect.id, { comment: { user: '当前用户', text: commentText } });
    setCommentText('');
    fetchData();
  };

  const handleUpdateProgress = async (id: string, progress: number) => {
    await safetyApi.updateRectification(id, { progress });
    fetchData();
  };

  const isOverdue = (rect: Rectification) => rect.status !== 'completed' && new Date(rect.deadline) < new Date();

  const statCards = rectStats ? [
    { label: '整改任务总数', value: rectStats.total, icon: FileText, color: 'bg-blue-500' },
    { label: '进行中', value: rectStats.inProgress, icon: Wrench, color: 'bg-yellow-500' },
    { label: '已完成', value: rectStats.completed, icon: CheckCircle2, color: 'bg-green-500' },
    { label: '已逾期', value: rectStats.overdue, icon: AlertTriangle, color: 'bg-red-500' },
  ] : [];

  return (
    <div className="space-y-6">
      {/* 统计卡片 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {loading && !rectStats ? Array(4).fill(0).map((_, i) => (
          <Card key={i}><CardContent className="p-4"><Skeleton className="h-16" /></CardContent></Card>
        )) : statCards.map((s, i) => (
          <Card key={s.label} className="animate-slide-in-up" style={{ animationDelay: `${i * 80}ms` }}>
            <CardContent className="p-4 flex items-center gap-4">
              <div className={`${s.color} p-2.5 rounded-lg`}><s.icon className="w-5 h-5 text-white" /></div>
              <div>
                <p className="text-sm text-muted-foreground">{s.label}</p>
                <p className="text-2xl font-bold">{s.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 整改任务列表 */}
      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-2"><Wrench className="w-5 h-5 text-blue-500" />整改追踪</CardTitle>
            <CardDescription>跟踪安全隐患整改进度与责任落实</CardDescription>
          </div>
          <div className="flex gap-2">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部状态</SelectItem>
                <SelectItem value="pending">待处理</SelectItem>
                <SelectItem value="in_progress">整改中</SelectItem>
                <SelectItem value="completed">已完成</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="icon" onClick={fetchData} disabled={loading}><RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /></Button>
            <Button size="sm" onClick={() => setShowCreate(true)}><Plus className="w-4 h-4 mr-1" />新建任务</Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? <div className="space-y-3">{Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-20" />)}</div> : (
            <div className="space-y-3">
              {rects.map((rect) => {
                const st = RECT_STATUS_MAP[rect.status] || RECT_STATUS_MAP.pending;
                const pr = PRIORITY_MAP[rect.priority] || PRIORITY_MAP.medium;
                const overdue = isOverdue(rect);
                return (
                  <div
                    key={rect.id}
                    className={`p-4 rounded-xl border cursor-pointer hover:shadow-sm transition-all ${st.bg} ${overdue ? 'border-red-200 dark:border-red-800' : 'border-border'}`}
                    onClick={() => { setSelectedRect(rect); setProgressValue(rect.progress || 0); }}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-sm">{rect.hazardTitle}</span>
                          <span className={`text-xs font-medium ${pr.color}`}>{pr.label}</span>
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${st.color} ${st.bg}`}>{st.label}</span>
                          {overdue && <span className="text-xs px-2 py-0.5 rounded-full font-medium text-red-600 bg-red-100 dark:bg-red-900/30">已逾期</span>}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">{rect.description || '暂无描述'}</p>
                        <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground flex-wrap">
                          <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{rect.location || '未指定'}</span>
                          <span className="flex items-center gap-1"><User className="w-3 h-3" />责任人：{rect.assignee}</span>
                          <span className={`flex items-center gap-1 ${overdue ? 'text-red-500' : ''}`}><Calendar className="w-3 h-3" />截止：{rect.deadline}</span>
                          <span className="flex items-center gap-1"><FileText className="w-3 h-3" />{rect.comments?.length || 0} 条备注</span>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2 flex-shrink-0">
                        <span className="text-lg font-bold">{rect.progress || 0}%</span>
                        <div className="w-20 h-1.5 bg-muted rounded-full overflow-hidden">
                          <div className={`h-full rounded-full transition-all ${rect.progress >= 100 ? 'bg-green-500' : rect.progress > 0 ? 'bg-blue-500' : 'bg-gray-300'}`} style={{ width: `${rect.progress || 0}%` }} />
                        </div>
                        <ArrowRight className="w-4 h-4 text-muted-foreground" />
                      </div>
                    </div>
                  </div>
                );
              })}
              {rects.length === 0 && (
                <div className="py-12 text-center text-muted-foreground">
                  <CheckCircle2 className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p>暂无整改任务</p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 整改任务详情弹窗 */}
      <Dialog open={!!selectedRect} onOpenChange={() => setSelectedRect(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Wrench className="w-5 h-5 text-blue-500" />
              {selectedRect?.hazardTitle}
            </DialogTitle>
            <DialogDescription>整改任务详情 · 责任人：{selectedRect?.assignee} · 截止：{selectedRect?.deadline}</DialogDescription>
          </DialogHeader>
          {selectedRect && (
            <div className="flex-1 overflow-y-auto space-y-4 py-2">
              {/* 进度调整 */}
              <Card>
                <CardHeader className="pb-3"><CardTitle className="text-sm">整改进度</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Progress value={progressValue} className="flex-1 h-3" />
                    <span className="text-sm font-bold w-10 text-right">{progressValue}%</span>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    {[0, 25, 50, 75, 100].map(v => (
                      <Button key={v} variant={progressValue === v ? 'default' : 'outline'} size="sm"
                        onClick={() => { setProgressValue(v); handleUpdateProgress(selectedRect.id, v); }}>
                        {v}%
                      </Button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* 状态快捷操作 */}
              <Card>
                <CardHeader className="pb-3"><CardTitle className="text-sm">更新状态</CardTitle></CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-2">
                    {Object.entries(RECT_STATUS_MAP).map(([key, val]) => (
                      <Button key={key} variant={selectedRect.status === key ? 'default' : 'outline'} size="sm"
                        className={selectedRect.status === key ? '' : `${val.color}`}
                        onClick={() => handleUpdateStatus(selectedRect.id, key)}>
                        {val.label}
                      </Button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* 备注评论 */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2"><History className="w-4 h-4" />备注记录</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {selectedRect.comments?.length > 0 ? (
                    <div className="space-y-2">
                      {selectedRect.comments.map((c, i: number) => (
                        <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                          <div className="w-7 h-7 rounded-full bg-accent/20 flex items-center justify-center text-xs font-medium shrink-0">{c.user?.[0] || '?'}</div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-medium">{c.user}</span>
                              <span className="text-xs text-muted-foreground">{c.time}</span>
                            </div>
                            <p className="text-sm mt-0.5">{c.text}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : <p className="text-sm text-muted-foreground">暂无备注</p>}
                  <div className="flex gap-2">
                    <Input placeholder="添加备注..." value={commentText} onChange={e => setCommentText(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleAddComment()} />
                    <Button size="sm" onClick={handleAddComment} disabled={!commentText.trim()}>添加</Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedRect(null)}>关闭</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 新建整改任务弹窗 */}
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Plus className="w-5 h-5 text-blue-500" />新建整改任务</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1">
              <Label>隐患名称 *</Label>
              <Input placeholder="关联的安全隐患名称" value={form.hazardTitle} onChange={e => setForm(f => ({...f, hazardTitle: e.target.value}))} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>责任人 *</Label>
                <Input placeholder="整改负责人" value={form.assignee} onChange={e => setForm(f => ({...f, assignee: e.target.value}))} />
              </div>
              <div className="space-y-1">
                <Label>截止日期 *</Label>
                <Input type="date" value={form.deadline} onChange={e => setForm(f => ({...f, deadline: e.target.value}))} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>整改地点</Label>
                <Input placeholder="工地位置" value={form.location} onChange={e => setForm(f => ({...f, location: e.target.value}))} />
              </div>
              <div className="space-y-1">
                <Label>优先级</Label>
                <Select value={form.priority} onValueChange={v => setForm(f => ({...f, priority: v}))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="high">高优先</SelectItem>
                    <SelectItem value="medium">中优先</SelectItem>
                    <SelectItem value="low">低优先</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1">
              <Label>整改描述</Label>
              <Textarea placeholder="描述整改方案..." rows={3} value={form.description} onChange={e => setForm(f => ({...f, description: e.target.value}))} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreate(false)}>取消</Button>
            <Button onClick={handleCreate} disabled={saving || !form.hazardTitle || !form.assignee || !form.deadline}>
              {saving ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />创建中...</> : '创建任务'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ─── 事故记录视图 ─────────────────────────────────────────────────────────
function IncidentsView() {
  const [incidents, setIncidents] = useState<SafetyIncidentRecord[]>([]);
  const [stats, setStats] = useState<SafetyStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([safetyApi.getIncidents(), safetyApi.getStats()])
      .then(([iRes, sRes]) => {
        if (iRes.success) setIncidents(iRes.data);
        if (sRes.success) setStats(sRes.data);
      })
      .finally(() => setLoading(false));
  }, []);

  const TYPE_MAP: Record<string, 'destructive' | 'secondary' | 'default'> = {
    '轻微伤': 'secondary', '设备损坏': 'default',
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: '本年度事故', value: incidents.length },
          { label: '轻伤事故', value: incidents.filter(i => i.type === '轻微伤').length, color: 'text-yellow-600' },
          { label: '设备事故', value: incidents.filter(i => i.type === '设备损坏').length, color: 'text-orange-600' },
          { label: '安全天数', value: stats?.safeDays || 156, color: 'text-green-600' },
        ].map((item, i) => (
          <Card key={i}><CardContent className="p-6">
            <p className="text-sm text-muted-foreground">{item.label}</p>
            <p className={`text-3xl font-bold mt-1 ${item.color || ''}`}>{item.value}</p>
          </CardContent></Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {stats && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><FileBarChart className="w-5 h-5 text-blue-500" />月度安全趋势</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={stats.monthlyTrend}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="month" /><YAxis />
                    <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                    <Line type="monotone" dataKey="hazards" stroke="#f59e0b" name="隐患数" strokeWidth={2} />
                    <Line type="monotone" dataKey="incidents" stroke="#ef4444" name="事故数" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader><CardTitle>事故记录</CardTitle></CardHeader>
          <CardContent>
            {loading ? <Skeleton className="h-48" /> : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>事故类型</TableHead><TableHead>描述</TableHead>
                    <TableHead>地点</TableHead><TableHead>日期</TableHead><TableHead>状态</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {incidents.map((inc) => (
                    <TableRow key={inc.id}>
                      <TableCell><Badge variant={TYPE_MAP[inc.type] || 'secondary'}>{inc.type}</Badge></TableCell>
                      <TableCell>{inc.description}</TableCell>
                      <TableCell>{inc.location}</TableCell>
                      <TableCell>{inc.date}</TableCell>
                      <TableCell><Badge variant="default">{inc.status === 'resolved' ? '已处理' : inc.status}</Badge></TableCell>
                    </TableRow>
                  ))}
                  {incidents.length === 0 && (
                    <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-6">暂无事故记录</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// ─── 主组件 ───────────────────────────────────────────────────────────────
interface SafetyProps {
  subView?: string;
}

export function Safety({ subView = 'hazards' }: SafetyProps) {
  const renderSubView = () => {
    switch (subView) {
      case 'hazards': return <HazardsView />;
      case 'inspections': return <InspectionsView />;
      case 'rectifications': return <RectificationsView />;
      case 'incidents': return <IncidentsView />;
      default: return <HazardsView />;
    }
  };

  return (
    <div className="p-4 md:p-6 animate-fade-in">
      {renderSubView()}
    </div>
  );
}
