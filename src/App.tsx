import { useState, useCallback } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { PageTransition } from '@/components/layout/PageTransition';
import { NotificationProvider } from '@/contexts/NotificationContext';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { Dashboard } from '@/sections/Dashboard';
import { Projects } from '@/sections/Projects';
import { Equipment } from '@/sections/Equipment';
import { Personnel } from '@/sections/Personnel';
import { Safety } from '@/sections/Safety';
import { Analytics } from '@/sections/Analytics';
import { Documents } from '@/sections/Documents';
import { Settings } from '@/sections/Settings';
import { AIAssistant } from '@/sections/AIAssistant';
import { Login } from '@/sections/Login';
import { Workflow } from '@/sections/Workflow';

interface ViewConfig {
  title: string;
  subtitle: string;
  subViews?: Record<string, { title: string; subtitle: string }>;
}

const viewConfigs: Record<string, ViewConfig> = {
  dashboard: {
    title: '仪表板',
    subtitle: '项目整体概览与关键指标',
  },
  projects: {
    title: '项目管理',
    subtitle: '工程项目进度与资源管理',
    subViews: {
      list: { title: '项目列表', subtitle: '查看和管理所有工程项目' },
      progress: { title: '项目进度', subtitle: '跟踪项目施工进度' },
      gantt: { title: '甘特图', subtitle: '项目任务时间线管理' },
      cost: { title: '成本控制', subtitle: '项目预算与成本分析' },
    },
  },
  equipment: {
    title: '设备监控',
    subtitle: '施工设备实时状态监控',
    subViews: {
      status: { title: '设备状态', subtitle: '实时监控设备运行状态' },
      maintenance: { title: '维护保养', subtitle: '设备维护计划与记录' },
      usage: { title: '使用记录', subtitle: '设备使用历史记录' },
    },
  },
  personnel: {
    title: '人员管理',
    subtitle: '项目人员信息与考勤管理',
    subViews: {
      employees: { title: '员工档案', subtitle: '员工信息管理与查询' },
      teams: { title: '班组管理', subtitle: '施工班组组织管理' },
      attendance: { title: '考勤记录', subtitle: '人员考勤统计与分析' },
    },
  },
  safety: {
    title: '安全管理',
    subtitle: '安全检查与隐患整改跟踪',
    subViews: {
      hazards: { title: '隐患上报', subtitle: '安全隐患上报与处理' },
      inspections: { title: '安全巡检', subtitle: '安全巡检记录与评分' },
      rectifications: { title: '整改追踪', subtitle: '隐患整改进度与责任追踪' },
      incidents: { title: '事故记录', subtitle: '安全事故记录与分析' },
    },
  },
  analytics: {
    title: '数据分析',
    subtitle: '项目运营数据深度分析',
    subViews: {
      'progress-analysis': { title: '进度分析', subtitle: '项目进度趋势分析' },
      'cost-analysis': { title: '成本分析', subtitle: '项目成本结构分析' },
      efficiency: { title: '人员效率', subtitle: '人员工作效率分析' },
    },
  },
  documents: {
    title: '文档中心',
    subtitle: '项目文档管理与查阅',
    subViews: {
      'project-docs': { title: '项目文档', subtitle: '项目相关文档管理' },
      drawings: { title: '图纸资料', subtitle: '施工图纸与技术资料' },
      changes: { title: '变更记录', subtitle: '设计变更与签证记录' },
    },
  },
  settings: {
    title: '系统设置',
    subtitle: '账户与系统偏好设置',
    subViews: {
      account: { title: '账户设置', subtitle: '个人信息与账户安全' },
      notifications: { title: '通知设置', subtitle: '消息通知偏好配置' },
      appearance: { title: '外观设置', subtitle: '主题与界面外观' },
      permissions: { title: '权限管理', subtitle: '用户角色与权限配置' },
      'ai-config': { title: 'AI 配置', subtitle: '配置 DeepSeek API Key 与模型参数' },
    },
  },
  ai: {
    title: 'AI 智工助手',
    subtitle: '基于 DeepSeek 的土木工程智能助理',
  },
  workflow: {
    title: '工作台',
    subtitle: '审批待办与流程管理',
  },
};

function AppContent() {
  const { user, isAuthenticated, isLoading, login, logout } = useAuth();
  const [currentView, setCurrentView] = useState('dashboard');
  const [currentSubView, setCurrentSubView] = useState<string | undefined>(undefined);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const handleLogin = useCallback(async (username: string, password: string) => {
    await login(username, password);
  }, [login]);

  const handleLogout = useCallback(async () => {
    await logout();
    setCurrentView('dashboard');
    setCurrentSubView(undefined);
  }, [logout]);

  const handleViewChange = (view: string, subView?: string) => {
    if (view === currentView && subView === currentSubView) return;
    setIsTransitioning(true);
    setTimeout(() => {
      setCurrentView(view);
      setCurrentSubView(subView);
      setIsTransitioning(false);
    }, 100);
  };

  const renderContent = () => {
    const content = (() => {
      switch (currentView) {
        case 'dashboard':
          return <Dashboard />;
        case 'projects':
          return <Projects subView={currentSubView} />;
        case 'equipment':
          return <Equipment subView={currentSubView} />;
        case 'personnel':
          return <Personnel subView={currentSubView} />;
        case 'safety':
          return <Safety subView={currentSubView} />;
        case 'analytics':
          return <Analytics subView={currentSubView} />;
        case 'documents':
          return <Documents subView={currentSubView} />;
        case 'ai':
          return <AIAssistant onGoToSettings={() => handleViewChange('settings', 'ai-config')} />;
        case 'workflow':
          return <Workflow />;
        case 'settings':
          return <Settings subView={currentSubView} />;
        default:
          return <Dashboard />;
      }
    })();

    return (
      <PageTransition key={`${currentView}-${currentSubView}`}>
        {content}
      </PageTransition>
    );
  };

  const getPageInfo = () => {
    const config = viewConfigs[currentView];
    if (!config) return {
      title: '仪表板',
      subtitle: '项目整体概览与关键指标',
      breadcrumbs: [{ label: '仪表板' }]
    };

    const baseBreadcrumb = { label: config.title };

    if (currentSubView && config.subViews?.[currentSubView]) {
      const subView = config.subViews[currentSubView];
      return {
        title: subView.title,
        subtitle: subView.subtitle,
        breadcrumbs: [
          baseBreadcrumb,
          { label: subView.title }
        ]
      };
    }
    return {
      title: config.title,
      subtitle: config.subtitle,
      breadcrumbs: [baseBreadcrumb]
    };
  };

  const { title, subtitle, breadcrumbs } = getPageInfo();

  // 登录中
  if (isLoading && !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
          <p className="text-sm text-muted-foreground">验证登录状态...</p>
        </div>
      </div>
    );
  }

  // 未登录
  if (!isAuthenticated || !user) {
    return <Login onLogin={handleLogin} />;
  }

  // 已登录
  return (
    <NotificationProvider>
      <div className="flex h-screen bg-background">
        <Sidebar
          currentView={currentView}
          currentSubView={currentSubView}
          onViewChange={handleViewChange}
        />
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <Header 
            title={title} 
            subtitle={subtitle} 
            breadcrumbs={breadcrumbs} 
            onNavigate={handleViewChange}
            user={{
              username: user.username,
              role: user.role,
              displayName: user.displayName,
            }}
            onLogout={handleLogout}
          />
          <main className="flex-1 overflow-auto">
            <ErrorBoundary>
              {renderContent()}
            </ErrorBoundary>
          </main>
        </div>
      </div>
    </NotificationProvider>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
