export async function anthropicMessages({
  apiKey,
  model,
  system,
  user,
  maxTokens = 1200,
  temperature = 0,
}) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model,
      max_tokens: maxTokens,
      temperature,
      system,
      messages: [{ role: "user", content: user }],
    }),
  });

  const payload = await res.json().catch(() => null);
  if (!res.ok) {
    const err = new Error(
      payload?.error?.message || `Anthropic request failed (${res.status})`
    );
    err.status = res.status;
    err.code = payload?.error?.type;
    err.payload = payload;
    throw err;
  }

  const parts = Array.isArray(payload?.content) ? payload.content : [];
  const text = parts
    .filter((p) => p?.type === "text" && typeof p.text === "string")
    .map((p) => p.text)
    .join("\n")
    .trim();

  return text;
}

