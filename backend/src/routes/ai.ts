import { Router } from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';
import https from 'https';

const router = Router();

const DEEPSEEK_API_URL = 'https://api.deepseek.com/v1/chat/completions';

const SYSTEM_PROMPT = `你是"智工助手"，专业的土木工程项目管理AI助手，服务于智慧土木工程管理平台。
你的职责包括：
1. 回答土木工程相关的专业问题（施工工艺、质量标准、安全规范、设计规范等）
2. 协助分析项目进度、成本、安全风险
3. 提供工程管理建议和最佳实践
4. 帮助用户了解平台功能和数据
5. 回答关于项目数据的问题

请保持专业、简洁，用中文回答。对于不确定的工程数据，请提醒用户核实。`;

// 调用 DeepSeek API（Promise 封装）
function callDeepSeek(
  messages: Array<{ role: string; content: string }>,
  apiKey: string,
  model = 'deepseek-chat',
  stream = false
): Promise<any> {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify({
      model,
      messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
      max_tokens: 1000,
      temperature: 0.7,
      stream,
    });

    const url = new URL(DEEPSEEK_API_URL);
    const options = {
      hostname: url.hostname,
      path: url.pathname,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'Content-Length': Buffer.byteLength(payload),
      },
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        try {
          resolve({ statusCode: res.statusCode, body: JSON.parse(data) });
        } catch {
          reject(new Error('Failed to parse DeepSeek response'));
        }
      });
    });

    req.on('error', reject);
    req.setTimeout(30000, () => { req.destroy(); reject(new Error('Request timeout')); });
    req.write(payload);
    req.end();
  });
}

// POST /api/ai/chat — 对话接口
router.post('/chat', asyncHandler(async (req, res) => {
  const apiKey = (req.headers['x-api-key'] as string) || process.env.DEEPSEEK_API_KEY;
  if (!apiKey) {
    return res.status(401).json({ success: false, error: '未配置 API Key，请前往系统设置 → AI 配置 填写您的 DeepSeek API Key' });
  }

  const { messages, conversationId, model } = req.body;

  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ success: false, error: '消息列表不能为空' });
  }

  const recentMessages = messages.slice(-10);
  const result = await callDeepSeek(recentMessages, apiKey, model || 'deepseek-chat');

  if (result.statusCode !== 200) {
    return res.status(result.statusCode || 500).json({
      success: false,
      error: result.body?.error?.message || 'DeepSeek API 调用失败',
    });
  }

  const reply = result.body.choices?.[0]?.message?.content || '抱歉，我无法理解您的问题。';
  const usage = result.body.usage;

  res.json({
    success: true,
    data: {
      reply,
      conversationId: conversationId || `conv-${Date.now()}`,
      usage: {
        promptTokens: usage?.prompt_tokens || 0,
        completionTokens: usage?.completion_tokens || 0,
        totalTokens: usage?.total_tokens || 0,
      },
    },
  });
}));

// GET /api/ai/status — 检查 API 状态
router.get('/status', asyncHandler(async (req, res) => {
  const apiKey = (req.headers['x-api-key'] as string) || process.env.DEEPSEEK_API_KEY;
  if (!apiKey) {
    return res.json({ success: false, data: { status: 'unconfigured', message: '未配置 API Key' } });
  }
  try {
    const result = await callDeepSeek([{ role: 'user', content: 'ping' }], apiKey);
    if (result.statusCode === 200) {
      res.json({ success: true, data: { status: 'online', model: 'deepseek-chat', latency: 'normal' } });
    } else {
      res.json({ success: false, data: { status: 'error', message: result.body?.error?.message } });
    }
  } catch (err: any) {
    res.json({ success: false, data: { status: 'offline', message: err.message } });
  }
}));

// GET /api/ai/suggestions — 推荐问题
router.get('/suggestions', asyncHandler(async (req, res) => {
  const suggestions = [
    { id: 1, category: '进度管理', text: '当前哪些项目存在进度滞后风险？' },
    { id: 2, category: '安全管理', text: '近期安全隐患的主要类型有哪些？' },
    { id: 3, category: '成本控制', text: '如何有效控制施工阶段的成本超支？' },
    { id: 4, category: '质量管理', text: '混凝土浇筑质量控制的关键要点是什么？' },
    { id: 5, category: '设备管理', text: '大型施工设备的日常维护保养规范是什么？' },
    { id: 6, category: '人员管理', text: '施工现场人员安全培训的频率和内容要求？' },
  ];
  res.json({ success: true, data: suggestions });
}));

export { router as aiRoutes };
