import { useState, useEffect, useMemo, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  ZoomIn, ZoomOut, Plus, ChevronRight, ChevronDown, CircleDot,
  Calendar, User, Loader2, ArrowUp, ArrowDown, Minus,
} from 'lucide-react';
import { ganttApi } from '@/services/api';

interface GanttTask {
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
}

const priorityColors: Record<string, string> = {
  high: 'bg-red-500',
  medium: 'bg-yellow-500',
  low: 'bg-blue-500',
};

const statusLabels: Record<string, string> = {
  not_started: '未开始',
  in_progress: '进行中',
  completed: '已完成',
  delayed: '已延期',
};

const statusColors: Record<string, string> = {
  not_started: 'bg-gray-400',
  in_progress: 'bg-blue-500',
  completed: 'bg-green-500',
  delayed: 'bg-red-500',
};

function parseDate(str: string): Date {
  return new Date(str + 'T00:00:00');
}

function formatDate(d: Date): string {
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

function daysBetween(a: Date, b: Date): number {
  return Math.round((b.getTime() - a.getTime()) / 86400000);
}

export function GanttChart() {
  const [tasks, setTasks] = useState<GanttTask[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [zoom, setZoom] = useState(30); // 每天像素宽度
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(new Set());
  const [selectedTask, setSelectedTask] = useState<GanttTask | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [newTask, setNewTask] = useState({
    text: '',
    assignee: '',
    priority: 'medium' as string,
  });

  const fetchTasks = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await ganttApi.getTasks('proj-1');
      if (res.success) setTasks(res.data);
    } catch {
      console.error('获取甘特图数据失败');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  // 时间范围
  const { minDate, maxDate, totalDays, monthHeaders } = useMemo(() => {
    if (tasks.length === 0) {
      const now = new Date();
      return {
        minDate: now,
        maxDate: new Date(now.getTime() + 180 * 86400000),
        totalDays: 180,
        monthHeaders: [],
      };
    }

    let min = parseDate(tasks[0].start_date);
    let max = parseDate(tasks[0].end_date);
    for (const t of tasks) {
      const s = parseDate(t.start_date);
      const e = parseDate(t.end_date);
      if (s < min) min = s;
      if (e > max) max = e;
    }
    // 前后各留 7 天
    min = new Date(min.getTime() - 7 * 86400000);
    max = new Date(max.getTime() + 7 * 86400000);

    const totalDays = daysBetween(min, max);

    // 生成月份头
    const monthHeaders: { label: string; startDay: number; width: number }[] = [];
    const cursor = new Date(min);
    while (cursor <= max) {
      const monthStart = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
      const monthEnd = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0);
      const startDay = Math.max(0, daysBetween(min, monthStart));
      const endDay = Math.min(totalDays, daysBetween(min, monthEnd) + 1);
      monthHeaders.push({
        label: `${monthStart.getFullYear()}年${monthStart.getMonth() + 1}月`,
        startDay,
        width: endDay - startDay,
      });
      cursor.setMonth(cursor.getMonth() + 1);
    }

    return { minDate: min, maxDate: max, totalDays, monthHeaders };
  }, [tasks]);

  // 可见任务（折叠处理）
  const visibleTasks = useMemo(() => {
    const result: GanttTask[] = [];
    for (const task of tasks) {
      if (task.parent && collapsedIds.has(task.parent)) continue;
      result.push(task);
    }
    return result;
  }, [tasks, collapsedIds]);

  const toggleCollapse = (id: string) => {
    setCollapsedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const ROW_HEIGHT = 44;
  const LABEL_WIDTH = 340;
  const DAY_WIDTH = zoom;
  const today = new Date();
  const todayOffset = daysBetween(minDate, today);

  const getTaskBarStyle = (task: GanttTask) => {
    const startOffset = daysBetween(minDate, parseDate(task.start_date));
    const duration = daysBetween(parseDate(task.start_date), parseDate(task.end_date));
    const left = startOffset * DAY_WIDTH;
    const width = Math.max(duration * DAY_WIDTH, DAY_WIDTH);
    const color = statusColors[task.status] || 'bg-gray-400';

    if (task.type === 'milestone') {
      return {
        left,
        top: ROW_HEIGHT / 2 - 8,
        width: 0,
        type: 'milestone' as const,
        color,
      };
    }

    return {
      left,
      width,
      top: (task.type === 'project' ? 8 : 14),
      height: task.type === 'project' ? 6 : 16,
      type: task.type as string,
      color,
    };
  };

  const handleAddTask = async () => {
    if (!newTask.text.trim()) return;
    try {
      await ganttApi.createTask({
        text: newTask.text,
        start_date: new Date().toISOString().split('T')[0],
        end_date: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
        duration: 14,
        progress: 0,
        parent: null,
        type: 'task',
        assignee: newTask.assignee || undefined,
        priority: newTask.priority,
        status: 'not_started',
        dependencies: [],
      });
      setAddOpen(false);
      setNewTask({ text: '', assignee: '', priority: 'medium' });
      fetchTasks();
    } catch {
      console.error('创建任务失败');
    }
  };

  const handleProgressUpdate = async (taskId: string, newProgress: number) => {
    const newStatus = newProgress >= 1 ? 'completed' : newProgress > 0 ? 'in_progress' : 'not_started';
    try {
      await ganttApi.updateTask(taskId, { progress: newProgress, status: newStatus });
      fetchTasks();
    } catch {
      console.error('更新进度失败');
    }
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-4">
        {[1, 2, 3, 4, 5].map(i => (
          <div key={i} className="h-11 bg-muted/30 rounded animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* 工具栏 */}
      <div className="flex items-center justify-between px-6 py-3 border-b bg-card">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-sm">甘特图</h3>
          <Badge variant="outline" className="text-xs">{tasks.length} 个任务</Badge>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => setZoom(z => Math.max(15, z - 5))}>
            <ZoomOut className="w-4 h-4" />
          </Button>
          <span className="text-xs text-muted-foreground w-10 text-center">{zoom}px</span>
          <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => setZoom(z => Math.min(60, z + 5))}>
            <ZoomIn className="w-4 h-4" />
          </Button>
          <div className="w-px h-6 bg-border mx-1" />
          <Button size="sm" className="h-8 text-xs" onClick={() => setAddOpen(true)}>
            <Plus className="w-3.5 h-3.5 mr-1" />
            新建任务
          </Button>
          <Button variant="outline" size="sm" className="h-8 text-xs" onClick={fetchTasks}>
            刷新
          </Button>
        </div>
      </div>

      {/* 甘特图区域 */}
      <div className="flex-1 overflow-auto">
        {/* 表头 */}
        <div className="sticky top-0 z-10 bg-card border-b flex">
          {/* 左侧标签头 */}
          <div className="sticky left-0 z-20 bg-card border-r" style={{ width: LABEL_WIDTH, minWidth: LABEL_WIDTH }}>
            <div className="h-8 flex items-center px-4 text-xs text-muted-foreground font-medium border-b">
              任务名称
            </div>
            <div className="h-6" />
          </div>
          {/* 月份头 */}
          <div className="flex-1 flex">
            {monthHeaders.map((m, i) => (
              <div
                key={i}
                className="h-8 flex items-center px-2 text-xs text-muted-foreground font-medium border-r border-b"
                style={{ width: m.width * DAY_WIDTH }}
              >
                {m.label}
              </div>
            ))}
          </div>
        </div>

        {/* 任务行 */}
        {visibleTasks.map((task, index) => {
          const isProject = task.type === 'project';
          const isMilestone = task.type === 'milestone';
          const isCollapsed = collapsedIds.has(task.id);
          const hasChildren = tasks.some(t => t.parent === task.id);
          const bar = getTaskBarStyle(task);
          const isOverdue = task.status === 'in_progress' && new Date(task.end_date) < today;

          return (
            <div
              key={task.id}
              className={`flex border-b hover:bg-muted/20 cursor-pointer transition-colors ${isProject ? 'bg-muted/30' : ''}`}
              style={{ height: ROW_HEIGHT }}
              onClick={() => setSelectedTask(task)}
            >
              {/* 左侧标签 */}
              <div
                className="sticky left-0 z-10 flex items-center gap-2 px-4 border-r bg-card group"
                style={{ width: LABEL_WIDTH, minWidth: LABEL_WIDTH, height: ROW_HEIGHT }}
              >
                {hasChildren ? (
                  <button
                    onClick={(e) => { e.stopPropagation(); toggleCollapse(task.id); }}
                    className="shrink-0 w-4 h-4 flex items-center justify-center"
                  >
                    {isCollapsed ? (
                      <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
                    )}
                  </button>
                ) : (
                  <span className="w-4" />
                )}

                <div className={`w-2 h-2 rounded-full shrink-0 ${priorityColors[task.priority]}`} />

                <span className={`text-sm truncate ${isProject ? 'font-semibold' : ''} ${isMilestone ? 'text-orange-500' : ''}`}>
                  {task.text}
                </span>

                <div className="ml-auto flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  {task.assignee && (
                    <span className="text-xs text-muted-foreground">{task.assignee}</span>
                  )}
                </div>
              </div>

              {/* 右侧时间轴 */}
              <div className="flex-1 relative" style={{ height: ROW_HEIGHT }}>
                {/* 今天线 */}
                {todayOffset >= 0 && todayOffset <= totalDays && (
                  <div
                    className="absolute top-0 bottom-0 w-px bg-red-400 z-[5] pointer-events-none"
                    style={{ left: todayOffset * DAY_WIDTH }}
                  >
                    <div className="absolute -top-0 left-1/2 -translate-x-1/2 text-[10px] text-red-500 bg-background px-1 rounded-b">
                      今天
                    </div>
                  </div>
                )}

                {/* 任务条 */}
                {isMilestone ? (
                  <CircleDot
                    className={`absolute w-5 h-5 ${bar.color} fill-current text-current z-[3]`}
                    style={{ left: bar.left - 10 + DAY_WIDTH / 2 }}
                  />
                ) : (
                  <div className="absolute z-[3]" style={{ left: bar.left, top: bar.top, width: bar.width }}>
                    {/* 背景条 */}
                    <div
                      className={`absolute inset-0 rounded-sm opacity-20 ${bar.color}`}
                    />
                    {/* 进度条 */}
                    {task.progress > 0 && (
                      <div
                        className={`absolute top-0 left-0 bottom-0 rounded-sm ${bar.color} ${isProject ? 'opacity-40' : 'opacity-60'}`}
                        style={{ width: `${task.progress * 100}%` }}
                      />
                    )}
                    {/* 进度文字 */}
                    <div className={`absolute inset-0 flex items-center ${isProject ? 'px-1' : 'px-2'}`}>
                      <span className="text-[10px] text-white font-medium truncate drop-shadow">
                        {task.progress > 0 && `${Math.round(task.progress * 100)}%`}
                        {!isProject && task.assignee && ` · ${task.assignee}`}
                      </span>
                    </div>
                    {isOverdue && (
                      <div className="absolute -right-1 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* 图例 */}
      <div className="flex items-center gap-4 px-6 py-2 border-t bg-card text-xs text-muted-foreground">
        <span className="font-medium text-foreground">图例:</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-gray-400" /> 未开始</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-blue-500" /> 进行中</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-green-500" /> 已完成</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-red-500" /> 已延期</span>
        <span className="flex items-center gap-1"><CircleDot className="w-3 h-3 fill-orange-500 text-orange-500" /> 里程碑</span>
        <span className="flex items-center gap-1"><span className="w-px h-3 bg-red-400" /> 今天</span>
      </div>

      {/* 任务详情弹窗 */}
      <Dialog open={!!selectedTask && !editOpen} onOpenChange={() => setSelectedTask(null)}>
        <DialogContent>
          {selectedTask && (
            <>
              <DialogHeader>
                <DialogTitle>{selectedTask.text}</DialogTitle>
              </DialogHeader>
              <div className="grid grid-cols-2 gap-4 py-2">
                <div>
                  <Label className="text-xs text-muted-foreground">类型</Label>
                  <p className="text-sm font-medium mt-1">
                    {selectedTask.type === 'project' ? '项目阶段' : selectedTask.type === 'milestone' ? '里程碑' : '任务'}
                  </p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">状态</Label>
                  <p className="mt-1">
                    <Badge variant="outline" className={statusColors[selectedTask.status] + ' text-white border-transparent'}>
                      {statusLabels[selectedTask.status]}
                    </Badge>
                  </p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">开始日期</Label>
                  <p className="text-sm mt-1 flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {selectedTask.start_date}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">结束日期</Label>
                  <p className="text-sm mt-1 flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {selectedTask.end_date}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">负责人</Label>
                  <p className="text-sm mt-1 flex items-center gap-1"><User className="w-3.5 h-3.5" /> {selectedTask.assignee || '未分配'}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">优先级</Label>
                  <div className="mt-1 flex items-center gap-1">
                    <span className={`w-2.5 h-2.5 rounded-full ${priorityColors[selectedTask.priority]}`} />
                    <span className="text-sm">{selectedTask.priority === 'high' ? '高' : selectedTask.priority === 'medium' ? '中' : '低'}</span>
                  </div>
                </div>
                <div className="col-span-2">
                  <Label className="text-xs text-muted-foreground">完成进度</Label>
                  <div className="mt-2 space-y-2">
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${statusColors[selectedTask.status]}`}
                        style={{ width: `${Math.round(selectedTask.progress * 100)}%` }}
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      {[0, 0.25, 0.5, 0.75, 1].map(v => (
                        <Button
                          key={v}
                          variant={Math.round(selectedTask.progress * 4) / 4 === v ? 'default' : 'outline'}
                          size="sm"
                          className="h-7 text-xs flex-1"
                          onClick={() => handleProgressUpdate(selectedTask.id, v)}
                        >
                          {v * 100}%
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>
                {selectedTask.dependencies && selectedTask.dependencies.length > 0 && (
                  <div className="col-span-2">
                    <Label className="text-xs text-muted-foreground">前置任务</Label>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {selectedTask.dependencies.map(depId => {
                        const dep = tasks.find(t => t.id === depId);
                        return dep ? (
                          <Badge key={depId} variant="outline" className="text-xs">{dep.text}</Badge>
                        ) : null;
                      })}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* 新建任务弹窗 */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>新建任务</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>任务名称 <span className="text-red-500">*</span></Label>
              <Input
                value={newTask.text}
                onChange={e => setNewTask(prev => ({ ...prev, text: e.target.value }))}
                placeholder="请输入任务名称"
              />
            </div>
            <div className="space-y-2">
              <Label>负责人</Label>
              <Input
                value={newTask.assignee}
                onChange={e => setNewTask(prev => ({ ...prev, assignee: e.target.value }))}
                placeholder="请输入负责人姓名"
              />
            </div>
            <div className="space-y-2">
              <Label>优先级</Label>
              <Select value={newTask.priority} onValueChange={v => setNewTask(prev => ({ ...prev, priority: v }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="high">高</SelectItem>
                  <SelectItem value="medium">中</SelectItem>
                  <SelectItem value="low">低</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddOpen(false)}>取消</Button>
            <Button onClick={handleAddTask} disabled={!newTask.text.trim()}>创建</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
