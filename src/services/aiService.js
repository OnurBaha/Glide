import { aiConfig } from '../config/aiConfig';

export function parseJsonContent(text) {
  let cleanText = text.trim();
  if (cleanText.startsWith("```json")) {
    cleanText = cleanText.substring(7);
  } else if (cleanText.startsWith("```")) {
    cleanText = cleanText.substring(3);
  }
  if (cleanText.endsWith("```")) {
    cleanText = cleanText.substring(0, cleanText.length - 3);
  }
  cleanText = cleanText.trim();
  try {
    return JSON.parse(cleanText);
  } catch (e) {
    try {

      let cleaned = cleanText.
      replace(/,\s*([\]}])/g, '$1').
      replace(/'([^']*)'\s*:/g, '"$1":').
      replace(/:\s*'([^']*)'/g, ':"$1"');
      return JSON.parse(cleaned);
    } catch (e2) {
      throw e2;
    }
  }
}

let activeRequestPromise = Promise.resolve();

async function executeRequest(args) {
  const previous = activeRequestPromise;

  let resolveCurrent;
  activeRequestPromise = new Promise((resolve) => {
    resolveCurrent = resolve;
  });

  await previous;

  try {
    const result = await executeRequestInternal(args);
    resolveCurrent();
    return result;
  } catch (err) {
    resolveCurrent();
    throw err;
  }
}

async function executeRequestInternal({ messages, apiKey, stream = false, onChunk, onDone, onError, max_tokens, temperature }) {
  let token = apiKey || aiConfig.openRouterKey || import.meta.env.VITE_AI_API_KEY;
  if (token) {
    token = token.replace(/^["']|["']$/g, '');
  }
  console.log("USING TOKEN (First 10 chars):", token ? token.substring(0, 10) : "none");
  const apiUrl = aiConfig.apiUrl || "https://openrouter.ai/api/v1/chat/completions";
  const models = aiConfig.models || ["google/gemini-2.0-flash-exp:free"];

  let lastError = null;

  for (const model of models) {
    try {
      console.log(`Executing AI request with model: ${model}, stream: ${stream}`);
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
          "HTTP-Referer": aiConfig.siteUrl || "http://localhost:5173",
          "X-Title": aiConfig.siteName || "Glide AI Assistant"
        },
        body: JSON.stringify({
          model: model,
          messages: messages,
          stream: stream,
          max_tokens: max_tokens || (stream ? 4096 : 4096),
          temperature: temperature !== undefined ? temperature : stream ? 0.7 : 0.3
        })
      });

      if (!response.ok) {
        let errorDetails = "";
        try {
          errorDetails = await response.text();
        } catch (_) {}
        throw new Error(`AI API response status error: ${response.status}. Details: ${errorDetails}`);
      }

      if (stream) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder("utf-8");
        let done = false;
        let buffer = "";
        let totalStreamedLength = 0;

        while (!done) {
          const { value, done: readerDone } = await reader.read();
          done = readerDone;
          if (value) {
            buffer += decoder.decode(value, { stream: !done });
            const lines = buffer.split("\n");
            buffer = lines.pop() || "";

            for (const line of lines) {
              const cleanLine = line.trim();
              if (!cleanLine) continue;
              if (cleanLine.startsWith("data: ")) {
                const dataStr = cleanLine.substring(6).trim();
                if (dataStr === "[DONE]") {
                  done = true;
                  break;
                }
                try {
                  const parsed = JSON.parse(dataStr);
                  const content = parsed.choices?.[0]?.delta?.content || "";
                  if (content) {
                    onChunk(content);
                    totalStreamedLength += content.length;
                  }
                } catch (e) {

                }
              }
            }
          }
        }

        if (buffer) {
          const cleanLine = buffer.trim();
          if (cleanLine.startsWith("data: ")) {
            const dataStr = cleanLine.substring(6).trim();
            if (dataStr !== "[DONE]") {
              try {
                const parsed = JSON.parse(dataStr);
                const content = parsed.choices?.[0]?.delta?.content || "";
                if (content) {
                  onChunk(content);
                  totalStreamedLength += content.length;
                }
              } catch (e) {}
            }
          }
        }

        if (totalStreamedLength === 0) {
          throw new Error("Model returned an empty stream response.");
        }

        if (onDone) onDone();
        return;
      } else {
        const result = await response.json();
        const content = result.choices?.[0]?.message?.content || "";
        if (!content.trim()) {
          throw new Error("Model returned an empty non-stream response.");
        }
        return content;
      }
    } catch (err) {
      if (err.message && err.message.includes("401")) {
        console.error(`API Key is invalid or unauthorized (401). Aborting all models.`);
        throw err;
      }
      if (err.message && (err.message.includes("429") || err.message.includes("rate-limited"))) {
        console.warn(`Model ${model} is temporarily rate-limited (429). Failover to next fallback model...`);
      } else {
        console.error(`Model ${model} failed:`, err);
      }
      lastError = err;
    }
  }

  console.warn("Tüm AI modelleri başarısız oldu.", lastError);
  throw new Error(lastError?.message || "Tüm AI API bağlantıları başarısız oldu.");
}

export async function streamChatCompletion({ messages, apiKey, onChunk, onDone, onError, max_tokens, temperature }) {
  return executeRequest({ messages, apiKey, stream: true, onChunk, onDone, onError, max_tokens, temperature });
}

export async function generateTaskBreakdown({ prompt, projects, people }) {
  const messages = [
  {
    role: "system",
    content: `You are an agile PM. Break down: "${prompt}". 
Available Projects: ${JSON.stringify(projects.map((p) => ({ id: p.id, name: p.name })))}
Team Members: ${JSON.stringify(people.map((p) => ({ id: p.id, name: p.name })))}
Return ONLY raw JSON array matching:
[{"title": "task title", "desc": "description", "projectId": "match id", "assigneeId": "match id", "priority": "HIGH"|"MEDIUM"|"LOW", "tags": ["tag"]}]`
  },
  {
    role: "user",
    content: `Break down this feature goal: "${prompt}"`
  }];

  const raw = await executeRequest({ messages, stream: false });
  return parseJsonContent(raw);
}

export async function generateProjectSummary({ project, workItems }) {
  const pTasks = workItems.filter((t) => t.projectId === project.id);
  const total = pTasks.length;
  const completed = pTasks.filter((t) => t.status === "done").length;
  const inProgress = pTasks.filter((t) => t.status === "in_progress").length;
  const todo = pTasks.filter((t) => t.status === "todo").length;
  const highPriority = pTasks.filter((t) => t.priority === "HIGH" && t.status !== "done").length;

  const messages = [
  {
    role: "system",
    content: "You are a PM analyst. Summarize project status in Turkish markdown."
  },
  {
    role: "user",
    content: `Proje: ${project.name} (Durum: ${project.status}, Sağlık: ${project.health})
İşler: Toplam ${total}, Biten ${completed}, Devam Eden ${inProgress}, Bekleyen ${todo}, Yüksek Öncelikli ${highPriority}`
  }];

  return await executeRequest({ messages, stream: false });
}

export async function generateWeeklyStatusReport({ projects, workItems }) {
  const total = workItems.length;
  const completed = workItems.filter((t) => t.status === "done").length;
  const inProgress = workItems.filter((t) => t.status === "in_progress").length;

  const messages = [
  {
    role: "system",
    content: "You are an agile PM consultant. Generate weekly status progress report in Turkish markdown."
  },
  {
    role: "user",
    content: `Projeler: ${projects.map((p) => p.name).join(", ")}
Görevler: Toplam ${total}, Tamamlanan ${completed}, Devam Eden ${inProgress}`
  }];

  return await executeRequest({ messages, stream: false });
}

export async function getMeetingNotesToActions({ notes, projects, people }) {
  const messages = [
  {
    role: "system",
    content: `You are an AI assistant. Extract action items from meeting notes.
Available Projects: ${JSON.stringify(projects.map((p) => ({ id: p.id, name: p.name })))}
Available Members: ${JSON.stringify(people.map((p) => ({ id: p.id, name: p.name })))}
Return ONLY raw JSON array matching:
[{"title": "Action title", "desc": "description", "assigneeId": "member id", "projectId": "project id", "priority": "HIGH"|"MEDIUM"|"LOW", "dueDate": ""}]`
  },
  {
    role: "user",
    content: `Extract from notes:\n${notes}`
  }];

  const raw = await executeRequest({ messages, stream: false });
  return parseJsonContent(raw);
}

export async function getTriageSuggestion({ title, desc, projects, people }) {
  const messages = [
  {
    role: "system",
    content: `You are an IT triage AI. Triage the request.
Available Projects: ${JSON.stringify(projects.map((p) => ({ id: p.id, name: p.name })))}
Available Members: ${JSON.stringify(people.map((p) => ({ id: p.id, name: p.name })))}
Return ONLY raw JSON object matching:
{"priority": "HIGH"|"MEDIUM"|"LOW", "assigneeId": "id", "projectId": "id", "dueDate": "YYYY-MM-DD", "tags": ["tag"]}`
  },
  {
    role: "user",
    content: `Request: ${title}\nDescription: ${desc}`
  }];

  const raw = await executeRequest({ messages, stream: false });
  return parseJsonContent(raw);
}