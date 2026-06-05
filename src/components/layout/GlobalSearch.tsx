import { useState, useEffect, useRef, useCallback } from 'react';
import { Search, X, ArrowRight, FolderKanban, Users, HardHat, FileText, ShieldAlert, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { projectApi, personnelApi, equipmentApi, documentApi, safetyApi } from '@/services/api';

interface SearchResult {
  id: string;
  title: string;
  subtitle: string;
  type: 'project' | 'personnel' | 'equipment' | 'document' | 'safety';
  view: string;
  subView?: string;
  badge?: string;
  badgeColor?: string;
}

interface GlobalSearchProps {
  onNavigate?: (view: string, subView?: string) => void;
}

const typeConfig = {
  project: { label: '项目', icon: FolderKanban, color: 'text-blue-500', bg: 'bg-blue-500/10' },
  personnel: { label: '人员', icon: Users, color: 'text-green-500', bg: 'bg-green-500/10' },
  equipment: { label: '设备', icon: HardHat, color: 'text-orange-500', bg: 'bg-orange-500/10' },
  document: { label: '文档', icon: FileText, color: 'text-purple-500', bg: 'bg-purple-500/10' },
  safety: { label: '安全', icon: ShieldAlert, color: 'text-red-500', bg: 'bg-red-500/10' },
};

export function GlobalSearch({ onNavigate }: GlobalSearchProps) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const debounceTimer = useRef<ReturnType<typeof setTimeout>>();

  // 执行搜索
  const doSearch = useCallback(async (q: string) => {
    if (!q.trim()) {
      setResults([]);
      return;
    }
    setLoading(true);
    try {
      const [projectsRes, personnelRes, equipmentRes, documentsRes, safetyRes] = await Promise.allSettled([
        projectApi.getProjects({ search: q, pageSize: 3 }),
        personnelApi.getEmployees({ search: q }),
        equipmentApi.getEquipment({ search: q }),
        documentApi.getDocuments({ search: q }),
        safetyApi.getHazards({ search: q }),
      ]);

      const merged: SearchResult[] = [];

      // 项目结果
      if (projectsRes.status === 'fulfilled') {
        const projects = projectsRes.value?.data?.items || projectsRes.value?.data || [];
        (Array.isArray(projects) ? projects : []).slice(0, 3).forEach((p: any) => {
          merged.push({
            id: p.id,
            title: p.name,
            subtitle: p.location || p.manager || '工程项目',
            type: 'project',
            view: 'projects',
            badge: p.status === 'active' ? '进行中' : p.status === 'completed' ? '已完成' : p.status,
            badgeColor: p.status === 'active' ? 'bg-green-500/10 text-green-600' : 'bg-gray-500/10 text-gray-600',
          });
        });
      }

      // 人员结果
      if (personnelRes.status === 'fulfilled') {
        const persons = personnelRes.value?.data || [];
        (Array.isArray(persons) ? persons : []).slice(0, 3).forEach((p: any) => {
          merged.push({
            id: p.id,
            title: p.name,
            subtitle: `${p.department || ''} · ${p.position || ''}`.replace(/^ · | · $/, ''),
            type: 'personnel',
            view: 'personnel',
            subView: 'employees',
            badge: p.status === 'active' ? '在岗' : '离岗',
            badgeColor: p.status === 'active' ? 'bg-green-500/10 text-green-600' : 'bg-gray-500/10 text-gray-600',
          });
        });
      }

      // 设备结果
      if (equipmentRes.status === 'fulfilled') {
        const equips = equipmentRes.value?.data || [];
        (Array.isArray(equips) ? equips : []).slice(0, 3).forEach((e: any) => {
          merged.push({
            id: e.id,
            title: e.name,
            subtitle: e.location || e.type || '施工设备',
            type: 'equipment',
            view: 'equipment',
            badge: e.status === 'working' ? '运行中' : e.status === 'maintenance' ? '维修中' : e.status,
            badgeColor: e.status === 'working' ? 'bg-green-500/10 text-green-600' : 'bg-yellow-500/10 text-yellow-600',
          });
        });
      }

      // 文档结果
      if (documentsRes.status === 'fulfilled') {
        const docs = documentsRes.value?.data || [];
        (Array.isArray(docs) ? docs : []).slice(0, 3).forEach((d: any) => {
          merged.push({
            id: d.id,
            title: d.title || d.name,
            subtitle: d.type || d.project || '项目文档',
            type: 'document',
            view: 'documents',
            subView: 'project-docs',
            badge: d.type,
            badgeColor: 'bg-purple-500/10 text-purple-600',
          });
        });
      }

      // 安全隐患结果
      if (safetyRes.status === 'fulfilled') {
        const hazards = safetyRes.value?.data || [];
        (Array.isArray(hazards) ? hazards : []).slice(0, 2).forEach((h: any) => {
          merged.push({
            id: h.id,
            title: h.title,
            subtitle: h.location || '安全隐患',
            type: 'safety',
            view: 'safety',
            subView: 'hazards',
            badge: h.level === 'high' ? '高风险' : h.level === 'medium' ? '中风险' : '低风险',
            badgeColor: h.level === 'high' ? 'bg-red-500/10 text-red-600' : h.level === 'medium' ? 'bg-yellow-500/10 text-yellow-600' : 'bg-green-500/10 text-green-600',
          });
        });
      }

      setResults(merged);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // 防抖搜索
  useEffect(() => {
    clearTimeout(debounceTimer.current);
    if (query.trim()) {
      debounceTimer.current = setTimeout(() => doSearch(query), 300);
    } else {
      setResults([]);
    }
    return () => clearTimeout(debounceTimer.current);
  }, [query, doSearch]);

  // 点击外部关闭
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // 键盘导航
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen || results.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex(i => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex(i => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault();
      const r = results[activeIndex];
      handleSelect(r);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      inputRef.current?.blur();
    }
  };

  const handleSelect = (r: SearchResult) => {
    onNavigate?.(r.view, r.subView);
    setQuery('');
    setIsOpen(false);
    setResults([]);
    setActiveIndex(-1);
  };

  // 按类型分组
  const grouped = results.reduce((acc, r) => {
    if (!acc[r.type]) acc[r.type] = [];
    acc[r.type].push(r);
    return acc;
  }, {} as Record<string, SearchResult[]>);
  const typeOrder: SearchResult['type'][] = ['project', 'personnel', 'equipment', 'document', 'safety'];

  return (
    <div className="relative" ref={dropdownRef}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
        <Input
          ref={inputRef}
          value={query}
          onChange={e => { setQuery(e.target.value); setIsOpen(true); setActiveIndex(-1); }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="搜索项目、设备、人员..."
          className="pl-9 pr-8 w-64 h-9 transition-all focus:w-80"
        />
        {query && (
          <button
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            onClick={() => { setQuery(''); setResults([]); inputRef.current?.focus(); }}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
        {loading && (
          <Loader2 className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground animate-spin" />
        )}
      </div>

      {/* 搜索结果下拉 */}
      {isOpen && query.trim() && (
        <div className="absolute top-full mt-2 left-0 w-96 bg-popover border border-border rounded-xl shadow-xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150">
          {loading && results.length === 0 ? (
            <div className="py-10 flex flex-col items-center gap-2 text-muted-foreground">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span className="text-sm">搜索中...</span>
            </div>
          ) : results.length === 0 ? (
            <div className="py-10 flex flex-col items-center gap-2 text-muted-foreground">
              <Search className="w-8 h-8 opacity-30" />
              <span className="text-sm">未找到 "{query}" 的相关结果</span>
            </div>
          ) : (
            <div className="max-h-[480px] overflow-y-auto py-2">
              {typeOrder.filter(t => grouped[t]?.length).map(type => {
                const cfg = typeConfig[type];
                const Icon = cfg.icon;
                let globalIdx = typeOrder.slice(0, typeOrder.indexOf(type)).reduce((s, t) => s + (grouped[t]?.length || 0), 0);
                return (
                  <div key={type}>
                    <div className="px-3 py-1.5 flex items-center gap-1.5">
                      <Icon className={`w-3.5 h-3.5 ${cfg.color}`} />
                      <span className="text-xs font-medium text-muted-foreground">{cfg.label}</span>
                    </div>
                    {grouped[type].map((r, i) => {
                      const idx = globalIdx + i;
                      const isActive = idx === activeIndex;
                      return (
                        <button
                          key={r.id}
                          className={`w-full px-3 py-2.5 flex items-center gap-3 text-left hover:bg-accent/5 transition-colors ${isActive ? 'bg-accent/10' : ''}`}
                          onClick={() => handleSelect(r)}
                          onMouseEnter={() => setActiveIndex(idx)}
                        >
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${cfg.bg}`}>
                            <Icon className={`w-4 h-4 ${cfg.color}`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium truncate">{r.title}</span>
                              {r.badge && (
                                <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium flex-shrink-0 ${r.badgeColor}`}>
                                  {r.badge}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground truncate mt-0.5">{r.subtitle}</p>
                          </div>
                          <ArrowRight className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0 opacity-0 group-hover:opacity-100" />
                        </button>
                      );
                    })}
                  </div>
                );
              })}
              <div className="px-3 py-2 border-t border-border/50 mt-1">
                <p className="text-xs text-muted-foreground text-center">
                  共找到 {results.length} 条结果 · 按 ↑↓ 导航，Enter 跳转
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
