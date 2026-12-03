import { apiFetch } from './api';

export function parseJsonContent(text) {
  let cleanText = text.trim();
  if (cleanText.startsWith('```json')) {
    cleanText = cleanText.substring(7);
  } else if (cleanText.startsWith('```')) {
    cleanText = cleanText.substring(3);
  }
  if (cleanText.endsWith('```')) {
    cleanText = cleanText.substring(0, cleanText.length - 3);
  }
  cleanText = cleanText.trim();
  try {
    return JSON.parse(cleanText);
  } catch {
    const cleaned = cleanText
      .replace(/,\s*([\]}])/g, '$1')
      .replace(/'([^']*)'\s*:/g, '"$1":')
      .replace(/:\s*'([^']*)'/g, ':"$1"');
    return JSON.parse(cleaned);
  }
}

async function executeServerProxy({ messages, max_tokens, temperature }) {
  const res = await apiFetch('/ai/chat', {
    method: 'POST',
    body: JSON.stringify({
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
      maxTokens: max_tokens || 3072,
      temperature: temperature !== undefined ? temperature : 0.4
    })
  });
  return res?.content || '';
}

export async function streamChatCompletion({ messages, onChunk, onDone, onError, max_tokens, temperature }) {
  try {
    const content = await executeServerProxy({ messages, max_tokens, temperature });
    if (onChunk) onChunk(content);
    if (onDone) onDone(content);
    return content;
  } catch (err) {
    const friendly = err?.message || 'AI servisiyle iletişim kurulamadı. API anahtarınızı ve bağlantınızı kontrol edin.';
    if (onError) onError(friendly);
    return null;
  }
}

export async function generateTaskBreakdown({ prompt, projects, people }) {
  const messages = [
    {
      role: 'system',
      content: `You are an agile PM. Break down: "${prompt}".
Available Projects: ${JSON.stringify(projects.map((p) => ({ id: p.id, name: p.name })))}
Team Members: ${JSON.stringify(people.map((p) => ({ id: p.id, name: p.name })))}
Return ONLY raw JSON array matching:
[{"title": "task title", "desc": "description", "projectId": "match id", "assigneeId": "match id", "priority": "HIGH"|"MEDIUM"|"LOW", "tags": ["tag"]}]`
    },
    { role: 'user', content: `Break down this feature goal: "${prompt}"` }
  ];

  const raw = await executeServerProxy({ messages });
  return parseJsonContent(raw);
}

export async function generateProjectSummary({ project, workItems }) {
  const pTasks = workItems.filter((t) => t.projectId === project.id);
  const total = pTasks.length;
  const completed = pTasks.filter((t) => t.status === 'done').length;
  const inProgress = pTasks.filter((t) => t.status === 'in_progress').length;
  const todo = pTasks.filter((t) => t.status === 'todo').length;
  const highPriority = pTasks.filter((t) => t.priority === 'HIGH' && t.status !== 'done').length;

  const messages = [
    { role: 'system', content: 'You are a PM analyst. Summarize project status in Turkish markdown.' },
    {
      role: 'user',
      content: `Proje: ${project.name} (Durum: ${project.status}, Sağlık: ${project.health})
İşler: Toplam ${total}, Biten ${completed}, Devam Eden ${inProgress}, Bekleyen ${todo}, Yüksek Öncelikli ${highPriority}`
    }
  ];

  return await executeServerProxy({ messages });
}

export async function generateWeeklyStatusReport({ projects, workItems }) {
  const total = workItems.length;
  const completed = workItems.filter((t) => t.status === 'done').length;
  const inProgress = workItems.filter((t) => t.status === 'in_progress').length;

  const messages = [
    { role: 'system', content: 'You are an agile PM consultant. Generate weekly status progress report in Turkish markdown.' },
    {
      role: 'user',
      content: `Projeler: ${projects.map((p) => p.name).join(', ')}
Görevler: Toplam ${total}, Tamamlanan ${completed}, Devam Eden ${inProgress}`
    }
  ];

  return await executeServerProxy({ messages });
}

export async function getMeetingNotesToActions({ notes, projects, people }) {
  const messages = [
    {
      role: 'system',
      content: `You are an AI assistant. Extract action items from meeting notes.
Available Projects: ${JSON.stringify(projects.map((p) => ({ id: p.id, name: p.name })))}
Available Members: ${JSON.stringify(people.map((p) => ({ id: p.id, name: p.name })))}
Return ONLY raw JSON array matching:
[{"title": "Action title", "desc": "description", "assigneeId": "member id", "projectId": "project id", "priority": "HIGH"|"MEDIUM"|"LOW", "dueDate": ""}]`
    },
    { role: 'user', content: `Extract from notes:\n${notes}` }
  ];

  const raw = await executeServerProxy({ messages });
  return parseJsonContent(raw);
}

export async function getTriageSuggestion({ title, desc, projects, people }) {
  const messages = [
    {
      role: 'system',
      content: `You are an IT triage AI. Triage the request.
Available Projects: ${JSON.stringify(projects.map((p) => ({ id: p.id, name: p.name })))}
Available Members: ${JSON.stringify(people.map((p) => ({ id: p.id, name: p.name })))}
Return ONLY raw JSON object matching:
{"priority": "HIGH"|"MEDIUM"|"LOW", "assigneeId": "id", "projectId": "id", "dueDate": "YYYY-MM-DD", "tags": ["tag"]}`
    },
    { role: 'user', content: `Request: ${title}\nDescription: ${desc}` }
  ];

  const raw = await executeServerProxy({ messages });
  return parseJsonContent(raw);
}
