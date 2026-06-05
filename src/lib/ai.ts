// DeepSeek AI 服务层

export interface AIMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface AIStreamChunk {
  content: string;
  done: boolean;
}

const DEEPSEEK_API_URL = 'https://api.deepseek.com/v1/chat/completions';
const STORAGE_KEY = 'ai_config';

export function getApiKey(): string {
  try {
    const cfg = localStorage.getItem(STORAGE_KEY);
    if (cfg) {
      const parsed = JSON.parse(cfg);
      return parsed.apiKey || '';
    }
  } catch {
    // ignore parse errors
  }
  return '';
}

export function setApiKey(key: string): void {
  try {
    const prev = localStorage.getItem(STORAGE_KEY);
    const cfg = prev ? JSON.parse(prev) : {};
    cfg.apiKey = key;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
  } catch {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ apiKey: key }));
  }
}

export async function* streamChat(
  messages: AIMessage[],
  apiKey?: string
): AsyncGenerator<AIStreamChunk> {
  const key = apiKey || getApiKey();
  if (!key) {
    yield { content: '❌ 请先在系统设置中配置 DeepSeek API Key。', done: true };
    return;
  }

  try {
    const response = await fetch(DEEPSEEK_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages,
        stream: true,
        max_tokens: 2048,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      const msg = (err as any)?.error?.message || `HTTP ${response.status}`;
      yield { content: `❌ API 请求失败：${msg}`, done: true };
      return;
    }

    const reader = response.body!.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed === 'data: [DONE]') continue;
        if (!trimmed.startsWith('data: ')) continue;

        try {
          const json = JSON.parse(trimmed.slice(6));
          const delta = json.choices?.[0]?.delta?.content;
          if (delta) {
            yield { content: delta, done: false };
          }
        } catch {
          // ignore parse errors
        }
      }
    }

    yield { content: '', done: true };
  } catch (err: any) {
    yield {
      content: `❌ 网络错误：${err?.message || '请检查网络连接'}`,
      done: true,
    };
  }
}

// ─────────────────────────────────────────────
// 场景化 Prompt 工厂
// ─────────────────────────────────────────────

export function buildProjectSummaryMessages(projectData: object): AIMessage[] {
  return [
    {
      role: 'system',
      content:
        '你是一位专业的土木工程项目管理顾问。请根据提供的项目数据，用简洁专业的语言给出项目总结和管理建议，包括：进度分析、风险提示、资源优化建议。回答使用中文，格式清晰，分点说明。',
    },
    {
      role: 'user',
      content: `请对以下项目数据进行分析总结：\n\`\`\`json\n${JSON.stringify(projectData, null, 2)}\n\`\`\``,
    },
  ];
}

export function buildSafetyAnalysisMessages(safetyData: object): AIMessage[] {
  return [
    {
      role: 'system',
      content:
        '你是一位专业的建筑施工安全管理专家。请根据提供的安全数据，识别潜在风险，给出安全等级评估和整改优先级建议。回答使用中文，格式清晰，重点突出。',
    },
    {
      role: 'user',
      content: `请对以下安全检查数据进行风险分析：\n\`\`\`json\n${JSON.stringify(safetyData, null, 2)}\n\`\`\``,
    },
  ];
}

export function buildEquipmentReportMessages(equipmentData: object): AIMessage[] {
  return [
    {
      role: 'system',
      content:
        '你是一位专业的施工设备管理工程师。请根据提供的设备状态数据，生成设备健康报告，包括：异常设备分析、维护建议、利用率优化方案。回答使用中文，格式清晰。',
    },
    {
      role: 'user',
      content: `请对以下设备监控数据生成状态报告：\n\`\`\`json\n${JSON.stringify(equipmentData, null, 2)}\n\`\`\``,
    },
  ];
}

export function buildFreeQAMessages(
  question: string,
  context?: string
): AIMessage[] {
  return [
    {
      role: 'system',
      content:
        '你是土木智慧可视化平台的 AI 助手，专注于土木工程、建筑施工、项目管理领域。请用专业、简洁的中文回答用户问题。',
    },
    ...(context
      ? [{ role: 'user' as const, content: `当前平台数据背景：${context}` },
         { role: 'assistant' as const, content: '好的，我已了解当前数据背景，请问有什么可以帮您？' }]
      : []),
    { role: 'user', content: question },
  ];
}
