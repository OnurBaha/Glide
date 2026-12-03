function tryParseLooseJson(raw) {
  if (!raw) return null;
  const trimmed = raw.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    try {
      const cleaned = trimmed
        .replace(/,\s*([\]}])/g, '$1')
        .replace(/[\u201C\u201D]/g, '"')
        .replace(/[\u2018\u2019]/g, "'");
      return JSON.parse(cleaned);
    } catch {
      return null;
    }
  }
}

export function extractJsonBlock(str) {
  if (!str) return null;

  // Prefer fenced ```json ... ``` blocks (take the last valid one if multiple)
  const fenceRegex = /```(?:json)?\s*([\s\S]*?)```/gi;
  const matches = [...str.matchAll(fenceRegex)];
  for (let i = matches.length - 1; i >= 0; i--) {
    const parsed = tryParseLooseJson(matches[i][1]);
    if (parsed) return parsed;
  }

  // Fallback: locate top-level JSON object/array
  const braceStart = str.indexOf('{');
  const bracketStart = str.indexOf('[');
  let startIdx = -1;
  if (braceStart !== -1 && bracketStart !== -1) startIdx = Math.min(braceStart, bracketStart);
  else if (braceStart !== -1) startIdx = braceStart;
  else if (bracketStart !== -1) startIdx = bracketStart;

  if (startIdx !== -1) {
    const lastBrace = str.lastIndexOf('}');
    const lastBracket = str.lastIndexOf(']');
    const endIdx = Math.max(lastBrace, lastBracket);
    if (endIdx > startIdx) {
      return tryParseLooseJson(str.substring(startIdx, endIdx + 1));
    }
  }

  return null;
}

export function stripJsonBlocks(str) {
  if (!str) return '';
  return str
    .replace(/```(?:json)?\s*[\s\S]*?```/gi, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function parseAgentAction(text) {
  const json = extractJsonBlock(text);
  if (!json) return null;

  // Raw array of tasks
  if (Array.isArray(json) && json.length > 0 && json[0]?.title) {
    return {
      type: 'CREATE_TASKS',
      tasks: json.map(normalizeTask)
    };
  }

  if (typeof json !== 'object') return null;

  const rawType = (json.type || json.action || '').toUpperCase();

  // 1. Full Project Plan (create project + modules + cycles + distributed tasks)
  if (
    rawType === 'CREATE_PROJECT_PLAN' ||
    json.project?.workItems ||
    json.project?.modules ||
    json.projectName
  ) {
    const proj = json.project || json;
    const rawTasks = proj.workItems || proj.tasks || json.tasks || [];
    return {
      type: 'CREATE_PROJECT_PLAN',
      project: {
        name: proj.name || proj.projectName || 'Yeni Proje',
        description: proj.description || proj.desc || '',
        color: proj.color || '#4f46e5',
        modules: Array.isArray(proj.modules) ? proj.modules : [],
        cycles: Array.isArray(proj.cycles) ? proj.cycles : [],
        workItems: Array.isArray(rawTasks) ? rawTasks.map(normalizeTask) : []
      }
    };
  }

  // 2. Batch or single task creation
  if (
    rawType === 'CREATE_TASKS' ||
    rawType === 'CREATE_TASK' ||
    Array.isArray(json.tasks) ||
    Array.isArray(json.workItems)
  ) {
    const list = Array.isArray(json.tasks)
      ? json.tasks
      : Array.isArray(json.workItems)
        ? json.workItems
        : json.title
          ? [json]
          : [];
    if (list.length > 0) {
      return {
        type: 'CREATE_TASKS',
        projectId: json.projectId || null,
        cycleId: json.cycleId || null,
        tasks: list.map(normalizeTask)
      };
    }
  }

  // 3. Reassign / rebalance existing tasks
  if (rawType === 'REASSIGN_TASKS' || rawType === 'UPDATE_TASKS' || Array.isArray(json.updates)) {
    const updates = Array.isArray(json.updates) ? json.updates : [];
    if (updates.length > 0) {
      return {
        type: 'REASSIGN_TASKS',
        updates: updates.map((u) => ({
          taskId: u.taskId || u.id || '',
          taskTitle: u.taskTitle || u.title || '',
          assigneeId: u.assigneeId || null,
          assigneeName: u.assigneeName || u.assignee || '',
          priority: u.priority ? u.priority.toUpperCase() : null,
          status: u.status || null,
          reason: u.reason || ''
        }))
      };
    }
  }

  // 4. Create documentation page
  if (rawType === 'CREATE_DOC' || (json.title && json.content && !json.priority)) {
    return {
      type: 'CREATE_DOC',
      projectId: json.projectId || null,
      title: json.title || 'Teknik Doküman',
      content: json.content || ''
    };
  }

  // Legacy single task fallback
  if (json.title) {
    return {
      type: 'CREATE_TASKS',
      tasks: [normalizeTask(json)]
    };
  }

  return null;
}

function normalizeTask(t) {
  const priority = (t.priority || 'MEDIUM').toUpperCase();
  return {
    title: t.title || 'Yeni Görev',
    description: t.description || t.desc || '',
    priority: ['HIGH', 'MEDIUM', 'LOW'].includes(priority) ? priority : 'MEDIUM',
    assigneeId: t.assigneeId || null,
    assigneeName: t.assigneeName || t.assignee || '',
    projectId: t.projectId || null,
    cycleId: t.cycleId || null,
    moduleIndex: t.moduleIndex,
    cycleIndex: t.cycleIndex,
    dueDate: t.dueDate || '',
    tags: Array.isArray(t.tags) ? t.tags : []
  };
}

// Backwards-compatible exports
export function safeParseTask(text) {
  const action = parseAgentAction(text);
  return action?.type === 'CREATE_TASKS' ? action.tasks[0] : null;
}

export function safeParseProjectPlan(text) {
  const action = parseAgentAction(text);
  return action?.type === 'CREATE_PROJECT_PLAN' ? action.project : null;
}
