import Groq from 'groq-sdk';
import { AgencySnapshot } from './dataCollector';
import { env } from '@/lib/env';
import { sanitizeForAI } from '@/lib/sanitize-for-ai';
export interface SummaryInsight {
  title: string;
  body: string;
}

export interface AnomalyInsight {
  title: string;
  body: string;
  severity: 'low' | 'medium' | 'high';
  action: string;
}

export interface RecommendationInsight {
  title: string;
  body: string;
}

function getGroqClient(apiKey?: string, provider?: string): { client: Groq, model: string } {
  let finalApiKey = apiKey || env.GROQ_API_KEY;
  if (!finalApiKey || finalApiKey.length < 10) {
    throw new Error('API_KEY is missing or invalid.');
  }

  const p = provider || 'groq';
  let baseURL: string | undefined = undefined;
  let model = 'llama-3.3-70b-versatile';

  if (p === 'openai') {
    baseURL = 'https://api.openai.com/v1';
    model = 'gpt-4o';
  } else if (p === 'gemini') {
    baseURL = 'https://generativelanguage.googleapis.com/v1beta/openai/';
    model = 'gemini-1.5-flash';
  }

  const client = new Groq({ apiKey: finalApiKey, baseURL });
  return { client, model };
}

function parseJSON<T>(text: string, label: string): T {
  // Strip markdown code fences if present
  const cleaned = text.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```\s*$/i, '').trim();
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    throw new Error(`[${label}] Failed to parse JSON from Groq response: ${cleaned.slice(0, 200)}`);
  }
}

export async function generateWeeklySummary(snapshot: AgencySnapshot, apiKey?: string, provider?: string): Promise<SummaryInsight> {
  const { client: groq, model } = getGroqClient(apiKey, provider);

  const response = await groq.chat.completions.create({
    model: model,
    temperature: 0.4,
    max_tokens: 512,
    response_format: { type: 'json_object' },
    messages: [
      {
        role: 'system',
        content: `You are an AI assistant for ScaleDock, an agency management platform used by Indian marketing agencies.
You are given a structured snapshot of an agency's activity for the past week.
Write a clear, concise weekly summary in 3-4 sentences.
Use simple language — the reader is an agency owner, not a data analyst.
Be specific — mention actual numbers, client names, and team members where relevant.
Do not use bullet points. Write in flowing prose.
Respond with valid JSON only: { "title": "string", "body": "string" }`,
      },
      {
        role: 'user',
        content: `Agency Snapshot:\n${JSON.stringify(sanitizeForAI(snapshot), null, 2)}`,
      },
    ],
  });

  const text = response.choices[0]?.message?.content ?? '';
  console.log(`[SummaryInsight] Tokens used: ${response.usage?.total_tokens}`);
  return parseJSON<SummaryInsight>(text, 'SummaryInsight');
}

export async function detectAnomalies(snapshot: AgencySnapshot, apiKey?: string, provider?: string): Promise<AnomalyInsight[]> {
  const { client: groq, model } = getGroqClient(apiKey, provider);

  const response = await groq.chat.completions.create({
    model: model,
    temperature: 0.2,
    max_tokens: 1024,
    response_format: { type: 'json_object' },
    messages: [
      {
        role: 'system',
        content: `You are an AI assistant for ScaleDock, an agency management platform.
You are given a structured snapshot of an agency's activity for the past week.
Identify up to 5 anomalies, bottlenecks, or warning signs (e.g. overdue tasks, negative margins, approval delays, overloaded team members, inactive clients).
Each anomaly gets a short title, plain-language explanation (body), severity (low/medium/high), and a recommended action.
Respond with valid JSON only: { "anomalies": [{ "title": "string", "body": "string", "severity": "low" | "medium" | "high", "action": "string" }] }`,
      },
      {
        role: 'user',
        content: `Agency Snapshot:\n${JSON.stringify(sanitizeForAI(snapshot), null, 2)}`,
      },
    ],
  });

  const text = response.choices[0]?.message?.content ?? '';
  console.log(`[AnomalyInsight] Tokens used: ${response.usage?.total_tokens}`);
  const parsed = parseJSON<{ anomalies: AnomalyInsight[] }>(text, 'AnomalyInsight');
  return parsed.anomalies ?? [];
}

export async function generateRecommendations(snapshot: AgencySnapshot, apiKey?: string, provider?: string): Promise<RecommendationInsight[]> {
  const { client: groq, model } = getGroqClient(apiKey, provider);

  const response = await groq.chat.completions.create({
    model: model,
    temperature: 0.6,
    max_tokens: 1024,
    response_format: { type: 'json_object' },
    messages: [
      {
        role: 'system',
        content: `You are an AI assistant for ScaleDock, an agency management platform.
You are given a structured snapshot of an agency's activity.
Generate exactly 3 specific, actionable recommendations for the agency owner based on this data.
Do not give generic advice — refer to specific numbers, team members, or client names from the data.
Respond with valid JSON only: { "recommendations": [{ "title": "string", "body": "string" }] }`,
      },
      {
        role: 'user',
        content: `Agency Snapshot:\n${JSON.stringify(sanitizeForAI(snapshot), null, 2)}`,
      },
    ],
  });

  const text = response.choices[0]?.message?.content ?? '';
  console.log(`[RecommendationInsight] Tokens used: ${response.usage?.total_tokens}`);
  const parsed = parseJSON<{ recommendations: RecommendationInsight[] }>(text, 'RecommendationInsight');
  return parsed.recommendations ?? [];
}
