import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
import {
  Truck,
  Search,
  RefreshCw,
  MoreHorizontal,
  MapPin,
  Clock,
  Wrench,
  AlertTriangle,
  CheckCircle2,
  Activity,
  Thermometer,
  Gauge,
  ClipboardList,
  CalendarDays,
  History,
  Eye,
  Edit3,
  Trash2,
  Play,
  Square,
  RotateCcw,
  Settings,
  FileText,
  User,
  Zap,
  BarChart3,
  Loader2,
  Power,
  CheckSquare,
  X,
  Download,
} from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { equipmentApi } from '@/services/api';
import { useMutation } from '@/hooks/useApi';
import { CHART_TOOLTIP_STYLE } from '@/lib/chart';
import type { Equipment, MaintenanceRecord, EquipmentUsageRecord, EquipmentStats } from '../../../shared/types';

const STATUS_MAP: Record<string, { label: string; variant: 'default' | 'secondary' | 'outline' | 'destructive' }> = {
  operational: { label: '运行中', variant: 'default' },
  standby: { label: '待机', variant: 'secondary' },
  maintenance: { label: '维护中', variant: 'outline' },
  fault: { label: '故障', variant: 'destructive' },
};

// 模拟设备控制 API
const equipmentControlApi = {
  start: async (id: string) => {
    await new Promise(r => setTimeout(r, 800));
    return { success: true, message: '设备已启动' };
  },
  stop: async (id: string) => {
    await new Promise(r => setTimeout(r, 800));
    return { success: true, message: '设备已停止' };
  },
  reset: async (id: string) => {
    await new Promise(r => setTimeout(r, 1000));
    return { success: true, message: '设备已重置' };
  },
  updateSettings: async (id: string, settings: Record<string, unknown>) => {
    await new Promise(r => setTimeout(r, 600));
    return { success: true, message: '设置已更新' };
  },
};

// ─── 设备详情弹窗 ─────────────────────────────────────────────────────────
interface EquipmentDetailDialogProps {
  equipment: Equipment;
  open: boolean;
  onClose: () => void;
  onControl: (action: string) => void;
  onMaintenance: () => void;
}

function EquipmentDetailDialog({ equipment, open, onClose, onControl, onMaintenance }: EquipmentDetailDialogProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [controlLoading, setControlLoading] = useState<string | null>(null);

  if (!equipment) return null;

  const statusInfo = STATUS_MAP[equipment.status] || { label: equipment.status, variant: 'secondary' };

  const handleControl = async (action: string) => {
    setControlLoading(action);
    await onControl(action);
    setControlLoading(null);
  };

  // 模拟历史数据
  const historyData = [
    { time: '08:00', efficiency: 85, temperature: 65 },
    { time: '10:00', efficiency: 88, temperature: 68 },
    { time: '12:00', efficiency: 82, temperature: 72 },
    { time: '14:00', efficiency: 90, temperature: 70 },
    { time: '16:00', efficiency: 87, temperature: 69 },
    { time: '18:00', efficiency: 85, temperature: 67 },
  ];

  const maintenanceHistory = [
    { date: '2024-03-15', type: '例行保养', technician: '张工', cost: 1200 },
    { date: '2024-02-28', type: '故障维修', technician: '李工', cost: 3500 },
    { date: '2024-01-20', type: '例行保养', technician: '王工', cost: 1000 },
  ];

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <div className="flex items-start justify-between">
            <div>
              <DialogTitle className="flex items-center gap-2 text-xl">
                <Truck className="w-6 h-6 text-blue-500" />
                {equipment.name}
              </DialogTitle>
              <DialogDescription className="mt-1 flex items-center gap-2">
                {equipment.type} · {equipment.model}
                <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
              </DialogDescription>
            </div>
            <div className="flex gap-2">
              {equipment.status === 'standby' && (
                <Button size="sm" onClick={() => handleControl('start')} disabled={!!controlLoading}>
                  {controlLoading === 'start' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 mr-1" />}
                  启动
                </Button>
              )}
              {equipment.status === 'operational' && (
                <Button size="sm" variant="secondary" onClick={() => handleControl('stop')} disabled={!!controlLoading}>
                  {controlLoading === 'stop' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Square className="w-4 h-4 mr-1" />}
                  停止
                </Button>
              )}
              <Button size="sm" variant="outline" onClick={onMaintenance}>
                <Wrench className="w-4 h-4 mr-1" />
                维修申请
              </Button>
            </div>
          </div>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 overflow-hidden flex flex-col">
          <TabsList className="grid w-full grid-cols-4 flex-shrink-0">
            <TabsTrigger value="overview">概览</TabsTrigger>
            <TabsTrigger value="performance">性能</TabsTrigger>
            <TabsTrigger value="maintenance">维护</TabsTrigger>
            <TabsTrigger value="control">控制</TabsTrigger>
          </TabsList>

          <div className="flex-1 overflow-y-auto mt-4 pr-2">
            <TabsContent value="overview" className="mt-0 space-y-4">
              {/* 关键指标 */}
              <div className="grid grid-cols-4 gap-3">
                <Card>
                  <CardContent className="p-4">
                    <p className="text-xs text-muted-foreground">运行效率</p>
                    <p className={`text-2xl font-bold ${equipment.efficiency > 80 ? 'text-green-600' : 'text-yellow-600'}`}>
                      {equipment.efficiency}%
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <p className="text-xs text-muted-foreground">当前温度</p>
                    <p className={`text-2xl font-bold ${equipment.temperature > 80 ? 'text-red-600' : equipment.temperature > 70 ? 'text-yellow-600' : 'text-blue-600'}`}>
                      {equipment.temperature}°C
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <p className="text-xs text-muted-foreground">累计运行</p>
                    <p className="text-2xl font-bold">{equipment.runtime}h</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <p className="text-xs text-muted-foreground">今日工时</p>
                    <p className="text-2xl font-bold">{Math.floor(equipment.runtime % 24)}h</p>
                  </CardContent>
                </Card>
              </div>

              {/* 基本信息 */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <FileText className="w-4 h-4 text-blue-500" />
                    基本信息
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-muted-foreground" />
                        <span className="text-muted-foreground">所在位置：</span>
                        <span className="font-medium">{equipment.location}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-muted-foreground" />
                        <span className="text-muted-foreground">操作员：</span>
                        <span className="font-medium">{equipment.operator}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Activity className="w-4 h-4 text-muted-foreground" />
                        <span className="text-muted-foreground">设备型号：</span>
                        <span className="font-medium">{equipment.model}</span>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-muted-foreground" />
                        <span className="text-muted-foreground">上次维护：</span>
                        <span className="font-medium">{equipment.lastMaintenance}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Wrench className="w-4 h-4 text-muted-foreground" />
                        <span className="text-muted-foreground">下次维护：</span>
                        <span className={`font-medium ${equipment.nextMaintenance === '立即维修' ? 'text-red-600' : ''}`}>
                          {equipment.nextMaintenance}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Zap className="w-4 h-4 text-muted-foreground" />
                        <span className="text-muted-foreground">设备类型：</span>
                        <span className="font-medium">{equipment.type}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="performance" className="mt-0 space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-blue-500" />
                    今日运行趋势
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={historyData}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis dataKey="time" />
                        <YAxis yAxisId="left" domain={[0, 100]} />
                        <YAxis yAxisId="right" orientation="right" domain={[0, 100]} />
                        <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                        <Line yAxisId="left" type="monotone" dataKey="efficiency" stroke="#3b82f6" name="效率%" strokeWidth={2} />
                        <Line yAxisId="right" type="monotone" dataKey="temperature" stroke="#f59e0b" name="温度°C" strokeWidth={2} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <div className="grid grid-cols-2 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <p className="text-sm text-muted-foreground mb-2">效率趋势</p>
                    <div className="flex items-center gap-2">
                      <Progress value={equipment.efficiency} className="h-2 flex-1" />
                      <span className="text-sm font-medium">{equipment.efficiency}%</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">较昨日 +2.3%</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <p className="text-sm text-muted-foreground mb-2">温度监控</p>
                    <div className="flex items-center gap-2">
                      <Progress value={equipment.temperature} className="h-2 flex-1" />
                      <span className="text-sm font-medium">{equipment.temperature}°C</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">正常范围</p>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="maintenance" className="mt-0 space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm flex items-center gap-2">
                    <History className="w-4 h-4 text-blue-500" />
                    维护历史
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {maintenanceHistory.map((record, idx) => (
                      <div key={idx} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                        <div>
                          <p className="font-medium text-sm">{record.type}</p>
                          <p className="text-xs text-muted-foreground">{record.date} · {record.technician}</p>
                        </div>
                        <span className="text-sm font-medium">¥{record.cost.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">维护计划</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">下次维护日期</span>
                    <span className="font-medium">{equipment.nextMaintenance}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">维护周期</span>
                    <span className="font-medium">500 小时</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">距离下次维护</span>
                    <span className="font-medium">{Math.max(0, 500 - (equipment.runtime % 500))} 小时</span>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="control" className="mt-0 space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Settings className="w-4 h-4 text-blue-500" />
                    远程控制
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-3 gap-3">
                    <Button 
                      variant={equipment.status === 'operational' ? 'default' : 'outline'} 
                      className="h-20 flex flex-col gap-2"
                      onClick={() => handleControl('start')}
                      disabled={equipment.status === 'operational' || !!controlLoading}
                    >
                      {controlLoading === 'start' ? <Loader2 className="w-6 h-6 animate-spin" /> : <Power className="w-6 h-6" />}
                      <span>启动设备</span>
                    </Button>
                    <Button 
                      variant={equipment.status === 'standby' ? 'secondary' : 'outline'} 
                      className="h-20 flex flex-col gap-2"
                      onClick={() => handleControl('stop')}
                      disabled={equipment.status === 'standby' || !!controlLoading}
                    >
                      {controlLoading === 'stop' ? <Loader2 className="w-6 h-6 animate-spin" /> : <Square className="w-6 h-6" />}
                      <span>停止设备</span>
                    </Button>
                    <Button 
                      variant="outline" 
                      className="h-20 flex flex-col gap-2"
                      onClick={() => handleControl('reset')}
                      disabled={!!controlLoading}
                    >
                      {controlLoading === 'reset' ? <Loader2 className="w-6 h-6 animate-spin" /> : <RotateCcw className="w-6 h-6" />}
                      <span>重置设备</span>
                    </Button>
                  </div>

                  <div className="pt-4 border-t">
                    <p className="text-sm font-medium mb-3">运行参数设置</p>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Label className="text-sm">最大功率限制</Label>
                        <div className="flex items-center gap-2">
                          <Input type="number" defaultValue={100} className="w-20 text-right" />
                          <span className="text-sm text-muted-foreground">%</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <Label className="text-sm">温度告警阈值</Label>
                        <div className="flex items-center gap-2">
                          <Input type="number" defaultValue={85} className="w-20 text-right" />
                          <span className="text-sm text-muted-foreground">°C</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <Label className="text-sm">自动节能模式</Label>
                        <Switch defaultChecked />
                      </div>
                    </div>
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

// ─── 维修申请弹窗 ─────────────────────────────────────────────────────────
interface MaintenanceRequestDialogProps {
  equipment: Equipment;
  open: boolean;
  onClose: () => void;
  onSubmit: () => void;
}

function MaintenanceRequestDialog({ equipment, open, onClose, onSubmit }: MaintenanceRequestDialogProps) {
  const [form, setForm] = useState({
    type: 'routine',
    priority: 'normal',
    description: '',
    expectedDate: '',
  });

  useEffect(() => {
    if (open) {
      setForm({
        type: 'routine',
        priority: equipment?.status === 'fault' ? 'urgent' : 'normal',
        description: '',
        expectedDate: '',
      });
    }
  }, [open, equipment]);

  const { mutate, loading } = useMutation(async (data: Record<string, unknown>) => {
    await new Promise(r => setTimeout(r, 1000));
    return { success: true };
  });

  const handleSubmit = async () => {
    if (!form.description || !form.expectedDate) return;
    try {
      await mutate({
        equipmentId: equipment?.id,
        ...form,
      });
      onSubmit();
      onClose();
    } catch { /* error handled by hook */ }
  };

  if (!equipment) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Wrench className="w-5 h-5 text-blue-500" />
            维修申请
          </DialogTitle>
          <DialogDescription>
            为 {equipment.name} 提交维修申请
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 mt-2">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>维修类型</Label>
              <Select value={form.type} onValueChange={v => setForm(f => ({...f, type: v}))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="routine">例行保养</SelectItem>
                  <SelectItem value="repair">故障维修</SelectItem>
                  <SelectItem value="inspection">定期检查</SelectItem>
                  <SelectItem value="overhaul">大修</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>优先级</Label>
              <Select value={form.priority} onValueChange={v => setForm(f => ({...f, priority: v}))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">低</SelectItem>
                  <SelectItem value="normal">正常</SelectItem>
                  <SelectItem value="urgent">紧急</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>期望完成日期</Label>
            <Input 
              type="date" 
              value={form.expectedDate} 
              onChange={e => setForm(f => ({...f, expectedDate: e.target.value}))}
            />
          </div>
          <div className="space-y-1.5">
            <Label>问题描述 *</Label>
            <Textarea 
              placeholder="请详细描述设备问题或维护需求..."
              value={form.description}
              onChange={e => setForm(f => ({...f, description: e.target.value}))}
              rows={4}
            />
          </div>
          <div className="p-3 rounded-lg bg-muted/50 text-sm">
            <p className="text-muted-foreground">设备信息</p>
            <p className="font-medium">{equipment.name} · {equipment.model}</p>
            <p className="text-muted-foreground">当前状态: {STATUS_MAP[equipment.status]?.label || equipment.status}</p>
          </div>
        </div>
        <DialogFooter className="mt-4">
          <Button variant="outline" onClick={onClose}>取消</Button>
          <Button onClick={handleSubmit} disabled={loading || !form.description || !form.expectedDate} className="bg-accent hover:bg-accent/90">
            {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />提交中...</> : <><CheckCircle2 className="w-4 h-4 mr-2" />提交申请</>}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── 设备状态视图 ─────────────────────────────────────────────────────────
function EquipmentStatusView() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [equipmentList, setEquipmentList] = useState<Equipment[]>([]);
  const [stats, setStats] = useState<EquipmentStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [detailTarget, setDetailTarget] = useState<Equipment | null>(null);
  const [maintenanceTarget, setMaintenanceTarget] = useState<Equipment | null>(null);
  const [controlMessage, setControlMessage] = useState<string | null>(null);
  
  // 批量操作状态
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [batchControlOpen, setBatchControlOpen] = useState(false);
  const [batchControlAction, setBatchControlAction] = useState('');

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [eqRes, statsRes] = await Promise.all([
        equipmentApi.getEquipment({ status: statusFilter, search: searchQuery }),
        equipmentApi.getStats(),
      ]);
      if (eqRes.success) setEquipmentList(eqRes.data);
      if (statsRes.success) setStats(statsRes.data);
    } catch (err) {
      console.error('获取设备数据失败', err);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, searchQuery]);

  useEffect(() => {
    const timer = setTimeout(fetchData, 300);
    return () => clearTimeout(timer);
  }, [fetchData]);

  const handleControl = async (action: string) => {
    if (!detailTarget) return;
    try {
      let result;
      switch (action) {
        case 'start':
          result = await equipmentControlApi.start(detailTarget.id);
          break;
        case 'stop':
          result = await equipmentControlApi.stop(detailTarget.id);
          break;
        case 'reset':
          result = await equipmentControlApi.reset(detailTarget.id);
          break;
        default:
          return;
      }
      setControlMessage(result.message);
      setTimeout(() => setControlMessage(null), 3000);
      // 刷新设备状态
      fetchData();
    } catch (err) {
      console.error('控制失败', err);
    }
  };

  // 全选/取消全选
  const toggleSelectAll = () => {
    if (selectedIds.size === equipmentList.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(equipmentList.map(e => e.id)));
    }
  };

  // 选择/取消选择单个设备
  const toggleSelect = (id: string) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setSelectedIds(newSet);
  };

  // 批量控制
  const handleBatchControl = async () => {
    toast({
      title: '批量控制成功',
      description: `已对 ${selectedIds.size} 台设备执行"${batchControlAction === 'start' ? '启动' : batchControlAction === 'stop' ? '停止' : '重置'}"操作`,
    });
    setSelectedIds(new Set());
    setBatchControlOpen(false);
    setBatchControlAction('');
    fetchData();
  };

  // 批量导出
  const handleExportSelected = () => {
    const selected = equipmentList.filter(e => selectedIds.has(e.id));
    const csvContent = [
      ['设备名称', '设备编号', '类型', '状态', '位置', '运行时长', '负责人'].join(','),
      ...selected.map(e => [
        e.name, e.code, e.type, e.status, e.location, e.runtime, e.manager
      ].join(','))
    ].join('\n');
    
    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `设备导出_${new Date().toLocaleDateString()}.csv`;
    link.click();
    
    toast({
      title: '导出成功',
      description: `已导出 ${selectedIds.size} 台设备到CSV文件`,
    });
  };

  const statCards = stats ? [
    { title: '运行中', count: stats.operational, icon: Activity, color: 'bg-blue-500', trend: '+3' },
    { title: '待机', count: stats.standby, icon: Clock, color: 'bg-green-500', trend: '-2' },
    { title: '维护中', count: stats.maintenance, icon: Wrench, color: 'bg-yellow-500', trend: '+1' },
    { title: '故障', count: stats.fault, icon: AlertTriangle, color: 'bg-red-500', trend: '-1' },
  ] : [];

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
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
                  <p className="text-xs text-muted-foreground mt-1">较昨日 {stat.trend}</p>
                </div>
                <div className={`${stat.color} p-2 rounded-lg`}>
                  <stat.icon className="w-5 h-5 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts */}
      {stats && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Gauge className="w-5 h-5 text-blue-500" />
                设备利用率趋势
              </CardTitle>
              <CardDescription>24小时设备使用率变化</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={stats.utilizationData}>
                    <defs>
                      <linearGradient id="colorUtilization" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1} />
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="time" className="text-xs" />
                    <YAxis className="text-xs" unit="%" />
                    <Tooltip contentStyle={CHART_TOOLTIP_STYLE} formatter={(v) => [`${v}%`, '利用率']} />
                    <Area type="monotone" dataKey="rate" stroke="#3b82f6" fillOpacity={1} fill="url(#colorUtilization)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Truck className="w-5 h-5 text-green-500" />
                设备类型分布
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={stats.typeDistribution} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                      {stats.typeDistribution.map((entry, index: number) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-2">
                {stats.typeDistribution.map((item) => (
                  <div key={item.name} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-sm">{item.name}</span>
                    <span className="text-sm font-medium ml-auto">{item.value}%</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Equipment Table */}
      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-blue-500" />
              设备状态监控
            </CardTitle>
            <CardDescription>实时设备状态监控与管理</CardDescription>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="搜索设备名称或类型..."
                className="pl-9 w-full sm:w-64"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-32">
                <SelectValue placeholder="状态筛选" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部状态</SelectItem>
                <SelectItem value="operational">运行中</SelectItem>
                <SelectItem value="standby">待机</SelectItem>
                <SelectItem value="maintenance">维护中</SelectItem>
                <SelectItem value="fault">故障</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="icon" onClick={fetchData} disabled={loading}>
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            {loading ? (
              <div className="space-y-3">
                {Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}
              </div>
            ) : (
              <Table>
                {/* 批量操作工具栏 */}
                {selectedIds.size > 0 && (
                  <div className="flex items-center justify-between p-3 mb-4 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-lg animate-in fade-in slide-in-from-top-2">
                    <div className="flex items-center gap-2">
                      <CheckSquare className="w-5 h-5 text-blue-600" />
                      <span className="font-medium">已选择 {selectedIds.size} 台设备</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" onClick={handleExportSelected}>
                        <Download className="w-4 h-4 mr-2" />
                        导出
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => { setBatchControlAction('start'); setBatchControlOpen(true); }}>
                        <Play className="w-4 h-4 mr-2" />
                        批量启动
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => { setBatchControlAction('stop'); setBatchControlOpen(true); }}>
                        <Square className="w-4 h-4 mr-2" />
                        批量停止
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => { setBatchControlAction('reset'); setBatchControlOpen(true); }}>
                        <RotateCcw className="w-4 h-4 mr-2" />
                        批量重置
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => setSelectedIds(new Set())}>
                        <X className="w-4 h-4 mr-2" />
                        取消选择
                      </Button>
                    </div>
                  </div>
                )}

                <TableHeader>
                  <TableRow>
                    <TableHead className="w-10">
                      <Checkbox 
                        checked={selectedIds.size === equipmentList.length && equipmentList.length > 0}
                        onCheckedChange={toggleSelectAll}
                      />
                    </TableHead>
                    <TableHead>设备信息</TableHead>
                    <TableHead>位置/操作员</TableHead>
                    <TableHead>运行状态</TableHead>
                    <TableHead>效率/温度</TableHead>
                    <TableHead>维护计划</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {equipmentList.map((eq) => {
                    const statusInfo = STATUS_MAP[eq.status] || { label: eq.status, variant: 'secondary' as const };
                    return (
                      <TableRow 
                        key={eq.id} 
                        className={`cursor-pointer hover:bg-muted/50 ${selectedIds.has(eq.id) ? 'bg-blue-50 dark:bg-blue-950/20' : ''}`}
                      >
                        <TableCell onClick={(e) => e.stopPropagation()}>
                          <Checkbox 
                            checked={selectedIds.has(eq.id)}
                            onCheckedChange={() => toggleSelect(eq.id)}
                          />
                        </TableCell>
                        <TableCell onClick={() => setDetailTarget(eq)}>
                          <div className="space-y-1">
                            <div className="font-medium">{eq.name}</div>
                            <div className="text-xs text-muted-foreground">{eq.type} · {eq.model}</div>
                            <div className="text-xs text-muted-foreground">累计运行: {eq.runtime}小时</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="flex items-center gap-1 text-sm"><MapPin className="w-3 h-3 text-muted-foreground" />{eq.location}</div>
                            <div className="text-xs text-muted-foreground">操作员: {eq.operator}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={statusInfo.variant}>
                            {eq.status === 'operational' && <Activity className="w-3 h-3 mr-1" />}
                            {eq.status === 'fault' && <AlertTriangle className="w-3 h-3 mr-1" />}
                            {eq.status === 'maintenance' && <Wrench className="w-3 h-3 mr-1" />}
                            {eq.status === 'standby' && <Clock className="w-3 h-3 mr-1" />}
                            {statusInfo.label}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <Gauge className="w-4 h-4 text-muted-foreground" />
                              <div className="w-20"><Progress value={eq.efficiency} className="h-1.5" /></div>
                              <span className="text-xs">{eq.efficiency}%</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Thermometer className="w-4 h-4 text-muted-foreground" />
                              <span className={`text-xs ${eq.temperature > 80 ? 'text-red-500' : eq.temperature > 70 ? 'text-yellow-500' : 'text-green-500'}`}>{eq.temperature}°C</span>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1 text-xs">
                            <div className="flex items-center gap-1"><CheckCircle2 className="w-3 h-3 text-green-500" />上次: {eq.lastMaintenance}</div>
                            <div className={`flex items-center gap-1 ${eq.nextMaintenance === '立即维修' ? 'text-red-500' : 'text-muted-foreground'}`}>
                              <Wrench className="w-3 h-3" />下次: {eq.nextMaintenance}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); setDetailTarget(eq); }}>
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); setMaintenanceTarget(eq); }}>
                              <Wrench className="w-4 h-4" />
                            </Button>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                                <Button variant="ghost" size="icon"><MoreHorizontal className="w-4 h-4" /></Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); setDetailTarget(eq); }}>查看详情</DropdownMenuItem>
                                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); setMaintenanceTarget(eq); }}>维修申请</DropdownMenuItem>
                                <DropdownMenuItem onClick={(e) => e.stopPropagation()}>使用记录</DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                  {equipmentList.length === 0 && (
                    <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-8">暂无数据</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Control Message Toast */}
      {controlMessage && (
        <div className="fixed bottom-4 right-4 z-50">
          <div className="bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2 animate-slide-in-up">
            <CheckCircle2 className="w-4 h-4" />
            {controlMessage}
          </div>
        </div>
      )}

      {/* Equipment Detail Dialog */}
      <EquipmentDetailDialog 
        equipment={detailTarget} 
        open={!!detailTarget} 
        onClose={() => setDetailTarget(null)}
        onControl={handleControl}
        onMaintenance={() => { setDetailTarget(null); setMaintenanceTarget(detailTarget); }}
      />

      {/* Maintenance Request Dialog */}
      <MaintenanceRequestDialog 
        equipment={maintenanceTarget} 
        open={!!maintenanceTarget} 
        onClose={() => setMaintenanceTarget(null)}
        onSubmit={fetchData}
      />

      {/* 批量控制确认弹窗 */}
      <AlertDialog open={batchControlOpen} onOpenChange={setBatchControlOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Settings className="w-5 h-5 text-blue-500" />
              确认批量控制
            </AlertDialogTitle>
            <AlertDialogDescription>
              您确定要对选中的 <strong>{selectedIds.size}</strong> 台设备执行
              <strong>"{batchControlAction === 'start' ? '启动' : batchControlAction === 'stop' ? '停止' : '重置'}"</strong> 操作吗？
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setBatchControlAction('')}>取消</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleBatchControl}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <CheckCircle2 className="w-4 h-4 mr-2" />
              确认执行
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// ─── 维护保养视图 ─────────────────────────────────────────────────────────
function EquipmentMaintenanceView() {
  const [records, setRecords] = useState<MaintenanceRecord[]>([]);
  const [stats, setStats] = useState<EquipmentStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([equipmentApi.getMaintenance(), equipmentApi.getStats()])
      .then(([mRes, sRes]) => {
        if (mRes.success) setRecords(mRes.data);
        if (sRes.success) setStats(sRes.data);
      })
      .finally(() => setLoading(false));
  }, []);

  const STATUS_COLORS: Record<string, 'default' | 'secondary' | 'outline'> = {
    completed: 'default', in_progress: 'secondary', pending: 'outline',
  };
  const STATUS_LABELS: Record<string, string> = {
    completed: '已完成', in_progress: '进行中', pending: '待处理',
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {loading ? Array(4).fill(0).map((_, i) => <Card key={i}><CardContent className="p-6"><Skeleton className="h-16" /></CardContent></Card>) : [
          { label: '本月计划维护', value: '8 台设备', color: '' },
          { label: '已完成', value: `${records.filter(r => r.status === 'completed').length}`, color: 'text-green-600', sub: `完成率 ${Math.round(records.filter(r => r.status === 'completed').length / Math.max(records.length, 1) * 100)}%` },
          { label: '进行中', value: `${records.filter(r => r.status === 'in_progress').length}`, color: 'text-blue-600', sub: '台设备' },
          { label: '维护费用', value: `¥${(records.reduce((s, r) => s + (r.cost || 0), 0) / 10000).toFixed(1)}万`, color: '', sub: '本月累计' },
        ].map((item, i) => (
          <Card key={i}><CardContent className="p-6">
            <p className="text-sm text-muted-foreground">{item.label}</p>
            <p className={`text-3xl font-bold mt-1 ${item.color}`}>{item.value}</p>
            {item.sub && <p className="text-xs text-muted-foreground mt-1">{item.sub}</p>}
          </CardContent></Card>
        ))}
      </div>

      {stats && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Wrench className="w-5 h-5 text-blue-500" />维护计划执行情况</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.maintenanceSchedule}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="month" /><YAxis />
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                  <Bar dataKey="planned" fill="#94a3b8" name="计划维护" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="completed" fill="#3b82f6" name="已完成" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><ClipboardList className="w-5 h-5 text-green-500" />维护记录</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? <Skeleton className="h-32" /> : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>设备名称</TableHead><TableHead>维护类型</TableHead><TableHead>维护日期</TableHead>
                  <TableHead>维修人员</TableHead><TableHead>状态</TableHead><TableHead>费用</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {records.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-medium">{r.equipment}</TableCell>
                    <TableCell>{r.type}</TableCell>
                    <TableCell>{r.date}</TableCell>
                    <TableCell>{r.technician}</TableCell>
                    <TableCell>
                      <Badge variant={STATUS_COLORS[r.status] || 'secondary'}>{STATUS_LABELS[r.status] || r.status}</Badge>
                    </TableCell>
                    <TableCell>¥{(r.cost || 0).toLocaleString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// ─── 使用记录视图 ─────────────────────────────────────────────────────────
function EquipmentUsageView() {
  const [records, setRecords] = useState<EquipmentUsageRecord[]>([]);
  const [stats, setStats] = useState<EquipmentStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([equipmentApi.getUsage(), equipmentApi.getStats()])
      .then(([uRes, sRes]) => {
        if (uRes.success) setRecords(uRes.data);
        if (sRes.success) setStats(sRes.data);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: '今日总工时', value: '186.5', sub: '小时' },
          { label: '平均利用率', value: '78.3%', sub: '↑ 2.1% 较昨日', subColor: 'text-green-600' },
          { label: '燃油消耗', value: '2,850', sub: '升' },
          { label: '作业项目', value: '24', sub: '个' },
        ].map((item, i) => (
          <Card key={i}><CardContent className="p-6">
            <p className="text-sm text-muted-foreground">{item.label}</p>
            <p className="text-3xl font-bold mt-1">{item.value}</p>
            <p className={`text-xs mt-1 ${item.subColor || 'text-muted-foreground'}`}>{item.sub}</p>
          </CardContent></Card>
        ))}
      </div>

      {stats && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><History className="w-5 h-5 text-blue-500" />本周燃油消耗统计</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stats.fuelData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="day" /><YAxis />
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} formatter={(v) => [`${v}L`, '燃油消耗']} />
                  <Line type="monotone" dataKey="consumption" stroke="#f59e0b" strokeWidth={2} dot={{ fill: '#f59e0b' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><CalendarDays className="w-5 h-5 text-green-500" />使用记录明细</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? <Skeleton className="h-32" /> : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>设备名称</TableHead><TableHead>操作员</TableHead><TableHead>日期</TableHead>
                  <TableHead>工作时长</TableHead><TableHead>作业内容</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {records.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-medium">{r.equipment}</TableCell>
                    <TableCell>{r.operator}</TableCell>
                    <TableCell>{r.date}</TableCell>
                    <TableCell>{r.hours} 小时</TableCell>
                    <TableCell>{r.workload}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// ─── 主组件 ───────────────────────────────────────────────────────────────
interface EquipmentProps {
  subView?: string;
}

export function Equipment({ subView = 'status' }: EquipmentProps) {
  const renderSubView = () => {
    switch (subView) {
      case 'status': return <EquipmentStatusView />;
      case 'maintenance': return <EquipmentMaintenanceView />;
      case 'usage': return <EquipmentUsageView />;
      default: return <EquipmentStatusView />;
    }
  };

  return (
    <div className="p-4 md:p-6 animate-fade-in">
      {renderSubView()}
    </div>
  );
}
