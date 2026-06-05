import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { workflowApi } from '@/services/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  ClipboardCheck,
  CheckCircle,
  XCircle,
  ArrowRightLeft,
  Clock,
  FileText,
  AlertTriangle,
  Loader2,
  RotateCcw,
  History,
  Send,
} from 'lucide-react';

const businessTypeConfig: Record<string, { icon: typeof FileText; color: string; label: string }> = {
  document_approval: { icon: FileText, color: 'text-blue-500', label: '文档审批' },
  change_request: { icon: FileText, color: 'text-purple-500', label: '变更申请' },
  hazard_rectification: { icon: AlertTriangle, color: 'text-red-500', label: '隐患整改' },
};

const statusConfig: Record<string, { color: string; label: string }> = {
  pending: { color: 'bg-yellow-500/10 text-yellow-600 border-yellow-200', label: '待处理' },
  approved: { color: 'bg-green-500/10 text-green-600 border-green-200', label: '已通过' },
  rejected: { color: 'bg-red-500/10 text-red-600 border-red-200', label: '已驳回' },
  transferred: { color: 'bg-blue-500/10 text-blue-600 border-blue-200', label: '已转交' },
};

const instanceStatusConfig: Record<string, { color: string; label: string }> = {
  running: { color: 'bg-blue-500/10 text-blue-600 border-blue-200', label: '进行中' },
  completed: { color: 'bg-green-500/10 text-green-600 border-green-200', label: '已完成' },
  rejected: { color: 'bg-red-500/10 text-red-600 border-red-200', label: '已驳回' },
  suspended: { color: 'bg-gray-500/10 text-gray-600 border-gray-200', label: '已挂起' },
};

export function Workflow() {
  const { user } = useAuth();
  const [todoTasks, setTodoTasks] = useState<any[]>([]);
  const [doneTasks, setDoneTasks] = useState<any[]>([]);
  const [myStarted, setMyStarted] = useState<any[]>([]);
  const [stats, setStats] = useState({ todo: 0, done: 0, started: 0 });
  const [isLoading, setIsLoading] = useState(true);

  // 审批弹窗
  const [approvalOpen, setApprovalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [comment, setComment] = useState('');
  const [actionType, setActionType] = useState<'approve' | 'reject'>('approve');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 流程详情弹窗
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailInstance, setDetailInstance] = useState<any>(null);
  const [detailTasks, setDetailTasks] = useState<any[]>([]);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const userId = user?.userId;
      const [todoRes, doneRes, startedRes, statsRes] = await Promise.all([
        workflowApi.getTodoTasks(userId),
        workflowApi.getDoneTasks(userId),
        workflowApi.getMyStarted(userId),
        workflowApi.getTaskStats(userId),
      ]);
      if (todoRes.success) setTodoTasks(todoRes.data);
      if (doneRes.success) setDoneTasks(doneRes.data);
      if (startedRes.success) setMyStarted(startedRes.data);
      if (statsRes.success) setStats(statsRes.data);
    } catch (err) {
      console.error('获取工作流数据失败:', err);
    } finally {
      setIsLoading(false);
    }
  }, [user?.userId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleApprove = (task: any) => {
    setSelectedTask(task);
    setActionType('approve');
    setComment('');
    setApprovalOpen(true);
  };

  const handleReject = (task: any) => {
    setSelectedTask(task);
    setActionType('reject');
    setComment('');
    setApprovalOpen(true);
  };

  const submitApproval = async () => {
    if (!selectedTask || !comment.trim() || !user) return;
    setIsSubmitting(true);
    try {
      if (actionType === 'approve') {
        await workflowApi.approveTask(selectedTask.id, {
          userId: user.userId,
          comment: comment.trim(),
        });
      } else {
        await workflowApi.rejectTask(selectedTask.id, {
          userId: user.userId,
          comment: comment.trim(),
        });
      }
      setApprovalOpen(false);
      fetchData();
    } catch (err) {
      console.error('操作失败:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleViewDetail = async (instanceId: string) => {
    try {
      const [instanceRes, tasksRes] = await Promise.all([
        workflowApi.getInstance(instanceId),
        workflowApi.getInstanceTasks(instanceId),
      ]);
      if (instanceRes.success) setDetailInstance(instanceRes.data);
      if (tasksRes.success) setDetailTasks(tasksRes.data);
      setDetailOpen(true);
    } catch (err) {
      console.error('获取流程详情失败:', err);
    }
  };

  const formatTime = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 60) return `${minutes}分钟前`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}小时前`;
    const days = Math.floor(hours / 24);
    return `${days}天前`;
  };

  const renderTaskCard = (task: any, isDone: boolean) => {
    const config = businessTypeConfig[task.businessType] || businessTypeConfig.document_approval;
    const status = statusConfig[task.status] || statusConfig.pending;
    const Icon = config.icon;

    return (
      <Card key={task.id} className={`transition-all hover:shadow-md ${isDone ? 'opacity-80' : ''}`}>
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 flex-1 min-w-0">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center bg-muted/50 ${config.color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-medium text-sm truncate">{task.instanceName}</span>
                  <Badge variant="outline" className={`text-xs font-normal ${status.color}`}>
                    {status.label}
                  </Badge>
                </div>
                <div className="flex items-center gap-3 mt-1.5 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <span className={`font-medium ${config.color}`}>{config.label}</span>
                  </span>
                  <span>当前节点: {task.nodeName}</span>
                </div>
                <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                  <span>发起人: {task.startedByName}</span>
                  <span>处理人: {task.assigneeName}</span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatTime(task.createdAt)}
                  </span>
                </div>
                {task.comment && (
                  <p className="text-xs text-muted-foreground mt-2 bg-muted/50 rounded px-2 py-1.5">
                    {task.comment}
                  </p>
                )}
              </div>
            </div>
            {!isDone && (
              <div className="flex flex-col gap-1.5 shrink-0">
                <Button
                  size="sm"
                  className="h-8 text-xs bg-green-600 hover:bg-green-700"
                  onClick={() => handleApprove(task)}
                >
                  <CheckCircle className="w-3.5 h-3.5 mr-1" />
                  通过
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-8 text-xs text-red-600 hover:text-red-700 hover:bg-red-50"
                  onClick={() => handleReject(task)}
                >
                  <XCircle className="w-3.5 h-3.5 mr-1" />
                  驳回
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    );
  };

  const renderInstanceRow = (instance: any) => {
    const status = instanceStatusConfig[instance.status] || instanceStatusConfig.running;
    const lastHistory = instance.history[instance.history.length - 1];

    return (
      <div
        key={instance.id}
        className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/30 cursor-pointer transition-colors"
        onClick={() => handleViewDetail(instance.id)}
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
            <ClipboardCheck className="w-5 h-5 text-muted-foreground" />
          </div>
          <div>
            <p className="font-medium text-sm">{instance.definitionName}</p>
            <p className="text-xs text-muted-foreground">
              {lastHistory?.nodeName} · {formatTime(instance.startedAt)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className={`text-xs ${status.color}`}>
            {status.label}
          </Badge>
          <ArrowRightLeft className="w-4 h-4 text-muted-foreground" />
        </div>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-4">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-32 bg-muted/30 rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* 统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-12 h-12 rounded-lg bg-yellow-500/10 flex items-center justify-center">
              <Clock className="w-6 h-6 text-yellow-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.todo}</p>
              <p className="text-xs text-muted-foreground">待处理</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-12 h-12 rounded-lg bg-green-500/10 flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-green-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.done}</p>
              <p className="text-xs text-muted-foreground">已处理</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-12 h-12 rounded-lg bg-blue-500/10 flex items-center justify-center">
              <Send className="w-6 h-6 text-blue-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.started}</p>
              <p className="text-xs text-muted-foreground">我发起的</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 选项卡 */}
      <Tabs defaultValue="todo">
        <TabsList>
          <TabsTrigger value="todo" className="gap-1.5">
            <ClipboardCheck className="w-4 h-4" />
            我的待办
            {stats.todo > 0 && (
              <Badge variant="secondary" className="ml-1 h-5 px-1.5 text-xs">
                {stats.todo}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="done" className="gap-1.5">
            <History className="w-4 h-4" />
            已处理
          </TabsTrigger>
          <TabsTrigger value="started" className="gap-1.5">
            <Send className="w-4 h-4" />
            我发起的
          </TabsTrigger>
        </TabsList>

        <TabsContent value="todo" className="mt-4">
          {todoTasks.length === 0 ? (
            <div className="py-16 text-center text-muted-foreground">
              <ClipboardCheck className="w-12 h-12 mx-auto mb-4 opacity-30" />
              <p className="text-base">暂无待办任务</p>
              <p className="text-sm mt-1">所有任务都已处理完毕</p>
            </div>
          ) : (
            <div className="space-y-3">
              {todoTasks.map(task => renderTaskCard(task, false))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="done" className="mt-4">
          {doneTasks.length === 0 ? (
            <div className="py-16 text-center text-muted-foreground">
              <History className="w-12 h-12 mx-auto mb-4 opacity-30" />
              <p className="text-base">暂无已处理任务</p>
            </div>
          ) : (
            <div className="space-y-3">
              {doneTasks.map(task => renderTaskCard(task, true))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="started" className="mt-4">
          {myStarted.length === 0 ? (
            <div className="py-16 text-center text-muted-foreground">
              <Send className="w-12 h-12 mx-auto mb-4 opacity-30" />
              <p className="text-base">暂无发起的流程</p>
            </div>
          ) : (
            <div className="space-y-2">
              {myStarted.map(instance => renderInstanceRow(instance))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* 审批弹窗 */}
      <Dialog open={approvalOpen} onOpenChange={setApprovalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {actionType === 'approve' ? '审批通过' : '驳回申请'}
            </DialogTitle>
          </DialogHeader>
          {selectedTask && (
            <div className="space-y-4">
              <div className="bg-muted/50 rounded-lg p-3 space-y-1.5">
                <p className="text-sm font-medium">{selectedTask.instanceName}</p>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span>节点: {selectedTask.nodeName}</span>
                  <span>·</span>
                  <span>发起人: {selectedTask.startedByName}</span>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">
                  审批意见 <span className="text-red-500">*</span>
                </label>
                <Textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder={actionType === 'approve' ? '请输入审批意见...' : '请输入驳回原因...'}
                  rows={3}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setApprovalOpen(false)}>
              取消
            </Button>
            <Button
              onClick={submitApproval}
              disabled={isSubmitting || !comment.trim()}
              className={actionType === 'approve' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}
            >
              {isSubmitting ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : null}
              {actionType === 'approve' ? '确认通过' : '确认驳回'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 流程详情弹窗 */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>流程详情</DialogTitle>
          </DialogHeader>
          {detailInstance && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <span className="font-medium">{detailInstance.definitionName}</span>
                <Badge variant="outline" className={instanceStatusConfig[detailInstance.status]?.color}>
                  {instanceStatusConfig[detailInstance.status]?.label}
                </Badge>
              </div>

              {/* 时间线 */}
              <div className="relative pl-6 space-y-4">
                <div className="absolute left-2 top-2 bottom-2 w-px bg-border" />
                {detailInstance.history.map((entry: any, index: number) => {
                  const isLast = index === detailInstance.history.length - 1;
                  const actionLabels: Record<string, string> = {
                    submit: '提交',
                    approve: '通过',
                    reject: '驳回',
                    transfer: '转交',
                    comment: '评论',
                  };
                  const actionColors: Record<string, string> = {
                    submit: 'bg-blue-500',
                    approve: 'bg-green-500',
                    reject: 'bg-red-500',
                    transfer: 'bg-yellow-500',
                    comment: 'bg-gray-500',
                  };

                  return (
                    <div key={index} className="relative flex items-start gap-3">
                      <div className={`absolute -left-4 w-3 h-3 rounded-full border-2 border-background ${
                        isLast ? actionColors[entry.action] || 'bg-gray-500' : 'bg-muted-foreground'
                      }`} />
                      <div className="flex-1 bg-muted/30 rounded-lg p-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-sm">{entry.nodeName}</span>
                            <Badge variant="outline" className="text-xs">
                              {actionLabels[entry.action] || entry.action}
                            </Badge>
                          </div>
                          <span className="text-xs text-muted-foreground">
                            {formatTime(entry.createdAt)}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          处理人: {entry.assigneeName}
                        </p>
                        {entry.comment && (
                          <p className="text-sm mt-2 bg-background rounded p-2 border">
                            {entry.comment}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* 任务记录 */}
              {detailTasks.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-sm font-medium">任务记录</h4>
                  {detailTasks.map((task: any) => (
                    <div key={task.id} className="flex items-center justify-between text-sm bg-muted/30 rounded p-2">
                      <span>{task.nodeName} - {task.assigneeName}</span>
                      <Badge variant="outline" className={`text-xs ${statusConfig[task.status]?.color}`}>
                        {statusConfig[task.status]?.label}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
