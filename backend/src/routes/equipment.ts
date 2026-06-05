import { Router } from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = Router();

const equipmentList = [
  { id: 'eq-001', name: '塔式起重机 TC-001', type: '起重设备', model: 'QTZ80', location: '地铁3号线工地', operator: '李师傅', status: 'operational', runtime: 1245, efficiency: 92, temperature: 68, lastMaintenance: '2026-02-15', nextMaintenance: '2026-03-15' },
  { id: 'eq-002', name: '混凝土搅拌车 MX-002', type: '运输设备', model: 'HOWO 8m³', location: '城市综合体A区', operator: '王师傅', status: 'operational', runtime: 892, efficiency: 88, temperature: 72, lastMaintenance: '2026-02-20', nextMaintenance: '2026-03-20' },
  { id: 'eq-003', name: '挖掘机 EX-003', type: '土方设备', model: 'CAT 320D', location: '跨江大桥北段', operator: '张师傅', status: 'maintenance', runtime: 2156, efficiency: 0, temperature: 45, lastMaintenance: '2026-03-20', nextMaintenance: '2026-03-22' },
  { id: 'eq-004', name: '压路机 RO-004', type: '路面设备', model: 'XS263J', location: '市政道路改造', operator: '刘师傅', status: 'standby', runtime: 678, efficiency: 0, temperature: 35, lastMaintenance: '2026-03-01', nextMaintenance: '2026-04-01' },
  { id: 'eq-005', name: '塔式起重机 TC-005', type: '起重设备', model: 'QTZ63', location: '住宅小区三期', operator: '陈师傅', status: 'fault', runtime: 1567, efficiency: 0, temperature: 85, lastMaintenance: '2026-03-10', nextMaintenance: '立即维修' },
  { id: 'eq-006', name: '混凝土泵车 PB-006', type: '混凝土设备', model: 'HBTS60', location: '工业园区扩建', operator: '赵师傅', status: 'operational', runtime: 445, efficiency: 95, temperature: 65, lastMaintenance: '2026-03-05', nextMaintenance: '2026-04-05' },
];

const maintenanceRecords = [
  { id: 'm-001', equipment: '塔式起重机 TC-001', type: '定期保养', date: '2026-02-15', technician: '维修班组A', status: 'completed', cost: 3200 },
  { id: 'm-002', equipment: '挖掘机 EX-003', type: '故障维修', date: '2026-03-20', technician: '维修班组B', status: 'in_progress', cost: 8500 },
  { id: 'm-003', equipment: '混凝土搅拌车 MX-002', type: '定期保养', date: '2026-02-20', technician: '维修班组A', status: 'completed', cost: 2800 },
  { id: 'm-004', equipment: '塔式起重机 TC-005', type: '紧急维修', date: '2026-03-20', technician: '维修班组C', status: 'pending', cost: 12000 },
];

const usageRecords = [
  { id: 'u-001', equipment: '塔式起重机 TC-001', operator: '李师傅', date: '2026-03-20', hours: 8.5, workload: '吊装作业' },
  { id: 'u-002', equipment: '混凝土搅拌车 MX-002', operator: '王师傅', date: '2026-03-20', hours: 9.0, workload: '运输混凝土' },
  { id: 'u-003', equipment: '挖掘机 EX-003', operator: '张师傅', date: '2026-03-19', hours: 6.5, workload: '土方开挖' },
  { id: 'u-004', equipment: '压路机 RO-004', operator: '刘师傅', date: '2026-03-18', hours: 7.0, workload: '路面压实' },
];

// 获取所有设备
router.get('/', asyncHandler(async (req, res) => {
  const { status, type, search } = req.query;
  let result = [...equipmentList];
  if (status && status !== 'all') result = result.filter(e => e.status === status);
  if (type && type !== 'all') result = result.filter(e => e.type === type);
  if (search) {
    const q = String(search).toLowerCase();
    result = result.filter(e => e.name.toLowerCase().includes(q) || e.type.toLowerCase().includes(q));
  }
  res.json({ success: true, data: result });
}));

// 获取设备状态统计
router.get('/stats', asyncHandler(async (req, res) => {
  const stats = {
    total: equipmentList.length,
    operational: equipmentList.filter(e => e.status === 'operational').length,
    standby: equipmentList.filter(e => e.status === 'standby').length,
    maintenance: equipmentList.filter(e => e.status === 'maintenance').length,
    fault: equipmentList.filter(e => e.status === 'fault').length,
    utilizationData: [
      { time: '00:00', rate: 65 }, { time: '04:00', rate: 45 }, { time: '08:00', rate: 85 },
      { time: '12:00', rate: 92 }, { time: '16:00', rate: 88 }, { time: '20:00', rate: 70 }, { time: '24:00', rate: 55 },
    ],
    typeDistribution: [
      { name: '起重设备', value: 35, color: '#3b82f6' },
      { name: '运输设备', value: 25, color: '#22c55e' },
      { name: '土方设备', value: 20, color: '#f59e0b' },
      { name: '混凝土设备', value: 15, color: '#8b5cf6' },
      { name: '其他', value: 5, color: '#6b7280' },
    ],
    fuelData: [
      { day: '周一', consumption: 450 }, { day: '周二', consumption: 520 }, { day: '周三', consumption: 480 },
      { day: '周四', consumption: 590 }, { day: '周五', consumption: 610 }, { day: '周六', consumption: 380 }, { day: '周日', consumption: 320 },
    ],
    maintenanceSchedule: [
      { month: '1月', planned: 5, completed: 4 }, { month: '2月', planned: 6, completed: 6 },
      { month: '3月', planned: 8, completed: 5 }, { month: '4月', planned: 4, completed: 3 },
      { month: '5月', planned: 7, completed: 6 }, { month: '6月', planned: 5, completed: 4 },
    ],
  };
  res.json({ success: true, data: stats });
}));

// 获取维护记录
router.get('/maintenance', asyncHandler(async (req, res) => {
  res.json({ success: true, data: maintenanceRecords });
}));

// 获取使用记录
router.get('/usage', asyncHandler(async (req, res) => {
  res.json({ success: true, data: usageRecords });
}));

export { router as equipmentRoutes };
