import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { useNotificationContext } from '@/contexts/NotificationContext';
import { useAuth } from '@/contexts/AuthContext';
import {
  LayoutDashboard,
  Building2,
  HardHat,
  Users,
  Settings,
  Menu,
  ChevronLeft,
  ChevronRight,
  Bell,
  Shield,
  Truck,
  BarChart3,
  FileText,
  ChevronDown,
  FolderKanban,
  ClipboardList,
  Wallet,
  Gauge,
  Wrench,
  CalendarDays,
  UserCircle,
  UsersRound,
  Clock,
  AlertTriangle,
  ShieldCheck,
  FileBarChart,
  TrendingUp,
  PieChart,
  FileBox,
  FileImage,
  History,
  UserCog,
  BellRing,
  Palette,
  Lock,
  Bot,
  GanttChartSquare,
} from 'lucide-react';

interface SidebarProps {
  className?: string;
  currentView: string;
  currentSubView?: string;
  onViewChange: (view: string, subView?: string) => void;
}

interface SubMenuItem {
  title: string;
  id: string;
  icon: React.ElementType;
}

interface NavItem {
  title: string;
  icon: React.ElementType;
  id: string;
  badge?: number;
  children?: SubMenuItem[];
}

const navItems: NavItem[] = [
  { title: '仪表板', icon: LayoutDashboard, id: 'dashboard' },
  {
    title: '项目管理',
    icon: Building2,
    id: 'projects',
    children: [
      { title: '项目列表', icon: FolderKanban, id: 'list' },
      { title: '项目进度', icon: ClipboardList, id: 'progress' },
      { title: '甘特图', icon: GanttChartSquare, id: 'gantt' },
      { title: '成本控制', icon: Wallet, id: 'cost' },
    ],
  },
  {
    title: '设备监控',
    icon: Truck,
    id: 'equipment',
    children: [
      { title: '设备状态', icon: Gauge, id: 'status' },
      { title: '维护保养', icon: Wrench, id: 'maintenance' },
      { title: '使用记录', icon: CalendarDays, id: 'usage' },
    ],
  },
  {
    title: '人员管理',
    icon: Users,
    id: 'personnel',
    children: [
      { title: '员工档案', icon: UserCircle, id: 'employees' },
      { title: '班组管理', icon: UsersRound, id: 'teams' },
      { title: '考勤记录', icon: Clock, id: 'attendance' },
    ],
  },
  {
    title: '安全管理',
    icon: Shield,
    id: 'safety',
    children: [
      { title: '隐患上报', icon: AlertTriangle, id: 'hazards' },
      { title: '安全巡检', icon: ShieldCheck, id: 'inspections' },
      { title: '整改追踪', icon: Wrench, id: 'rectifications' },
      { title: '事故记录', icon: FileBarChart, id: 'incidents' },
    ],
  },
  {
    title: '数据分析',
    icon: BarChart3,
    id: 'analytics',
    children: [
      { title: '进度分析', icon: TrendingUp, id: 'progress-analysis' },
      { title: '成本分析', icon: PieChart, id: 'cost-analysis' },
      { title: '人员效率', icon: BarChart3, id: 'efficiency' },
    ],
  },
  {
    title: '文档中心',
    icon: FileText,
    id: 'documents',
    children: [
      { title: '项目文档', icon: FileBox, id: 'project-docs' },
      { title: '图纸资料', icon: FileImage, id: 'drawings' },
      { title: '变更记录', icon: History, id: 'changes' },
    ],
  },
  { title: 'AI 智工助手', icon: Bot, id: 'ai' },
  { title: '工作台', icon: ClipboardList, id: 'workflow' },
  {
    title: '系统设置',
    icon: Settings,
    id: 'settings',
    children: [
      { title: '账户设置', icon: UserCog, id: 'account' },
      { title: '通知设置', icon: BellRing, id: 'notifications' },
      { title: '外观设置', icon: Palette, id: 'appearance' },
      { title: '权限管理', icon: Lock, id: 'permissions' },
      { title: 'AI 配置', icon: Bot, id: 'ai-config' },
    ],
  },
];

export function Sidebar({ className, currentView, currentSubView, onViewChange }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [expandedMenus, setExpandedMenus] = useState<string[]>([currentView]);
  const { unreadCount, openAllNotifications } = useNotificationContext();
  const { user } = useAuth();

  // 用户显示名称和邮箱，优先使用登录用户信息
  const displayUserName = user?.displayName || '管理员';
  const displayUserEmail = user?.username ? `${user.username}@civil.com` : 'admin@civil.com';

  const toggleMenu = (menuId: string) => {
    setExpandedMenus(prev =>
      prev.includes(menuId)
        ? prev.filter(id => id !== menuId)
        : [...prev, menuId]
    );
  };

  const handleNavClick = (item: NavItem) => {
    if (item.children && item.children.length > 0) {
      // 有子菜单，切换展开状态
      if (!collapsed) {
        toggleMenu(item.id);
      }
      // 同时切换到该主菜单
      onViewChange(item.id, item.children[0].id);
    } else {
      // 没有子菜单，直接切换
      onViewChange(item.id);
    }
  };

  const handleSubNavClick = (parentId: string, subId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onViewChange(parentId, subId);
  };

  return (
    <>
      {/* Mobile Sidebar */}
      <Sheet>
        <SheetTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden fixed top-4 left-4 z-50"
          >
            <Menu className="h-5 w-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-72 p-0">
          <MobileSidebarContent
            currentView={currentView}
            currentSubView={currentSubView}
            onViewChange={onViewChange}
          />
        </SheetContent>
      </Sheet>

      {/* Desktop Sidebar */}
      <div
        className={cn(
          'hidden md:flex flex-col h-screen bg-card border-r border-border transition-all duration-300',
          collapsed ? 'w-20' : 'w-72',
          className
        )}
      >
        {/* Logo */}
        <div className="flex items-center justify-between h-16 px-4 border-b border-border">
          {!collapsed && (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
                <Building2 className="w-6 h-6 text-white" />
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-sm">智慧土木</span>
                <span className="text-xs text-muted-foreground">工程管理平台</span>
              </div>
            </div>
          )}
          {collapsed && (
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center mx-auto shadow-lg shadow-blue-500/20">
              <Building2 className="w-6 h-6 text-white" />
            </div>
          )}
          <Button
            variant="ghost"
            size="icon"
            className={cn('h-8 w-8 hover:bg-muted', collapsed && 'hidden')}
            onClick={() => setCollapsed(true)}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
        </div>

        {/* Collapsed toggle button */}
        {collapsed && (
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 mx-auto mt-3 hover:bg-muted"
            onClick={() => setCollapsed(false)}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        )}

        {/* Navigation */}
        <ScrollArea className="flex-1 py-4">
          <nav className="space-y-1 px-3">
            {navItems.map((item) => {
              const isExpanded = expandedMenus.includes(item.id);
              const isActive = currentView === item.id;
              const hasChildren = item.children && item.children.length > 0;

              return (
                <div key={item.id} className="space-y-1">
                  {/* 一级菜单 */}
                  <Button
                    variant={isActive ? 'secondary' : 'ghost'}
                    className={cn(
                      'w-full justify-start gap-3 h-11 transition-all duration-200',
                      collapsed && 'justify-center px-2 h-12',
                      isActive && 'bg-blue-500/10 text-blue-600 hover:bg-blue-500/15 hover:text-blue-700'
                    )}
                    onClick={() => handleNavClick(item)}
                  >
                    <item.icon className={cn(
                      'w-5 h-5 shrink-0 transition-colors',
                      isActive && 'text-blue-600'
                    )} />
                    {!collapsed && (
                      <>
                        <span className="flex-1 text-left font-medium">{item.title}</span>
                        {hasChildren && (
                          <ChevronDown className={cn(
                            'w-4 h-4 shrink-0 transition-transform duration-200',
                            isExpanded && 'rotate-180'
                          )} />
                        )}
                        {item.badge && !hasChildren && (
                          <span className="bg-accent text-white text-xs rounded-full px-2 py-0.5">
                            {item.badge}
                          </span>
                        )}
                      </>
                    )}
                  </Button>

                  {/* 二级菜单 */}
                  {!collapsed && hasChildren && (
                    <Collapsible open={isExpanded}>
                      <CollapsibleContent className="overflow-hidden transition-all data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down">
                        <div className="ml-4 pl-4 border-l-2 border-border space-y-1 py-1">
                          {item.children.map((child) => {
                            const isSubActive = currentView === item.id && currentSubView === child.id;
                            return (
                              <Button
                                key={child.id}
                                variant="ghost"
                                size="sm"
                                className={cn(
                                  'w-full justify-start gap-2 h-9 text-sm transition-all duration-150',
                                  isSubActive
                                    ? 'bg-blue-500/10 text-blue-600 font-medium'
                                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                                )}
                                onClick={(e) => handleSubNavClick(item.id, child.id, e)}
                              >
                                <child.icon className={cn(
                                  'w-4 h-4 shrink-0',
                                  isSubActive && 'text-blue-600'
                                )} />
                                <span className="flex-1 text-left">{child.title}</span>
                              </Button>
                            );
                          })}
                        </div>
                      </CollapsibleContent>
                    </Collapsible>
                  )}
                </div>
              );
            })}
          </nav>
        </ScrollArea>

        {/* Bottom Actions */}
        <div className="p-4 border-t border-border space-y-2">
          <Button
            variant="ghost"
            className={cn(
              'w-full justify-start gap-3 h-11 hover:bg-muted',
              collapsed && 'justify-center px-2'
            )}
            onClick={openAllNotifications}
          >
            <div className="relative">
              <Bell className="w-5 h-5 shrink-0" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full" />
              )}
            </div>
            {!collapsed && (
              <>
                <span className="flex-1 text-left font-medium">通知</span>
                {unreadCount > 0 && (
                  <span className="bg-accent text-white text-xs rounded-full px-2.5 py-0.5 font-medium">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </>
            )}
          </Button>
          {!collapsed && (
            <div className="flex items-center gap-3 pt-3 border-t border-border mt-2">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-slate-400 to-slate-500 flex items-center justify-center">
                <HardHat className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate">{displayUserName}</p>
                <p className="text-xs text-muted-foreground truncate">{displayUserEmail}</p>
              </div>
            </div>
          )}
          {collapsed && (
            <div className="flex justify-center pt-2">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-slate-400 to-slate-500 flex items-center justify-center">
                <HardHat className="w-5 h-5 text-white" />
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

function MobileSidebarContent({
  currentView,
  currentSubView,
  onViewChange,
}: {
  currentView: string;
  currentSubView?: string;
  onViewChange: (view: string, subView?: string) => void;
}) {
  const [expandedMenus, setExpandedMenus] = useState<string[]>([currentView]);

  const toggleMenu = (menuId: string) => {
    setExpandedMenus(prev =>
      prev.includes(menuId)
        ? prev.filter(id => id !== menuId)
        : [...prev, menuId]
    );
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 h-16 px-4 border-b border-border bg-gradient-to-r from-blue-500/5 to-transparent">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
          <Building2 className="w-6 h-6 text-white" />
        </div>
        <div className="flex flex-col">
          <span className="font-bold">智慧土木</span>
          <span className="text-xs text-muted-foreground">工程管理平台</span>
        </div>
      </div>
      <ScrollArea className="flex-1 py-4">
        <nav className="space-y-1 px-3">
          {navItems.map((item) => {
            const isExpanded = expandedMenus.includes(item.id);
            const isActive = currentView === item.id;
            const hasChildren = item.children && item.children.length > 0;

            return (
              <div key={item.id} className="space-y-1">
                {/* 一级菜单 */}
                <Button
                  variant={isActive ? 'secondary' : 'ghost'}
                  className={cn(
                    'w-full justify-start gap-3 h-11',
                    isActive && 'bg-blue-500/10 text-blue-600'
                  )}
                  onClick={() => {
                    if (hasChildren) {
                      toggleMenu(item.id);
                      onViewChange(item.id, item.children![0].id);
                    } else {
                      onViewChange(item.id);
                    }
                  }}
                >
                  <item.icon className={cn(
                    'w-5 h-5 shrink-0',
                    isActive && 'text-blue-600'
                  )} />
                  <span className="flex-1 text-left font-medium">{item.title}</span>
                  {hasChildren && (
                    <ChevronDown className={cn(
                      'w-4 h-4 shrink-0 transition-transform duration-200',
                      isExpanded && 'rotate-180'
                    )} />
                  )}
                  {item.badge && !hasChildren && (
                    <span className="bg-accent text-white text-xs rounded-full px-2 py-0.5">
                      {item.badge}
                    </span>
                  )}
                </Button>

                {/* 二级菜单 */}
                {hasChildren && (
                  <Collapsible open={isExpanded}>
                    <CollapsibleContent className="overflow-hidden transition-all data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down">
                      <div className="ml-4 pl-4 border-l-2 border-border space-y-1 py-1">
                        {item.children!.map((child) => {
                          const isSubActive = currentView === item.id && currentSubView === child.id;
                          return (
                            <Button
                              key={child.id}
                              variant="ghost"
                              size="sm"
                              className={cn(
                                'w-full justify-start gap-2 h-9 text-sm',
                                isSubActive
                                  ? 'bg-blue-500/10 text-blue-600 font-medium'
                                  : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                              )}
                              onClick={(e) => {
                                e.stopPropagation();
                                onViewChange(item.id, child.id);
                              }}
                            >
                              <child.icon className={cn(
                                'w-4 h-4 shrink-0',
                                isSubActive && 'text-blue-600'
                              )} />
                              <span className="flex-1 text-left">{child.title}</span>
                            </Button>
                          );
                        })}
                      </div>
                    </CollapsibleContent>
                  </Collapsible>
                )}
              </div>
            );
          })}
        </nav>
      </ScrollArea>
    </div>
  );
}
