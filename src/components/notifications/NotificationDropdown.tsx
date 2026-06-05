import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { Bell, X, Trash2, BookCheck, AlertTriangle, Wrench, Info, CheckCircle, RotateCcw } from 'lucide-react';
import type { Notification } from '@/contexts/NotificationContext';

const notificationConfig = {
  alert: { icon: AlertTriangle, color: 'text-red-500', bg: 'bg-red-500' },
  warning: { icon: Wrench, color: 'text-yellow-500', bg: 'bg-yellow-500' },
  info: { icon: Info, color: 'text-blue-500', bg: 'bg-blue-500' },
  success: { icon: CheckCircle, color: 'text-green-500', bg: 'bg-green-500' },
};

const getStatusText = (status?: string) => {
  switch (status) {
    case 'resolved': return '已解决';
    case 'communicated': return '已沟通';
    case 'special': return '特殊情况';
    default: return '';
  }
};

const getStatusColor = (status?: string) => {
  switch (status) {
    case 'resolved': return 'text-green-600 bg-green-500/10';
    case 'communicated': return 'text-blue-600 bg-blue-500/10';
    case 'special': return 'text-orange-600 bg-orange-500/10';
    default: return '';
  }
};

interface NotificationDropdownProps {
  notifications: Notification[];
  unreadCount: number;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onMarkAllRead: () => void;
  onClearAll: () => void;
  onDelete: (id: string) => void;
  onOpenDetail: (notification: Notification) => void;
  onViewAll: () => void;
  onReset?: () => void;
}

export function NotificationDropdown({
  notifications,
  unreadCount,
  isOpen,
  onOpenChange,
  onMarkAllRead,
  onClearAll,
  onDelete,
  onOpenDetail,
  onViewAll,
  onReset,
}: NotificationDropdownProps) {
  const [isMarkingRead, setIsMarkingRead] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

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
    <DropdownMenu open={isOpen} onOpenChange={onOpenChange}>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="ghost" 
          size="icon" 
          className="relative h-9 w-9"
          aria-label={`通知${unreadCount > 0 ? `，${unreadCount}条未读` : ''}`}
        >
          <Bell className="w-4 h-4" />
          {unreadCount > 0 && (
            <Badge 
              className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs bg-accent"
              aria-hidden="true"
            >
              {unreadCount > 99 ? '99+' : unreadCount}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent align="end" className="w-96">
        {/* Header */}
        <div className="flex items-center justify-between px-3 py-2">
          <DropdownMenuLabel className="m-0">
            通知
            {unreadCount > 0 && (
              <span className="ml-2 text-xs text-muted-foreground font-normal">
                {unreadCount} 条未读
              </span>
            )}
          </DropdownMenuLabel>
          
          <div className="flex items-center gap-1">
            {unreadCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                className="h-8 text-xs text-accent hover:text-accent hover:bg-accent/10"
                onClick={handleMarkAllRead}
                disabled={isMarkingRead}
              >
                <BookCheck className="w-3.5 h-3.5 mr-1" />
                {isMarkingRead ? '处理中...' : '全部已读'}
              </Button>
            )}
            {notifications.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                className="h-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                onClick={handleClearAll}
                disabled={isClearing}
              >
                <Trash2 className="w-3.5 h-3.5 mr-1" />
                {isClearing ? '处理中...' : '清空'}
              </Button>
            )}
          </div>
        </div>
        
        <DropdownMenuSeparator />
        
        {/* Notification List */}
        <div className="max-h-80 overflow-auto">
          {notifications.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              <Bell className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm mb-3">暂无通知</p>
              {onReset && (
                <Button
                  variant="outline"
                  size="sm"
                  className="text-xs"
                  onClick={handleReset}
                  disabled={isResetting}
                >
                  <RotateCcw className="w-3.5 h-3.5 mr-1" />
                  {isResetting ? '恢复中...' : '恢复示例数据'}
                </Button>
              )}
            </div>
          ) : (
            notifications.map((notification) => {
              const config = notificationConfig[notification.type] || notificationConfig.info;
              const Icon = config.icon;
              
              return (
                <div
                  key={notification.id}
                  className={`relative group px-3 py-3 hover:bg-accent/5 cursor-pointer border-b border-border/50 last:border-0 ${
                    !notification.isRead ? 'bg-accent/5' : ''
                  }`}
                  onClick={() => onOpenDetail(notification)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && onOpenDetail(notification)}
                >
                  <div className="flex items-start gap-3">
                    <div className="relative mt-0.5">
                      <Icon className={`w-4 h-4 ${config.color}`} />
                      {!notification.isRead && (
                        <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-accent" />
                      )}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className={`text-sm truncate ${
                          !notification.isRead ? 'font-semibold' : 'font-medium'
                        }`}>
                          {notification.title}
                        </span>
                        {notification.status && notification.status !== 'pending' && (
                          <span className={`text-xs px-1.5 py-0.5 rounded ${getStatusColor(notification.status)}`}>
                            {getStatusText(notification.status)}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                        {notification.content}
                      </p>
                      <span className="text-xs text-muted-foreground mt-1 block">
                        {notification.time}
                      </span>
                    </div>
                    
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(notification.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 p-1 hover:bg-destructive/10 rounded transition-all"
                      aria-label="删除通知"
                    >
                      <X className="w-4 h-4 text-muted-foreground hover:text-destructive" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
        
        {/* Footer */}
        {notifications.length > 0 && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem 
              className="justify-center text-sm text-accent cursor-pointer"
              onClick={onViewAll}
            >
              查看全部通知
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
