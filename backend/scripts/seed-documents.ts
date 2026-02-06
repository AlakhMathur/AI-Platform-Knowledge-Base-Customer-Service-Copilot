import 'dotenv/config';
import { mockDocuments } from '../data/mock-documents';

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY in .env');
  process.exit(1);
}

async function ingestDocument(name: string, content: string, documentType: string) {
  const apiUrl = `${SUPABASE_URL}/functions/v1/ingest-document`;

  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
    },
    body: JSON.stringify({
      name,
      content,
      documentType,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to ingest document ${name}: ${error}`);
  }

  return await response.json();
}

async function seedAllDocuments() {
  console.log('Starting document ingestion...\n');

  for (const doc of mockDocuments) {
    console.log(`Ingesting: ${doc.name} (${doc.documentType})`);
    try {
      const result = await ingestDocument(doc.name, doc.content, doc.documentType);
      console.log(`✓ Success: Created ${result.chunksCreated} chunks\n`);
    } catch (error) {
      console.error(`✗ Failed: ${error.message}\n`);
    }
  }

  console.log('Document ingestion complete!');
}

seedAllDocuments().catch(console.error);
