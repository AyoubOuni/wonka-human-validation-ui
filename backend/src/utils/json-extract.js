function stripCodeFences(text) {
  const t = String(text ?? "").trim();
  if (!t.startsWith("```")) return t;
  return t.replace(/^```[a-zA-Z0-9_-]*\s*/, "").replace(/```$/, "").trim();
}

export function tryParseFirstJsonObject(rawText) {
  const cleaned = stripCodeFences(rawText).trim();
  if (!cleaned) return null;

  if (cleaned.startsWith("{") && cleaned.endsWith("}")) {
    try {
      return JSON.parse(cleaned);
    } catch {
      // fall through
    }
  }

  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    const candidate = cleaned.slice(firstBrace, lastBrace + 1);
    try {
      return JSON.parse(candidate);
    } catch {
      // ignore
    }
  }

  return null;
}

