# Deployment Guide

Deploy your Knowledge Base RAG app in under 10 minutes.

## Prerequisites

- Supabase project with migrations applied
- Groq API key added to Supabase Edge Function secrets
- Documents seeded (run `npm run seed`)

## 1. Deploy Edge Functions (Supabase)

Edge functions run on Supabase. Deploy them via Supabase CLI or the dashboard:

```bash
# If using Supabase CLI
supabase functions deploy ingest-document
supabase functions deploy query-knowledge-base
```

Then add `GROQ_API_KEY` in **Project Settings** > **Edge Functions** > **Secrets**.

## 2. Deploy Frontend to Vercel (Free)

### Option A: Deploy via Vercel Dashboard

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com) and sign in
3. Click **Add New** > **Project** and import your repository
4. Framework preset: **Vite** (auto-detected)
5. Add Environment Variables:
   - `VITE_SUPABASE_URL` = your Supabase project URL
   - `VITE_SUPABASE_ANON_KEY` = your Supabase anon key
6. Click **Deploy**

### Option B: Deploy via Vercel CLI

```bash
npm i -g vercel
vercel
# Follow prompts, add env vars when asked
```

Set env vars in Vercel dashboard: Project > Settings > Environment Variables.

### Option C: Netlify

1. Build command: `npm run build`
2. Publish directory: `dist`
3. Add env vars: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`

## 3. Verify

1. Open your deployed URL (e.g. `https://your-app.vercel.app`)
2. Try a query: "How much PTO do I get per year?"
3. Ensure answers load with sources

## Troubleshooting

- **"Failed to query knowledge base"** → Check Supabase Edge Functions are deployed and `GROQ_API_KEY` is set
- **"I don't know based on available documents"** → Run `npm run seed` to ingest mock documents
- **CORS errors** → Edge functions use `*` for CORS; for production, restrict to your domain in the function code

## Summary

| Component   | Hosting  | Cost    |
|------------|----------|---------|
| Frontend   | Vercel   | Free    |
| Database   | Supabase | Free    |
| Edge Funcs | Supabase | Free    |
| LLM        | Groq     | Free tier |
