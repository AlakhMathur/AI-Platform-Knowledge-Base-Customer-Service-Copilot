# Quick Setup Guide

This guide will help you set up and run the RAG system in under 10 minutes.

## Prerequisites

- Node.js 18 or higher
- npm or yarn
- Supabase account (free tier works)
- Groq API key (free at [console.groq.com/keys](https://console.groq.com/keys))

## Step-by-Step Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Wait for the project to initialize (2-3 minutes)
3. Note your project URL and anon key from Settings > API

### 3. Configure Environment Variables

Create a `.env` file in the project root:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### 4. Set Up Groq API Key (Free LLM)

1. Get your free API key from [console.groq.com/keys](https://console.groq.com/keys)
2. In Supabase dashboard, go to **Project Settings** > **Edge Functions** > **Secrets**
3. Add secret: `GROQ_API_KEY` with your Groq API key

### 5. Verify Database Setup

The database migrations should already be applied. Verify by checking:
- Supabase Dashboard > Database > Tables
- You should see: `documents`, `document_chunks`, `query_logs`

If tables don't exist, the migrations weren't applied. Contact support.

### 6. Verify Edge Functions

Check that edge functions are deployed:
- Supabase Dashboard > Edge Functions
- You should see: `ingest-document`, `query-knowledge-base`

### 7. Seed the Database

Start the dev server:

```bash
npm run dev
```

In a new terminal, run the seed script:

```bash
npm run seed
```

Or with npx: `npx tsx backend/scripts/seed-documents.ts` (ensure .env exists)

You should see output like:
```
Starting document ingestion...

Ingesting: HR Policy Handbook 2024 (hr_policy)
✓ Success: Created 42 chunks

Ingesting: Employee Onboarding Guide (onboarding)
✓ Success: Created 28 chunks

...

Document ingestion complete!
```

This takes 2-3 minutes to complete.

### 8. Test the Application

1. Open your browser to `http://localhost:5173`
2. Try an example query: "How much PTO do I get per year?"
3. You should see an answer with sources

## Troubleshooting

### "Failed to query knowledge base"

**Cause**: Missing environment variables or edge function not deployed

**Fix**:
1. Check `.env` file has correct values
2. Verify edge functions are deployed in Supabase dashboard
3. Check browser console for specific error

### "I don't know based on available documents"

**Cause**: Database not seeded or query too specific

**Fix**:
1. Run the seed script: `npx tsx backend/scripts/seed-documents.ts`
2. Check Supabase Dashboard > Database > document_chunks has rows
3. Try a different query from the examples

### Seed script fails

**Cause**: Edge functions not deployed or environment variables missing

**Fix**:
1. Verify VITE_SUPABASE_URL in `.env`
2. Verify VITE_SUPABASE_ANON_KEY in `.env`
3. Check edge functions are deployed
4. Look at error message for specific issue

### Build fails

**Cause**: TypeScript errors or missing dependencies

**Fix**:
1. Run `npm install` again
2. Check Node.js version: `node --version` (should be 18+)
3. Run `npm run typecheck` to see specific errors

## Production Deployment

### Frontend Deployment (Vercel/Netlify)

1. Build the project:
   ```bash
   npm run build
   ```

2. Deploy the `dist/` folder to your hosting provider

3. Set environment variables in your hosting dashboard (e.g. Vercel):
   - `VITE_SUPABASE_URL` – your Supabase project URL
   - `VITE_SUPABASE_ANON_KEY` – your Supabase anon key

4. Redeploy. The frontend will connect to Supabase Edge Functions automatically.

### Backend (Already Deployed)

Edge functions are already deployed to Supabase. No additional deployment needed.

### Update CORS (Optional)

If deploying to a custom domain, update CORS in edge functions to restrict access:

In `supabase/functions/*/index.ts`, change:
```typescript
"Access-Control-Allow-Origin": "*"
```

To:
```typescript
"Access-Control-Allow-Origin": "https://yourdomain.com"
```

Then redeploy edge functions.

## Verification Checklist

- [ ] Dependencies installed (`npm install`)
- [ ] `.env` file created with correct values
- [ ] Groq API key set in Supabase Edge Function secrets
- [ ] Database tables exist (documents, document_chunks, query_logs)
- [ ] Edge functions deployed (ingest-document, query-knowledge-base)
- [ ] Documents seeded (seed script completed successfully)
- [ ] Application runs locally (`npm run dev`)
- [ ] Can query and get answers with sources
- [ ] Build succeeds (`npm run build`)
- [ ] Type checking passes (`npm run typecheck`)

## Next Steps

Once setup is complete:

1. **Test thoroughly**: Try various queries to understand capabilities
2. **Add real documents**: Replace mock documents with actual company docs
3. **Configure access control**: Add authentication if needed
4. **Monitor usage**: Check query_logs table for analytics
5. **Read documentation**: See README.md and ARCHITECTURE.md for details

## Getting Help

- Check README.md for comprehensive documentation
- Review ARCHITECTURE.md for technical details
- Check Supabase logs for edge function errors
- Verify all environment variables are set correctly

## Common Questions

**Q: How do I add new documents?**

Call the ingest-document edge function:
```bash
curl -X POST https://your-project.supabase.co/functions/v1/ingest-document \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "New Document",
    "content": "Document content here...",
    "documentType": "hr_policy"
  }'
```

**Q: Can I use a different LLM?**

Yes, modify the `query-knowledge-base` edge function. It currently uses Groq (Llama 3.3 70B) for free inference. You can switch to OpenAI, Google Gemini, or others by updating the `generateAnswer` function.

**Q: How do I update existing documents?**

Currently, you need to delete and re-ingest. Future enhancement: document versioning.

To delete: Use Supabase dashboard > Database > documents table, delete the row. Related chunks are automatically deleted (CASCADE).

**Q: Can I customize the UI?**

Yes! The frontend is React + Tailwind. Modify components in `src/components/` and styles in Tailwind classes.

**Q: Is this production-ready?**

Yes, with proper configuration:
- Set up monitoring (Supabase logs)
- Configure rate limiting if needed
- Add authentication for user tracking
- Set up automated backups
- Monitor query logs for quality issues

For production deployment checklist, see README.md > Deployment section.
