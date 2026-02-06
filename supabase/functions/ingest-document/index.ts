import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface TextChunk {
  content: string;
  sectionTitle: string | null;
  chunkIndex: number;
  tokenCount: number;
}

const CHUNK_SIZE = 400;
const CHUNK_OVERLAP = 50;
const TOKENS_PER_WORD = 1.3;

function estimateTokenCount(text: string): number {
  const words = text.split(/\s+/).length;
  return Math.ceil(words * TOKENS_PER_WORD);
}

function extractSectionTitles(text: string): Map<number, string> {
  const sectionMap = new Map<number, string>();
  const lines = text.split('\n');
  let currentTitle = '';
  let charPosition = 0;

  for (const line of lines) {
    const headerMatch = line.match(/^#+\s+(.+)$/);
    if (headerMatch) {
      currentTitle = headerMatch[1].trim();
    }
    sectionMap.set(charPosition, currentTitle);
    charPosition += line.length + 1;
  }

  return sectionMap;
}

function getSectionTitleForPosition(position: number, sectionMap: Map<number, string>): string | null {
  let lastTitle: string | null = null;
  const positions = Array.from(sectionMap.keys()).sort((a, b) => a - b);

  for (const pos of positions) {
    if (pos <= position) {
      lastTitle = sectionMap.get(pos) || null;
    } else {
      break;
    }
  }

  return lastTitle;
}

function splitIntoSentences(text: string): string[] {
  const sentenceEnders = /([.!?]+[\s\n]+)|(\n\n+)/g;
  const sentences: string[] = [];
  let lastIndex = 0;
  let match;

  while ((match = sentenceEnders.exec(text)) !== null) {
    const sentence = text.slice(lastIndex, match.index + match[0].length).trim();
    if (sentence) {
      sentences.push(sentence);
    }
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    const lastSentence = text.slice(lastIndex).trim();
    if (lastSentence) {
      sentences.push(lastSentence);
    }
  }

  return sentences;
}

function chunkDocument(documentContent: string): TextChunk[] {
  const sectionMap = extractSectionTitles(documentContent);
  const sentences = splitIntoSentences(documentContent);
  const chunks: TextChunk[] = [];

  let currentChunk: string[] = [];
  let currentTokenCount = 0;
  let chunkIndex = 0;

  for (let i = 0; i < sentences.length; i++) {
    const sentence = sentences[i];
    const sentenceTokens = estimateTokenCount(sentence);

    if (currentTokenCount + sentenceTokens > CHUNK_SIZE && currentChunk.length > 0) {
      const chunkContent = currentChunk.join(' ').trim();
      const charPosition = documentContent.indexOf(chunkContent);
      const sectionTitle = getSectionTitleForPosition(charPosition, sectionMap);

      chunks.push({
        content: chunkContent,
        sectionTitle,
        chunkIndex,
        tokenCount: currentTokenCount,
      });

      const overlapSentences: string[] = [];
      let overlapTokens = 0;

      for (let j = currentChunk.length - 1; j >= 0 && overlapTokens < CHUNK_OVERLAP; j--) {
        const sent = currentChunk[j];
        const tokens = estimateTokenCount(sent);
        if (overlapTokens + tokens <= CHUNK_OVERLAP) {
          overlapSentences.unshift(sent);
          overlapTokens += tokens;
        } else {
          break;
        }
      }

      currentChunk = overlapSentences;
      currentTokenCount = overlapTokens;
      chunkIndex++;
    }

    currentChunk.push(sentence);
    currentTokenCount += sentenceTokens;
  }

  if (currentChunk.length > 0) {
    const chunkContent = currentChunk.join(' ').trim();
    const charPosition = documentContent.indexOf(chunkContent);
    const sectionTitle = getSectionTitleForPosition(charPosition, sectionMap);

    chunks.push({
      content: chunkContent,
      sectionTitle,
      chunkIndex,
      tokenCount: currentTokenCount,
    });
  }

  return chunks;
}

async function generateEmbedding(text: string): Promise<number[]> {
  const model = new Supabase.ai.Session('gte-small');
  const embedding = await model.run(text, { mean_pool: true, normalize: true });
  return embedding as number[];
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

    const { name, content, documentType } = await req.json();

    if (!name || !content || !documentType) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: name, content, documentType' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const { data: document, error: docError } = await supabase
      .from('documents')
      .insert({
        name,
        content,
        document_type: documentType,
      })
      .select()
      .single();

    if (docError || !document) {
      throw new Error(`Failed to insert document: ${docError?.message}`);
    }

    const chunks = chunkDocument(content);
    console.log(`Generated ${chunks.length} chunks for document: ${name}`);

    for (const chunk of chunks) {
      const embedding = await generateEmbedding(chunk.content);

      const { error: chunkError } = await supabase
        .from('document_chunks')
        .insert({
          document_id: document.id,
          content: chunk.content,
          section_title: chunk.sectionTitle,
          chunk_index: chunk.chunkIndex,
          embedding,
          token_count: chunk.tokenCount,
          metadata: {},
        });

      if (chunkError) {
        console.error(`Failed to insert chunk ${chunk.chunkIndex}:`, chunkError);
        throw new Error(`Failed to insert chunk: ${chunkError.message}`);
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        documentId: document.id,
        chunksCreated: chunks.length,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Error in ingest-document:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Internal server error' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
