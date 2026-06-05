import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  TrendingUp,
  BarChart3,
  ArrowUpRight,
  ArrowDownRight,
  DollarSign,
  Users,
  PieChart as PieIcon,
  Maximize2,
  Calendar,
  Target,
  Activity,
  Clock,
  ChevronRight,
  Filter,
  RefreshCw,
  FileSpreadsheet,
  FileText,
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart as RePieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  Legend,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ComposedChart,
  Scatter,
} from 'recharts';
import { analyticsApi } from '@/services/api';
import { CHART_TOOLTIP_STYLE } from '@/lib/chart';
import {
  exportToExcel,
  exportToPDF,
  exportProjectProgressReport,
  exportEquipmentReport,
  exportSafetyReport,
} from '@/utils/reportExport';

const COLORS = ['#3b82f6', '#22c55e', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4'];

// ─── 图表详情弹窗组件 ─────────────────────────────────────────────────────
function ChartDetailDialog({
  open,
  onClose,
  title,
  description,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Maximize2 className="w-5 h-5 text-blue-500" />
            {title}
          </DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <div className="py-4">{children}</div>
      </DialogContent>
    </Dialog>
  );
}

// ─── 进度分析视图 ─────────────────────────────────────────────────────────
function ProgressAnalysisView() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailTitle, setDetailTitle] = useState('');
  const [detailContent, setDetailContent] = useState<React.ReactNode>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await analyticsApi.getProgress();
      if (res.success) setData(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleExportExcel = () => {
    if (!data?.trend) return;
    exportToExcel(
      data.trend.map(t => ({ '月份': t.month, '计划进度(%)': t.planned, '实际进度(%)': t.actual, '偏差(%)': +(t.actual - t.planned).toFixed(1) })),
      '进度趋势分析',
      '进度趋势',
    );
  };

  const handleExportPDF = () => {
    if (!data?.projects) return;
    exportProjectProgressReport(data.projects);
  };

  const showProjectDetail = (project: any) => {
    setDetailTitle(`${project.name} - 进度详情`);
    setDetailContent(
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <Card><CardContent className="p-4">
            <p className="text-sm text-muted-foreground">当前进度</p>
            <p className="text-2xl font-bold">{project.progress}%</p>
          </CardContent></Card>
          <Card><CardContent className="p-4">
            <p className="text-sm text-muted-foreground">计划进度</p>
            <p className="text-2xl font-bold">{project.planned}%</p>
          </CardContent></Card>
        </div>
        <div className="space-y-2">
          <p className="text-sm font-medium">进度偏差分析</p>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div className="h-full bg-blue-500 rounded-full" style={{ width: `${project.progress}%` }} />
          </div>
          <p className="text-sm text-muted-foreground">
            {project.status === 'ahead' ? '✓ 项目进度超前，表现良好' :
             project.status === 'behind' ? '⚠ 项目进度滞后，需要关注' :
             '项目进度正常，按计划推进'}
          </p>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>指标</TableHead>
              <TableHead>数值</TableHead>
              <TableHead>状态</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell>进度偏差</TableCell>
              <TableCell>{(project.progress - project.planned).toFixed(1)}%</TableCell>
              <TableCell>
                <Badge variant={project.status === 'ahead' ? 'default' : project.status === 'behind' ? 'destructive' : 'secondary'}>
                  {project.status === 'ahead' ? '提前' : project.status === 'behind' ? '滞后' : '正常'}
                </Badge>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    );
    setDetailOpen(true);
  };

  if (loading) return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">{Array(4).fill(0).map((_, i) => <Card key={i}><CardContent className="p-6"><Skeleton className="h-16" /></CardContent></Card>)}</div>
      <Skeleton className="h-80" />
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div />
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={fetchData}>
            <RefreshCw className="w-4 h-4 mr-1" />刷新
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportExcel}>
            <FileSpreadsheet className="w-4 h-4 mr-1" />导出 Excel
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportPDF}>
            <FileText className="w-4 h-4 mr-1" />导出 PDF 报表
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: '整体进度', value: `${data?.overall || 0}%`, sub: <div className="flex items-center gap-1 text-green-600 text-sm mt-1"><ArrowUpRight className="w-4 h-4" /><span>+2.3% 较上月</span></div> },
          { label: '计划完成率', value: `${data?.planCompletionRate || 0}%`, sub: <Progress value={data?.planCompletionRate} className="mt-2 h-2" /> },
          { label: '延期项目', value: data?.delayedProjects || 0, color: 'text-red-600', sub: <p className="text-xs text-muted-foreground mt-1">需重点关注</p> },
          { label: '提前完成', value: data?.aheadProjects || 0, color: 'text-green-600', sub: <p className="text-xs text-muted-foreground mt-1">表现良好</p> },
        ].map((item, i) => (
          <Card key={i} className="hover:shadow-md transition-shadow cursor-pointer"><CardContent className="p-6">
            <p className="text-sm text-muted-foreground">{item.label}</p>
            <p className={`text-3xl font-bold mt-1 ${item.color || ''}`}>{item.value}</p>
            {item.sub}
          </CardContent></Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2"><TrendingUp className="w-5 h-5 text-blue-500" />整体进度趋势</CardTitle>
              <CardDescription>计划进度 vs 实际进度</CardDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={() => {
              setDetailTitle('整体进度趋势 - 详细数据');
              setDetailContent(
                <div className="space-y-4">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>月份</TableHead>
                        <TableHead>计划进度</TableHead>
                        <TableHead>实际进度</TableHead>
                        <TableHead>偏差</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(data?.trend || []).map((t: any) => (
                        <TableRow key={t.month}>
                          <TableCell>{t.month}</TableCell>
                          <TableCell>{t.planned}%</TableCell>
                          <TableCell>{t.actual}%</TableCell>
                          <TableCell className={t.actual >= t.planned ? 'text-green-600' : 'text-red-600'}>
                            {(t.actual - t.planned).toFixed(1)}%
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              );
              setDetailOpen(true);
            }}>
              <Maximize2 className="w-4 h-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data?.trend || []}>
                  <defs>
                    <linearGradient id="colorPlannedAnalytics" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#94a3b8" stopOpacity={0.1} />
                      <stop offset="95%" stopColor="#94a3b8" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorActualAnalytics" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="month" /><YAxis unit="%" />
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                  <Legend />
                  <Area type="monotone" dataKey="planned" stroke="#94a3b8" fillOpacity={1} fill="url(#colorPlannedAnalytics)" name="计划进度" />
                  <Area type="monotone" dataKey="actual" stroke="#3b82f6" fillOpacity={1} fill="url(#colorActualAnalytics)" name="实际进度" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2"><BarChart3 className="w-5 h-5 text-green-500" />各项目进度对比</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => {
              setDetailTitle('项目进度对比 - 详细数据');
              setDetailContent(
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>项目名称</TableHead>
                      <TableHead>计划进度</TableHead>
                      <TableHead>实际进度</TableHead>
                      <TableHead>状态</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(data?.projects || []).map((p: any) => (
                      <TableRow key={p.name} className="cursor-pointer hover:bg-muted/50" onClick={() => showProjectDetail(p)}>
                        <TableCell className="font-medium">{p.name}</TableCell>
                        <TableCell>{p.planned}%</TableCell>
                        <TableCell>{p.progress}%</TableCell>
                        <TableCell>
                          <Badge variant={p.status === 'ahead' ? 'default' : p.status === 'behind' ? 'destructive' : 'secondary'}>
                            {p.status === 'ahead' ? '提前' : p.status === 'behind' ? '滞后' : '正常'}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              );
              setDetailOpen(true);
            }}>
              <Maximize2 className="w-4 h-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.projects || []} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis type="number" unit="%" /><YAxis dataKey="name" type="category" width={90} />
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                  <Legend />
                  <Bar dataKey="planned" fill="#94a3b8" name="计划进度" radius={[0, 4, 4, 0]} />
                  <Bar dataKey="progress" fill="#3b82f6" name="实际进度" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Project Status Table */}
      {data?.projects && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2"><BarChart3 className="w-5 h-5 text-purple-500" />项目进度明细</CardTitle>
            <Button variant="outline" size="sm" onClick={() => {
              setDetailTitle('所有项目进度明细');
              setDetailContent(
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>项目名称</TableHead>
                      <TableHead>计划进度</TableHead>
                      <TableHead>实际进度</TableHead>
                      <TableHead>偏差</TableHead>
                      <TableHead>状态</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.projects.map((p: any) => (
                      <TableRow key={p.name} className="cursor-pointer hover:bg-muted/50" onClick={() => showProjectDetail(p)}>
                        <TableCell className="font-medium">{p.name}</TableCell>
                        <TableCell>{p.planned}%</TableCell>
                        <TableCell>{p.progress}%</TableCell>
                        <TableCell className={p.progress >= p.planned ? 'text-green-600' : 'text-red-600'}>
                          {(p.progress - p.planned).toFixed(1)}%
                        </TableCell>
                        <TableCell>
                          <Badge variant={p.status === 'ahead' ? 'default' : p.status === 'behind' ? 'destructive' : 'secondary'}>
                            {p.status === 'ahead' ? '提前' : p.status === 'behind' ? '滞后' : '正常'}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              );
              setDetailOpen(true);
            }}>
              <Maximize2 className="w-4 h-4 mr-1" />查看全部
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.projects.slice(0, 5).map((p: any) => (
                <div key={p.name} className="space-y-1 cursor-pointer hover:bg-muted/30 p-2 rounded-lg transition-colors" onClick={() => showProjectDetail(p)}>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{p.name}</span>
                    <div className="flex items-center gap-2">
                      <Badge variant={p.status === 'ahead' ? 'default' : p.status === 'behind' ? 'destructive' : 'secondary'}>
                        {p.status === 'ahead' ? '提前' : p.status === 'behind' ? '滞后' : '正常'}
                      </Badge>
                      <span className="text-sm font-medium">{p.progress}%</span>
                    </div>
                  </div>
                  <div className="relative h-2 bg-muted rounded-full overflow-hidden">
                    <div className="absolute h-full bg-muted-foreground/30 rounded-full" style={{ width: `${p.planned}%` }} />
                    <div className={`absolute h-full rounded-full ${p.status === 'ahead' ? 'bg-green-500' : p.status === 'behind' ? 'bg-red-400' : 'bg-blue-500'}`} style={{ width: `${p.progress}%` }} />
                  </div>
                  <div className="text-xs text-muted-foreground">计划: {p.planned}%</div>
                </div>
              ))}
              {data.projects.length > 5 && (
                <Button variant="ghost" className="w-full" onClick={() => {
                  setDetailTitle('所有项目进度明细');
                  setDetailContent(
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>项目名称</TableHead>
                          <TableHead>计划进度</TableHead>
                          <TableHead>实际进度</TableHead>
                          <TableHead>偏差</TableHead>
                          <TableHead>状态</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {data.projects.map((p: any) => (
                          <TableRow key={p.name} className="cursor-pointer hover:bg-muted/50" onClick={() => showProjectDetail(p)}>
                            <TableCell className="font-medium">{p.name}</TableCell>
                            <TableCell>{p.planned}%</TableCell>
                            <TableCell>{p.progress}%</TableCell>
                            <TableCell className={p.progress >= p.planned ? 'text-green-600' : 'text-red-600'}>
                              {(p.progress - p.planned).toFixed(1)}%
                            </TableCell>
                            <TableCell>
                              <Badge variant={p.status === 'ahead' ? 'default' : p.status === 'behind' ? 'destructive' : 'secondary'}>
                                {p.status === 'ahead' ? '提前' : p.status === 'behind' ? '滞后' : '正常'}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  );
                  setDetailOpen(true);
                }}>
                  查看全部 {data.projects.length} 个项目 <ChevronRight className="w-4 h-4" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      <ChartDetailDialog open={detailOpen} onClose={() => setDetailOpen(false)} title={detailTitle}>
        {detailContent}
      </ChartDetailDialog>
    </div>
  );
}

// ─── 成本分析视图 ─────────────────────────────────────────────────────────
function CostAnalysisView() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsApi.getCosts()
      .then(res => { if (res.success) setData(res.data); })
      .finally(() => setLoading(false));
  }, []);

  const handleExportExcel = () => {
    if (!data?.distribution) return;
    exportToExcel(
      data.distribution.map(d => ({ '成本类别': d.category, '金额(元)': d.value, '占比(%)': d.percentage })),
      '成本分析报表',
      '成本分布',
    );
  };

  const handleExportPDF = () => {
    if (!data?.projectCosts) return;
    exportToPDF({
      title: '成本分析报表',
      subtitle: '智慧土木工程管理平台',
      headers: ['项目名称', '预算(万元)', '实际(万元)', '执行率(%)'],
      data: data.projectCosts.map((p: any) => [p.name, p.budget, p.actual, p.rate]),
      filename: `成本分析报表_${new Date().toISOString().split('T')[0]}`,
    });
  };

  if (loading) return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">{Array(4).fill(0).map((_, i) => <Card key={i}><CardContent className="p-6"><Skeleton className="h-16" /></CardContent></Card>)}</div>
      <Skeleton className="h-80" />
    </div>
  );

  return (
    <div className="space-y-6">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleExportExcel}>
            <FileSpreadsheet className="w-4 h-4 mr-1" />导出 Excel
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportPDF}>
            <FileText className="w-4 h-4 mr-1" />导出 PDF 报表
          </Button>
        </div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: '总成本', value: `¥${((data?.totalActual || 0) / 10000).toFixed(0)}万` },
          { label: '预算执行率', value: `${data?.executionRate || 0}%`, sub: <Progress value={data?.executionRate} className="mt-2 h-2" /> },
          { label: '成本节约', value: `¥${((data?.savings || 0) / 10000).toFixed(0)}万`, color: 'text-green-600' },
          { label: '超支项目', value: data?.overBudgetProjects || 0, color: 'text-red-600' },
        ].map((item, i) => (
          <Card key={i}><CardContent className="p-6">
            <p className="text-sm text-muted-foreground">{item.label}</p>
            <p className={`text-3xl font-bold mt-1 ${item.color || ''}`}>{item.value}</p>
            {item.sub}
          </CardContent></Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><PieIcon className="w-5 h-5 text-blue-500" />成本结构</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <RePieChart>
                  <Pie data={data?.structure || []} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                    {(data?.structure || []).map((_: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: number) => [`${v}%`, '占比']} />
                </RePieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-4 mt-4">
              {(data?.structure || []).map((item: any, index: number) => (
                <div key={item.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index] }} />
                    <span className="text-sm">{item.name}</span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium">{item.value}%</div>
                    <div className="text-xs text-muted-foreground">¥{item.amount}万</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><DollarSign className="w-5 h-5 text-green-500" />月度成本趋势</CardTitle>
            <CardDescription>预算 vs 实际支出</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.monthlyTrend || []}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="month" /><YAxis />
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} formatter={(v: number) => [`¥${v}万`, '']} />
                  <Legend />
                  <Bar dataKey="budget" fill="#94a3b8" name="预算" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="actual" fill="#22c55e" name="实际" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Per-project cost */}
      {data?.projectCosts && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><BarChart3 className="w-5 h-5 text-orange-500" />各项目成本执行率</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.projectCosts.map((p: any) => (
                <div key={p.name} className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{p.name}</span>
                    <div className="flex items-center gap-2">
                      {p.rate > 100 ? (
                        <span className="flex items-center gap-1 text-red-500 text-sm"><ArrowUpRight className="w-3 h-3" />{p.rate}%</span>
                      ) : (
                        <span className="flex items-center gap-1 text-green-600 text-sm"><ArrowDownRight className="w-3 h-3" />{p.rate}%</span>
                      )}
                    </div>
                  </div>
                  <Progress value={Math.min(p.rate, 100)} className={`h-2 ${p.rate > 100 ? '[&>div]:bg-red-500' : ''}`} />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>实际: ¥{p.actual}万</span>
                    <span>预算: ¥{p.budget}万</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// ─── 人员效率视图 ─────────────────────────────────────────────────────────
function EfficiencyView() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsApi.getEfficiency()
      .then(res => { if (res.success) setData(res.data); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">{Array(4).fill(0).map((_, i) => <Card key={i}><CardContent className="p-6"><Skeleton className="h-16" /></CardContent></Card>)}</div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: '平均效率', value: `${data?.averageEfficiency || 0}%`, sub: <div className="flex items-center gap-1 text-green-600 text-sm mt-1"><ArrowUpRight className="w-4 h-4" /><span>+3% 较上月</span></div> },
          { label: '人均任务数', value: data?.avgTasksPerPerson || 0 },
          { label: '出勤率', value: `${data?.attendanceRate || 0}%` },
          { label: '工时利用率', value: `${data?.workHourUtilization || 0}%` },
        ].map((item, i) => (
          <Card key={i}><CardContent className="p-6">
            <p className="text-sm text-muted-foreground">{item.label}</p>
            <p className="text-3xl font-bold mt-1">{item.value}</p>
            {item.sub}
          </CardContent></Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Users className="w-5 h-5 text-blue-500" />人员效率排名</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {(data?.personnel || []).map((person: any, index: number) => (
                <div key={person.name} className="flex items-center gap-4">
                  <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center text-sm font-medium">{index + 1}</div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <div><span className="font-medium">{person.name}</span><span className="text-sm text-muted-foreground ml-2">{person.role}</span></div>
                      <span className="font-medium">{person.efficiency}%</span>
                    </div>
                    <Progress value={person.efficiency} className="h-2" />
                    <div className="text-xs text-muted-foreground mt-1">完成任务: {person.tasks} 个</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><BarChart3 className="w-5 h-5 text-green-500" />班组产出对比</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.teams || []}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="team" /><YAxis />
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                  <Legend />
                  <Bar dataKey="target" fill="#94a3b8" name="目标产出" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="output" fill="#22c55e" name="实际产出" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {data?.monthlyEfficiency && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><TrendingUp className="w-5 h-5 text-purple-500" />月度效率趋势</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.monthlyEfficiency}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="month" /><YAxis unit="%" />
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} formatter={(v) => [`${v}%`, '效率']} />
                  <Line type="monotone" dataKey="efficiency" stroke="#8b5cf6" strokeWidth={2} dot={{ fill: '#8b5cf6' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// ─── 主组件 ───────────────────────────────────────────────────────────────
interface AnalyticsProps {
  subView?: string;
}

export function Analytics({ subView = 'progress-analysis' }: AnalyticsProps) {
  const renderSubView = () => {
    switch (subView) {
      case 'progress-analysis': return <ProgressAnalysisView />;
      case 'cost-analysis': return <CostAnalysisView />;
      case 'efficiency': return <EfficiencyView />;
      default: return <ProgressAnalysisView />;
    }
  };

  return (
    <div className="p-4 md:p-6 animate-fade-in">
      {renderSubView()}
    </div>
  );
}
