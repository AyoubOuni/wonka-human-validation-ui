import { Router } from "express";
import { readFile } from "fs/promises";

import { env } from "../config/env.js";
import { sampleAgentUrl } from "../paths.js";
import { anthropicMessages } from "../services/anthropic.js";
import { tryParseFirstJsonObject } from "../utils/json-extract.js";
import { normalizeSchema } from "../utils/normalize-schema.js";

const router = Router();

let cachedSampleAgent = null;

async function getSampleAgent() {
  if (cachedSampleAgent) return cachedSampleAgent;
  const raw = await readFile(sampleAgentUrl, "utf-8");
  cachedSampleAgent = JSON.parse(raw);
  return cachedSampleAgent;
}

function buildPrompt(agentDefinition) {
  return `
You are a UI schema generator for enterprise AI workflows.

Your job is to transform an AI agent definition into a human validation interface schema.

Return ONLY valid JSON with this exact shape:
{
  "title": "string",
  "sections": [
    {
      "type": "info" | "tools" | "output",
      "title": "string",
      "items": [
        {
          "label": "string",
          "fieldType": "text" | "textarea" | "number",
          "value": "string or number",
          "editable": true | false
        }
      ]
    }
  ],
  "actions": ["Approve", "Reject", "Reprocess"]
}

Rules:
- Put user prompt placeholders into an "info" section called "Input Information".
- Put ONLY the relevant action parameters (based on the customer email) into a "tools" section called "Actions performed by the assistant".
- If "availableTools" is missing or irrelevant, propose sensible generic actions (e.g., update_customer_profile.*, update_customer_contact_info.*, update_customer_budget_billing_plan.*).
- Put the AI suggested reply into an "output" section called "Suggested Reply".
- Tool parameters must be editable.
- Suggested reply must be editable.
- Input information should be read-only.
- The suggested reply must reflect the customer email content.
- Return only JSON.

Agent definition:
${JSON.stringify(agentDefinition, null, 2)}
`;
}

router.get("/sample-agent", async (_req, res) => {
  try {
    const agent = await getSampleAgent();
    res.json(agent);
  } catch (err) {
    res.status(500).json({ error: "Failed to read sample agent." });
  }
});

router.post("/generate-ui", async (req, res) => {
  try {
    const { agentDefinition } = req.body ?? {};
    if (!agentDefinition) {
      return res.status(400).json({ error: "Missing agentDefinition" });
    }

    const prompt = buildPrompt(agentDefinition);

    const candidateModels = [
      env.ANTHROPIC_MODEL,
      "claude-sonnet-4-6",
      "claude-haiku-4-5",
      "claude-haiku-4-5-20251001",
      "claude-3-5-sonnet-20240620",
      "claude-3-5-haiku-20241022",
    ].filter(Boolean);

    let text = null;
    let lastErr = null;

    for (const model of candidateModels) {
      try {
        text = await anthropicMessages({
          apiKey: env.ANTHROPIC_API_KEY,
          model,
          system:
            "You generate strict JSON schemas for human validation UIs. Return JSON only.",
          user: prompt,
        });
        lastErr = null;
        break;
      } catch (err) {
        lastErr = err;
        const status = typeof err?.status === "number" ? err.status : undefined;
        const code = err?.code;
        if (status === 404 || code === "not_found_error") continue;
        break;
      }
    }

    if (!text) {
      return res.status(lastErr?.status || 502).json({
        error: "Anthropic generation failed.",
        message: lastErr?.message || "Unknown error",
      });
    }

    const parsed = tryParseFirstJsonObject(text);
    if (!parsed) {
      return res.status(502).json({
        error: "Anthropic returned invalid (non-JSON) schema output.",
      });
    }

    return res.json(normalizeSchema(parsed));
  } catch (err) {
    const status = typeof err?.status === "number" ? err.status : 500;
    const message = err?.message || "Failed to generate UI schema";

    if (status === 401) {
      return res.status(401).json({
        error: "Anthropic authentication failed (invalid API key).",
        message,
      });
    }

    if (status === 429) {
      return res.status(429).json({
        error:
          "Anthropic quota exceeded. Check credits/spend limits for your Anthropic account.",
        message,
        code: err?.code,
      });
    }

    return res.status(500).json({ error: "Failed to generate UI schema", message });
  }
});

export default router;

