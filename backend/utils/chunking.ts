export interface TextChunk {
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

export function chunkDocument(documentContent: string): TextChunk[] {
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

export function validateChunkQuality(chunks: TextChunk[]): boolean {
  if (chunks.length === 0) return false;

  for (const chunk of chunks) {
    if (chunk.tokenCount < 50 || chunk.tokenCount > 600) {
      return false;
    }
    if (!chunk.content || chunk.content.trim().length === 0) {
      return false;
    }
  }

  return true;
}
