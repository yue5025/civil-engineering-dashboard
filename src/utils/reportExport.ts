import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

/**
 * 导出数据为 Excel 文件
 */
export function exportToExcel(data: Record<string, any>[], filename: string, sheetName?: string) {
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName || 'Sheet1');
  XLSX.writeFile(wb, `${filename}.xlsx`);
}

/**
 * 导出数据为 CSV（带 BOM 中文兼容）
 */
export function exportToCSV(data: Record<string, any>[], filename: string) {
  if (data.length === 0) return;

  const headers = Object.keys(data[0]);
  const csvRows = [
    headers.join(','),
    ...data.map(row => headers.map(h => {
      const val = row[h];
      if (typeof val === 'string' && (val.includes(',') || val.includes('"') || val.includes('\n'))) {
        return `"${val.replace(/"/g, '""')}"`;
      }
      return val ?? '';
    }).join(','))
  ];

  // BOM + CSV content
  const bom = '\uFEFF';
  const blob = new Blob([bom + csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${filename}.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
}

/**
 * 导出数据为 PDF 表格
 */
export function exportToPDF(options: {
  title: string;
  subtitle?: string;
  headers: string[];
  data: any[][];
  filename: string;
  columnWidths?: number[];
}) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  // 标题
  doc.setFontSize(18);
  doc.text(options.title, pageWidth / 2, 20, { align: 'center' });

  // 副标题
  if (options.subtitle) {
    doc.setFontSize(10);
    doc.setTextColor(128);
    doc.text(options.subtitle, pageWidth / 2, 28, { align: 'center' });
    doc.setTextColor(0);
  }

  // 日期
  doc.setFontSize(9);
  doc.setTextColor(128);
  doc.text(`生成日期: ${new Date().toLocaleDateString('zh-CN')}`, pageWidth - 14, 36, { align: 'right' });
  doc.setTextColor(0);

  autoTable(doc, {
    head: [options.headers],
    body: options.data,
    startY: options.subtitle ? 36 : 30,
    styles: {
      fontSize: 8,
      cellPadding: 3,
    },
    headStyles: {
      fillColor: [41, 128, 185],
      textColor: 255,
      fontStyle: 'bold',
    },
    alternateRowStyles: {
      fillColor: [245, 247, 250],
    },
    columnStyles: options.columnWidths?.map(w => ({ cellWidth: w })),
    margin: { left: 14, right: 14 },
  });

  doc.save(`${options.filename}.pdf`);
}

/**
 * 导出项目进度报表
 */
export function exportProjectProgressReport(projects: any[]) {
  const headers = ['项目名称', '状态', '进度(%)', '负责人', '开始日期', '截止日期', '预算(万元)', '已用(万元)'];
  const data = projects.map(p => [
    p.name || p.projectName,
    p.status === 'active' ? '进行中' : p.status === 'completed' ? '已完成' : '暂停',
    p.progress || 0,
    p.manager || '-',
    p.startDate || '-',
    p.endDate || '-',
    p.budget || 0,
    p.spent || 0,
  ]);

  exportToPDF({
    title: '项目进度报表',
    subtitle: '智慧土木工程管理平台',
    headers,
    data,
    filename: `项目进度报表_${new Date().toISOString().split('T')[0]}`,
  });
}

/**
 * 导出设备维护报表
 */
export function exportEquipmentReport(equipment: any[]) {
  const headers = ['设备名称', '类型', '状态', '运行时长(h)', '上次维护', '下次维护', '故障次数'];
  const data = equipment.map(e => [
    e.name || e.equipmentName,
    e.type || '-',
    e.status === 'running' ? '运行中' : e.status === 'maintenance' ? '维护中' : e.status === 'idle' ? '空闲' : '故障',
    e.runningHours || 0,
    e.lastMaintenance || '-',
    e.nextMaintenance || '-',
    e.faultCount || 0,
  ]);

  exportToPDF({
    title: '设备维护报表',
    subtitle: '智慧土木工程管理平台',
    headers,
    data,
    filename: `设备维护报表_${new Date().toISOString().split('T')[0]}`,
  });
}

/**
 * 导出安全巡检报表
 */
export function exportSafetyReport(inspections: any[]) {
  const headers = ['巡检日期', '巡检类型', '巡检人', '评分', '发现问题', '整改状态'];
  const data = inspections.map(i => [
    i.date || i.createdAt?.split('T')[0] || '-',
    i.type || i.inspectionType || '-',
    i.inspector || '-',
    i.score || i.rating || '-',
    i.issueCount || i.issueCount ?? 0,
    i.rectificationStatus === 'completed' ? '已整改' : i.rectificationStatus === 'pending' ? '待整改' : '-',
  ]);

  exportToPDF({
    title: '安全巡检报表',
    subtitle: '智慧土木工程管理平台',
    headers,
    data,
    filename: `安全巡检报表_${new Date().toISOString().split('T')[0]}`,
  });
}
