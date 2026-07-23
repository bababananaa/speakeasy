# Speakeasy

A private, on-device interview coach prototype.

## Current state

- Local React + TypeScript UI
- Express API that calls Ollama at localhost:11434
- Phase 0 flow for generating resume-grounded interview questions
- CLI eval script for comparing models and prompts

## Run locally

1. Start Ollama and pull a model, for example:
   - `ollama pull llama3.1:8b`
2. Install dependencies:
   - `npm install`
3. Start the app:
   - `npm run dev`
4. Open http://127.0.0.1:5173

## Phase 0 evaluation

You can also run the CLI evaluator against a resume text file:

```bash
npm run eval:phase0 -- /path/to/resume.txt "Example Company" llama3.1:8b
```

If Ollama is not running or the model is not available, the request will fail with a clear error.

## Push to GitHub

To push this repository to a new GitHub repo, run:

```bash
git remote add origin git@github.com:<your-username>/speakeasy.git
git branch -M main
git push -u origin main
```

If you prefer HTTPS:

```bash
git remote add origin https://github.com/<your-username>/speakeasy.git
git branch -M main
git push -u origin main
```
