import { useState, useEffect, useRef, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Bot,
  Send,
  User,
  Sparkles,
  RefreshCw,
  ChevronRight,
  Wifi,
  WifiOff,
  Loader2,
  Copy,
  Check,
  Trash2,
  Key,
  AlertTriangle,
} from 'lucide-react';
import { aiApi } from '@/services/api';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  loading?: boolean;
}

// 读取 AI 配置
function loadAiConfig() {
  try {
    const cfg = localStorage.getItem('ai_config');
    if (cfg) return JSON.parse(cfg);
  } catch { /* ignore */ }
  return { apiKey: '', model: 'deepseek-chat' };
}

// ─── 消息气泡 ─────────────────────────────────────────────────────────────
function MessageBubble({ msg }: { msg: Message }) {
  const [copied, setCopied] = useState(false);
  const isUser = msg.role === 'user';

  const handleCopy = () => {
    navigator.clipboard.writeText(msg.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'} group`}>
      {/* 头像 */}
      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
        isUser ? 'bg-primary text-primary-foreground' : 'bg-gradient-to-br from-blue-500 to-purple-600'
      }`}>
        {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4 text-white" />}
      </div>

      {/* 内容 */}
      <div className={`max-w-[75%] space-y-1 ${isUser ? 'items-end' : 'items-start'} flex flex-col`}>
        <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
          isUser
            ? 'bg-primary text-primary-foreground rounded-tr-sm'
            : 'bg-muted rounded-tl-sm'
        }`}>
          {msg.loading ? (
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          ) : msg.content}
        </div>
        <div className={`flex items-center gap-1 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
          <span className="text-xs text-muted-foreground">
            {msg.timestamp.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
          </span>
          {!msg.loading && !isUser && (
            <button
              onClick={handleCopy}
              className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-accent"
              title="复制"
            >
              {copied ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3 text-muted-foreground" />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── AI 助手主组件 ─────────────────────────────────────────────────────────
export function AIAssistant({ onGoToSettings }: { onGoToSettings?: () => void }) {
  const aiConfig = loadAiConfig();
  const hasApiKey = !!aiConfig.apiKey?.trim();

  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: '你好！我是**智工助手**，专业的土木工程AI助手 🏗️\n\n我可以帮你：\n• 回答土木工程专业问题\n• 分析项目进度与风险\n• 提供安全管理建议\n• 解读工程规范标准\n\n请问有什么可以帮助您的？',
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [apiStatus, setApiStatus] = useState<'checking' | 'online' | 'offline' | 'unconfigured'>(
    hasApiKey ? 'checking' : 'unconfigured'
  );
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [conversationId] = useState(`conv-${Date.now()}`);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => { scrollToBottom(); }, [messages, scrollToBottom]);

  useEffect(() => {
    if (hasApiKey) {
      aiApi.getStatus().then(res => {
        setApiStatus(res.success && res.data?.status === 'online' ? 'online' : 'offline');
      }).catch(() => setApiStatus('offline'));
    }

    aiApi.getSuggestions().then(res => {
      if (res.success) setSuggestions(res.data);
    });
  }, [hasApiKey]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    if (!hasApiKey) {
      return; // 无 key 时不允许发送
    }

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date(),
    };

    const loadingMsg: Message = {
      id: `loading-${Date.now()}`,
      role: 'assistant',
      content: '',
      timestamp: new Date(),
      loading: true,
    };

    setMessages(prev => [...prev, userMsg, loadingMsg]);
    setInput('');
    setLoading(true);

    try {
      const history = [...messages, userMsg]
        .filter(m => !m.loading && m.id !== 'welcome')
        .map(m => ({ role: m.role, content: m.content }));

      const res = await aiApi.chat(history, conversationId, aiConfig.model);

      setMessages(prev => prev.map(m =>
        m.loading ? {
          ...m,
          id: `ai-${Date.now()}`,
          content: res.success
            ? res.data.reply
            : '抱歉，AI 服务暂时不可用，请稍后再试。',
          loading: false,
        } : m
      ));
    } catch {
      setMessages(prev => prev.map(m =>
        m.loading ? {
          ...m,
          id: `ai-err-${Date.now()}`,
          content: '网络连接异常，请检查网络后重试。',
          loading: false,
        } : m
      ));
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const clearChat = () => {
    setMessages([{
      id: 'welcome-new',
      role: 'assistant',
      content: '对话已清空，请继续提问。',
      timestamp: new Date(),
    }]);
  };

  return (
    <div className="p-4 md:p-6 animate-fade-in h-full flex flex-col gap-4">
      {/* 未配置 Key 时的提示 Banner */}
      {!hasApiKey && (
        <div className="flex items-start gap-3 p-4 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800">
          <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-medium text-amber-800 dark:text-amber-200 text-sm">尚未配置 API Key</p>
            <p className="text-sm text-amber-700 dark:text-amber-300 mt-0.5">
              请前往 <strong>系统设置 → AI 配置</strong> 填写您自己的 DeepSeek API Key，配置完成后即可使用 AI 助手。
            </p>
          </div>
          {onGoToSettings && (
            <Button size="sm" variant="outline" onClick={onGoToSettings} className="shrink-0 border-amber-300 text-amber-700 hover:bg-amber-100">
              <Key className="w-3.5 h-3.5 mr-1.5" />去配置
            </Button>
          )}
        </div>
      )}

      {/* 顶部状态栏 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
            <Bot className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="font-bold text-lg">智工 AI 助手</h2>
            <div className="flex items-center gap-1.5">
              {apiStatus === 'checking' ? (
                <><Loader2 className="w-3 h-3 animate-spin text-muted-foreground" /><span className="text-xs text-muted-foreground">检测中...</span></>
              ) : apiStatus === 'online' ? (
                <><Wifi className="w-3 h-3 text-green-500" /><span className="text-xs text-green-600">DeepSeek 已连接</span></>
              ) : apiStatus === 'unconfigured' ? (
                <><Key className="w-3 h-3 text-amber-500" /><span className="text-xs text-amber-600">未配置 API Key</span></>
              ) : (
                <><WifiOff className="w-3 h-3 text-destructive" /><span className="text-xs text-destructive">连接异常</span></>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="text-xs">
            <Sparkles className="w-3 h-3 mr-1" />{aiConfig.model || 'deepseek-chat'}
          </Badge>
          <Button variant="ghost" size="sm" onClick={clearChat} title="清空对话">
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-4 flex-1 min-h-0" style={{ minHeight: '60vh' }}>
        {/* 对话区域 */}
        <Card className="flex-1 flex flex-col min-h-0">
          <CardContent className="flex-1 overflow-y-auto p-4 space-y-4" style={{ maxHeight: 'calc(100vh - 340px)', minHeight: 400 }}>
            {messages.map(msg => (
              <MessageBubble key={msg.id} msg={msg} />
            ))}
            <div ref={messagesEndRef} />
          </CardContent>

          <div className="border-t p-4">
            <div className="flex gap-2">
              <Input
                ref={inputRef}
                placeholder={hasApiKey ? '输入问题，按 Enter 发送...' : '请先在系统设置中配置 API Key'}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={loading || !hasApiKey}
                className="flex-1"
              />
              <Button
                onClick={() => sendMessage(input)}
                disabled={loading || !input.trim() || !hasApiKey}
                className="shrink-0"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-2">由 DeepSeek 提供支持 · 专注土木工程领域</p>
          </div>
        </Card>

        {/* 右侧推荐问题 */}
        <div className="w-full lg:w-64 shrink-0 space-y-3">
          <Card>
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-sm flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-500" />
                推荐问题
              </CardTitle>
            </CardHeader>
            <CardContent className="px-3 pb-4 space-y-2">
              {suggestions.length === 0 ? (
                Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-10" />)
              ) : suggestions.map(s => (
                <button
                  key={s.id}
                  onClick={() => sendMessage(s.text)}
                  disabled={loading || !hasApiKey}
                  className="w-full text-left p-2.5 rounded-lg border text-sm hover:bg-accent hover:border-primary/30 transition-all group flex items-start gap-2 disabled:opacity-50"
                >
                  <ChevronRight className="w-3 h-3 mt-0.5 text-muted-foreground group-hover:text-primary shrink-0" />
                  <span className="text-muted-foreground group-hover:text-foreground leading-snug">{s.text}</span>
                </button>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-sm flex items-center gap-2">
                <RefreshCw className="w-4 h-4 text-blue-500" />
                使用说明
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <ul className="space-y-1.5 text-xs text-muted-foreground">
                <li>• Enter 发送，Shift+Enter 换行</li>
                <li>• 支持工程专业问题解答</li>
                <li>• 悬停消息可复制内容</li>
                <li>• 保留最近 10 条对话上下文</li>
                <li>• API Key 请在设置中自行配置</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}


