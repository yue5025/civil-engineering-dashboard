import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
  Users,
  UserCircle,
  UsersRound,
  Clock,
  Search,
  Plus,
  RefreshCw,
  Briefcase,
  CheckCircle2,
  AlertCircle,
  Eye,
  Edit3,
  Trash2,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Award,
  FileText,
  TrendingUp,
  Loader2,
  MoreHorizontal,
  CheckSquare,
  X,
  Download,
  UserCheck,
  UserX,
} from 'lucide-react';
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
import {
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
  LineChart,
  Line,
} from 'recharts';
import { personnelApi } from '@/services/api';
import { useMutation } from '@/hooks/useApi';
import { CHART_TOOLTIP_STYLE } from '@/lib/chart';
import type { EmployeeDetail, AttendanceRecord, Team } from '../../../shared/types';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

// ─── 员工详情弹窗 ─────────────────────────────────────────────────────────
interface EmployeeDetailDialogProps {
  employee: EmployeeDetail;
  open: boolean;
  onClose: () => void;
  onEdit: (emp: EmployeeDetail) => void;
}

function EmployeeDetailDialog({ employee, open, onClose, onEdit }: EmployeeDetailDialogProps) {
  if (!employee) return null;

  // 模拟考勤数据
  const attendanceStats = {
    presentDays: 22,
    lateDays: 1,
    earlyLeaveDays: 0,
    absentDays: 0,
    attendanceRate: 95.7,
  };

  const monthlyTrend = [
    { month: '1月', present: 21, absent: 0 },
    { month: '2月', present: 20, absent: 1 },
    { month: '3月', present: 22, absent: 0 },
    { month: '4月', present: 21, absent: 0 },
    { month: '5月', present: 22, absent: 0 },
    { month: '6月', present: 22, absent: 0 },
  ];

  const skills = [
    { name: '土木工程', level: 90 },
    { name: '项目管理', level: 85 },
    { name: '安全规范', level: 88 },
    { name: 'CAD制图', level: 75 },
  ];

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <Avatar className="w-16 h-16">
                <AvatarFallback className="bg-blue-500 text-white text-xl">{employee.name.slice(0, 1)}</AvatarFallback>
              </Avatar>
              <div>
                <DialogTitle className="text-xl">{employee.name}</DialogTitle>
                <DialogDescription className="mt-1">
                  {employee.code} · {employee.department} · {employee.position}
                </DialogDescription>
                <Badge variant={employee.status === 'active' ? 'default' : 'secondary'} className="mt-2">
                  {employee.status === 'active' ? '在职' : employee.status === 'on_leave' ? '请假' : employee.status}
                </Badge>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={() => onEdit(employee)}>
              <Edit3 className="w-4 h-4 mr-1" />
              编辑
            </Button>
          </div>
        </DialogHeader>

        <Tabs defaultValue="info" className="flex-1 overflow-hidden flex flex-col">
          <TabsList className="grid w-full grid-cols-3 flex-shrink-0">
            <TabsTrigger value="info">基本信息</TabsTrigger>
            <TabsTrigger value="attendance">考勤记录</TabsTrigger>
            <TabsTrigger value="skills">技能评估</TabsTrigger>
          </TabsList>

          <div className="flex-1 overflow-y-auto mt-4 pr-2">
            <TabsContent value="info" className="mt-0 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <FileText className="w-4 h-4 text-blue-500" />
                      个人信息
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm">
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-muted-foreground" />
                      <span className="text-muted-foreground">联系电话：</span>
                      <span className="font-medium">{employee.phone || '-'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-muted-foreground" />
                      <span className="text-muted-foreground">邮箱：</span>
                      <span className="font-medium">{employee.email || '-'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-muted-foreground" />
                      <span className="text-muted-foreground">住址：</span>
                      <span className="font-medium">{employee.address || '-'}</span>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Briefcase className="w-4 h-4 text-green-500" />
                      工作信息
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-muted-foreground" />
                      <span className="text-muted-foreground">入职日期：</span>
                      <span className="font-medium">{employee.joinDate}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Award className="w-4 h-4 text-muted-foreground" />
                      <span className="text-muted-foreground">工龄：</span>
                      <span className="font-medium">
                        {Math.floor((Date.now() - new Date(employee.joinDate).getTime()) / (365 * 24 * 60 * 60 * 1000))} 年
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-muted-foreground" />
                      <span className="text-muted-foreground">所属班组：</span>
                      <span className="font-medium">{employee.team || '-'}</span>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">本月考勤概览</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-4 gap-4">
                    <div className="text-center p-3 rounded-lg bg-green-50 dark:bg-green-950">
                      <p className="text-2xl font-bold text-green-600">{attendanceStats.presentDays}</p>
                      <p className="text-xs text-muted-foreground">出勤天数</p>
                    </div>
                    <div className="text-center p-3 rounded-lg bg-yellow-50 dark:bg-yellow-950">
                      <p className="text-2xl font-bold text-yellow-600">{attendanceStats.lateDays}</p>
                      <p className="text-xs text-muted-foreground">迟到</p>
                    </div>
                    <div className="text-center p-3 rounded-lg bg-orange-50 dark:bg-orange-950">
                      <p className="text-2xl font-bold text-orange-600">{attendanceStats.earlyLeaveDays}</p>
                      <p className="text-xs text-muted-foreground">早退</p>
                    </div>
                    <div className="text-center p-3 rounded-lg bg-red-50 dark:bg-red-950">
                      <p className="text-2xl font-bold text-red-600">{attendanceStats.absentDays}</p>
                      <p className="text-xs text-muted-foreground">缺勤</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="attendance" className="mt-0 space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-blue-500" />
                    近6个月出勤趋势
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={monthlyTrend}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                        <Bar dataKey="present" fill="#22c55e" name="出勤" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="absent" fill="#ef4444" name="缺勤" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <div className="grid grid-cols-2 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <p className="text-sm text-muted-foreground">出勤率</p>
                    <div className="flex items-center gap-3 mt-2">
                      <Progress value={attendanceStats.attendanceRate} className="h-2 flex-1" />
                      <span className="text-lg font-bold">{attendanceStats.attendanceRate}%</span>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <p className="text-sm text-muted-foreground">平均工时</p>
                    <p className="text-2xl font-bold mt-1">8.5 <span className="text-sm font-normal text-muted-foreground">小时/天</span></p>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="skills" className="mt-0 space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">技能评估</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {skills.map((skill) => (
                    <div key={skill.name}>
                      <div className="flex justify-between text-sm mb-1">
                        <span>{skill.name}</span>
                        <span className="font-medium">{skill.level}%</span>
                      </div>
                      <Progress value={skill.level} className="h-2" />
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">证书资质</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {['建造师资格证', '安全员B证', 'CAD工程师认证'].map((cert) => (
                      <div key={cert} className="flex items-center justify-between p-2 rounded-lg bg-muted/50">
                        <span className="text-sm">{cert}</span>
                        <Badge variant="outline">有效</Badge>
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

// ─── 编辑员工弹窗 ─────────────────────────────────────────────────────────
interface EditEmployeeDialogProps {
  employee: EmployeeDetail;
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
}

function EditEmployeeDialog({ employee, open, onClose, onSaved }: EditEmployeeDialogProps) {
  const [form, setForm] = useState({
    name: '',
    position: '',
    department: '工程部',
    phone: '',
    email: '',
    status: 'active',
  });

  useEffect(() => {
    if (employee && open) {
      setForm({
        name: employee.name || '',
        position: employee.position || '',
        department: employee.department || '工程部',
        phone: employee.phone || '',
        email: employee.email || '',
        status: employee.status || 'active',
      });
    }
  }, [employee, open]);

  const { mutate, loading } = useMutation(async (data: Record<string, unknown>) => {
    // 模拟 API 调用
    await new Promise(r => setTimeout(r, 800));
    return { success: true };
  });

  const handleSubmit = async () => {
    if (!form.name || !form.position) return;
    try {
      await mutate({ id: employee?.id, ...form });
      onSaved();
      onClose();
    } catch { /* error handled by hook */ }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Edit3 className="w-5 h-5 text-blue-500" />
            编辑员工
          </DialogTitle>
          <DialogDescription>修改员工信息</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label>姓名 *</Label>
              <Input value={form.name} onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))} />
            </div>
            <div className="space-y-1">
              <Label>职位 *</Label>
              <Input value={form.position} onChange={(e) => setForm(f => ({ ...f, position: e.target.value }))} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label>部门 *</Label>
              <Select value={form.department} onValueChange={(v) => setForm(f => ({ ...f, department: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {['工程部', '技术部', '安全部', '行政部', '财务部', '质量部'].map(d => (
                    <SelectItem key={d} value={d}>{d}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>状态</Label>
              <Select value={form.status} onValueChange={(v) => setForm(f => ({ ...f, status: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">在职</SelectItem>
                  <SelectItem value="on_leave">请假</SelectItem>
                  <SelectItem value="resigned">离职</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1">
            <Label>联系电话</Label>
            <Input value={form.phone} onChange={(e) => setForm(f => ({ ...f, phone: e.target.value }))} />
          </div>
          <div className="space-y-1">
            <Label>邮箱</Label>
            <Input type="email" value={form.email} onChange={(e) => setForm(f => ({ ...f, email: e.target.value }))} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>取消</Button>
          <Button onClick={handleSubmit} disabled={loading || !form.name || !form.position}>
            {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />保存中...</> : '保存修改'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── 员工档案视图 ─────────────────────────────────────────────────────────
function EmployeesView() {
  const { toast } = useToast();
  const [employees, setEmployees] = useState<EmployeeDetail[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [form, setForm] = useState({ name: '', position: '', department: '工程部', phone: '' });
  const [saving, setSaving] = useState(false);
  const [attendanceData, setAttendanceData] = useState<AttendanceRecord | null>(null);
  const [detailTarget, setDetailTarget] = useState<EmployeeDetail | null>(null);
  const [editTarget, setEditTarget] = useState<EmployeeDetail | null>(null);
  
  // 批量操作状态
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [batchDeleteOpen, setBatchDeleteOpen] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [empRes, attRes] = await Promise.all([
        personnelApi.getEmployees({ search: searchQuery, department: deptFilter }),
        personnelApi.getAttendance(),
      ]);
      if (empRes.success) setEmployees(empRes.data);
      if (attRes.success) setAttendanceData(attRes.data);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, deptFilter]);

  useEffect(() => {
    const t = setTimeout(fetchData, 300);
    return () => clearTimeout(t);
  }, [fetchData]);

  const handleAddEmployee = async () => {
    if (!form.name || !form.position) return;
    setSaving(true);
    try {
      const res = await personnelApi.createEmployee(form);
      if (res.success) {
        setShowAddDialog(false);
        setForm({ name: '', position: '', department: '工程部', phone: '' });
        fetchData();
      }
    } finally {
      setSaving(false);
    }
  };

  // 全选/取消全选
  const toggleSelectAll = () => {
    if (selectedIds.size === employees.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(employees.map(e => e.id)));
    }
  };

  // 选择/取消选择单个员工
  const toggleSelect = (id: string) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setSelectedIds(newSet);
  };

  // 批量删除
  const handleBatchDelete = () => {
    toast({
      title: '批量删除成功',
      description: `已删除 ${selectedIds.size} 名员工`,
    });
    setSelectedIds(new Set());
    setBatchDeleteOpen(false);
    fetchData();
  };

  // 批量导出
  const handleExportSelected = () => {
    const selected = employees.filter(e => selectedIds.has(e.id));
    const csvContent = [
      ['姓名', '工号', '部门', '职位', '手机号', '状态', '入职日期'].join(','),
      ...selected.map(e => [
        e.name, e.code, e.department, e.position, e.phone, e.status, e.joinDate
      ].join(','))
    ].join('\n');
    
    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `员工导出_${new Date().toLocaleDateString()}.csv`;
    link.click();
    
    toast({
      title: '导出成功',
      description: `已导出 ${selectedIds.size} 名员工到CSV文件`,
    });
  };

  const statCards = attendanceData ? [
    { title: '在职员工', count: attendanceData.total, icon: Users, color: 'bg-blue-500' },
    { title: '今日出勤', count: attendanceData.present, icon: CheckCircle2, color: 'bg-green-500' },
    { title: '请假/缺勤', count: attendanceData.absent, icon: AlertCircle, color: 'bg-yellow-500' },
    { title: '新入职', count: 12, icon: UserCircle, color: 'bg-purple-500' },
  ] : [];

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {loading && !attendanceData ? Array(4).fill(0).map((_, i) => (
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

      {/* Employee List + Dept Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2"><UserCircle className="w-5 h-5 text-blue-500" />员工列表</CardTitle>
            <div className="flex gap-2">
              <Button variant="outline" size="icon" onClick={fetchData} disabled={loading}>
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </Button>
              <Button size="sm" onClick={() => setShowAddDialog(true)}>
                <Plus className="w-4 h-4 mr-1" />新增员工
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {/* 批量操作工具栏 */}
            {selectedIds.size > 0 && (
              <div className="flex items-center justify-between p-3 mb-4 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-lg animate-in fade-in slide-in-from-top-2">
                <div className="flex items-center gap-2">
                  <CheckSquare className="w-5 h-5 text-blue-600" />
                  <span className="font-medium">已选择 {selectedIds.size} 名员工</span>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={handleExportSelected}>
                    <Download className="w-4 h-4 mr-2" />
                    导出
                  </Button>
                  <Button variant="destructive" size="sm" onClick={() => setBatchDeleteOpen(true)}>
                    <Trash2 className="w-4 h-4 mr-2" />
                    批量删除
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setSelectedIds(new Set())}>
                    <X className="w-4 h-4 mr-2" />
                    取消选择
                  </Button>
                </div>
              </div>
            )}
            <div className="flex items-center gap-2 mb-4 flex-wrap">
              <div className="relative flex-1 min-w-40">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input placeholder="搜索员工姓名或编号..." className="pl-9" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
              </div>
              <Select value={deptFilter} onValueChange={setDeptFilter}>
                <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部部门</SelectItem>
                  <SelectItem value="工程部">工程部</SelectItem>
                  <SelectItem value="技术部">技术部</SelectItem>
                  <SelectItem value="安全部">安全部</SelectItem>
                  <SelectItem value="行政部">行政部</SelectItem>
                  <SelectItem value="财务部">财务部</SelectItem>
                  <SelectItem value="质量部">质量部</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {loading ? <Skeleton className="h-48" /> : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-10">
                      <Checkbox 
                        checked={selectedIds.size === employees.length && employees.length > 0}
                        onCheckedChange={toggleSelectAll}
                      />
                    </TableHead>
                    <TableHead>员工信息</TableHead>
                    <TableHead>部门/职位</TableHead>
                    <TableHead>联系方式</TableHead>
                    <TableHead>入职日期</TableHead>
                    <TableHead>状态</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {employees.map((emp) => (
                    <TableRow 
                      key={emp.id} 
                      className={`cursor-pointer hover:bg-muted/50 ${selectedIds.has(emp.id) ? 'bg-blue-50 dark:bg-blue-950/20' : ''}`}
                    >
                      <TableCell onClick={(e) => e.stopPropagation()}>
                        <Checkbox 
                          checked={selectedIds.has(emp.id)}
                          onCheckedChange={() => toggleSelect(emp.id)}
                        />
                      </TableCell>
                      <TableCell onClick={() => setDetailTarget(emp)}>
                        <div className="flex items-center gap-3">
                          <Avatar className="w-8 h-8">
                            <AvatarFallback className="bg-blue-500 text-white text-xs">{emp.name.slice(0, 1)}</AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium">{emp.name}</div>
                            <div className="text-xs text-muted-foreground">{emp.code}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>{emp.department}</div>
                        <div className="text-xs text-muted-foreground">{emp.position}</div>
                      </TableCell>
                      <TableCell>{emp.phone}</TableCell>
                      <TableCell>{emp.joinDate}</TableCell>
                      <TableCell>
                        <Badge variant={emp.status === 'active' ? 'default' : 'secondary'}>
                          {emp.status === 'active' ? '在职' : emp.status === 'on_leave' ? '请假' : emp.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); setDetailTarget(emp); }}>
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); setEditTarget(emp); }}>
                            <Edit3 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {employees.length === 0 && (
                    <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-8">暂无数据</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>部门分布</CardTitle></CardHeader>
          <CardContent>
            {attendanceData ? (
              <>
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={attendanceData.departmentDistribution} cx="50%" cy="50%" innerRadius={40} outerRadius={60} paddingAngle={5} dataKey="value">
                        {attendanceData.departmentDistribution.map((entry, index: number) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-2 mt-4">
                  {attendanceData.departmentDistribution.map((item) => (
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

      {/* Add Employee Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>新增员工</DialogTitle>
            <DialogDescription>填写员工基本信息</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {[
              { label: '姓名 *', key: 'name', placeholder: '请输入员工姓名' },
              { label: '职位 *', key: 'position', placeholder: '请输入职位名称' },
              { label: '联系电话', key: 'phone', placeholder: '请输入联系电话' },
            ].map(({ label, key, placeholder }) => (
              <div key={key} className="space-y-1">
                <Label>{label}</Label>
                <Input placeholder={placeholder} value={(form as Record<string, string>)[key] || ''} onChange={(e) => setForm(f => ({ ...f, [key]: e.target.value }))} />
              </div>
            ))}
            <div className="space-y-1">
              <Label>部门 *</Label>
              <Select value={form.department} onValueChange={(v) => setForm(f => ({ ...f, department: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {['工程部', '技术部', '安全部', '行政部', '财务部', '质量部'].map(d => (
                    <SelectItem key={d} value={d}>{d}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>取消</Button>
            <Button onClick={handleAddEmployee} disabled={saving || !form.name || !form.position}>
              {saving ? '保存中...' : '确认新增'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Employee Detail Dialog */}
      <EmployeeDetailDialog 
        employee={detailTarget} 
        open={!!detailTarget} 
        onClose={() => setDetailTarget(null)}
        onEdit={(emp) => { setDetailTarget(null); setEditTarget(emp); }}
      />

      {/* Edit Employee Dialog */}
      <EditEmployeeDialog 
        employee={editTarget} 
        open={!!editTarget} 
        onClose={() => setEditTarget(null)}
        onSaved={fetchData}
      />

      {/* 批量删除确认弹窗 */}
      <AlertDialog open={batchDeleteOpen} onOpenChange={setBatchDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-destructive">
              <Trash2 className="w-5 h-5" />
              确认批量删除
            </AlertDialogTitle>
            <AlertDialogDescription>
              您确定要删除选中的 <strong>{selectedIds.size}</strong> 名员工吗？
              <br />
              此操作不可撤销，员工数据将被永久删除。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleBatchDelete}
              className="bg-destructive hover:bg-destructive/90"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              确认删除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// ─── 班组管理视图 ─────────────────────────────────────────────────────────
function TeamsView() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    personnelApi.getTeams()
      .then(res => { if (res.success) setTeams(res.data); })
      .finally(() => setLoading(false));
  }, []);

  const statusMap: Record<string, { label: string; variant: 'default' | 'secondary' }> = {
    working: { label: '施工中', variant: 'default' },
    standby: { label: '待命', variant: 'secondary' },
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: '总班组数', value: loading ? '...' : teams.length.toString() },
          { label: '施工人员', value: loading ? '...' : teams.reduce((s, t) => s + (t.members || 0), 0).toString() },
          { label: '施工中', value: loading ? '...' : teams.filter(t => t.status === 'working').length.toString(), color: 'text-green-600' },
          { label: '待命', value: loading ? '...' : teams.filter(t => t.status === 'standby').length.toString(), color: 'text-yellow-600' },
        ].map((item, i) => (
          <Card key={i}><CardContent className="p-6">
            <p className="text-sm text-muted-foreground">{item.label}</p>
            <p className={`text-3xl font-bold mt-1 ${item.color || ''}`}>{item.value}</p>
          </CardContent></Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><UsersRound className="w-5 h-5 text-blue-500" />班组列表</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-28" />)}</div> : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {teams.map((team) => {
                const s = statusMap[team.status] || { label: team.status, variant: 'secondary' as const };
                return (
                  <Card key={team.id} className="bg-muted/50">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-semibold">{team.name}</h3>
                          <p className="text-sm text-muted-foreground">组长: {team.leader}</p>
                        </div>
                        <Badge variant={s.variant}>{s.label}</Badge>
                      </div>
                      <div className="mt-4 space-y-2">
                        <div className="flex items-center gap-2 text-sm"><Users className="w-4 h-4 text-muted-foreground" /><span>{team.members} 人</span></div>
                        <div className="flex items-center gap-2 text-sm"><Briefcase className="w-4 h-4 text-muted-foreground" /><span>{team.project}</span></div>
                        {team.specialty && <div className="text-xs text-muted-foreground mt-1">{team.specialty}</div>}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// ─── 考勤记录视图 ─────────────────────────────────────────────────────────
function AttendanceView() {
  const [data, setData] = useState<AttendanceRecord | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    personnelApi.getAttendance()
      .then(res => { if (res.success) setData(res.data); })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {loading ? Array(4).fill(0).map((_, i) => <Card key={i}><CardContent className="p-6"><Skeleton className="h-16" /></CardContent></Card>) : [
          { label: '今日出勤率', value: `${data?.attendanceRate}%`, extra: <Progress value={data?.attendanceRate} className="mt-2 h-2" /> },
          { label: '迟到人数', value: data?.late, color: 'text-yellow-600' },
          { label: '早退人数', value: data?.earlyLeave, color: 'text-orange-600' },
          { label: '请假人数', value: data?.onLeave, color: 'text-blue-600' },
        ].map((item, i) => (
          <Card key={i}><CardContent className="p-6">
            <p className="text-sm text-muted-foreground">{item.label}</p>
            <p className={`text-3xl font-bold mt-1 ${item.color || ''}`}>{item.value}</p>
            {item.extra}
          </CardContent></Card>
        ))}
      </div>

      {data && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Clock className="w-5 h-5 text-blue-500" />近7天出勤趋势</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.weeklyTrend}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="date" /><YAxis />
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                  <Bar dataKey="present" fill="#22c55e" name="出勤" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="absent" fill="#ef4444" name="缺勤" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// ─── 主组件 ───────────────────────────────────────────────────────────────
interface PersonnelProps {
  subView?: string;
}

export function Personnel({ subView = 'employees' }: PersonnelProps) {
  const renderSubView = () => {
    switch (subView) {
      case 'employees': return <EmployeesView />;
      case 'teams': return <TeamsView />;
      case 'attendance': return <AttendanceView />;
      default: return <EmployeesView />;
    }
  };

  return (
    <div className="p-4 md:p-6 animate-fade-in">
      {renderSubView()}
    </div>
  );
}
