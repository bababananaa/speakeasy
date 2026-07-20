import express from 'express';
import cors from 'cors';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const app = express();
const PORT = process.env.PORT ? Number(process.env.PORT) : 3001;

app.use(cors());
app.use(express.json({ limit: '5mb' }));

app.post('/api/phase0', async (req, res) => {
  const { resumeText, company, model } = req.body as { resumeText?: string; company?: string; model?: string };

  if (!resumeText || !company) {
    res.status(400).json({ error: 'resumeText and company are required' });
    return;
  }

  try {
    const selectedModel = (model || process.env.OLLAMA_MODEL || 'llama3.1:8b').trim();
    const prompt = buildPrompt(resumeText, company);
    const ollamaResponse = await fetch('http://127.0.0.1:11434/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: selectedModel,
        stream: false,
        prompt,
        options: { temperature: 0.2, num_predict: 800 }
      })
    });

    if (!ollamaResponse.ok) {
      throw new Error(`Ollama request failed: ${ollamaResponse.status} ${ollamaResponse.statusText}`);
    }

    const json = await ollamaResponse.json();
    const text = json.response || '';

    res.json({ company, prompt, model: selectedModel, response: text });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : String(error) });
  }
});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, '../dist');

app.use(express.static(distDir));
app.get('*', async (_req, res) => {
  try {
    const indexHtml = await readFile(path.join(distDir, 'index.html'), 'utf8');
    res.set('Content-Type', 'text/html').send(indexHtml);
  } catch {
    res.status(404).send('Not found');
  }
});

app.listen(PORT, () => {
  console.log(`Server listening on http://127.0.0.1:${PORT}`);
});

function buildPrompt(resumeText: string, company: string) {
  return `You are an expert interview coach. Your job is to produce highly specific interview questions for this candidate and company.

Role:
- You are helping a candidate prepare for a real interview at ${company}.
- Questions must be grounded in the resume content, not generic.
- Questions should be sharp, practical, and realistic.

Rubric:
1. Use the resume content directly and quote or paraphrase the candidate's actual claims.
2. Focus on evidence, tradeoffs, ambiguity, and leadership.
3. Avoid generic questions like "Tell me about yourself" unless the resume justifies it.
4. Prefer 6-8 questions that are useful for a live mock interview.
5. Output as JSON with an array of questions.

Few-shot examples:
Input resume: "Built a Python data pipeline processing 5TB/day at a B2B SaaS company"
Output: [{"question": "You mentioned you built a data pipeline processing 5TB/day. Walk me through the architecture choices you made when scaling that pipeline and the tradeoffs you accepted."}]

Input resume: "Led a 4-person team through a migration from PostgreSQL to DynamoDB"
Output: [{"question": "You said you led a 4-person team through a PostgreSQL to DynamoDB migration. What were the hardest coordination problems and how did you decide when to push back on the migration plan?"}]

Resume:
${resumeText}

Return JSON only in this schema:
{"questions":[{"question":"..."}]}
`;
}
