import { useState } from 'react';

export default function App() {
  const [resumeText, setResumeText] = useState('');
  const [company, setCompany] = useState('');
  const [model, setModel] = useState('llama3.1:8b');
  const [result, setResult] = useState<string>('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setResult('');

    try {
      const res = await fetch('/api/phase0', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resumeText, company, model })
      });

      const data = await res.json();
      setResult(JSON.stringify(data, null, 2));
    } catch (err) {
      setResult(`Request failed: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ maxWidth: 960, margin: '0 auto', padding: 24, fontFamily: 'Inter, sans-serif' }}>
      <h1>Speakeasy</h1>
      <p>Private, on-device interview coaching — starting with a local Phase 0 model test.</p>

      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 12 }}>
        <label>
          Target company
          <input value={company} onChange={(e) => setCompany(e.target.value)} style={{ display: 'block', width: '100%', padding: 8, marginTop: 4 }} />
        </label>

        <label>
          Ollama model
          <input value={model} onChange={(e) => setModel(e.target.value)} style={{ display: 'block', width: '100%', padding: 8, marginTop: 4 }} />
        </label>

        <label>
          Resume text
          <textarea value={resumeText} onChange={(e) => setResumeText(e.target.value)} rows={16} style={{ display: 'block', width: '100%', padding: 8, marginTop: 4 }} />
        </label>

        <button type="submit" disabled={loading} style={{ padding: '10px 14px', maxWidth: 220 }}>
          {loading ? 'Testing locally…' : 'Generate interview questions'}
        </button>
      </form>

      <pre style={{ whiteSpace: 'pre-wrap', background: '#111827', color: '#f9fafb', padding: 16, borderRadius: 8, marginTop: 20 }}>
        {result || 'No output yet.'}
      </pre>
    </main>
  );
}
