export function extractJsonBlock(str) {
  if (!str) return null;
  const jsonBlockRegex = /```(?:json)?\s*([\s\S]*?)```/i;
  const match = str.match(jsonBlockRegex);
  if (match && match[1]) {
    try {
      return JSON.parse(match[1].trim());
    } catch (_) {}
  }
  
  const braceStart = str.indexOf('{');
  const bracketStart = str.indexOf('[');
  let startIdx = -1;
  if (braceStart !== -1 && bracketStart !== -1) {
    startIdx = Math.min(braceStart, bracketStart);
  } else if (braceStart !== -1) {
    startIdx = braceStart;
  } else if (bracketStart !== -1) {
    startIdx = bracketStart;
  }
  
  if (startIdx !== -1) {
    const raw = str.substring(startIdx).trim();
    try {
      return JSON.parse(raw);
    } catch (_) {}
  }
  return null;
}

export function safeParseTask(text) {
  const json = extractJsonBlock(text);
  if (json) {
    if (Array.isArray(json) && json.length > 0 && json[0].title) {
      return json[0];
    }
    if (typeof json === 'object' && json.title) {
      return json;
    }
  }
  return null;
}

export function safeParseProjectPlan(text) {
  const json = extractJsonBlock(text);
  if (json && typeof json === 'object' && !Array.isArray(json)) {
    if (json.projectName || json.modules || json.tasks) {
      return json;
    }
  }
  return null;
}
