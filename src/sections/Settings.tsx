import { useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import {
  UserCog,
  BellRing,
  Palette,
  Lock,
  Save,
  Camera,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Shield,
  Eye,
  EyeOff,
  Bot,
  Key,
  Cpu,
  Wifi,
  WifiOff,
  Info,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useTheme } from '@/hooks/use-theme';

// ─── 账户设置视图 ─────────────────────────────────────────────────────────
function AccountSettingsView() {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // 表单状态
  const [formData, setFormData] = useState({
    name: '管理员',
    email: 'admin@civil.com',
    phone: '138****8888',
    position: '系统管理员',
  });
  const [avatar, setAvatar] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  // 处理头像上传
  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  // 处理文件选择
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // 验证文件类型
      if (!file.type.startsWith('image/')) {
        toast({
          title: '文件类型错误',
          description: '请上传图片文件（JPG、PNG）',
          variant: 'destructive',
        });
        return;
      }
      // 验证文件大小（2MB）
      if (file.size > 2 * 1024 * 1024) {
        toast({
          title: '文件过大',
          description: '图片大小不能超过 2MB',
          variant: 'destructive',
        });
        return;
      }
      // 读取文件并预览
      const reader = new FileReader();
      reader.onload = (event) => {
        setAvatar(event.target?.result as string);
        toast({
          title: '头像已更新',
          description: '记得点击保存更改以应用新头像',
        });
      };
      reader.readAsDataURL(file);
    }
  };

  // 处理保存
  const handleSave = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setSaved(true);
      toast({
        title: '保存成功',
        description: '个人信息已更新',
      });
      setTimeout(() => setSaved(false), 2000);
    }, 1000);
  };

  // 处理删除账户
  const handleDeleteAccount = () => {
    toast({
      title: '账户已删除',
      description: '您的账户及相关数据已被永久删除',
      variant: 'destructive',
    });
    setShowDeleteDialog(false);
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserCog className="w-5 h-5 text-blue-500" />
            个人信息
          </CardTitle>
          <CardDescription>管理您的个人资料和账户信息</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Avatar */}
          <div className="flex items-center gap-4">
            <div className="relative">
              <Avatar className="w-20 h-20 cursor-pointer group" onClick={handleAvatarClick}>
                <AvatarImage src={avatar || ''} />
                <AvatarFallback className="bg-blue-500 text-white text-2xl group-hover:bg-blue-600 transition-colors">
                  {formData.name.slice(0, 1)}
                </AvatarFallback>
                {/* 悬停遮罩 */}
                <div className="absolute inset-0 bg-black/30 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Camera className="w-6 h-6 text-white" />
                </div>
              </Avatar>
              {/* 删除头像按钮 */}
              {avatar && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setAvatar(null);
                    toast({ title: '头像已移除' });
                  }}
                  className="absolute -top-1 -right-1 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
            <div>
              <Button variant="outline" size="sm" onClick={handleAvatarClick}>
                <Upload className="w-4 h-4 mr-2" />
                {avatar ? '更换头像' : '上传头像'}
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/jpg"
                className="hidden"
                onChange={handleFileChange}
              />
              <p className="text-xs text-muted-foreground mt-2">支持 JPG、PNG 格式，最大 2MB</p>
            </div>
          </div>

          <Separator />

          {/* Form */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>姓名</Label>
              <Input 
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>用户名</Label>
              <Input value="admin" disabled />
            </div>
            <div className="space-y-2">
              <Label>邮箱</Label>
              <Input 
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>手机号</Label>
              <Input 
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>
            <div className="space-y-2 col-span-2">
              <Label>职位</Label>
              <Input 
                value={formData.position}
                onChange={(e) => setFormData({ ...formData, position: e.target.value })}
              />
            </div>
          </div>

          <div className="flex justify-end">
            <Button onClick={handleSave} disabled={saving}>
              {saving ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : saved ? (
                <CheckCircle2 className="w-4 h-4 mr-2" />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              {saved ? '已保存' : '保存更改'}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-destructive">
            <AlertCircle className="w-5 h-5" />
            危险区域
          </CardTitle>
          <CardDescription>谨慎操作以下功能</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 rounded-lg bg-destructive/5">
            <div>
              <p className="font-medium">删除账户</p>
              <p className="text-sm text-muted-foreground">删除后数据将无法恢复</p>
            </div>
            <Button variant="destructive" onClick={() => setShowDeleteDialog(true)}>
              <Trash2 className="w-4 h-4 mr-2" />
              删除账户
            </Button>
          </div>

          {/* 删除确认弹窗 */}
          <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle className="flex items-center gap-2 text-destructive">
                  <AlertCircle className="w-5 h-5" />
                  确认删除账户
                </AlertDialogTitle>
                <AlertDialogDescription>
                  此操作将永久删除您的账户和所有相关数据，包括：
                  <ul className="list-disc list-inside mt-2 space-y-1">
                    <li>个人信息和设置</li>
                    <li>项目访问权限</li>
                    <li>操作历史记录</li>
                  </ul>
                  <p className="mt-3 font-medium text-foreground">此操作不可撤销，是否继续？</p>
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>取消</AlertDialogCancel>
                <AlertDialogAction 
                  onClick={handleDeleteAccount}
                  className="bg-destructive hover:bg-destructive/90"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  确认删除
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardContent>
      </Card>
    </div>
  );
}

// ─── 通知设置视图 ─────────────────────────────────────────────────────────
function NotificationSettingsView() {
  return (
    <div className="space-y-6 max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BellRing className="w-5 h-5 text-blue-500" />
            通知偏好
          </CardTitle>
          <CardDescription>配置您接收通知的方式和内容</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <h3 className="font-medium">邮件通知</h3>
            <div className="space-y-3">
              {[
                { id: 'project', label: '项目进度更新', desc: '当项目进度发生变化时' },
                { id: 'safety', label: '安全隐患提醒', desc: '发现新的安全隐患时' },
                { id: 'equipment', label: '设备维护提醒', desc: '设备需要维护时' },
                { id: 'document', label: '文档更新通知', desc: '相关文档有更新时' },
              ].map((item) => (
                <div key={item.id} className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{item.label}</p>
                    <p className="text-sm text-muted-foreground">{item.desc}</p>
                  </div>
                  <Switch defaultChecked={item.id !== 'document'} />
                </div>
              ))}
            </div>
          </div>

          <Separator />

          <div className="space-y-4">
            <h3 className="font-medium">系统通知</h3>
            <div className="space-y-3">
              {[
                { id: 'browser', label: '浏览器通知', desc: '在浏览器中显示通知' },
                { id: 'sound', label: '声音提醒', desc: '收到通知时播放声音' },
              ].map((item) => (
                <div key={item.id} className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{item.label}</p>
                    <p className="text-sm text-muted-foreground">{item.desc}</p>
                  </div>
                  <Switch defaultChecked={item.id === 'browser'} />
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ─── 外观设置视图 ─────────────────────────────────────────────────────────
function AppearanceSettingsView() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="space-y-6 max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="w-5 h-5 text-blue-500" />
            外观设置
          </CardTitle>
          <CardDescription>自定义界面外观和主题</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <h3 className="font-medium">主题模式</h3>
            <div className="grid grid-cols-3 gap-4">
              {[
                { id: 'light', label: '浅色', icon: '☀️' },
                { id: 'dark', label: '深色', icon: '🌙' },
                { id: 'system', label: '跟随系统', icon: '💻' },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTheme(t.id as 'light' | 'dark' | 'system')}
                  className={`p-4 rounded-lg border-2 text-center transition-all ${
                    theme === t.id
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-950'
                      : 'border-border hover:border-muted-foreground'
                  }`}
                >
                  <div className="text-2xl mb-2">{t.icon}</div>
                  <div className="font-medium">{t.label}</div>
                </button>
              ))}
            </div>
          </div>

          <Separator />

          <div className="space-y-4">
            <h3 className="font-medium">界面设置</h3>
            <div className="space-y-3">
              {[
                { id: 'compact', label: '紧凑模式', desc: '减小间距，显示更多内容' },
                { id: 'animation', label: '动画效果', desc: '启用界面过渡动画' },
                { id: 'sidebar', label: '侧边栏折叠', desc: '默认折叠侧边栏' },
              ].map((item) => (
                <div key={item.id} className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{item.label}</p>
                    <p className="text-sm text-muted-foreground">{item.desc}</p>
                  </div>
                  <Switch defaultChecked={item.id === 'animation'} />
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ─── 权限管理视图 ─────────────────────────────────────────────────────────
function PermissionsSettingsView() {
  const usersData = [
    { id: 1, name: '张建国', role: '管理员', email: 'zhang@civil.com', status: 'active' },
    { id: 2, name: '李明华', role: '项目经理', email: 'li@civil.com', status: 'active' },
    { id: 3, name: '王志强', role: '安全员', email: 'wang@civil.com', status: 'active' },
    { id: 4, name: '陈丽华', role: '资料员', email: 'chen@civil.com', status: 'inactive' },
  ];

  const rolesData = [
    { id: 'admin', name: '管理员', description: '拥有所有权限', users: 1 },
    { id: 'manager', name: '项目经理', description: '管理项目相关权限', users: 3 },
    { id: 'safety', name: '安全员', description: '安全管理相关权限', users: 2 },
    { id: 'viewer', name: '查看者', description: '只读权限', users: 5 },
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lock className="w-5 h-5 text-blue-500" />
            用户管理
          </CardTitle>
          <CardDescription>管理系统用户和权限分配</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {usersData.map((user) => (
              <div key={user.id} className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                <div className="flex items-center gap-3">
                  <Avatar className="w-10 h-10">
                    <AvatarFallback className="bg-blue-500 text-white">
                      {user.name.slice(0, 1)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">{user.name}</p>
                    <p className="text-sm text-muted-foreground">{user.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <Badge variant={user.status === 'active' ? 'default' : 'secondary'}>
                    {user.status === 'active' ? '活跃' : '停用'}
                  </Badge>
                  <Select defaultValue={user.role}>
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="管理员">管理员</SelectItem>
                      <SelectItem value="项目经理">项目经理</SelectItem>
                      <SelectItem value="安全员">安全员</SelectItem>
                      <SelectItem value="资料员">资料员</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-green-500" />
            角色权限
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {rolesData.map((role) => (
              <Card key={role.id} className="bg-muted/50">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold">{role.name}</h3>
                      <p className="text-sm text-muted-foreground">{role.description}</p>
                    </div>
                    <Badge variant="secondary">{role.users} 人</Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ─── AI 配置视图 ──────────────────────────────────────────────────────────
function AISettingsView() {
  const [showKey, setShowKey] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<'idle' | 'success' | 'fail'>('idle');
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  // 从 localStorage 读取已保存配置
  const loadConfig = () => {
    try {
      const cfg = localStorage.getItem('ai_config');
      if (cfg) return JSON.parse(cfg);
    } catch { /* ignore */ }
    return { apiKey: '', model: 'deepseek-chat', maxTokens: 1000, temperature: '0.7' };
  };

  const [config, setConfig] = useState(loadConfig);

  const handleSave = () => {
    setSaving(true);
    setTimeout(() => {
      localStorage.setItem('ai_config', JSON.stringify(config));
      setSaving(false);
      setSaved(true);
      setTestResult('idle');
      setTimeout(() => setSaved(false), 2500);
    }, 600);
  };

  const handleTest = async () => {
    if (!config.apiKey.trim()) {
      setTestResult('fail');
      return;
    }
    setTesting(true);
    setTestResult('idle');
    try {
      // 临时写入 localStorage 让 aiApi 能读到
      const prev = localStorage.getItem('ai_config');
      localStorage.setItem('ai_config', JSON.stringify(config));
      const resp = await fetch('/api/ai/status', {
        headers: { 'x-api-key': config.apiKey },
      });
      const data = await resp.json();
      // 恢复
      if (prev !== null) localStorage.setItem('ai_config', prev);
      else localStorage.removeItem('ai_config');
      setTestResult(data.data?.status === 'online' ? 'success' : 'fail');
    } catch {
      setTestResult('fail');
    } finally {
      setTesting(false);
    }
  };

  const maskedKey = config.apiKey
    ? config.apiKey.slice(0, 6) + '****' + config.apiKey.slice(-4)
    : '';

  return (
    <div className="space-y-6 max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bot className="w-5 h-5 text-blue-500" />
            AI 助手配置
          </CardTitle>
          <CardDescription>配置 DeepSeek AI 接口，API Key 仅存储在本地浏览器中，不会上传至服务器</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* API Key */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Key className="w-4 h-4" />
              DeepSeek API Key
            </Label>
            <div className="relative">
              <Input
                type={showKey ? 'text' : 'password'}
                placeholder="sk-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                value={config.apiKey}
                onChange={e => setConfig({ ...config, apiKey: e.target.value })}
                className="pr-10 font-mono text-sm"
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {config.apiKey && !showKey && (
              <p className="text-xs text-muted-foreground">当前：{maskedKey}</p>
            )}
            <div className="flex items-start gap-2 p-3 rounded-lg bg-blue-50 dark:bg-blue-950/30 text-sm text-blue-700 dark:text-blue-300">
              <Info className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                前往{' '}
                <a href="https://platform.deepseek.com/api_keys" target="_blank" rel="noopener noreferrer" className="underline font-medium">
                  platform.deepseek.com
                </a>{' '}
                获取您的 API Key。Key 仅保存在本地 localStorage，不经过任何第三方服务器。
              </span>
            </div>
          </div>

          <Separator />

          {/* 模型选择 */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Cpu className="w-4 h-4" />
              模型选择
            </Label>
            <Select value={config.model} onValueChange={v => setConfig({ ...config, model: v })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="deepseek-chat">deepseek-chat（通用，推荐）</SelectItem>
                <SelectItem value="deepseek-reasoner">deepseek-reasoner（推理增强）</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Separator />

          {/* 测试连接 */}
          <div className="space-y-3">
            <Label>连接测试</Label>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                onClick={handleTest}
                disabled={testing || !config.apiKey.trim()}
              >
                {testing ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Wifi className="w-4 h-4 mr-2" />
                )}
                {testing ? '测试中...' : '测试连接'}
              </Button>
              {testResult === 'success' && (
                <div className="flex items-center gap-2 text-green-600 text-sm">
                  <CheckCircle2 className="w-4 h-4" />
                  连接成功，API Key 有效
                </div>
              )}
              {testResult === 'fail' && (
                <div className="flex items-center gap-2 text-red-600 text-sm">
                  <WifiOff className="w-4 h-4" />
                  {config.apiKey.trim() ? '连接失败，请检查 API Key 是否正确' : '请先填写 API Key'}
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end">
            <Button onClick={handleSave} disabled={saving}>
              {saving ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : saved ? (
                <CheckCircle2 className="w-4 h-4 mr-2" />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              {saved ? '已保存到本地' : '保存配置'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 安全说明 */}
      <Card className="border-amber-200 dark:border-amber-800">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Shield className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-medium text-sm">安全提示</p>
              <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                <li>API Key 仅存储在您本地浏览器的 localStorage 中</li>
                <li>每次请求时从浏览器直接传递给后端，不做任何持久化存储</li>
                <li>请勿在公共设备上保存 API Key</li>
                <li>如 Key 泄露，请立即在 DeepSeek 平台撤销</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ─── 主组件 ───────────────────────────────────────────────────────────────
interface SettingsProps {
  subView?: string;
}

export function Settings({ subView = 'account' }: SettingsProps) {
  const renderSubView = () => {
    switch (subView) {
      case 'account':
        return <AccountSettingsView />;
      case 'notifications':
        return <NotificationSettingsView />;
      case 'appearance':
        return <AppearanceSettingsView />;
      case 'permissions':
        return <PermissionsSettingsView />;
      case 'ai-config':
        return <AISettingsView />;
      default:
        return <AccountSettingsView />;
    }
  };

  return (
    <div className="p-4 md:p-6 animate-fade-in">
      {renderSubView()}
    </div>
  );
}
