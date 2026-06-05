import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import {
  Bot,
  Send,
  X,
  Sparkles,
  Loader2,
  Copy,
  Check,
  Trash2,
} from 'lucide-react';
import { streamChat, buildFreeQAMessages, getApiKey, type AIMessage } from '@/lib/ai';
import { cn } from '@/lib/utils';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface QuickAction {
  label: string;
  prompt: string;
  icon: string;
}

const QUICK_ACTIONS: QuickAction[] = [
  { label: '项目进度总结', prompt: '请帮我总结当前各项目的进度情况，并给出管理建议', icon: '📊' },
  { label: '安全风险分析', prompt: '请分析当前施工现场的安全风险，并给出整改优先级建议', icon: '🛡️' },
  { label: '设备健康报告', prompt: '请生成当前设备状态的健康报告，并给出维护建议', icon: '🔧' },
  { label: '人力资源优化', prompt: '请分析当前人员配置情况，给出优化建议', icon: '👥' },
];

function MarkdownText({ content }: { content: string }) {
  const lines = content.split('\n');
  return (
    <div className="space-y-1 text-sm leading-relaxed">
      {lines.map((line, i) => {
        if (line.startsWith('### ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(4)}</h3>;
        if (line.startsWith('## ')) return <h2 key={i} className="font-bold text-base mt-3 mb-1">{line.slice(3)}</h2>;
        if (line.startsWith('# ')) return <h1 key={i} className="font-bold text-lg mt-3 mb-1">{line.slice(2)}</h1>;
        if (line.startsWith('- ') || line.startsWith('• ')) {
          return <div key={i} className="flex gap-2 ml-2"><span className="text-primary mt-0.5">•</span><span>{line.slice(2)}</span></div>;
        }
        if (/^\d+\.\s/.test(line)) {
          const num = line.match(/^(\d+)\.\s/)?.[1];
          return <div key={i} className="flex gap-2 ml-2"><span className="text-primary font-medium min-w-[20px]">{num}.</span><span>{line.replace(/^\d+\.\s/, '')}</span></div>;
        }
        if (line.startsWith('**') && line.endsWith('**')) {
          return <p key={i} className="font-semibold">{line.slice(2, -2)}</p>;
        }
        if (line === '') return <div key={i} className="h-1" />;
        // inline bold
        const parts = line.split(/(\*\*[^*]+\*\*)/g);
        return (
          <p key={i}>
            {parts.map((part, j) =>
              part.startsWith('**') && part.endsWith('**')
                ? <strong key={j}>{part.slice(2, -2)}</strong>
                : part
            )}
          </p>
        );
      })}
    </div>
  );
}

export function AIAssistant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<boolean>(false);
  const hasApiKey = !!getApiKey();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: text.trim(),
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    abortRef.current = false;

    const assistantId = (Date.now() + 1).toString();
    const assistantMsg: ChatMessage = {
      id: assistantId,
      role: 'assistant',
      content: '',
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, assistantMsg]);

    const history: AIMessage[] = messages
      .slice(-10)
      .map(m => ({ role: m.role, content: m.content }));

    const aiMessages = buildFreeQAMessages(text.trim(), undefined);
    // prepend history
    if (history.length > 0) {
      aiMessages.splice(1, 0, ...history);
    }

    try {
      for await (const chunk of streamChat(aiMessages)) {
        if (abortRef.current) break;
        if (chunk.content) {
          setMessages(prev =>
            prev.map(m =>
              m.id === assistantId
                ? { ...m, content: m.content + chunk.content }
                : m
            )
          );
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const copyMessage = async (id: string, content: string) => {
    await navigator.clipboard.writeText(content);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const clearMessages = () => setMessages([]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="gap-2 border-primary/30 bg-primary/5 hover:bg-primary/10 text-primary"
        >
          <Sparkles className="h-4 w-4" />
          AI 助手
        </Button>
      </SheetTrigger>

      <SheetContent side="right" className="w-[420px] sm:w-[480px] p-0 flex flex-col">
        {/* Header */}
        <SheetHeader className="px-4 py-3 border-b bg-gradient-to-r from-blue-950 to-slate-900 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-blue-500/20 border border-blue-400/30 flex items-center justify-center">
                <Bot className="h-4 w-4 text-blue-300" />
              </div>
              <div>
                <SheetTitle className="text-white text-sm font-semibold">AI 智能助手</SheetTitle>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <div className={cn("w-1.5 h-1.5 rounded-full", hasApiKey ? "bg-green-400 animate-pulse" : "bg-yellow-400")} />
                  <span className="text-xs text-blue-200/80">
                    {hasApiKey ? 'DeepSeek 已连接' : '请先配置 API Key'}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {messages.length > 0 && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-white/60 hover:text-white hover:bg-white/10"
                  onClick={clearMessages}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-white/60 hover:text-white hover:bg-white/10"
                onClick={() => setOpen(false)}
              >
                <X className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </SheetHeader>

        {/* Messages */}
        <ScrollArea className="flex-1 px-4" ref={scrollRef as any}>
          <div className="py-4 space-y-4">
            {messages.length === 0 && (
              <div className="space-y-4">
                {/* Welcome */}
                <div className="text-center py-6">
                  <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 border border-blue-400/20 flex items-center justify-center mb-3">
                    <Sparkles className="h-8 w-8 text-blue-400" />
                  </div>
                  <h3 className="font-semibold text-foreground mb-1">土木工程 AI 顾问</h3>
                  <p className="text-xs text-muted-foreground max-w-[260px] mx-auto">
                    基于 DeepSeek 大模型，提供项目总结、安全分析、设备报告等智能服务
                  </p>
                </div>

                {/* Quick actions */}
                {!hasApiKey && (
                  <div className="rounded-lg border border-yellow-200 bg-yellow-50 dark:border-yellow-800/50 dark:bg-yellow-900/20 p-3 text-xs text-yellow-700 dark:text-yellow-400">
                    ⚠️ 请前往 <strong>系统设置 → AI 配置</strong> 填写 DeepSeek API Key 后开始使用。
                  </div>
                )}

                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground px-1">快捷操作</p>
                  {QUICK_ACTIONS.map((action) => (
                    <button
                      key={action.label}
                      onClick={() => sendMessage(action.prompt)}
                      disabled={loading || !hasApiKey}
                      className="w-full text-left px-3 py-2.5 rounded-lg border border-border hover:border-primary/40 hover:bg-primary/5 transition-all group disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="text-lg">{action.icon}</span>
                        <div>
                          <p className="text-sm font-medium group-hover:text-primary transition-colors">{action.label}</p>
                          <p className="text-xs text-muted-foreground line-clamp-1">{action.prompt}</p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg) => (
              <div
                key={msg.id}
                className={cn(
                  'flex gap-2.5',
                  msg.role === 'user' ? 'justify-end' : 'justify-start'
                )}
              >
                {msg.role === 'assistant' && (
                  <div className="w-7 h-7 rounded-full bg-blue-500/10 border border-blue-400/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Bot className="h-3.5 w-3.5 text-blue-400" />
                  </div>
                )}

                <div
                  className={cn(
                    'max-w-[85%] rounded-2xl px-3.5 py-2.5 relative group',
                    msg.role === 'user'
                      ? 'bg-primary text-primary-foreground rounded-tr-sm'
                      : 'bg-muted border border-border rounded-tl-sm'
                  )}
                >
                  {msg.role === 'assistant' ? (
                    <MarkdownText content={msg.content || (loading ? '▋' : '')} />
                  ) : (
                    <p className="text-sm leading-relaxed">{msg.content}</p>
                  )}

                  {msg.role === 'assistant' && msg.content && (
                    <button
                      onClick={() => copyMessage(msg.id, msg.content)}
                      className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-background/50"
                    >
                      {copiedId === msg.id
                        ? <Check className="h-3 w-3 text-green-500" />
                        : <Copy className="h-3 w-3 text-muted-foreground" />
                      }
                    </button>
                  )}

                  <p className={cn(
                    'text-[10px] mt-1.5',
                    msg.role === 'user' ? 'text-primary-foreground/60 text-right' : 'text-muted-foreground'
                  )}>
                    {msg.timestamp.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>

                {msg.role === 'user' && (
                  <div className="w-7 h-7 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-xs font-medium text-primary">我</span>
                  </div>
                )}
              </div>
            ))}

            {loading && messages[messages.length - 1]?.role === 'user' && (
              <div className="flex gap-2.5 justify-start">
                <div className="w-7 h-7 rounded-full bg-blue-500/10 border border-blue-400/20 flex items-center justify-center flex-shrink-0">
                  <Bot className="h-3.5 w-3.5 text-blue-400" />
                </div>
                <div className="bg-muted border border-border rounded-2xl rounded-tl-sm px-4 py-3">
                  <div className="flex gap-1 items-center">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Input */}
        <div className="px-4 py-3 border-t bg-background">
          <div className="flex gap-2 items-end">
            <div className="flex-1 relative">
              <Textarea
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={hasApiKey ? '输入问题，Enter 发送，Shift+Enter 换行…' : '请先配置 API Key'}
                disabled={loading || !hasApiKey}
                rows={1}
                className="min-h-[40px] max-h-[120px] resize-none pr-2 py-2.5 text-sm"
              />
            </div>
            <Button
              size="icon"
              className="h-10 w-10 flex-shrink-0"
              onClick={() => sendMessage(input)}
              disabled={!input.trim() || loading || !hasApiKey}
            >
              {loading
                ? <Loader2 className="h-4 w-4 animate-spin" />
                : <Send className="h-4 w-4" />
              }
            </Button>
          </div>
          <p className="text-[10px] text-muted-foreground mt-1.5 text-center">
            由 DeepSeek 驱动 · 内容仅供参考
          </p>
        </div>
      </SheetContent>
    </Sheet>
  );
}
