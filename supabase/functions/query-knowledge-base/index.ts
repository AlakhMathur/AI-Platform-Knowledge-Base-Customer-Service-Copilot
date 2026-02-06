import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const SIMILARITY_THRESHOLD = 0.5;
const TOP_K = 5;

interface RetrievedChunk {
  content: string;
  documentName: string;
  sectionTitle: string | null;
  similarity: number;
  chunkId: string;
}

async function generateEmbedding(text: string): Promise<number[]> {
  const model = new Supabase.ai.Session('gte-small');
  const embedding = await model.run(text, { mean_pool: true, normalize: true });
  return embedding as number[];
}

async function retrieveRelevantChunks(
  supabase: any,
  queryEmbedding: number[],
): Promise<RetrievedChunk[]> {
  const { data: chunks, error } = await supabase.rpc('match_documents', {
    query_embedding: queryEmbedding,
    match_threshold: SIMILARITY_THRESHOLD,
    match_count: TOP_K,
  });

  if (error) {
    console.error('Error retrieving chunks:', error);
    throw new Error(`Failed to retrieve chunks: ${error.message}`);
  }

  if (!chunks || chunks.length === 0) {
    return [];
  }

  return chunks.map((chunk: any) => ({
    content: chunk.content,
    documentName: chunk.document_name,
    sectionTitle: chunk.section_title,
    similarity: chunk.similarity,
    chunkId: chunk.id,
  }));
}

function buildConstrainedPrompt(query: string, chunks: RetrievedChunk[]): string {
  const contextBlocks = chunks
    .map(
      (chunk, idx) =>
        `[Source ${idx + 1}: ${chunk.documentName}${chunk.sectionTitle ? ` - ${chunk.sectionTitle}` : ''}]\n${chunk.content}`
    )
    .join('\n\n---\n\n');

  return `You are an internal company knowledge base assistant. Your role is to answer employee questions based ONLY on the provided document excerpts.

CRITICAL INSTRUCTIONS:
- Answer ONLY using information from the provided sources below
- Cite sources inline using the format [Source N: Document Name - Section] after each fact
- If the provided sources do not contain sufficient information to answer the question, respond with: "I don't know based on the available documents."
- Do NOT use external knowledge or make assumptions
- Do NOT provide information that isn't explicitly stated in the sources
- Be concise and professional
- If sources partially answer the question, provide what you can and explicitly state what information is missing

AVAILABLE SOURCES:
${contextBlocks}

EMPLOYEE QUESTION:
${query}

ANSWER:`;
}

async function generateAnswer(prompt: string): Promise<string> {
  const apiKey = Deno.env.get('GROQ_API_KEY');

  if (!apiKey) {
    throw new Error('GROQ_API_KEY not configured. Get a free key at https://console.groq.com/keys');
  }

  // Groq uses OpenAI-compatible API - free tier with Llama 3.3 70B
  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      max_tokens: 1024,
      temperature: 0.1, // Groq converts 0 to 1e-8; use low value for deterministic RAG answers
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Groq API error: ${response.status} - ${errorText}`);
  }

  const data = await response.json();
  return data.choices[0]?.message?.content?.trim() ?? '';
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { query } = await req.json();

    if (!query || query.trim().length === 0) {
      return new Response(
        JSON.stringify({ error: 'Query is required' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const queryEmbedding = await generateEmbedding(query);

    const relevantChunks = await retrieveRelevantChunks(supabase, queryEmbedding);

    if (relevantChunks.length === 0) {
      const noResultsAnswer = "I don't know based on the available documents. The knowledge base doesn't contain information relevant to your question.";

      await supabase.from('query_logs').insert({
        query,
        answer: noResultsAnswer,
        sources_count: 0,
        max_similarity: 0,
        answered: false,
      });

      return new Response(
        JSON.stringify({
          answer: noResultsAnswer,
          sources: [],
          answered: false,
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const prompt = buildConstrainedPrompt(query, relevantChunks);
    const answer = await generateAnswer(prompt);

    const answered = !answer.toLowerCase().includes("i don't know based on the available documents");

    await supabase.from('query_logs').insert({
      query,
      answer,
      sources_count: relevantChunks.length,
      max_similarity: relevantChunks[0]?.similarity || 0,
      answered,
    });

    return new Response(
      JSON.stringify({
        answer,
        sources: relevantChunks.map((chunk) => ({
          documentName: chunk.documentName,
          sectionTitle: chunk.sectionTitle,
          content: chunk.content,
          similarity: chunk.similarity,
        })),
        answered,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Error in query-knowledge-base:', error);
    return new Response(
      JSON.stringify({
        error: error.message || 'Internal server error',
        answer: "I'm sorry, but I encountered an error processing your question. Please try again later.",
        sources: [],
        answered: false,
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
