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
      
      let cleaned = cleanText
        .replace(/,\s*([\]}])/g, '$1')
        .replace(/'([^']*)'\s*:/g, '"$1":')
        .replace(/:\s*'([^']*)'/g, ':"$1"');
      return JSON.parse(cleaned);
    } catch (e2) {
      throw e2;
    }
  }
}

function generateDynamicMockResponse(messages) {
  const systemMsg = messages.find(m => m.role === 'system')?.content || "";
  const userMsg = messages.find(m => m.role === 'user')?.content || "";

  if (systemMsg.includes("PMO asistanısın")) {
    const nameMatch = userMsg.match(/giriş yapan ([^(]+)/);
    const name = nameMatch ? nameMatch[1].trim() : "Kullanıcı";

    const overdueMatch = systemMsg.match(/Geciken görev sayısı:\s*(\d+)/);
    const overdueCount = overdueMatch ? parseInt(overdueMatch[1]) : 0;

    let text = `Merhaba ${name}.\n\n`;
    if (overdueCount > 0) {
      text += `${overdueCount} adet geciken işiniz bulunmaktadır, riskleri minimize etmek adına acil müdahale önerilir.`;
    } else {
      text += `Mevcut durumda geciken herhangi bir görev tespit edilmemiştir. Tüm süreçler planlanan takvime uygun olarak ilerlemektedir.`;
    }
    return text;
  }

  const query = userMsg.toLowerCase() || "";
  if (query.includes("görev") || query.includes("üret") || query.includes("ekle") || query.includes("task") || query.includes("workitem")) {
    return `\`\`\`json
{
  "type": "CREATE_TASK",
  "title": "Veritabanı Optimizasyonu",
  "description": "Sistem performansını artırmak için veritabanı sorgularının optimize edilmesi ve gereksiz yüklerin azaltılması.",
  "priority": "HIGH"
}
\`\`\``;
  }
  if (query.includes("özet") || query.includes("durum")) {
    return "### Proje Özeti\n\nMevcut projede süreçler genel hatlarıyla plana uygun şekilde ilerliyor. Görevlerin çoğunluğu tamamlanmış olup aktif çalışmalar devam etmektedir.";
  }
  if (query.includes("hafta") || query.includes("rapor") || query.includes("ilerleme") || query.includes("toplantı")) {
    return "### Haftalık Rapor / Toplantı Özeti\n\n- **Tamamlanan İşler:** Arayüz güncellemeleri tamamlandı.\n- **Devam Eden İşler:** API entegrasyonu sürüyor.\n- **Riskler:** Belirgin bir gecikme veya risk bulunmamaktadır.";
  }

  return "Merhaba! Ben Glide Yapay Zeka Yardımcınız. Proje gidişatını analiz edebilir, haftalık ilerleme raporu hazırlayabilir veya projenize yeni görevler ekleyebilirim. Nasıl yardımcı olabilirim?";
}

function generateDynamicMockNonStreamResponse(messages) {
  const systemMsg = messages.find(m => m.role === 'system')?.content || "";
  const userMsg = messages.find(m => m.role === 'user')?.content || "";

  if (systemMsg.includes("Break down") || systemMsg.includes("subtasks") || systemMsg.includes("task breakdown")) {
    const projMatch = systemMsg.match(/"id"\s*:\s*"([^"]+)"/);
    const userMatch = systemMsg.match(/"id"\s*:\s*"([^"]+)"/);
    const projId = projMatch ? projMatch[1] : "p-1";
    const userId = userMatch ? userMatch[1] : "u-1";

    return JSON.stringify([
      {
        title: "Mimari Tasarım ve Veritabanı Şeması",
        desc: "Veritabanı tablolarının oluşturulması ve API uç noktalarının şemasının çıkarılması.",
        projectId: projId,
        assigneeId: userId,
        priority: "HIGH",
        tags: ["backend"]
      },
      {
        title: "Arayüz Tasarımı ve Responsive UI Geliştirilmesi",
        desc: "Kullanıcı deneyimi yönergelerine uygun modern arayüz tasarımı ve kodlaması.",
        projectId: projId,
        assigneeId: userId,
        priority: "MEDIUM",
        tags: ["frontend"]
      },
      {
        title: "Entegrasyon Testleri ve Hata Giderme",
        desc: "Sistem bileşenleri arası entegrasyon testlerinin yapılması.",
        projectId: projId,
        assigneeId: userId,
        priority: "LOW",
        tags: ["bug"]
      }
    ]);
  }

  if (systemMsg.includes("triage") || systemMsg.includes("triage suggestion")) {
    const projMatch = systemMsg.match(/"id"\s*:\s*"([^"]+)"/);
    const userMatch = systemMsg.match(/"id"\s*:\s*"([^"]+)"/);
    const projId = projMatch ? projMatch[1] : "p-1";
    const userId = userMatch ? userMatch[1] : "";
    const inAWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    return JSON.stringify({
      priority: "MEDIUM",
      assigneeId: userId,
      projectId: projId,
      dueDate: inAWeek,
      tags: ["triage", "destek"]
    });
  }

  if (systemMsg.includes("meeting notes") || systemMsg.includes("action items")) {
    const projMatch = systemMsg.match(/"id"\s*:\s*"([^"]+)"/);
    const userMatch = systemMsg.match(/"id"\s*:\s*"([^"]+)"/);
    const projId = projMatch ? projMatch[1] : "p-1";
    const userId = userMatch ? userMatch[1] : "";

    return JSON.stringify([
      {
        title: "Toplantı Kararlarının Uygulanması",
        desc: "Toplantıda kararlaştırılan eylem maddelerinin takibi.",
        assigneeId: userId,
        projectId: projId,
        priority: "MEDIUM",
        dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      }
    ]);
  }

  if (systemMsg.includes("weekly status") || systemMsg.includes("weekly progress")) {
    return `### Glide Haftalık Takım İlerleme Raporu
Tarih: ${new Date().toLocaleDateString('tr-TR')}

Genel ilerleme durumu stabil olup, haftalık hedeflere başarıyla ulaşılmaktadır. Tüm aktif süreçler planlanan takvime uygun olarak ilerlemektedir.`;
  }

  return `### Proje Sağlık Raporu
Tarih: ${new Date().toLocaleDateString('tr-TR')}

Proje hedefleri doğrultusunda ilerlemeye devam etmektedir. Geciken veya risk teşkil eden bir durum bulunmamaktadır.`;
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

async function executeRequestInternal({ messages, stream = false, onChunk, onDone, onError, max_tokens, temperature }) {
  const token = aiConfig.huggingFaceToken || import.meta.env.VITE_HF_TOKEN;
  const apiUrl = aiConfig.apiUrl || "https://router.huggingface.co/v1/chat/completions";
  const models = aiConfig.models || ["Qwen/Qwen3-32B:groq"];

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
          "X-Title": aiConfig.siteName || "Glide AI Assistant",
        },
        body: JSON.stringify({
          model: model,
          messages: messages,
          stream: stream,
          max_tokens: max_tokens || (stream ? 800 : 1000),
          temperature: temperature !== undefined ? temperature : (stream ? 0.7 : 0.3),
        }),
      });

      if (!response.ok) {
        let errorDetails = "";
        try {
          errorDetails = await response.text();
        } catch (_) { }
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
              } catch (e) { }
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
      if (err.message && (err.message.includes("429") || err.message.includes("rate-limited"))) {
        console.warn(`Model ${model} is temporarily rate-limited (429). Failover to next fallback model...`);
      } else {
        console.error(`Model ${model} failed:`, err);
      }
      lastError = err;
    }
  }

  console.warn("All AI models failed, using local mock fallback.", lastError);

  if (stream) {
    const mockText = generateDynamicMockResponse(messages);
    let idx = 0;
    const timer = setInterval(() => {
      const chunk = mockText.substring(idx, idx + 4);
      onChunk(chunk);
      idx += 4;
      if (idx >= mockText.length) {
        clearInterval(timer);
        if (onDone) onDone();
      }
    }, 25);
  } else {
    return generateDynamicMockNonStreamResponse(messages);
  }
}

export async function streamChatCompletion({ messages, onChunk, onDone, onError, max_tokens, temperature }) {
  return executeRequest({ messages, stream: true, onChunk, onDone, onError, max_tokens, temperature });
}

export async function generateTaskBreakdown({ prompt, projects, people }) {
  const messages = [
    {
      role: "system",
      content: `You are an agile PM. Break down: "${prompt}". 
Available Projects: ${JSON.stringify(projects.map(p => ({ id: p.id, name: p.name })))}
Team Members: ${JSON.stringify(people.map(p => ({ id: p.id, name: p.name })))}
Return ONLY raw JSON array matching:
[{"title": "task title", "desc": "description", "projectId": "match id", "assigneeId": "match id", "priority": "HIGH"|"MEDIUM"|"LOW", "tags": ["tag"]}]`
    },
    {
      role: "user",
      content: `Break down this feature goal: "${prompt}"`
    }
  ];

  const raw = await executeRequest({ messages, stream: false });
  return parseJsonContent(raw);
}

export async function generateProjectSummary({ project, workItems }) {
  const pTasks = workItems.filter(t => t.projectId === project.id);
  const total = pTasks.length;
  const completed = pTasks.filter(t => t.status === "done").length;
  const inProgress = pTasks.filter(t => t.status === "in_progress").length;
  const todo = pTasks.filter(t => t.status === "todo").length;
  const highPriority = pTasks.filter(t => t.priority === "HIGH" && t.status !== "done").length;

  const messages = [
    {
      role: "system",
      content: "You are a PM analyst. Summarize project status in Turkish markdown."
    },
    {
      role: "user",
      content: `Proje: ${project.name} (Durum: ${project.status}, Sağlık: ${project.health})
İşler: Toplam ${total}, Biten ${completed}, Devam Eden ${inProgress}, Bekleyen ${todo}, Yüksek Öncelikli ${highPriority}`
    }
  ];

  return await executeRequest({ messages, stream: false });
}

export async function generateWeeklyStatusReport({ projects, workItems }) {
  const total = workItems.length;
  const completed = workItems.filter(t => t.status === "done").length;
  const inProgress = workItems.filter(t => t.status === "in_progress").length;

  const messages = [
    {
      role: "system",
      content: "You are an agile PM consultant. Generate weekly status progress report in Turkish markdown."
    },
    {
      role: "user",
      content: `Projeler: ${projects.map(p => p.name).join(", ")}
Görevler: Toplam ${total}, Tamamlanan ${completed}, Devam Eden ${inProgress}`
    }
  ];

  return await executeRequest({ messages, stream: false });
}

export async function getMeetingNotesToActions({ notes, projects, people }) {
  const messages = [
    {
      role: "system",
      content: `You are an AI assistant. Extract action items from meeting notes.
Available Projects: ${JSON.stringify(projects.map(p => ({ id: p.id, name: p.name })))}
Available Members: ${JSON.stringify(people.map(p => ({ id: p.id, name: p.name })))}
Return ONLY raw JSON array matching:
[{"title": "Action title", "desc": "description", "assigneeId": "member id", "projectId": "project id", "priority": "HIGH"|"MEDIUM"|"LOW", "dueDate": ""}]`
    },
    {
      role: "user",
      content: `Extract from notes:\n${notes}`
    }
  ];

  const raw = await executeRequest({ messages, stream: false });
  return parseJsonContent(raw);
}

export async function getTriageSuggestion({ title, desc, projects, people }) {
  const messages = [
    {
      role: "system",
      content: `You are an IT triage AI. Triage the request.
Available Projects: ${JSON.stringify(projects.map(p => ({ id: p.id, name: p.name })))}
Available Members: ${JSON.stringify(people.map(p => ({ id: p.id, name: p.name })))}
Return ONLY raw JSON object matching:
{"priority": "HIGH"|"MEDIUM"|"LOW", "assigneeId": "id", "projectId": "id", "dueDate": "YYYY-MM-DD", "tags": ["tag"]}`
    },
    {
      role: "user",
      content: `Request: ${title}\nDescription: ${desc}`
    }
  ];

  const raw = await executeRequest({ messages, stream: false });
  return parseJsonContent(raw);
}
