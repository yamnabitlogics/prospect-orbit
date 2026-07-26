import OpenAI from "openai";
import { config } from "../config.js";

let client: OpenAI | null = null;

function getClient(): OpenAI | null {
  if (!config.openAiKey) return null;
  if (!client) {
    client = new OpenAI({ apiKey: config.openAiKey, baseURL: config.openAiBaseUrl });
  }
  return client;
}

async function chat(system: string, user: string): Promise<string> {
  const c = getClient();
  if (!c) {
    return `[mock] ${user.slice(0, 200)}`;
  }
  const res = await c.chat.completions.create({
    model: config.openAiModel,
    messages: [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
    temperature: 0.3,
  });
  return res.choices[0]?.message?.content || "";
}

export const plannerAgent = {
  async planTask(goal: string) {
    const text = await chat(
      "You are a sales automation planner. Return JSON with steps array.",
      `Plan browser research task: ${goal}`
    );
    try {
      return JSON.parse(text);
    } catch {
      return { steps: ["open_search", "extract_results", "analyze"] };
    }
  },
};

export const researchAgent = {
  async summarizeFindings(raw: string) {
    return chat("Summarize sales research findings in bullet points.", raw);
  },
};

export const companyAnalysisAgent = {
  async analyze(profile: Record<string, unknown>) {
    const text = await chat(
      "Analyze company for B2B sales. Return JSON: summary, painPoints[], opportunities[].",
      JSON.stringify(profile)
    );
    try {
      return JSON.parse(text);
    } catch {
      return { summary: text, painPoints: [], opportunities: [] };
    }
  },
};

export const leadScoringAgent = {
  async score(lead: Record<string, unknown>) {
    const text = await chat(
      "Score lead 0-100. Return JSON: score, rationale.",
      JSON.stringify(lead)
    );
    try {
      const parsed = JSON.parse(text);
      return { score: Number(parsed.score) || 50, rationale: parsed.rationale || text };
    } catch {
      return { score: 55, rationale: text };
    }
  },
};

export const summaryGenerator = {
  async leadSummary(lead: Record<string, unknown>) {
    return chat("Write a concise CRM-ready lead summary.", JSON.stringify(lead));
  },
};

export const reportGenerator = {
  async generate(type: string, data: Record<string, unknown>) {
    return chat(`Generate a ${type} sales report in markdown.`, JSON.stringify(data));
  },
};

export const memoryManager = {
  async storeContext(key: string, value: string) {
    return { key, stored: value.length };
  },
};

export const workflowCoordinator = {
  async coordinate(workflow: string, context: Record<string, unknown>) {
    return { workflow, status: "coordinated", contextKeys: Object.keys(context) };
  },
};
