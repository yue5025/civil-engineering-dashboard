import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Bell,
  X,
  Trash2,
  BookCheck,
  AlertTriangle,
  Wrench,
  Info,
  CheckCircle,
  RotateCcw,
  Search,
  Filter,
} from 'lucide-react';
import type { Notification } from '@/contexts/NotificationContext';

const notificationConfig = {
  alert: { icon: AlertTriangle, color: 'text-red-500', bg: 'bg-red-500', label: '紧急' },
  warning: { icon: Wrench, color: 'text-yellow-500', bg: 'bg-yellow-500', label: '警告' },
  info: { icon: Info, color: 'text-blue-500', bg: 'bg-blue-500', label: '信息' },
  success: { icon: CheckCircle, color: 'text-green-500', bg: 'bg-green-500', label: '成功' },
};

const getStatusText = (status?: string) => {
  switch (status) {
    case 'resolved': return '已解决';
    case 'communicated': return '已沟通';
    case 'special': return '特殊情况';
    default: return '待处理';
  }
};

const getStatusColor = (status?: string) => {
  switch (status) {
    case 'resolved': return 'text-green-600 bg-green-500/10 border-green-200';
    case 'communicated': return 'text-blue-600 bg-blue-500/10 border-blue-200';
    case 'special': return 'text-orange-600 bg-orange-500/10 border-orange-200';
    default: return 'text-gray-600 bg-gray-500/10 border-gray-200';
  }
};

const getCategoryText = (category?: string) => {
  switch (category) {
    case 'safety': return '安全';
    case 'equipment': return '设备';
    case 'project': return '项目';
    case 'personnel': return '人员';
    case 'document': return '文档';
    default: return '其他';
  }
};

interface AllNotificationsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: Notification[];
  unreadCount: number;
  onMarkAllRead: () => void;
  onClearAll: () => void;
  onDelete: (id: string) => void;
  onMarkRead: (id: string) => void;
  onOpenDetail: (notification: Notification) => void;
  onReset?: () => void;
}

export function AllNotificationsDialog({
  isOpen,
  onClose,
  notifications,
  unreadCount,
  onMarkAllRead,
  onClearAll,
  onDelete,
  onMarkRead,
  onOpenDetail,
  onReset,
}: AllNotificationsDialogProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isMarkingRead, setIsMarkingRead] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  // 过滤通知
  const filteredNotifications = notifications.filter((n) => {
    const matchesSearch =
      searchQuery === '' ||
      n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = typeFilter === 'all' || n.type === typeFilter;
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'unread' && !n.isRead) ||
      (statusFilter === 'read' && n.isRead) ||
      n.status === statusFilter;
    return matchesSearch && matchesType && matchesStatus;
  });

  const handleMarkAllRead = async () => {
    setIsMarkingRead(true);
    try {
      await onMarkAllRead();
    } finally {
      setIsMarkingRead(false);
    }
  };

  const handleClearAll = async () => {
    setIsClearing(true);
    try {
      await onClearAll();
    } finally {
      setIsClearing(false);
    }
  };

  const handleReset = async () => {
    if (!onReset) return;
    setIsResetting(true);
    try {
      await onReset();
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[85vh] flex flex-col p-0">
        <DialogHeader className="px-6 pt-6 pb-4 border-b">
          <div className="flex items-center justify-between">
            <DialogTitle className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-accent" />
              全部通知
              {unreadCount > 0 && (
                <Badge variant="secondary" className="ml-2">
                  {unreadCount} 条未读
                </Badge>
              )}
            </DialogTitle>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 text-xs"
                  onClick={handleMarkAllRead}
                  disabled={isMarkingRead}
                >
                  <BookCheck className="w-3.5 h-3.5 mr-1" />
                  {isMarkingRead ? '处理中...' : '全部已读'}
                </Button>
              )}
              {notifications.length > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 text-xs text-destructive hover:text-destructive"
                  onClick={handleClearAll}
                  disabled={isClearing}
                >
                  <Trash2 className="w-3.5 h-3.5 mr-1" />
                  {isClearing ? '处理中...' : '清空'}
                </Button>
              )}
            </div>
          </div>
        </DialogHeader>

        {/* 搜索和筛选 */}
        <div className="px-6 py-4 border-b bg-muted/30">
          <div className="flex flex-wrap gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="搜索通知标题或内容..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-9"
              />
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[120px] h-9">
                <Filter className="w-3.5 h-3.5 mr-2" />
                <SelectValue placeholder="类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部类型</SelectItem>
                <SelectItem value="alert">紧急</SelectItem>
                <SelectItem value="warning">警告</SelectItem>
                <SelectItem value="info">信息</SelectItem>
                <SelectItem value="success">成功</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[120px] h-9">
                <SelectValue placeholder="状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部状态</SelectItem>
                <SelectItem value="unread">未读</SelectItem>
                <SelectItem value="read">已读</SelectItem>
                <SelectItem value="pending">待处理</SelectItem>
                <SelectItem value="resolved">已解决</SelectItem>
                <SelectItem value="communicated">已沟通</SelectItem>
                <SelectItem value="special">特殊情况</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* 通知列表 */}
        <div className="flex-1 overflow-auto px-6 py-2">
          {filteredNotifications.length === 0 ? (
            <div className="py-16 text-center text-muted-foreground">
              <Bell className="w-12 h-12 mx-auto mb-4 opacity-30" />
              <p className="text-base mb-2">
                {notifications.length === 0 ? '暂无通知' : '没有找到匹配的通知'}
              </p>
              <p className="text-sm opacity-60">
                {notifications.length === 0
                  ? '当有新的通知时，会显示在这里'
                  : '请尝试调整搜索条件或筛选器'}
              </p>
              {notifications.length === 0 && onReset && (
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-4"
                  onClick={handleReset}
                  disabled={isResetting}
                >
                  <RotateCcw className="w-3.5 h-3.5 mr-1" />
                  {isResetting ? '恢复中...' : '恢复示例数据'}
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-2 py-2">
              {filteredNotifications.map((notification) => {
                const config = notificationConfig[notification.type] || notificationConfig.info;
                const Icon = config.icon;

                return (
                  <div
                    key={notification.id}
                    className={`group relative p-4 rounded-lg border cursor-pointer transition-all hover:shadow-sm ${
                      !notification.isRead
                        ? 'bg-accent/5 border-accent/20'
                        : 'bg-card border-border hover:border-accent/30'
                    }`}
                    onClick={() => onOpenDetail(notification)}
                  >
                    <div className="flex items-start gap-4">
                      {/* 图标 */}
                      <div className="relative mt-0.5">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${config.bg}/10`}>
                          <Icon className={`w-5 h-5 ${config.color}`} />
                        </div>
                        {!notification.isRead && (
                          <span className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-accent border-2 border-background" />
                        )}
                      </div>

                      {/* 内容 */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1">
                            <div className="flex items-center flex-wrap gap-2 mb-1">
                              <span
                                className={`text-sm ${
                                  !notification.isRead ? 'font-semibold' : 'font-medium'
                                }`}
                              >
                                {notification.title}
                              </span>
                              <Badge variant="outline" className="text-xs font-normal">
                                {getCategoryText(notification.category)}
                              </Badge>
                              <Badge
                                variant="outline"
                                className={`text-xs font-normal ${getStatusColor(notification.status)}`}
                              >
                                {getStatusText(notification.status)}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground line-clamp-2">
                              {notification.content}
                            </p>
                            <span className="text-xs text-muted-foreground mt-2 block">
                              {notification.time}
                            </span>
                          </div>

                          {/* 操作按钮 */}
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            {!notification.isRead && (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onMarkRead(notification.id);
                                }}
                                title="标记为已读"
                              >
                                <BookCheck className="w-4 h-4 text-muted-foreground" />
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 hover:bg-destructive/10"
                              onClick={(e) => {
                                e.stopPropagation();
                                onDelete(notification.id);
                              }}
                              title="删除"
                            >
                              <X className="w-4 h-4 text-muted-foreground hover:text-destructive" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 底部统计 */}
        {notifications.length > 0 && (
          <div className="px-6 py-3 border-t bg-muted/30 text-xs text-muted-foreground flex items-center justify-between">
            <span>
              共 {notifications.length} 条通知
              {filteredNotifications.length !== notifications.length &&
                `，显示 ${filteredNotifications.length} 条`}
            </span>
            <span>
              {unreadCount > 0 ? `${unreadCount} 条未读` : '全部已读'}
            </span>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
