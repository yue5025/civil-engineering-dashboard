import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react';
import { notificationApi } from '@/services/api';

export interface Notification {
  id: string;
  title: string;
  content: string;
  type: 'alert' | 'warning' | 'info' | 'success';
  category: string;
  time: string;
  createdAt: string;
  isRead: boolean;
  status?: 'pending' | 'resolved' | 'communicated' | 'special';
  specialNote?: string;
  link?: { view: string; subView?: string };
}

interface NotificationContextType {
  isDropdownOpen: boolean;
  openDropdown: () => void;
  closeDropdown: () => void;
  toggleDropdown: () => void;
  // 全部通知弹窗
  isAllNotificationsOpen: boolean;
  openAllNotifications: () => void;
  closeAllNotifications: () => void;
  // 通知数据
  notifications: Notification[];
  unreadCount: number;
  isLoading: boolean;
  refresh: () => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteNotification: (id: string) => Promise<void>;
  clearAll: () => Promise<void>;
  handleNotification: (id: string, status: 'resolved' | 'communicated' | 'special', specialNote?: string) => Promise<void>;
  resetToSample: () => Promise<void>;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

// 本地示例数据（后端不可用时使用）
const sampleNotifications: Notification[] = [
  {
    id: 'notif-001',
    title: '高风险安全隐患待处理',
    content: 'A3工地脚手架松动，存在坠落风险，请立即安排安全员现场处置。',
    type: 'alert',
    category: 'safety',
    time: '2分钟前',
    createdAt: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
    isRead: false,
    status: 'pending',
    link: { view: 'safety', subView: 'hazards' },
  },
  {
    id: 'notif-002',
    title: '设备维护提醒',
    content: '塔吊 #2 距上次保养已超过 30 天，建议今日安排维保人员检查。',
    type: 'warning',
    category: 'equipment',
    time: '1小时前',
    createdAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
    isRead: false,
    status: 'pending',
    link: { view: 'equipment', subView: 'maintenance' },
  },
  {
    id: 'notif-003',
    title: '项目里程碑即将到期',
    content: '地铁3号线项目「主体结构完工」里程碑将于 3 天后到期，当前完成率 82%。',
    type: 'warning',
    category: 'project',
    time: '3小时前',
    createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    isRead: false,
    status: 'pending',
    link: { view: 'projects', subView: 'progress' },
  },
  {
    id: 'notif-004',
    title: '项目进度更新',
    content: '城市综合体项目进度已达到 75%，完成阶段性目标，项目进展顺利。',
    type: 'info',
    category: 'project',
    time: '5小时前',
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    isRead: true,
    status: 'pending',
    link: { view: 'projects' },
  },
  {
    id: 'notif-005',
    title: '安全巡检不合格',
    content: '工业园区月度安全检查发现 3 项问题，请查看详细整改报告并安排整改。',
    type: 'warning',
    category: 'safety',
    time: '昨天',
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    isRead: true,
    status: 'communicated',
    link: { view: 'safety', subView: 'inspections' },
  },
];

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isAllNotificationsOpen, setIsAllNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const fetchNotifications = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await notificationApi.getAll();
      if (res.success) {
        setNotifications(res.data);
        setUnreadCount(res.meta?.unreadCount ?? res.data.filter((n: Notification) => !n.isRead).length);
      }
    } catch (err) {
      console.warn('获取通知失败，使用示例数据:', err);
      setNotifications(sampleNotifications);
      setUnreadCount(sampleNotifications.filter(n => !n.isRead).length);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // 初始加载和轮询
  useEffect(() => {
    fetchNotifications();
    const timer = setInterval(fetchNotifications, 60000);
    return () => clearInterval(timer);
  }, [fetchNotifications]);

  const openDropdown = useCallback(() => setIsDropdownOpen(true), []);
  const closeDropdown = useCallback(() => setIsDropdownOpen(false), []);
  const toggleDropdown = useCallback(() => setIsDropdownOpen(prev => !prev), []);

  const openAllNotifications = useCallback(() => setIsAllNotificationsOpen(true), []);
  const closeAllNotifications = useCallback(() => setIsAllNotificationsOpen(false), []);

  const markAsRead = useCallback(async (id: string) => {
    try {
      await notificationApi.markRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (err) {
      console.error('标记已读失败:', err);
      throw err;
    }
  }, []);

  const markAllAsRead = useCallback(async () => {
    try {
      await notificationApi.markAllRead();
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error('标记全部已读失败:', err);
      throw err;
    }
  }, []);

  const deleteNotification = useCallback(async (id: string) => {
    const notification = notifications.find(n => n.id === id);
    try {
      await notificationApi.delete(id);
      setNotifications(prev => prev.filter(n => n.id !== id));
      if (notification && !notification.isRead) {
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (err) {
      console.error('删除通知失败:', err);
      throw err;
    }
  }, [notifications]);

  const clearAll = useCallback(async () => {
    try {
      await notificationApi.clearAll();
      setNotifications([]);
      setUnreadCount(0);
    } catch (err) {
      console.error('清空通知失败:', err);
      throw err;
    }
  }, []);

  const handleNotification = useCallback(async (
    id: string,
    status: 'resolved' | 'communicated' | 'special',
    specialNote?: string
  ) => {
    try {
      await notificationApi.handle(id, status, specialNote);
      setNotifications(prev =>
        prev.map(n =>
          n.id === id
            ? { ...n, status, specialNote: status === 'special' ? specialNote : undefined, isRead: true }
            : n
        )
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (err) {
      console.error('处理通知失败:', err);
      throw err;
    }
  }, []);

  const resetToSample = useCallback(async () => {
    try {
      const res = await notificationApi.reset();
      if (res.success) {
        setNotifications(res.data);
        setUnreadCount(res.meta?.unreadCount ?? res.data.filter((n: Notification) => !n.isRead).length);
      }
    } catch (err) {
      console.error('重置通知失败:', err);
      setNotifications(sampleNotifications);
      setUnreadCount(sampleNotifications.filter(n => !n.isRead).length);
    }
  }, []);

  return (
    <NotificationContext.Provider value={{
      isDropdownOpen,
      openDropdown,
      closeDropdown,
      toggleDropdown,
      isAllNotificationsOpen,
      openAllNotifications,
      closeAllNotifications,
      notifications,
      unreadCount,
      isLoading,
      refresh: fetchNotifications,
      markAsRead,
      markAllAsRead,
      deleteNotification,
      clearAll,
      handleNotification,
      resetToSample,
    }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotificationContext() {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotificationContext must be used within a NotificationProvider');
  }
  return context;
}
