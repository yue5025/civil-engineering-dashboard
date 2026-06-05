import { useState, useEffect, useCallback, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  FileBox,
  FileImage,
  History,
  Search,
  Download,
  FileText,
  Plus,
  RefreshCw,
  Upload,
  AlertCircle,
  Eye,
  Clock,
  User,
  Calendar,
  CheckCircle2,
  XCircle,
  FileClock,
  ChevronRight,
  Layers,
  Trash2,
  CheckSquare,
  X,
  Send,
  Loader2,
} from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { documentApi, workflowApi } from '@/services/api';
import { useToast } from '@/hooks/use-toast';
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

// ═══════════════════════════════════════════════════════════════
// 类型定义 - 定义文档相关的数据结构
// ═══════════════════════════════════════════════════════════════

/** 文档类型 */
interface Document {
  id: string;
  name: string;
  type: string;
  project: string;
  size: string;
  author: string;
  date: string;
  downloads: number;
  category: string;
  description?: string;
}

/** 图纸类型 */
interface Drawing {
  id: string;
  name: string;
  type: string;
  project: string;
  version: string;
  author: string;
  date: string;
  description?: string;
}

/** 版本历史类型 */
interface VersionHistory {
  version: string;
  date: string;
  author: string;
  changes: string;
}

/** 变更记录类型 */
interface Change {
  id: string;
  title: string;
  type: string;
  project: string;
  applicant: string;
  date: string;
  status: '审批中' | '已审批' | '已驳回';
  impact: '低' | '中' | '高';
  description?: string;
  reason?: string;
  approver?: string;
  approveDate?: string;
  approveComment?: string;
}

// ═══════════════════════════════════════════════════════════════
// 工具函数
// ═══════════════════════════════════════════════════════════════

/**
 * 获取文件类型的图标颜色
 * @param category 文件类型分类
 * @returns 颜色类名
 */
function getFileColor(category: string): string {
  const colors: Record<string, string> = {
    pdf: 'text-red-500',
    docx: 'text-blue-500',
    xlsx: 'text-green-500',
    dwg: 'text-purple-500',
    default: 'text-gray-500',
  };
  return colors[category] || colors.default;
}

/**
 * 获取文件类型的背景颜色
 * @param category 文件类型分类
 * @returns 背景颜色类名
 */
function getFileBgColor(category: string): string {
  const colors: Record<string, string> = {
    pdf: 'bg-red-50',
    docx: 'bg-blue-50',
    xlsx: 'bg-green-50',
    dwg: 'bg-purple-50',
    default: 'bg-gray-50',
  };
  return colors[category] || colors.default;
}

// ═══════════════════════════════════════════════════════════════
// 组件：文档预览弹窗
// ═══════════════════════════════════════════════════════════════

interface DocumentPreviewDialogProps {
  open: boolean;
  onClose: () => void;
  document: Document | null;
  onDownload?: (doc: Document) => void;
}

/**
 * 文档预览弹窗组件
 * 显示文档的基本信息和预览内容
 */
function DocumentPreviewDialog({ open, onClose, document, onDownload }: DocumentPreviewDialogProps) {
  const { toast } = useToast();
  
  if (!document) return null;

  // 处理下载
  const handleDownload = () => {
    if (onDownload) {
      onDownload(document);
    } else {
      // 模拟下载
      toast({
        title: '开始下载',
        description: `正在下载 ${document.name}`,
      });
      // 创建虚拟下载链接
      const link = document.createElement('a');
      link.href = `#`; // 实际项目中这里是真实文件URL
      link.download = document.name;
      link.click();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Eye className="w-5 h-5 text-blue-500" />
            文档预览
          </DialogTitle>
          <DialogDescription>查看文档详细信息和预览</DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* 文档基本信息卡片 */}
          <div className={`p-4 rounded-lg ${getFileBgColor(document.category)} border`}>
            <div className="flex items-start gap-4">
              <div className={`p-3 rounded-lg bg-white shadow-sm`}>
                <FileText className={`w-10 h-10 ${getFileColor(document.category)}`} />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-lg truncate">{document.name}</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  {document.type} · {document.size}
                </p>
              </div>
            </div>
          </div>

          {/* 详细信息网格 */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label className="text-muted-foreground text-xs">所属项目</Label>
              <p className="font-medium flex items-center gap-2">
                <Layers className="w-4 h-4 text-muted-foreground" />
                {document.project}
              </p>
            </div>
            <div className="space-y-1">
              <Label className="text-muted-foreground text-xs">上传人</Label>
              <p className="font-medium flex items-center gap-2">
                <User className="w-4 h-4 text-muted-foreground" />
                {document.author}
              </p>
            </div>
            <div className="space-y-1">
              <Label className="text-muted-foreground text-xs">上传日期</Label>
              <p className="font-medium flex items-center gap-2">
                <Calendar className="w-4 h-4 text-muted-foreground" />
                {document.date}
              </p>
            </div>
            <div className="space-y-1">
              <Label className="text-muted-foreground text-xs">下载次数</Label>
              <p className="font-medium flex items-center gap-2">
                <Download className="w-4 h-4 text-muted-foreground" />
                {document.downloads} 次
              </p>
            </div>
          </div>

          {/* 预览区域 */}
          <div className="space-y-2">
            <Label className="text-muted-foreground text-xs">文档预览</Label>
            <div className="border rounded-lg p-8 bg-gray-50 text-center">
              <FileText className={`w-16 h-16 mx-auto mb-4 ${getFileColor(document.category)}`} />
              <p className="text-muted-foreground mb-4">
                此处显示 {document.name} 的预览内容
              </p>
              <p className="text-xs text-muted-foreground">
                （实际项目中可集成 PDF.js、Office Online 等预览组件）
              </p>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            关闭
          </Button>
          <Button onClick={handleDownload}>
            <Download className="w-4 h-4 mr-2" />
            下载文档
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ═══════════════════════════════════════════════════════════════
// 组件：版本历史弹窗
// ═══════════════════════════════════════════════════════════════

interface VersionHistoryDialogProps {
  open: boolean;
  onClose: () => void;
  drawing: Drawing | null;
}

/**
 * 版本历史弹窗组件
 * 显示图纸的所有版本变更记录
 */
function VersionHistoryDialog({ open, onClose, drawing }: VersionHistoryDialogProps) {
  // 模拟版本历史数据
  const versionHistory: VersionHistory[] = drawing
    ? [
        {
          version: drawing.version,
          date: drawing.date,
          author: drawing.author,
          changes: '当前版本：优化结构设计，调整钢筋配筋方案',
        },
        {
          version: `V${(parseFloat(drawing.version.replace('V', '')) - 0.1).toFixed(1)}`,
          date: '2026-03-10',
          author: drawing.author,
          changes: '修改基础尺寸，更新材料规格',
        },
        {
          version: `V${(parseFloat(drawing.version.replace('V', '')) - 0.2).toFixed(1)}`,
          date: '2026-03-05',
          author: drawing.author,
          changes: '初版设计：完成整体结构布局',
        },
      ]
    : [];

  if (!drawing) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileClock className="w-5 h-5 text-green-500" />
            版本历史
          </DialogTitle>
          <DialogDescription>{drawing.name} 的所有版本记录</DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* 当前版本信息 */}
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">当前版本</p>
                <p className="text-2xl font-bold text-green-600">{drawing.version}</p>
              </div>
              <Badge variant="outline" className="border-green-500 text-green-700">
                最新
              </Badge>
            </div>
          </div>

          {/* 版本时间线 */}
          <div className="space-y-4">
            <Label className="text-muted-foreground text-xs">版本变更记录</Label>
            <div className="relative space-y-4 pl-6 border-l-2 border-gray-200">
              {versionHistory.map((version, index) => (
                <div key={version.version} className="relative">
                  {/* 时间线节点 */}
                  <div
                    className={`absolute -left-[29px] w-4 h-4 rounded-full border-2 ${
                      index === 0
                        ? 'bg-green-500 border-green-500'
                        : 'bg-white border-gray-300'
                    }`}
                  />

                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <Badge variant={index === 0 ? 'default' : 'secondary'}>
                        {version.version}
                      </Badge>
                      <span className="text-sm text-muted-foreground flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {version.date}
                      </span>
                    </div>
                    <p className="text-sm mb-2">{version.changes}</p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <User className="w-3 h-3" />
                      修改人：{version.author}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            关闭
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ═══════════════════════════════════════════════════════════════
// 组件：变更详情弹窗
// ═══════════════════════════════════════════════════════════════

interface ChangeDetailDialogProps {
  open: boolean;
  onClose: () => void;
  change: Change | null;
}

/**
 * 变更详情弹窗组件
 * 显示变更申请的完整信息和审批流程
 */
function ChangeDetailDialog({ open, onClose, change }: ChangeDetailDialogProps) {
  if (!change) return null;

  // 根据状态获取对应的样式
  const getStatusStyle = (status: string) => {
    switch (status) {
      case '已审批':
        return { variant: 'default' as const, icon: CheckCircle2, color: 'text-green-600' };
      case '审批中':
        return { variant: 'secondary' as const, icon: Clock, color: 'text-yellow-600' };
      case '已驳回':
        return { variant: 'destructive' as const, icon: XCircle, color: 'text-red-600' };
      default:
        return { variant: 'outline' as const, icon: AlertCircle, color: 'text-gray-600' };
    }
  };

  // 根据影响等级获取颜色
  const getImpactColor = (impact: string) => {
    switch (impact) {
      case '高':
        return 'bg-red-100 text-red-700 border-red-300';
      case '中':
        return 'bg-yellow-100 text-yellow-700 border-yellow-300';
      case '低':
        return 'bg-blue-100 text-blue-700 border-blue-300';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const statusStyle = getStatusStyle(change.status);
  const StatusIcon = statusStyle.icon;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <History className="w-5 h-5 text-yellow-500" />
            变更详情
          </DialogTitle>
          <DialogDescription>查看变更申请的详细信息和审批状态</DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* 变更标题和状态 */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <h3 className="font-semibold text-lg">{change.title}</h3>
              <p className="text-sm text-muted-foreground mt-1">
                变更编号：{change.id}
              </p>
            </div>
            <div className="flex flex-col items-end gap-2">
              <Badge variant={statusStyle.variant} className="flex items-center gap-1">
                <StatusIcon className="w-3 h-3" />
                {change.status}
              </Badge>
              <span className={`text-xs px-2 py-1 rounded border ${getImpactColor(change.impact)}`}>
                影响等级：{change.impact}
              </span>
            </div>
          </div>

          {/* 基本信息 */}
          <div className="grid grid-cols-2 gap-4 bg-gray-50 rounded-lg p-4">
            <div className="space-y-1">
              <Label className="text-muted-foreground text-xs">变更类型</Label>
              <p className="font-medium">{change.type}</p>
            </div>
            <div className="space-y-1">
              <Label className="text-muted-foreground text-xs">所属项目</Label>
              <p className="font-medium flex items-center gap-2">
                <Layers className="w-4 h-4 text-muted-foreground" />
                {change.project}
              </p>
            </div>
            <div className="space-y-1">
              <Label className="text-muted-foreground text-xs">申请人</Label>
              <p className="font-medium flex items-center gap-2">
                <User className="w-4 h-4 text-muted-foreground" />
                {change.applicant}
              </p>
            </div>
            <div className="space-y-1">
              <Label className="text-muted-foreground text-xs">申请日期</Label>
              <p className="font-medium flex items-center gap-2">
                <Calendar className="w-4 h-4 text-muted-foreground" />
                {change.date}
              </p>
            </div>
          </div>

          {/* 变更描述 */}
          <div className="space-y-2">
            <Label className="text-muted-foreground text-xs">变更描述</Label>
            <div className="border rounded-lg p-4 bg-gray-50">
              <p className="text-sm">
                {change.description || '本次变更主要针对项目施工过程中发现的设计优化点进行调整，以提高工程质量和施工效率。'}
              </p>
            </div>
          </div>

          {/* 变更原因 */}
          <div className="space-y-2">
            <Label className="text-muted-foreground text-xs">变更原因</Label>
            <div className="border rounded-lg p-4 bg-gray-50">
              <p className="text-sm">
                {change.reason || '根据现场实际情况和业主需求，需要对原设计方案进行相应调整。'}
              </p>
            </div>
          </div>

          {/* 审批信息 - 仅已审批显示 */}
          {change.status === '已审批' && (
            <div className="space-y-3 border-t pt-4">
              <Label className="text-muted-foreground text-xs">审批信息</Label>
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  <span className="font-medium text-green-800">审批通过</span>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">审批人：</span>
                    <span className="font-medium ml-1">{change.approver || '项目经理'}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">审批日期：</span>
                    <span className="font-medium ml-1">{change.approveDate || '2026-03-22'}</span>
                  </div>
                </div>
                {change.approveComment && (
                  <div className="mt-3 pt-3 border-t border-green-200">
                    <span className="text-muted-foreground text-sm">审批意见：</span>
                    <p className="text-sm mt-1">{change.approveComment}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 驳回信息 - 仅已驳回显示 */}
          {change.status === '已驳回' && (
            <div className="space-y-3 border-t pt-4">
              <Label className="text-muted-foreground text-xs">驳回信息</Label>
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <XCircle className="w-5 h-5 text-red-600" />
                  <span className="font-medium text-red-800">已驳回</span>
                </div>
                <div className="text-sm">
                  <span className="text-muted-foreground">驳回原因：</span>
                  <p className="mt-1">变更方案不够详细，需要补充技术论证报告。</p>
                </div>
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            关闭
          </Button>
          {change.status === '审批中' && (
            <>
              <Button variant="destructive">
                <XCircle className="w-4 h-4 mr-2" />
                驳回
              </Button>
              <Button>
                <CheckCircle2 className="w-4 h-4 mr-2" />
                批准
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ═══════════════════════════════════════════════════════════════
// 组件：上传文档弹窗
// ═══════════════════════════════════════════════════════════════

interface UploadDocDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

/**
 * 上传文档弹窗组件
 * 用于上传新的项目文档（支持本地文件选择）
 */
function UploadDocDialog({ open, onClose, onSuccess }: UploadDocDialogProps) {
  // 表单状态
  const [form, setForm] = useState({
    name: '',
    type: '施工方案',
    project: '地铁3号线',
    size: '未知',
    description: '',
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  // 格式化文件大小
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // 处理文件选择
  const handleFileSelect = (file: File) => {
    // 检查文件类型
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'image/vnd.dwg',
      'application/acad',
      'image/jpeg',
      'image/png',
    ];
    
    const allowedExtensions = ['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.dwg', '.jpg', '.jpeg', '.png'];
    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
    
    if (!allowedTypes.includes(file.type) && !allowedExtensions.includes(fileExtension)) {
      setError('不支持的文件类型，请上传 PDF、Word、Excel、DWG 或图片文件');
      return;
    }

    // 检查文件大小（最大 50MB）
    if (file.size > 50 * 1024 * 1024) {
      setError('文件大小超过 50MB 限制');
      return;
    }

    setSelectedFile(file);
    setError('');
    
    // 自动填充文件名（如果用户还没填写）
    if (!form.name.trim()) {
      const fileNameWithoutExt = file.name.replace(/\.[^/.]+$/, '');
      setForm((f) => ({ ...f, name: fileNameWithoutExt }));
    }
    
    // 自动填充文件大小
    setForm((f) => ({ ...f, size: formatFileSize(file.size) }));
  };

  // 处理文件输入变化
  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  // 处理拖拽事件
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  // 提交表单
  const handleSubmit = async () => {
    if (!selectedFile) {
      setError('请选择要上传的文件');
      return;
    }
    if (!form.name.trim()) {
      setError('请填写文档名称');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      // 创建 FormData 对象
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('name', form.name);
      formData.append('type', form.type);
      formData.append('project', form.project);
      formData.append('size', form.size);
      formData.append('description', form.description);
      formData.append('author', '当前用户');

      // 调用上传 API
      const res = await documentApi.uploadDocument(formData);
      
      if (res.success) {
        toast({
          title: '上传成功',
          description: `${form.name} 已成功上传`,
        });
        onSuccess();
        onClose();
        // 重置表单
        resetForm();
      } else {
        setError(res.error || '上传失败');
      }
    } catch {
      setError('网络错误，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  // 重置表单
  const resetForm = () => {
    setForm({
      name: '',
      type: '施工方案',
      project: '地铁3号线',
      size: '未知',
      description: '',
    });
    setSelectedFile(null);
    setError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // 关闭弹窗时重置
  const handleClose = () => {
    resetForm();
    onClose();
  };

  // 获取文件图标
  const getFileIcon = () => {
    if (!selectedFile) return <Upload className="w-10 h-10 text-muted-foreground" />;
    
    const ext = selectedFile.name.split('.').pop()?.toLowerCase();
    switch (ext) {
      case 'pdf':
        return <FileText className="w-10 h-10 text-red-500" />;
      case 'doc':
      case 'docx':
        return <FileText className="w-10 h-10 text-blue-500" />;
      case 'xls':
      case 'xlsx':
        return <FileText className="w-10 h-10 text-green-500" />;
      case 'dwg':
        return <FileImage className="w-10 h-10 text-purple-500" />;
      default:
        return <FileText className="w-10 h-10 text-blue-500" />;
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload className="w-5 h-5 text-blue-500" />
            上传文档
          </DialogTitle>
          <DialogDescription>
            选择本地文件上传至文档中心
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* 错误提示 */}
          {error && (
            <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 p-3 rounded-md">
              <AlertCircle className="w-4 h-4" />
              {error}
            </div>
          )}

          {/* 文件上传区域 */}
          <div
            className={`relative border-2 border-dashed rounded-lg p-6 transition-colors cursor-pointer
              ${dragActive ? 'border-blue-500 bg-blue-500/5' : 'border-muted-foreground/25 hover:border-muted-foreground/50'}
              ${selectedFile ? 'bg-green-500/5 border-green-500/50' : ''}
            `}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              onChange={handleFileInputChange}
              accept=".pdf,.doc,.docx,.xls,.xlsx,.dwg,.jpg,.jpeg,.png"
            />
            <div className="flex flex-col items-center gap-3 text-center">
              {getFileIcon()}
              {selectedFile ? (
                <div className="space-y-1">
                  <p className="font-medium text-sm">{selectedFile.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatFileSize(selectedFile.size)}
                  </p>
                  <p className="text-xs text-green-600">点击或拖拽更换文件</p>
                </div>
              ) : (
                <>
                  <p className="font-medium text-sm">
                    点击选择文件或拖拽文件到此处
                  </p>
                  <p className="text-xs text-muted-foreground">
                    支持 PDF、Word、Excel、DWG、图片等格式，最大 50MB
                  </p>
                </>
              )}
            </div>
          </div>

          {/* 文档名称 */}
          <div className="space-y-2">
            <Label>
              文档名称 <span className="text-destructive">*</span>
            </Label>
            <Input
              placeholder="如：施工方案.pdf"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            />
          </div>

          {/* 文档类型和所属项目 */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>文档类型</Label>
              <Select
                value={form.type}
                onValueChange={(v) => setForm((f) => ({ ...f, type: v }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {['施工方案', '技术文档', '监理文件', '预算文档', '合同文件', '安全文档', '质量报告'].map(
                    (t) => (
                      <SelectItem key={t} value={t}>
                        {t}
                      </SelectItem>
                    )
                  )}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>所属项目</Label>
              <Select
                value={form.project}
                onValueChange={(v) => setForm((f) => ({ ...f, project: v }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {['地铁3号线', '城市综合体', '跨江大桥', '住宅小区', '工业园区'].map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* 文档描述 */}
          <div className="space-y-2">
            <Label>文档描述（选填）</Label>
            <Textarea
              placeholder="简要描述文档内容..."
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              rows={3}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={loading}>
            取消
          </Button>
          <Button onClick={handleSubmit} disabled={loading || !selectedFile}>
            {loading ? (
              <>
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                上传中...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4 mr-2" />
                确认上传
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ═══════════════════════════════════════════════════════════════
// 组件：申请变更弹窗
// ═══════════════════════════════════════════════════════════════

interface NewChangeDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

/**
 * 申请变更弹窗组件
 * 用于提交新的变更申请
 */
function NewChangeDialog({ open, onClose, onSuccess }: NewChangeDialogProps) {
  // 表单状态
  const [form, setForm] = useState({
    title: '',
    type: '设计变更',
    project: '地铁3号线',
    applicant: '',
    impact: '中',
    description: '',
    reason: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // 提交表单
  const handleSubmit = async () => {
    if (!form.title.trim() || !form.applicant.trim()) {
      setError('标题和申请人不能为空');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await documentApi.createChange(form);
      if (res.success) {
        onSuccess();
        onClose();
        // 重置表单
        setForm({
          title: '',
          type: '设计变更',
          project: '地铁3号线',
          applicant: '',
          impact: '中',
          description: '',
          reason: '',
        });
      } else {
        setError(res.error || '提交失败');
      }
    } catch {
      setError('网络错误');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <History className="w-5 h-5 text-yellow-500" />
            申请变更
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2 max-h-[60vh] overflow-y-auto">
          {/* 错误提示 */}
          {error && (
            <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 p-3 rounded-md">
              <AlertCircle className="w-4 h-4" />
              {error}
            </div>
          )}

          {/* 变更标题 */}
          <div className="space-y-2">
            <Label>
              变更标题 <span className="text-destructive">*</span>
            </Label>
            <Input
              placeholder="请简述变更内容"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            />
          </div>

          {/* 变更类型和影响等级 */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>变更类型</Label>
              <Select
                value={form.type}
                onValueChange={(v) => setForm((f) => ({ ...f, type: v }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {['设计变更', '材料变更', '工期变更', '费用变更', '技术变更'].map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>影响等级</Label>
              <Select
                value={form.impact}
                onValueChange={(v) => setForm((f) => ({ ...f, impact: v }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="低">低</SelectItem>
                  <SelectItem value="中">中</SelectItem>
                  <SelectItem value="高">高</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* 所属项目和申请人 */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>所属项目</Label>
              <Select
                value={form.project}
                onValueChange={(v) => setForm((f) => ({ ...f, project: v }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {['地铁3号线', '城市综合体', '跨江大桥', '住宅小区', '工业园区'].map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>
                申请人 <span className="text-destructive">*</span>
              </Label>
              <Input
                placeholder="姓名"
                value={form.applicant}
                onChange={(e) => setForm((f) => ({ ...f, applicant: e.target.value }))}
              />
            </div>
          </div>

          {/* 变更描述 */}
          <div className="space-y-2">
            <Label>变更描述</Label>
            <Textarea
              placeholder="详细描述变更内容..."
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              rows={3}
            />
          </div>

          {/* 变更原因 */}
          <div className="space-y-2">
            <Label>变更原因</Label>
            <Textarea
              placeholder="说明申请变更的原因..."
              value={form.reason}
              onChange={(e) => setForm((f) => ({ ...f, reason: e.target.value }))}
              rows={2}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={loading}>
            取消
          </Button>
          <Button onClick={handleSubmit} disabled={loading}>
            {loading ? '提交中...' : '提交申请'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ═══════════════════════════════════════════════════════════════
// 组件：项目文档视图
// ═══════════════════════════════════════════════════════════════

/**
 * 项目文档视图组件
 * 显示项目文档列表，支持搜索、筛选、预览和下载
 */
function ProjectDocsView() {
  const { toast } = useToast();
  
  // 状态管理
  const [docs, setDocs] = useState<Document[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [showUpload, setShowUpload] = useState(false);

  // 预览弹窗状态
  const [previewDoc, setPreviewDoc] = useState<Document | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  // 删除确认弹窗状态
  const [deleteDoc, setDeleteDoc] = useState<Document | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  // 批量操作状态
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [batchDeleteOpen, setBatchDeleteOpen] = useState(false);

  // 发起审批流程状态
  const [approvalDoc, setApprovalDoc] = useState<Document | null>(null);
  const [showApprovalDialog, setShowApprovalDialog] = useState(false);
  const [approvalComment, setApprovalComment] = useState('');
  const [approvalLoading, setApprovalLoading] = useState(false);

  // 获取数据
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [docsRes, statsRes] = await Promise.all([
        documentApi.getDocuments({ search: searchQuery, type: filterType }),
        documentApi.getStats(),
      ]);
      if (docsRes.success) setDocs(docsRes.data);
      if (statsRes.success) setStats(statsRes.data);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, filterType]);

  // 组件挂载时获取数据
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // 打开预览弹窗
  const handlePreview = (doc: Document) => {
    setPreviewDoc(doc);
    setShowPreview(true);
  };

  // 处理下载
  const handleDownload = (doc: Document) => {
    toast({
      title: '开始下载',
      description: `正在下载 ${doc.name}`,
    });
    // 模拟下载 - 实际项目中这里调用真实下载API
    setTimeout(() => {
      toast({
        title: '下载完成',
        description: `${doc.name} 已成功下载`,
      });
    }, 1500);
  };

  // 打开删除确认弹窗
  const handleDeleteClick = (doc: Document) => {
    setDeleteDoc(doc);
    setShowDeleteDialog(true);
  };

  // 确认删除
  const handleConfirmDelete = async () => {
    if (!deleteDoc) return;
    try {
      const res = await documentApi.deleteDocument(deleteDoc.id);
      if (res.success) {
        setDocs(prev => prev.filter(d => d.id !== deleteDoc.id));
        toast({
          title: '删除成功',
          description: `${deleteDoc.name} 已被删除`,
          variant: 'default',
        });
      } else {
        toast({
          title: '删除失败',
          description: res.error || '请稍后重试',
          variant: 'destructive',
        });
      }
    } catch {
      toast({
        title: '删除失败',
        description: '网络错误，请稍后重试',
        variant: 'destructive',
      });
    } finally {
      setShowDeleteDialog(false);
      setDeleteDoc(null);
    }
  };

  // 批量操作函数
  const toggleSelectAll = () => {
    if (selectedIds.size === docs.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(docs.map((d) => d.id)));
    }
  };

  const toggleSelect = (id: string) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setSelectedIds(newSet);
  };

  const handleBatchDelete = () => {
    setDocs((prev) => prev.filter((d) => !selectedIds.has(d.id)));
    toast({
      title: '批量删除成功',
      description: `已删除 ${selectedIds.size} 个文档`,
    });
    setSelectedIds(new Set());
    setBatchDeleteOpen(false);
  };

  const handleExportSelected = () => {
    const selected = docs.filter((d) => selectedIds.has(d.id));
    const csv = [
      '\ufeff文档名称,类型,所属项目,大小,上传人,日期,下载次数',
      ...selected.map((d) =>
        `"${d.name}","${d.type}","${d.project}","${d.size}","${d.author}","${d.date}",${d.downloads}`
      ),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `文档清单_${new Date().toLocaleDateString()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: '导出成功', description: `已导出 ${selected.length} 个文档` });
    setSelectedIds(new Set());
  };

  // 统计卡片数据
  const statCards = [
    { title: '项目文档', count: stats?.totalDocs ?? 156, color: 'bg-blue-500', icon: FileText },
    { title: '图纸资料', count: stats?.drawings ?? 89, color: 'bg-green-500', icon: FileImage },
    { title: '变更记录', count: stats?.changes ?? 34, color: 'bg-yellow-500', icon: History },
    { title: '总存储', count: stats?.storage ?? '2.4GB', color: 'bg-purple-500', icon: FileBox },
  ];

  return (
    <div className="space-y-6">
      {/* 统计卡片 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((s, i) => (
          <Card key={s.title} className="animate-slide-in-up" style={{ animationDelay: `${i * 80}ms` }}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{s.title}</p>
                  <p className="text-2xl font-bold mt-1">{s.count}</p>
                </div>
                <div className={`${s.color} p-2 rounded-lg`}>
                  <s.icon className="w-5 h-5 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 文档列表卡片 */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-3">
          <CardTitle className="flex items-center gap-2">
            <FileBox className="w-5 h-5 text-blue-500" />
            项目文档
          </CardTitle>
          <div className="flex items-center gap-2 flex-wrap">
            {/* 搜索框 */}
            <div className="relative">
              <Search className="absolute left-2 top-2.5 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="搜索文档..."
                className="pl-8 w-52"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            {/* 类型筛选 */}
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="文档类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部类型</SelectItem>
                {['施工方案', '技术文档', '监理文件', '预算文档', '合同文件', '安全文档', '质量报告'].map(
                  (t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  )
                )}
              </SelectContent>
            </Select>
            {/* 刷新按钮 */}
            <Button variant="outline" size="sm" onClick={fetchData}>
              <RefreshCw className="w-4 h-4 mr-1" />
              刷新
            </Button>
            {/* 上传按钮 */}
            <Button size="sm" onClick={() => setShowUpload(true)}>
              <Plus className="w-4 h-4 mr-1" />
              上传文档
            </Button>
          </div>
        </CardHeader>

        <CardContent>
          {loading ? (
            // 加载骨架屏
            <div className="space-y-3">
              {Array(5)
                .fill(0)
                .map((_, i) => (
                  <Skeleton key={i} className="h-12" />
                ))}
            </div>
          ) : (
            <>
              {/* 批量操作工具栏 */}
              {selectedIds.size > 0 && (
                <div className="flex items-center justify-between p-3 mb-4 bg-accent/10 border border-accent/20 rounded-lg animate-in fade-in slide-in-from-bottom-2">
                  <div className="flex items-center gap-2">
                    <CheckSquare className="w-4 h-4 text-accent" />
                    <span className="text-sm font-medium">已选择 {selectedIds.size} 个文档</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={handleExportSelected}>
                      <Download className="w-4 h-4 mr-1" />导出
                    </Button>
                    <Button variant="destructive" size="sm" onClick={() => setBatchDeleteOpen(true)}>
                      <Trash2 className="w-4 h-4 mr-1" />批量删除
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setSelectedIds(new Set())}>
                      <X className="w-4 h-4 mr-1" />取消选择
                    </Button>
                  </div>
                </div>
              )}
              {/* 文档表格 */}
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-10">
                      <Checkbox 
                        checked={docs.length > 0 && selectedIds.size === docs.length}
                        onCheckedChange={toggleSelectAll}
                      />
                    </TableHead>
                    <TableHead>文档名称</TableHead>
                    <TableHead>类型</TableHead>
                    <TableHead>所属项目</TableHead>
                    <TableHead>大小</TableHead>
                    <TableHead>上传人</TableHead>
                    <TableHead>日期</TableHead>
                    <TableHead>下载</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {docs.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center text-muted-foreground py-8">
                        暂无文档
                      </TableCell>
                    </TableRow>
                  ) : (
                    docs.map((doc) => {
                      const isSelected = selectedIds.has(doc.id);
                      return (
                        <TableRow key={doc.id} className={`group ${isSelected ? 'bg-accent/5' : ''}`}>
                          <TableCell onClick={(e) => e.stopPropagation()}>
                            <Checkbox 
                              checked={isSelected}
                              onCheckedChange={() => toggleSelect(doc.id)}
                            />
                          </TableCell>
                          <TableCell className="font-medium">
                            <div className="flex items-center gap-2">
                              <FileText className="w-4 h-4 text-blue-500 shrink-0" />
                              <span className="truncate max-w-[200px]">{doc.name}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{doc.type}</Badge>
                          </TableCell>
                          <TableCell>{doc.project}</TableCell>
                          <TableCell>{doc.size}</TableCell>
                          <TableCell>{doc.author}</TableCell>
                          <TableCell>{doc.date}</TableCell>
                          <TableCell>{doc.downloads} 次</TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              {/* 预览按钮 */}
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handlePreview(doc)}
                                title="预览"
                              >
                                <Eye className="w-4 h-4" />
                              </Button>
                              {/* 发起审批按钮 */}
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setApprovalDoc(doc);
                                  setApprovalComment('');
                                  setShowApprovalDialog(true);
                                }}
                                title="发起审批"
                              >
                                <Send className="w-4 h-4" />
                              </Button>
                              {/* 下载按钮 */}
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                onClick={() => handleDownload(doc)}
                                title="下载"
                              >
                                <Download className="w-4 h-4" />
                              </Button>
                              {/* 删除按钮 */}
                              <Button 
                                variant="ghost" 
                                size="sm"
                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                onClick={() => handleDeleteClick(doc)}
                                title="删除"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </>
          )}
        </CardContent>
      </Card>

      {/* 上传弹窗 */}
      <UploadDocDialog open={showUpload} onClose={() => setShowUpload(false)} onSuccess={fetchData} />

      {/* 预览弹窗 */}
      <DocumentPreviewDialog
        open={showPreview}
        onClose={() => setShowPreview(false)}
        document={previewDoc}
        onDownload={handleDownload}
      />

      {/* 删除确认弹窗 */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Trash2 className="w-5 h-5 text-red-500" />
              确认删除
            </AlertDialogTitle>
            <AlertDialogDescription>
              您确定要删除文档 <strong>{deleteDoc?.name}</strong> 吗？
              <br />
              此操作不可撤销，文档将被永久删除。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteDoc(null)}>取消</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleConfirmDelete}
              className="bg-red-600 hover:bg-red-700"
            >
              确认删除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* 发起审批流程弹窗 */}
      <Dialog open={showApprovalDialog} onOpenChange={setShowApprovalDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Send className="w-5 h-5 text-blue-500" />
              发起文档审批
            </DialogTitle>
            <DialogDescription>
              对文档 <strong>{approvalDoc?.name}</strong> 发起审批流程，提交后将由审批人进行审核。
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">文档名称</p>
                <p className="font-medium">{approvalDoc?.name}</p>
              </div>
              <div>
                <p className="text-muted-foreground">文档类型</p>
                <p className="font-medium">{approvalDoc?.type}</p>
              </div>
              <div>
                <p className="text-muted-foreground">所属项目</p>
                <p className="font-medium">{approvalDoc?.project}</p>
              </div>
              <div>
                <p className="text-muted-foreground">上传人</p>
                <p className="font-medium">{approvalDoc?.author}</p>
              </div>
            </div>
            <div className="space-y-2">
              <Label>审批说明</Label>
              <Textarea
                value={approvalComment}
                onChange={e => setApprovalComment(e.target.value)}
                placeholder="请输入审批说明（可选）"
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowApprovalDialog(false)}>取消</Button>
            <Button
              onClick={async () => {
                if (!approvalDoc) return;
                setApprovalLoading(true);
                try {
                  const res = await workflowApi.startWorkflow({
                    definitionKey: 'document_approval',
                    businessKey: approvalDoc.id,
                    businessType: 'document',
                    businessName: approvalDoc.name,
                    startedBy: 'admin',
                    variables: { comment: approvalComment },
                  });
                  if (res.success) {
                    toast({
                      title: '审批流程已发起',
                      description: `${approvalDoc.name} 的审批流程已提交`,
                    });
                    setShowApprovalDialog(false);
                  }
                } catch {
                  toast({
                    title: '发起失败',
                    description: '发起审批流程失败，请稍后重试',
                    variant: 'destructive',
                  });
                } finally {
                  setApprovalLoading(false);
                }
              }}
              disabled={approvalLoading}
            >
              {approvalLoading && <Loader2 className="w-4 h-4 mr-1 animate-spin" />}
              <Send className="w-4 h-4 mr-1" />
              提交审批
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 批量删除确认弹窗 */}
      <AlertDialog open={batchDeleteOpen} onOpenChange={setBatchDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Trash2 className="w-5 h-5 text-red-500" />
              确认批量删除
            </AlertDialogTitle>
            <AlertDialogDescription>
              您确定要删除选中的 {selectedIds.size} 个文档吗？
              <br />
              此操作不可撤销，文档将被永久删除。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setBatchDeleteOpen(false)}>取消</AlertDialogCancel>
            <AlertDialogAction onClick={handleBatchDelete} className="bg-red-600 hover:bg-red-700">
              确认删除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// 组件：图纸资料视图
// ═══════════════════════════════════════════════════════════════

/**
 * 图纸资料视图组件
 * 显示图纸列表，支持查看版本历史
 */
function DrawingsView() {
  // 状态管理
  const [drawings, setDrawings] = useState<Drawing[]>([]);
  const [loading, setLoading] = useState(true);

  // 版本历史弹窗状态
  const [selectedDrawing, setSelectedDrawing] = useState<Drawing | null>(null);
  const [showVersionHistory, setShowVersionHistory] = useState(false);

  // 获取图纸数据
  useEffect(() => {
    documentApi
      .getDrawings()
      .then((res) => {
        if (res.success) setDrawings(res.data);
      })
      .finally(() => setLoading(false));
  }, []);

  // 打开版本历史弹窗
  const handleViewHistory = (drawing: Drawing) => {
    setSelectedDrawing(drawing);
    setShowVersionHistory(true);
  };

  return (
    <div className="space-y-6">
      {/* 统计卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: '图纸总数', val: '89', color: '' },
          { label: '本月新增', val: '12', color: 'text-green-600' },
          { label: '更新版本', val: '8', color: 'text-yellow-600' },
          { label: '存储空间', val: '1.2GB', color: '' },
        ].map((item) => (
          <Card key={item.label}>
            <CardContent className="p-6">
              <p className="text-sm text-muted-foreground">{item.label}</p>
              <p className={`text-3xl font-bold mt-1 ${item.color}`}>{item.val}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 图纸列表 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileImage className="w-5 h-5 text-green-500" />
            图纸列表
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            // 加载骨架屏
            <div className="space-y-3">
              {Array(4)
                .fill(0)
                .map((_, i) => (
                  <Skeleton key={i} className="h-12" />
                ))}
            </div>
          ) : (
            // 图纸表格
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>图纸名称</TableHead>
                  <TableHead>类型</TableHead>
                  <TableHead>所属项目</TableHead>
                  <TableHead>版本</TableHead>
                  <TableHead>设计人</TableHead>
                  <TableHead>日期</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {drawings.map((d) => (
                  <TableRow key={d.id} className="group">
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <FileImage className="w-4 h-4 text-green-500" />
                        {d.name}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{d.type}</Badge>
                    </TableCell>
                    <TableCell>{d.project}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{d.version}</Badge>
                    </TableCell>
                    <TableCell>{d.author}</TableCell>
                    <TableCell>{d.date}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        {/* 版本历史按钮 */}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleViewHistory(d)}
                          title="版本历史"
                        >
                          <FileClock className="w-4 h-4" />
                        </Button>
                        {/* 下载按钮 */}
                        <Button variant="ghost" size="sm" title="下载">
                          <Download className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* 版本历史弹窗 */}
      <VersionHistoryDialog
        open={showVersionHistory}
        onClose={() => setShowVersionHistory(false)}
        drawing={selectedDrawing}
      />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// 组件：变更记录视图
// ═══════════════════════════════════════════════════════════════

/**
 * 变更记录视图组件
 * 显示变更申请列表，支持查看详情和审批
 */
function ChangesView() {
  // 状态管理
  const [changes, setChanges] = useState<Change[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDialog, setShowDialog] = useState(false);

  // 详情弹窗状态
  const [selectedChange, setSelectedChange] = useState<Change | null>(null);
  const [showDetail, setShowDetail] = useState(false);

  // 获取变更数据
  const fetchChanges = async () => {
    setLoading(true);
    documentApi
      .getChanges()
      .then((res) => {
        if (res.success) setChanges(res.data);
      })
      .finally(() => setLoading(false));
  };

  // 组件挂载时获取数据
  useEffect(() => {
    fetchChanges();
  }, []);

  // 打开详情弹窗
  const handleViewDetail = (change: Change) => {
    setSelectedChange(change);
    setShowDetail(true);
  };

  // 统计数据
  const stats = {
    total: changes.length || 34,
    monthly: changes.filter((c) => c.date >= '2026-03-01').length || 6,
    pending: changes.filter((c) => c.status === '审批中').length,
    approved: changes.filter((c) => c.status === '已审批').length,
  };

  return (
    <div className="space-y-6">
      {/* 统计卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: '变更总数', val: stats.total, color: '' },
          { label: '本月变更', val: stats.monthly, color: 'text-blue-600' },
          { label: '审批中', val: stats.pending, color: 'text-yellow-600' },
          { label: '已审批', val: stats.approved, color: 'text-green-600' },
        ].map((item) => (
          <Card key={item.label}>
            <CardContent className="p-6">
              <p className="text-sm text-muted-foreground">{item.label}</p>
              <p className={`text-3xl font-bold mt-1 ${item.color}`}>{item.val}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 变更列表 */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <History className="w-5 h-5 text-yellow-500" />
            变更记录
          </CardTitle>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={fetchChanges}>
              <RefreshCw className="w-4 h-4 mr-1" />
              刷新
            </Button>
            <Button size="sm" onClick={() => setShowDialog(true)}>
              <Plus className="w-4 h-4 mr-1" />
              申请变更
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            // 加载骨架屏
            <div className="space-y-3">
              {Array(4)
                .fill(0)
                .map((_, i) => (
                  <Skeleton key={i} className="h-12" />
                ))}
            </div>
          ) : (
            // 变更表格
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>变更标题</TableHead>
                  <TableHead>类型</TableHead>
                  <TableHead>所属项目</TableHead>
                  <TableHead>申请人</TableHead>
                  <TableHead>影响</TableHead>
                  <TableHead>日期</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {changes.map((c) => (
                  <TableRow key={c.id} className="group cursor-pointer" onClick={() => handleViewDetail(c)}>
                    <TableCell className="font-medium">{c.title}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{c.type}</Badge>
                    </TableCell>
                    <TableCell>{c.project}</TableCell>
                    <TableCell>{c.applicant}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          c.impact === '高' ? 'destructive' : c.impact === '中' ? 'secondary' : 'outline'
                        }
                      >
                        {c.impact}
                      </Badge>
                    </TableCell>
                    <TableCell>{c.date}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          c.status === '已审批'
                            ? 'default'
                            : c.status === '审批中'
                            ? 'secondary'
                            : 'destructive'
                        }
                      >
                        {c.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleViewDetail(c);
                        }}
                      >
                        <ChevronRight className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* 申请变更弹窗 */}
      <NewChangeDialog open={showDialog} onClose={() => setShowDialog(false)} onSuccess={fetchChanges} />

      {/* 变更详情弹窗 */}
      <ChangeDetailDialog
        open={showDetail}
        onClose={() => setShowDetail(false)}
        change={selectedChange}
      />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// 主组件：文档中心
// ═══════════════════════════════════════════════════════════════

interface DocumentsProps {
  subView?: string;
}

/**
 * 文档中心主组件
 * 根据 subView 参数渲染不同的子视图
 */
export function Documents({ subView = 'project-docs' }: DocumentsProps) {
  // 根据 subView 渲染对应的视图
  const renderSubView = () => {
    switch (subView) {
      case 'project-docs':
        return <ProjectDocsView />;
      case 'drawings':
        return <DrawingsView />;
      case 'changes':
        return <ChangesView />;
      default:
        return <ProjectDocsView />;
    }
  };

  return <div className="p-4 md:p-6 animate-fade-in">{renderSubView()}</div>;
}
