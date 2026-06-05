import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Sparkles, Loader2, Copy, Check, RefreshCw } from 'lucide-react';
import { streamChat, getApiKey, type AIMessage } from '@/lib/ai';
import { cn } from '@/lib/utils';

interface AIAnalyzeButtonProps {
  label: string;
  description?: string;
  buildMessages: () => AIMessage[];
  variant?: 'default' | 'outline' | 'ghost';
  size?: 'default' | 'sm' | 'xs';
  className?: string;
  badgeType?: 'project' | 'safety' | 'equipment';
}

function MarkdownText({ content }: { content: string }) {
  const lines = content.split('\n');
  return (
    <div className="space-y-1 text-sm leading-relaxed">
      {lines.map((line, i) => {
        if (line.startsWith('### ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1 text-foreground">{line.slice(4)}</h3>;
        if (line.startsWith('## ')) return <h2 key={i} className="font-bold text-base mt-3 mb-1 text-foreground">{line.slice(3)}</h2>;
        if (line.startsWith('# ')) return <h1 key={i} className="font-bold text-lg mt-3 mb-1 text-foreground">{line.slice(2)}</h1>;
        if (line.startsWith('- ') || line.startsWith('• ')) {
          return <div key={i} className="flex gap-2 ml-2"><span className="text-primary mt-0.5">•</span><span>{line.slice(2)}</span></div>;
        }
        if (/^\d+\.\s/.test(line)) {
          const num = line.match(/^(\d+)\.\s/)?.[1];
          return <div key={i} className="flex gap-2 ml-2"><span className="text-primary font-medium min-w-[20px]">{num}.</span><span>{line.replace(/^\d+\.\s/, '')}</span></div>;
        }
        if (line === '') return <div key={i} className="h-1" />;
        const parts = line.split(/(\*\*[^*]+\*\*)/g);
        return (
          <p key={i}>
            {parts.map((part, j) =>
              part.startsWith('**') && part.endsWith('**')
                ? <strong key={j} className="font-semibold">{part.slice(2, -2)}</strong>
                : part
            )}
          </p>
        );
      })}
    </div>
  );
}

export function AIAnalyzeButton({
  label,
  description,
  buildMessages,
  variant = 'outline',
  size = 'sm',
  className,
  badgeType,
}: AIAnalyzeButtonProps) {
  const [open, setOpen] = useState(false);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const hasApiKey = !!getApiKey();

  const badgeColors = {
    project: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    safety: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300',
    equipment: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
  };

  const run = async () => {
    setContent('');
    setLoading(true);

    const messages = buildMessages();
    try {
      for await (const chunk of streamChat(messages)) {
        if (chunk.content) {
          setContent(prev => prev + chunk.content);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleOpen = () => {
    if (!hasApiKey) {
      alert('请先在系统设置中配置 DeepSeek API Key');
      return;
    }
    setOpen(true);
    setContent('');
    // auto-run
    setTimeout(run, 100);
  };

  const copy = async () => {
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <Button
        variant={variant}
        size={size as any}
        onClick={handleOpen}
        className={cn('gap-1.5', className)}
      >
        <Sparkles className="h-3.5 w-3.5" />
        {label}
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col">
          <DialogHeader>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500/20 to-purple-500/20 border border-blue-400/20 flex items-center justify-center">
                <Sparkles className="h-4 w-4 text-blue-400" />
              </div>
              <div>
                <DialogTitle>{label}</DialogTitle>
                {description && (
                  <DialogDescription className="text-xs mt-0.5">{description}</DialogDescription>
                )}
              </div>
              {badgeType && (
                <span className={cn('ml-auto text-xs px-2 py-0.5 rounded-full font-medium', badgeColors[badgeType])}>
                  AI 生成
                </span>
              )}
            </div>
          </DialogHeader>

          <ScrollArea className="flex-1 min-h-[300px] max-h-[60vh]">
            <div className="pr-4">
              {loading && !content && (
                <div className="flex items-center gap-3 py-8 justify-center text-muted-foreground">
                  <Loader2 className="h-5 w-5 animate-spin text-blue-400" />
                  <span className="text-sm">AI 正在分析中…</span>
                </div>
              )}
              {content && (
                <div className="py-2">
                  <MarkdownText content={content} />
                  {loading && <span className="inline-block w-1 h-4 bg-blue-400 animate-pulse ml-0.5 align-middle" />}
                </div>
              )}
            </div>
          </ScrollArea>

          <div className="flex items-center justify-between pt-3 border-t mt-2">
            <p className="text-[11px] text-muted-foreground">由 DeepSeek 驱动 · 内容仅供参考</p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={run} disabled={loading} className="gap-1.5 h-8">
                <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} />
                重新生成
              </Button>
              <Button variant="outline" size="sm" onClick={copy} disabled={!content} className="gap-1.5 h-8">
                {copied ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? '已复制' : '复制'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
