const fs = require('fs');
const path = 'C:/anam files/ScaleDock Anti v1/apps/web/server/services/ai/groqService.ts';
let content = fs.readFileSync(path, 'utf8');

// Replace getGroqClient
const getGroqClientOriginal = `function getGroqClient(): Groq {
  if (!env.GROQ_API_KEY || env.GROQ_API_KEY.length < 10) {
    throw new Error('GROQ_API_KEY is missing or invalid. Get a free key at https://console.groq.com');
  }
  return new Groq({ apiKey: env.GROQ_API_KEY });
}`;

const getGroqClientNew = `function getGroqClient(apiKey?: string, provider?: string): { client: Groq, model: string } {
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
}`;

content = content.replace(getGroqClientOriginal, getGroqClientNew);

// Update signatures and calls inside the file
// generateWeeklySummary
content = content.replace(
  `export async function generateWeeklySummary(snapshot: AgencySnapshot): Promise<SummaryInsight> {
  const groq = getGroqClient();

  const response = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',`,
  `export async function generateWeeklySummary(snapshot: AgencySnapshot, apiKey?: string, provider?: string): Promise<SummaryInsight> {
  const { client: groq, model } = getGroqClient(apiKey, provider);

  const response = await groq.chat.completions.create({
    model: model,`
);

// detectAnomalies
content = content.replace(
  `export async function detectAnomalies(snapshot: AgencySnapshot): Promise<AnomalyInsight[]> {
  const groq = getGroqClient();

  const response = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',`,
  `export async function detectAnomalies(snapshot: AgencySnapshot, apiKey?: string, provider?: string): Promise<AnomalyInsight[]> {
  const { client: groq, model } = getGroqClient(apiKey, provider);

  const response = await groq.chat.completions.create({
    model: model,`
);

// generateRecommendations
content = content.replace(
  `export async function generateRecommendations(snapshot: AgencySnapshot): Promise<RecommendationInsight[]> {
  const groq = getGroqClient();

  const response = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',`,
  `export async function generateRecommendations(snapshot: AgencySnapshot, apiKey?: string, provider?: string): Promise<RecommendationInsight[]> {
  const { client: groq, model } = getGroqClient(apiKey, provider);

  const response = await groq.chat.completions.create({
    model: model,`
);

fs.writeFileSync(path, content);
