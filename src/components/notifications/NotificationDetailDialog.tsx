import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { AlertTriangle, Wrench, Info, CheckCircle, FileText, MessageCircle } from 'lucide-react';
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

interface NotificationDetailDialogProps {
  notification: Notification | null;
  isOpen: boolean;
  onClose: () => void;
  onHandle: (status: 'resolved' | 'communicated' | 'special', specialNote?: string) => Promise<void>;
  onNavigate?: (view: string, subView?: string) => void;
}

export function NotificationDetailDialog({
  notification,
  isOpen,
  onClose,
  onHandle,
  onNavigate,
}: NotificationDetailDialogProps) {
  const [status, setStatus] = useState<'resolved' | 'communicated' | 'special'>('resolved');
  const [specialNote, setSpecialNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 重置表单当通知变化时
  useState(() => {
    if (notification) {
      setStatus(notification.status === 'special' ? 'special' : 'resolved');
      setSpecialNote(notification.specialNote || '');
    }
  });

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      await onHandle(status, status === 'special' ? specialNote : undefined);
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNavigate = () => {
    if (notification?.link && onNavigate) {
      onNavigate(notification.link.view, notification.link.subView);
      onClose();
    }
  };

  if (!notification) return null;

  const config = notificationConfig[notification.type] || notificationConfig.info;
  const Icon = config.icon;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <Icon className={`w-5 h-5 ${config.color}`} />
            <DialogTitle className="text-lg">{notification.title}</DialogTitle>
          </div>
          <DialogDescription className="text-muted-foreground">
            {notification.time} · {config.label}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* 通知内容 */}
          <div className="bg-muted/50 rounded-lg p-4">
            <p className="text-sm leading-relaxed">{notification.content}</p>
          </div>

          {/* 当前状态 */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">当前状态:</span>
            <span className={`text-sm px-2 py-1 rounded border ${getStatusColor(notification.status)}`}>
              {getStatusText(notification.status)}
            </span>
          </div>

          {/* 处理表单 */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">处理状态</Label>
            <RadioGroup
              value={status}
              onValueChange={(v) => setStatus(v as 'resolved' | 'communicated' | 'special')}
              className="flex flex-col gap-2"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="resolved" id="resolved" />
                <Label htmlFor="resolved" className="flex items-center gap-2 cursor-pointer">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span className="text-sm">已解决</span>
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="communicated" id="communicated" />
                <Label htmlFor="communicated" className="flex items-center gap-2 cursor-pointer">
                  <MessageCircle className="w-4 h-4 text-blue-500" />
                  <span className="text-sm">已沟通</span>
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="special" id="special" />
                <Label htmlFor="special" className="flex items-center gap-2 cursor-pointer">
                  <FileText className="w-4 h-4 text-orange-500" />
                  <span className="text-sm">特殊情况</span>
                </Label>
              </div>
            </RadioGroup>

            {status === 'special' && (
              <div className="space-y-2">
                <Label htmlFor="special-note" className="text-sm">特殊情况说明</Label>
                <Textarea
                  id="special-note"
                  placeholder="请描述特殊情况..."
                  value={specialNote}
                  onChange={(e) => setSpecialNote(e.target.value)}
                  className="min-h-[80px]"
                />
              </div>
            )}
          </div>
        </div>

        <DialogFooter className="gap-2">
          {notification.link && (
            <Button
              variant="outline"
              onClick={handleNavigate}
              className="mr-auto"
            >
              查看详情
            </Button>
          )}
          <Button variant="outline" onClick={onClose}>
            关闭
          </Button>
          <Button 
            onClick={handleSubmit}
            disabled={isSubmitting || (status === 'special' && !specialNote.trim())}
          >
            {isSubmitting ? '处理中...' : '确认处理'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
