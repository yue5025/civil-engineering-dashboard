import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { GlobalSearch } from './GlobalSearch';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  User,
  Settings,
  LogOut,
  HardHat,
  Sun,
  Moon,
  Download,
  Check,
  ChevronRight,
  Home,
} from 'lucide-react';
import { useTheme } from '@/hooks/use-theme';
import { AIAssistant } from '@/components/ai/AIAssistant';
import { useNotificationContext, type Notification } from '@/contexts/NotificationContext';
import { NotificationDropdown } from '@/components/notifications/NotificationDropdown';
import { NotificationDetailDialog } from '@/components/notifications/NotificationDetailDialog';
import { AllNotificationsDialog } from '@/components/notifications/AllNotificationsDialog';

interface User {
  username: string;
  role: string;
  displayName?: string;
}

interface HeaderProps {
  title: string;
  subtitle?: string;
  breadcrumbs?: { label: string; href?: string }[];
  onNavigate?: (view: string, subView?: string) => void;
  user?: User;
  onLogout?: () => void;
}

// PWA 安装提示类型
declare global {
  interface Window {
    deferredPrompt: any;
    electronAPI?: {
      app: {
        getVersion: () => Promise<string>;
        getPlatform: () => Promise<string>;
        isElectron: () => Promise<boolean>;
        install: () => Promise<{ success: boolean }>;
      };
    };
  }
}

export function Header({ title, subtitle, breadcrumbs, onNavigate, user, onLogout }: HeaderProps) {
  const { theme, setTheme } = useTheme();
  const {
    isDropdownOpen,
    openDropdown,
    closeDropdown,
    isAllNotificationsOpen,
    openAllNotifications,
    closeAllNotifications,
    notifications,
    unreadCount,
    refresh,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAll,
    handleNotification,
    resetToSample,
  } = useNotificationContext();

  const [canInstall, setCanInstall] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isElectron, setIsElectron] = useState(false);
  const [electronVersion, setElectronVersion] = useState('');
  
  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);

  // PWA/Electron 安装检测
  useEffect(() => {
    const checkElectron = async () => {
      if (window.electronAPI) {
        const isElectronEnv = await window.electronAPI.app.isElectron();
        setIsElectron(isElectronEnv);
        if (isElectronEnv) {
          const version = await window.electronAPI.app.getVersion();
          setElectronVersion(version);
          setIsInstalled(true);
        }
      }
    };
    checkElectron();

    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true);
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      window.deferredPrompt = e;
      setCanInstall(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', () => {
      setIsInstalled(true);
      setCanInstall(false);
      window.deferredPrompt = null;
    });

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstall = async () => {
    if (isElectron && window.electronAPI) {
      const result = await window.electronAPI.app.install();
      if (result.success) setIsInstalled(true);
      return;
    }

    if (window.deferredPrompt) {
      window.deferredPrompt.prompt();
      const { outcome } = await window.deferredPrompt.userChoice;
      if (outcome === 'accepted') setIsInstalled(true);
      window.deferredPrompt = null;
      setCanInstall(false);
    }
  };

  const handleOpenDetail = (notification: Notification) => {
    setSelectedNotification(notification);
    setDetailDialogOpen(true);
    closeDropdown();
  };

  const handleViewAll = () => {
    openAllNotifications();
    closeDropdown();
  };

  const handleDropdownOpenChange = (open: boolean) => {
    if (open) {
      openDropdown();
    } else {
      closeDropdown();
      // 关闭时刷新通知
      setTimeout(() => refresh(), 300);
    }
  };

  return (
    <header className="h-16 border-b border-border bg-card/50 backdrop-blur-sm flex items-center justify-between px-4 md:px-6 sticky top-0 z-30">
      {/* Left: Breadcrumb & Title */}
      <div className="flex flex-col gap-1">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav className="flex items-center gap-1 text-xs text-muted-foreground">
            <a href="/" className="flex items-center gap-1 hover:text-foreground transition-colors">
              <Home className="w-3 h-3" />
              首页
            </a>
            {breadcrumbs.map((crumb, index) => (
              <span key={index} className="flex items-center gap-1">
                <ChevronRight className="w-3 h-3" />
                {crumb.href ? (
                  <a href={crumb.href} className="hover:text-foreground transition-colors">
                    {crumb.label}
                  </a>
                ) : (
                  <span className={index === breadcrumbs.length - 1 ? 'text-foreground font-medium' : ''}>
                    {crumb.label}
                  </span>
                )}
              </span>
            ))}
          </nav>
        )}
        <div>
          <h1 className="text-lg font-semibold">{title}</h1>
          {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2 md:gap-3">
        <div className="hidden md:block">
          <GlobalSearch onNavigate={onNavigate} />
        </div>

        {/* Install App Button */}
        {!isInstalled && canInstall && (
          <Button
            onClick={handleInstall}
            className="hidden sm:flex items-center gap-2 h-9 px-4 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-lg shadow-blue-500/25"
          >
            <Download className="w-4 h-4" />
            <span className="font-medium">安装应用</span>
          </Button>
        )}
        {isInstalled && (
          <Button
            variant="outline"
            size="sm"
            className="hidden sm:flex items-center gap-2 h-9 text-green-600 border-green-200 bg-green-50 dark:bg-green-500/10"
            disabled
          >
            <Check className="w-4 h-4" />
            <span className="font-medium">{isElectron ? `桌面版 v${electronVersion}` : '已安装'}</span>
          </Button>
        )}

        <AIAssistant />

        {/* Theme Toggle */}
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </Button>

        {/* Notifications */}
        <NotificationDropdown
          notifications={notifications}
          unreadCount={unreadCount}
          isOpen={isDropdownOpen}
          onOpenChange={handleDropdownOpenChange}
          onMarkAllRead={markAllAsRead}
          onClearAll={clearAll}
          onDelete={deleteNotification}
          onOpenDetail={handleOpenDetail}
          onViewAll={handleViewAll}
          onReset={resetToSample}
        />

        {/* User Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-9 w-9">
              <User className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <div className="flex items-center gap-3 p-3 border-b border-border">
              <div className="w-10 h-10 rounded-full bg-accent flex items-center justify-center">
                <HardHat className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-medium">{user?.displayName || user?.username || '管理员'}</p>
                <p className="text-xs text-muted-foreground">{user?.role || '工程师'}</p>
              </div>
            </div>
            <DropdownMenuItem onClick={() => onNavigate?.('settings', 'account')} className="cursor-pointer">
              <User className="w-4 h-4 mr-2" />
              个人资料
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onNavigate?.('settings')} className="cursor-pointer">
              <Settings className="w-4 h-4 mr-2" />
              系统设置
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onLogout} className="cursor-pointer text-destructive">
              <LogOut className="w-4 h-4 mr-2" />
              退出登录
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Notification Detail Dialog */}
      <NotificationDetailDialog
        notification={selectedNotification}
        isOpen={detailDialogOpen}
        onClose={() => setDetailDialogOpen(false)}
        onHandle={handleNotification}
        onNavigate={onNavigate}
      />

      {/* All Notifications Dialog */}
      <AllNotificationsDialog
        isOpen={isAllNotificationsOpen}
        onClose={closeAllNotifications}
        notifications={notifications}
        unreadCount={unreadCount}
        onMarkAllRead={markAllAsRead}
        onClearAll={clearAll}
        onDelete={deleteNotification}
        onMarkRead={markAsRead}
        onOpenDetail={(notification) => {
          setSelectedNotification(notification);
          setDetailDialogOpen(true);
        }}
        onReset={resetToSample}
      />
    </header>
  );
}
