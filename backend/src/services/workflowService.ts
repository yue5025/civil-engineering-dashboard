// 工作流服务 — 基于内存的 mock 实现

export interface WorkflowDefinition {
  id: string;
  key: string;
  name: string;
  description: string;
  version: number;
  nodes: WorkflowNode[];
  isActive: boolean;
  createdAt: string;
}

export interface WorkflowNode {
  id: string;
  name: string;
  type: 'start' | 'task' | 'approval' | 'gateway' | 'end';
  assignee?: string;       // 指定处理人
  assigneeRole?: string;   // 按角色分配
  formFields?: FormField[];
  nextNodes: string[];     // 默认下一步
  conditions?: WorkflowCondition[];  // 网关条件
}

export interface WorkflowCondition {
  expression: string;
  targetNode: string;
}

export interface FormField {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'number' | 'select' | 'date' | 'file';
  required: boolean;
  options?: string[];
}

export interface WorkflowInstance {
  id: string;
  definitionId: string;
  definitionName: string;
  businessKey: string;     // 关联业务ID
  businessType: string;    // 业务类型
  currentNode: string;
  status: 'running' | 'completed' | 'rejected' | 'suspended';
  startedBy: string;
  startedAt: string;
  completedAt?: string;
  variables: Record<string, any>;
  history: WorkflowHistoryEntry[];
}

export interface WorkflowHistoryEntry {
  nodeId: string;
  nodeName: string;
  action: 'submit' | 'approve' | 'reject' | 'transfer' | 'comment';
  assignee: string;
  assigneeName: string;
  comment?: string;
  formData?: Record<string, any>;
  createdAt: string;
}

export interface ApprovalTask {
  id: string;
  instanceId: string;
  nodeId: string;
  nodeName: string;
  instanceName: string;
  businessType: string;
  businessKey: string;
  assignee: string;
  assigneeName: string;
  startedBy: string;
  startedByName: string;
  status: 'pending' | 'approved' | 'rejected' | 'transferred';
  comment?: string;
  formData?: Record<string, any>;
  createdAt: string;
  completedAt?: string;
}

// ===== Mock 数据存储 =====

// 流程定义
const definitions = new Map<string, WorkflowDefinition>();

// 流程实例
const instances = new Map<string, WorkflowInstance>();

// 待办任务
const tasks = new Map<string, ApprovalTask>();

// 已完成任务
const completedTasks: ApprovalTask[] = [];

let idCounter = 1000;
function genId(prefix: string): string {
  return `${prefix}-${++idCounter}`;
}

const userNames: Record<string, string> = {
  'user-001': '系统管理员',
  'user-002': '项目经理',
  'user-003': '工程师',
};

// ===== 初始化默认流程定义 =====
export function initializeWorkflowDefinitions(): void {
  // 文档审批流程
  const docApproval: WorkflowDefinition = {
    id: 'def-001',
    key: 'document_approval',
    name: '文档审批流程',
    description: '项目文档的创建与审批流程',
    version: 1,
    isActive: true,
    createdAt: new Date().toISOString(),
    nodes: [
      {
        id: 'start',
        name: '提交申请',
        type: 'start',
        nextNodes: ['dept_review'],
      },
      {
        id: 'dept_review',
        name: '部门审核',
        type: 'approval',
        assigneeRole: 'project_manager',
        nextNodes: ['pm_approval'],
        formFields: [
          { key: 'reviewComment', label: '审核意见', type: 'textarea', required: true },
        ],
      },
      {
        id: 'pm_approval',
        name: '项目经理审批',
        type: 'approval',
        assigneeRole: 'admin',
        nextNodes: ['end_approved', 'end_rejected'],
        formFields: [
          { key: 'approvalComment', label: '审批意见', type: 'textarea', required: true },
        ],
      },
      {
        id: 'end_approved',
        name: '审批通过',
        type: 'end',
        nextNodes: [],
      },
      {
        id: 'end_rejected',
        name: '审批驳回',
        type: 'end',
        nextNodes: [],
      },
    ],
  };

  // 变更申请流程
  const changeRequest: WorkflowDefinition = {
    id: 'def-002',
    key: 'change_request',
    name: '变更申请流程',
    description: '设计变更与签证申请流程',
    version: 1,
    isActive: true,
    createdAt: new Date().toISOString(),
    nodes: [
      {
        id: 'start',
        name: '发起申请',
        type: 'start',
        nextNodes: ['tech_review'],
      },
      {
        id: 'tech_review',
        name: '技术评审',
        type: 'approval',
        assigneeRole: 'project_manager',
        nextNodes: ['cost_eval'],
        formFields: [
          { key: 'techComment', label: '技术评审意见', type: 'textarea', required: true },
          { key: 'techResult', label: '评审结果', type: 'select', required: true, options: ['通过', '不通过'] },
        ],
      },
      {
        id: 'cost_eval',
        name: '成本评估',
        type: 'task',
        assigneeRole: 'project_manager',
        nextNodes: ['leader_approval'],
        formFields: [
          { key: 'costImpact', label: '成本影响（万元）', type: 'number', required: true },
          { key: 'costComment', label: '成本评估说明', type: 'textarea', required: false },
        ],
      },
      {
        id: 'leader_approval',
        name: '领导审批',
        type: 'approval',
        assigneeRole: 'admin',
        nextNodes: ['end_approved', 'end_rejected'],
        formFields: [
          { key: 'leaderComment', label: '领导审批意见', type: 'textarea', required: true },
        ],
      },
      {
        id: 'end_approved',
        name: '审批通过',
        type: 'end',
        nextNodes: [],
      },
      {
        id: 'end_rejected',
        name: '审批驳回',
        type: 'end',
        nextNodes: [],
      },
    ],
  };

  // 隐患整改流程
  const rectification: WorkflowDefinition = {
    id: 'def-003',
    key: 'hazard_rectification',
    name: '隐患整改流程',
    description: '安全隐患发现到整改验收的闭环流程',
    version: 1,
    isActive: true,
    createdAt: new Date().toISOString(),
    nodes: [
      {
        id: 'start',
        name: '隐患上报',
        type: 'start',
        nextNodes: ['assign'],
      },
      {
        id: 'assign',
        name: '指派整改',
        type: 'task',
        assigneeRole: 'project_manager',
        nextNodes: ['rectify'],
        formFields: [
          { key: 'assignee', label: '整改责任人', type: 'text', required: true },
          { key: 'deadline', label: '整改期限', type: 'date', required: true },
        ],
      },
      {
        id: 'rectify',
        name: '整改执行',
        type: 'task',
        nextNodes: ['verify'],
        formFields: [
          { key: 'rectifyMeasure', label: '整改措施', type: 'textarea', required: true },
          { key: 'rectifyPhoto', label: '整改后照片', type: 'file', required: false },
        ],
      },
      {
        id: 'verify',
        name: '验收确认',
        type: 'approval',
        assigneeRole: 'admin',
        nextNodes: ['end_pass', 'rectify'],
        formFields: [
          { key: 'verifyResult', label: '验收结果', type: 'select', required: true, options: ['合格', '不合格'] },
          { key: 'verifyComment', label: '验收说明', type: 'textarea', required: false },
        ],
      },
      {
        id: 'end_pass',
        name: '验收合格',
        type: 'end',
        nextNodes: [],
      },
    ],
  };

  definitions.set(docApproval.id, docApproval);
  definitions.set(changeRequest.id, changeRequest);
  definitions.set(rectification.id, rectification);

  // 初始化示例待办任务
  const now = new Date();
  const sampleTasks: ApprovalTask[] = [
    {
      id: genId('task'),
      instanceId: genId('inst'),
      nodeId: 'dept_review',
      nodeName: '部门审核',
      instanceName: '施工方案审批',
      businessType: 'document_approval',
      businessKey: 'doc-001',
      assignee: 'user-002',
      assigneeName: '项目经理',
      startedBy: 'user-003',
      startedByName: '工程师',
      status: 'pending',
      createdAt: new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: genId('task'),
      instanceId: genId('inst'),
      nodeId: 'pm_approval',
      nodeName: '项目经理审批',
      instanceName: '设计变更申请 - A区基础',
      businessType: 'change_request',
      businessKey: 'change-001',
      assignee: 'user-001',
      assigneeName: '系统管理员',
      startedBy: 'user-002',
      startedByName: '项目经理',
      status: 'pending',
      createdAt: new Date(now.getTime() - 5 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: genId('task'),
      instanceId: genId('inst'),
      nodeId: 'assign',
      nodeName: '指派整改',
      instanceName: 'A3工地脚手架隐患整改',
      businessType: 'hazard_rectification',
      businessKey: 'hazard-001',
      assignee: 'user-002',
      assigneeName: '项目经理',
      startedBy: 'user-003',
      startedByName: '工程师',
      status: 'pending',
      createdAt: new Date(now.getTime() - 1 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: genId('task'),
      instanceId: genId('inst'),
      nodeId: 'verify',
      nodeName: '验收确认',
      instanceName: 'B区安全网整改验收',
      businessType: 'hazard_rectification',
      businessKey: 'hazard-002',
      assignee: 'user-001',
      assigneeName: '系统管理员',
      startedBy: 'user-003',
      startedByName: '工程师',
      status: 'pending',
      createdAt: new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString(),
    },
  ];

  for (const task of sampleTasks) {
    tasks.set(task.id, task);
  }

  // 对应的流程实例
  for (const task of sampleTasks) {
    const instance: WorkflowInstance = {
      id: task.instanceId,
      definitionId: task.businessType === 'document_approval' ? 'def-001'
        : task.businessType === 'change_request' ? 'def-002' : 'def-003',
      definitionName: task.businessType === 'document_approval' ? '文档审批流程'
        : task.businessType === 'change_request' ? '变更申请流程' : '隐患整改流程',
      businessKey: task.businessKey,
      businessType: task.businessType,
      currentNode: task.nodeId,
      status: 'running',
      startedBy: task.startedBy,
      startedAt: task.createdAt,
      variables: {},
      history: [
        {
          nodeId: 'start',
          nodeName: '提交申请',
          action: 'submit',
          assignee: task.startedBy,
          assigneeName: task.startedByName,
          createdAt: task.createdAt,
        },
      ],
    };
    instances.set(instance.id, instance);
  }
}

// ===== 服务方法 =====

export function getDefinitions(): WorkflowDefinition[] {
  return Array.from(definitions.values()).filter(d => d.isActive);
}

export function getDefinition(id: string): WorkflowDefinition | undefined {
  return definitions.get(id);
}

export function startWorkflow(params: {
  definitionKey: string;
  businessKey: string;
  businessType: string;
  businessName: string;
  startedBy: string;
  variables?: Record<string, any>;
}): { success: boolean; data?: WorkflowInstance; error?: string } {
  const definition = Array.from(definitions.values()).find(d => d.key === params.definitionKey && d.isActive);
  if (!definition) {
    return { success: false, error: '流程定义不存在' };
  }

  const startNode = definition.nodes.find(n => n.type === 'start');
  if (!startNode || startNode.nextNodes.length === 0) {
    return { success: false, error: '流程定义错误：缺少开始节点' };
  }

  const instanceId = genId('inst');
  const now = new Date().toISOString();

  // 创建实例
  const instance: WorkflowInstance = {
    id: instanceId,
    definitionId: definition.id,
    definitionName: definition.name,
    businessKey: params.businessKey,
    businessType: params.businessType,
    currentNode: startNode.id,
    status: 'running',
    startedBy: params.startedBy,
    startedAt: now,
    variables: params.variables || {},
    history: [
      {
        nodeId: startNode.id,
        nodeName: startNode.name,
        action: 'submit',
        assignee: params.startedBy,
        assigneeName: userNames[params.startedBy] || params.startedBy,
        createdAt: now,
      },
    ],
  };
  instances.set(instanceId, instance);

  // 自动流转到下一个节点
  const nextNodeId = startNode.nextNodes[0];
  const nextNode = definition.nodes.find(n => n.id === nextNodeId);
  if (nextNode) {
    instance.currentNode = nextNode.id;

    // 创建待办任务
    const taskId = genId('task');
    const assignee = nextNode.assignee || 'user-001';
    const task: ApprovalTask = {
      id: taskId,
      instanceId,
      nodeId: nextNode.id,
      nodeName: nextNode.name,
      instanceName: params.businessName,
      businessType: params.businessType,
      businessKey: params.businessKey,
      assignee,
      assigneeName: userNames[assignee] || assignee,
      startedBy: params.startedBy,
      startedByName: userNames[params.startedBy] || params.startedBy,
      status: 'pending',
      createdAt: now,
    };
    tasks.set(taskId, task);
  }

  return { success: true, data: instance };
}

export function getTodoTasks(userId?: string): ApprovalTask[] {
  let result = Array.from(tasks.values()).filter(t => t.status === 'pending');
  if (userId) {
    result = result.filter(t => t.assignee === userId);
  }
  return result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function getDoneTasks(userId?: string): ApprovalTask[] {
  let result = [...completedTasks];
  if (userId) {
    result = result.filter(t => t.assignee === userId || t.startedBy === userId);
  }
  return result.sort((a, b) => 
    new Date(b.completedAt || b.createdAt).getTime() - new Date(a.completedAt || a.createdAt).getTime()
  );
}

export function getMyStartedInstances(userId?: string): WorkflowInstance[] {
  let result = Array.from(instances.values());
  if (userId) {
    result = result.filter(i => i.startedBy === userId);
  }
  return result.sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime());
}

export function approveTask(params: {
  taskId: string;
  userId: string;
  comment: string;
  formData?: Record<string, any>;
}): { success: boolean; error?: string } {
  const task = tasks.get(params.taskId);
  if (!task || task.status !== 'pending') {
    return { success: false, error: '任务不存在或已处理' };
  }

  // 校验 userId 是否为该任务的指定处理人
  if (params.userId && task.assignee !== params.userId) {
    return { success: false, error: '您不是该任务的指定处理人，无权审批' };
  }

  const instance = instances.get(task.instanceId);
  if (!instance) {
    return { success: false, error: '流程实例不存在' };
  }

  const definition = definitions.get(instance.definitionId);
  if (!definition) {
    return { success: false, error: '流程定义不存在' };
  }

  const now = new Date().toISOString();

  // 更新任务状态
  task.status = 'approved';
  task.comment = params.comment;
  task.formData = params.formData;
  task.completedAt = now;
  tasks.delete(params.taskId);
  completedTasks.push(task);

  // 更新实例历史
  instance.history.push({
    nodeId: task.nodeId,
    nodeName: task.nodeName,
    action: 'approve',
    assignee: params.userId,
    assigneeName: userNames[params.userId] || params.userId,
    comment: params.comment,
    formData: params.formData,
    createdAt: now,
  });

  // 流转到下一个节点
  const currentNode = definition.nodes.find(n => n.id === task.nodeId);
  if (!currentNode) {
    return { success: false, error: '当前节点不存在' };
  }

  // 如果下一个节点是结束节点
  const nextNodeId = currentNode.nextNodes[0];
  const nextNode = definition.nodes.find(n => n.id === nextNodeId);

  if (!nextNode || nextNode.type === 'end') {
    instance.status = nextNode?.id.includes('reject') ? 'rejected' : 'completed';
    instance.completedAt = now;
    instance.currentNode = nextNode?.id || '';
    return { success: true };
  }

  // 创建下一个待办任务
  instance.currentNode = nextNode.id;
  const newTaskId = genId('task');
  const assignee = nextNode.assignee || 'user-001';
  const newTask: ApprovalTask = {
    id: newTaskId,
    instanceId: task.instanceId,
    nodeId: nextNode.id,
    nodeName: nextNode.name,
    instanceName: task.instanceName,
    businessType: task.businessType,
    businessKey: task.businessKey,
    assignee,
    assigneeName: userNames[assignee] || assignee,
    startedBy: instance.startedBy,
    startedByName: userNames[instance.startedBy] || instance.startedBy,
    status: 'pending',
    createdAt: now,
  };
  tasks.set(newTaskId, newTask);

  return { success: true };
}

export function rejectTask(params: {
  taskId: string;
  userId: string;
  comment: string;
}): { success: boolean; error?: string } {
  const task = tasks.get(params.taskId);
  if (!task || task.status !== 'pending') {
    return { success: false, error: '任务不存在或已处理' };
  }

  // 校验 userId 是否为该任务的指定处理人
  if (params.userId && task.assignee !== params.userId) {
    return { success: false, error: '您不是该任务的指定处理人，无权驳回' };
  }

  const instance = instances.get(task.instanceId);
  if (!instance) {
    return { success: false, error: '流程实例不存在' };
  }

  const now = new Date().toISOString();

  // 更新任务
  task.status = 'rejected';
  task.comment = params.comment;
  task.completedAt = now;
  tasks.delete(params.taskId);
  completedTasks.push(task);

  // 更新实例
  instance.history.push({
    nodeId: task.nodeId,
    nodeName: task.nodeName,
    action: 'reject',
    assignee: params.userId,
    assigneeName: userNames[params.userId] || params.userId,
    comment: params.comment,
    createdAt: now,
  });

  instance.status = 'rejected';
  instance.completedAt = now;

  return { success: true };
}

export function transferTask(params: {
  taskId: string;
  userId: string;
  targetUserId: string;
  comment: string;
}): { success: boolean; error?: string } {
  const task = tasks.get(params.taskId);
  if (!task || task.status !== 'pending') {
    return { success: false, error: '任务不存在或已处理' };
  }

  // 校验 userId 是否为该任务的指定处理人
  if (params.userId && task.assignee !== params.userId) {
    return { success: false, error: '您不是该任务的指定处理人，无权转办' };
  }

  const now = new Date().toISOString();

  // 记录转交历史
  completedTasks.push({
    ...task,
    status: 'transferred',
    comment: params.comment,
    completedAt: now,
  });

  // 创建新任务给目标用户
  const newTaskId = genId('task');
  const newTask: ApprovalTask = {
    ...task,
    id: newTaskId,
    assignee: params.targetUserId,
    assigneeName: userNames[params.targetUserId] || params.targetUserId,
    status: 'pending',
    createdAt: now,
  };
  tasks.delete(params.taskId);
  tasks.set(newTaskId, newTask);

  return { success: true };
}

export function getInstanceDetail(instanceId: string): WorkflowInstance | undefined {
  return instances.get(instanceId);
}

export function getInstanceTasks(instanceId: string): ApprovalTask[] {
  const allTasks = [...completedTasks];
  for (const task of tasks.values()) {
    if (task.instanceId === instanceId) {
      allTasks.push(task);
    }
  }
  return allTasks.filter(t => t.instanceId === instanceId)
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
}

export function getTaskStats(userId?: string): {
  todo: number;
  done: number;
  started: number;
} {
  const todo = getTodoTasks(userId).length;
  const done = getDoneTasks(userId).length;
  const started = getMyStartedInstances(userId).length;
  return { todo, done, started };
}
