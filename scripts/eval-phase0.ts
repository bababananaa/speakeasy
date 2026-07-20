import { readFileSync } from 'node:fs';

const resumePath = process.argv[2];
const company = process.argv[3] || 'Example Company';
const model = process.argv[4] || process.env.OLLAMA_MODEL || 'llama3.1:8b';

if (!resumePath) {
  console.error('Usage: npm run eval:phase0 -- <path-to-resume.txt> [company] [model]');
  process.exit(1);
}

const resumeText = readFileSync(resumePath, 'utf8');
const prompt = buildPrompt(resumeText, company);

const response = await fetch('http://127.0.0.1:11434/api/generate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    model,
    stream: false,
    prompt,
    options: { temperature: 0.2, num_predict: 800 }
  })
});

if (!response.ok) {
  throw new Error(`Ollama request failed: ${response.status} ${response.statusText}`);
}

const data = await response.json();
console.log(JSON.stringify({ company, model, response: data.response }, null, 2));

function buildPrompt(resumeText: string, company: string) {
  return `You are an expert interview coach. Produce 8 interview questions for a candidate interviewing at ${company}. Use the resume content directly. Return JSON with {"questions":[{"question":"..."}]}.\n\nResume:\n${resumeText}`;
}
