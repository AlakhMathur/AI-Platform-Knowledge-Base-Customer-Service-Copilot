# RAG System Architecture Deep Dive

## Executive Summary

This document provides a comprehensive technical overview of the production RAG (Retrieval-Augmented Generation) system architecture, including design principles, implementation details, and operational considerations.

## Design Principles

### 1. Correctness Over Completeness

The system prioritizes accuracy and refuses to answer when uncertain, rather than attempting to always provide an answer. This builds trust and prevents misinformation.

### 2. Transparency Through Citations

Every factual statement includes verifiable source citations, allowing users to trace claims back to source documents. This supports auditability and compliance requirements.

### 3. Separation of Concerns

Clear boundaries between ingestion, retrieval, generation, and presentation layers enable independent testing, optimization, and scaling.

### 4. Fail-Safe Defaults

The system fails visibly with informative messages rather than silently degrading. RLS policies deny by default. Similarity thresholds filter noise.

### 5. Observable and Debuggable

Comprehensive logging, structured errors, and query analytics enable rapid diagnosis and continuous improvement.

## Component Architecture

### Frontend Layer

**Technology**: React 18 with TypeScript, Vite build system, Tailwind CSS

**Responsibilities**:
- User input collection and validation
- API communication with edge functions
- Result presentation with citations
- Progressive disclosure of source documents
- Error state handling

**Key Components**:

1. **QueryInterface**: Search input with loading states
   - Real-time validation
   - Keyboard shortcuts (Enter to submit)
   - Disabled state during processing
   - Example query suggestions

2. **AnswerDisplay**: Answer rendering with status indicators
   - Success/failure visual distinction
   - Inline citation preservation
   - Semantic whitespace handling
   - Accessibility considerations (ARIA labels, semantic HTML)

3. **SourcesDisplay**: Expandable source document viewer
   - Individual expansion/collapse per source
   - Similarity score display
   - Document and section metadata
   - Full excerpt text

4. **LoadingIndicator**: Loading state communication
   - Animated spinner
   - Progress description
   - User expectation management

**State Management**:
- Single useState hook for query state
- Immutable state updates
- Error boundaries for fault isolation
- No global state (intentionally simple)

**API Communication**:
```typescript
const response = await fetch(`${SUPABASE_URL}/functions/v1/query-knowledge-base`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
  },
  body: JSON.stringify({ query }),
});
```

### Edge Functions Layer

**Technology**: Deno runtime on Supabase Edge Functions, TypeScript

**Why Edge Functions?**:
- Global distribution for low latency
- Automatic scaling
- Built-in environment variable management
- TypeScript native support
- Integrated with Supabase ecosystem

#### Function 1: ingest-document

**Purpose**: Process and index documents for search

**Input**:
```typescript
{
  name: string;
  content: string;
  documentType: 'hr_policy' | 'onboarding' | 'compliance' | 'faq';
}
```

**Process Flow**:
```
1. Validate input parameters
2. Insert document record → get document_id
3. Apply semantic chunking algorithm
   ├── Split into sentences
   ├── Accumulate to target size (400 tokens)
   ├── Extract section titles from headers
   └── Apply overlap (50 tokens)
4. For each chunk:
   ├── Generate embedding (gte-small, 384 dimensions)
   ├── Insert chunk record with embedding
   └── Handle errors gracefully
5. Return document_id and chunk count
```

**Error Handling**:
- Input validation errors → 400 Bad Request
- Database errors → 500 with logged details
- Embedding generation failures → retry logic (implicit in model)
- Partial failures → rollback via transaction

**Performance Considerations**:
- Sequential embedding generation (could parallelize)
- Typical document: 20-50 chunks
- Total processing time: 10-30 seconds
- No timeout issues with 60s function limit

#### Function 2: query-knowledge-base

**Purpose**: Process user queries and generate grounded answers

**Input**:
```typescript
{
  query: string;
}
```

**Process Flow**:
```
1. Validate query (non-empty, length limits)
2. Generate query embedding (gte-small, 384 dimensions)
3. Execute vector similarity search
   ├── Call match_documents RPC function
   ├── Apply similarity threshold (0.5)
   ├── Limit to top-K results (5)
   └── Join with document metadata
4. Check if results exist
   ├── No results → return refusal message
   └── Has results → proceed to generation
5. Build constrained prompt
   ├── Format context blocks with metadata
   ├── Include explicit instructions
   └── Append user query
6. Call Claude API
   ├── Model: claude-3.5-sonnet
   ├── Temperature: 0 (deterministic)
   ├── Max tokens: 1024
   └── Parse response
7. Log query and results
8. Return answer with sources
```

**Error Handling**:
- Empty query → 400 Bad Request
- Embedding generation failure → 500 error
- Database query failure → 500 with logging
- Claude API failure → fallback error message
- All errors logged for monitoring

**Performance Optimization**:
- HNSW index for sub-50ms vector search
- Connection pooling for database
- Cached embedding model (warm starts)
- Parallel execution where possible

**Security**:
- Input sanitization (query length limits)
- Rate limiting (configurable)
- No PII in logs
- Service role key never exposed to client

### Database Layer

**Technology**: PostgreSQL 15+ with pgvector extension

**Why PostgreSQL + pgvector?**:
- ACID compliance for data integrity
- Mature ecosystem and tooling
- Native JSON support (jsonb) for extensibility
- pgvector: production-ready vector similarity search
- HNSW indexing for fast approximate nearest neighbor search
- Integrated with Supabase platform

#### Schema Design

**documents Table**:
```sql
CREATE TABLE documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  content text NOT NULL,
  document_type text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
```

**Design Rationale**:
- UUID primary keys for distributed systems
- Denormalized document_type for simple filtering
- Timestamps for auditing and cache invalidation
- Full content stored for re-chunking if needed

**document_chunks Table**:
```sql
CREATE TABLE document_chunks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id uuid NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  content text NOT NULL,
  section_title text,
  chunk_index integer NOT NULL,
  embedding vector(384),
  token_count integer NOT NULL DEFAULT 0,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now()
);
```

**Design Rationale**:
- Foreign key with CASCADE for referential integrity
- section_title nullable (not all content has headers)
- chunk_index for ordering and context
- vector(384) matches gte-small embedding dimensions
- jsonb metadata for extensibility without schema changes
- Token count for analytics and chunk quality monitoring

**query_logs Table**:
```sql
CREATE TABLE query_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  query text NOT NULL,
  answer text,
  sources_count integer DEFAULT 0,
  max_similarity float,
  answered boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);
```

**Design Rationale**:
- Comprehensive query logging for analytics
- sources_count and max_similarity for quality monitoring
- answered boolean for refusal rate tracking
- No user_id (add when implementing auth)

#### Indexes

**Performance Indexes**:
```sql
CREATE INDEX idx_document_chunks_document_id ON document_chunks(document_id);
CREATE INDEX idx_documents_type ON documents(document_type);
CREATE INDEX idx_query_logs_created_at ON query_logs(created_at);
```

**Vector Index**:
```sql
CREATE INDEX idx_document_chunks_embedding ON document_chunks
USING hnsw (embedding vector_cosine_ops);
```

**HNSW Parameters**:
- Algorithm: Hierarchical Navigable Small World
- Distance metric: Cosine distance
- Trade-off: Recall vs. speed (tunable with m and ef_construction)
- Typical search: <50ms for 10K+ vectors

#### RLS Policies

**Security Model**: Open read, restricted write

```sql
-- Documents: Anyone can read, only service role can modify
CREATE POLICY "Anyone can read documents"
  ON documents FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Service role can insert documents"
  ON documents FOR INSERT
  TO service_role
  WITH CHECK (true);
```

**Rationale**:
- Internal knowledge base: all authenticated users should have access
- Write operations restricted to service role (API endpoints)
- Future enhancement: row-level access based on user roles
- Prevents malicious document injection from compromised clients

#### Database Functions

**match_documents**: Vector similarity search

```sql
CREATE OR REPLACE FUNCTION match_documents(
  query_embedding vector(384),
  match_threshold float,
  match_count int
)
RETURNS TABLE (
  id uuid,
  content text,
  document_name text,
  section_title text,
  similarity float
)
```

**Implementation**:
- Cosine similarity: `1 - (embedding <=> query_embedding)`
- Filtering: `WHERE similarity > match_threshold`
- Ordering: By ascending distance (descending similarity)
- Joining: document_chunks ⋈ documents for metadata

**Performance**:
- Leverages HNSW index automatically
- Sub-linear time complexity O(log n)
- Typical latency: 20-50ms for 100K vectors

## Chunking Algorithm Deep Dive

### Implementation

```typescript
function chunkDocument(content: string): TextChunk[] {
  // 1. Extract section titles from markdown headers
  const sectionMap = extractSectionTitles(content);

  // 2. Split content into sentences
  const sentences = splitIntoSentences(content);

  // 3. Accumulate sentences into chunks
  let currentChunk: string[] = [];
  let currentTokenCount = 0;
  const chunks: TextChunk[] = [];

  for (const sentence of sentences) {
    const sentenceTokens = estimateTokenCount(sentence);

    // If adding sentence exceeds target, create chunk
    if (currentTokenCount + sentenceTokens > CHUNK_SIZE && currentChunk.length > 0) {
      // Create chunk with metadata
      const chunkContent = currentChunk.join(' ');
      const sectionTitle = getSectionTitleForPosition(charPosition, sectionMap);
      chunks.push({ content: chunkContent, sectionTitle, ... });

      // Roll back for overlap
      currentChunk = getLastNTokens(currentChunk, CHUNK_OVERLAP);
      currentTokenCount = calculateTokens(currentChunk);
    }

    currentChunk.push(sentence);
    currentTokenCount += sentenceTokens;
  }

  return chunks;
}
```

### Key Functions

**extractSectionTitles**: Maps character positions to section headers
- Scans for markdown headers (# Title, ## Subtitle)
- Builds position→title map
- Used to assign section context to chunks

**splitIntoSentences**: Breaks text into sentence boundaries
- Regex: `([.!?]+[\s\n]+)|(\n\n+)`
- Handles abbreviations (Mr., Dr.) carefully
- Preserves paragraph breaks as sentence boundaries

**estimateTokenCount**: Approximates tokens without tokenizer
- Heuristic: 1.3 tokens per word
- Fast (no API calls)
- Good enough for chunk sizing (±10% error acceptable)

**getSectionTitleForPosition**: Finds current section at position
- Binary search through sorted position keys
- Returns most recent header before position
- Null if before first header

### Overlap Strategy

**Purpose**: Ensure query terms near chunk boundaries are captured

**Mechanism**: Include last 50 tokens of previous chunk in next chunk

**Example**:
```
Chunk 1: [Sentence 1] [Sentence 2] [Sentence 3] [Sentence 4]
Chunk 2: [Sentence 4] [Sentence 5] [Sentence 6] [Sentence 7]
         ^^^^^^^^^^ overlap
```

**Benefits**:
- Query "Sentence 4 term" matches both chunks
- Context continuity preserved
- Minimal storage overhead (~12% increase)

### Trade-offs

**Current Approach**:
- ✅ Simple and predictable
- ✅ Preserves sentence integrity
- ✅ Fast (no ML models)
- ❌ Doesn't understand semantic boundaries
- ❌ May split related information

**Alternative Approaches**:
- **Fixed-size**: Simpler but breaks sentences awkwardly
- **Semantic segmentation**: Better boundaries but requires model
- **Paragraph-based**: Too large/small, high variance
- **Topic modeling**: Complex, hard to explain

## Embedding Strategy

### Model Selection: gte-small

**Specifications**:
- Model: gte-small (Alibaba DAMO Academy)
- Dimensions: 384
- Context length: 512 tokens
- Size: ~30MB
- Performance: Good balance of quality and speed

**Why gte-small?**:
- Built into Supabase AI (no external API)
- Fast inference (<100ms per embedding)
- Good performance on semantic similarity tasks
- Compact dimensions (384 vs 1536 for text-embedding-ada-002)
- Free within Supabase limits

**Trade-offs**:
- Not as powerful as larger models (e.g., text-embedding-3-large)
- English-focused (limited multilingual support)
- Smaller context window than documents (handled by chunking)

### Embedding Generation

```typescript
async function generateEmbedding(text: string): Promise<number[]> {
  const model = new Supabase.ai.Session('gte-small');
  const embedding = await model.run(text, {
    mean_pool: true,  // Average token embeddings
    normalize: true   // L2 normalization for cosine similarity
  });
  return embedding as number[];
}
```

**Parameters**:
- `mean_pool: true`: Averages token-level embeddings into single vector
- `normalize: true`: Normalizes to unit length for cosine similarity

**Performance**:
- Latency: 50-100ms per call
- Throughput: 10-20 embeddings/second
- Caching: Model stays warm between invocations

### Similarity Metric: Cosine Similarity

**Formula**:
```
similarity = 1 - cosine_distance
           = 1 - (1 - dot(A, B) / (norm(A) * norm(B)))
           = dot(A, B) / (norm(A) * norm(B))
```

With normalized vectors (norm = 1):
```
similarity = dot(A, B)
```

**Why Cosine?**:
- Range [0, 1] is intuitive
- Invariant to vector magnitude (only direction matters)
- Standard for text embeddings
- Efficient computation with normalized vectors

**Alternative Metrics**:
- Euclidean distance: More sensitive to magnitude
- Dot product: Requires normalization
- Manhattan distance: Less common for high dimensions

## Retrieval Strategy

### Vector Similarity Search

**SQL Operation**:
```sql
SELECT *, 1 - (embedding <=> query_embedding) as similarity
FROM document_chunks
WHERE 1 - (embedding <=> query_embedding) > 0.5
ORDER BY embedding <=> query_embedding
LIMIT 5;
```

**Operators**:
- `<=>`: Cosine distance operator (pgvector)
- `<->`: L2 distance operator (alternative)
- `<#>`: Inner product operator (alternative)

**Index Usage**:
- HNSW index automatically selected
- Approximate nearest neighbor (ANN) search
- Trade-off: Speed vs. perfect recall

### Filtering and Ranking

**Similarity Threshold (0.5)**:
- Hard cutoff: Only chunks with similarity > 0.5 included
- Prevents irrelevant context
- Enables refusal when no good matches

**Top-K (5 chunks)**:
- Limits context size for generation
- Balances diversity and focus
- Prevents token limit issues

**No Re-Ranking**:
- Raw similarity scores used directly
- Future enhancement: neural re-ranker
- Current approach is simple and fast

### Retrieval Metrics

**Monitored Metrics**:
1. **Max Similarity**: Highest score among retrieved chunks
   - Indicator of result quality
   - Tracked in query_logs

2. **Sources Count**: Number of chunks retrieved
   - Zero indicates retrieval failure
   - Used for refusal detection

3. **Refusal Rate**: % of queries with no good matches
   - Quality signal (high rate → bad embeddings or missing docs)
   - Monitored via `answered = false` queries

## Generation Strategy

### Model Selection: Claude 3.5 Sonnet

**Why Claude?**:
- Strong instruction following
- Excellent citation generation
- Good refusal behavior
- Handles long context well
- Low temperature effectiveness

**Alternative Considered**:
- GPT-4: More verbose, less consistent refusals
- GPT-3.5: Cheaper but lower quality citations
- Open source (Llama 3): Requires hosting, less reliable

### Prompt Engineering

**Structure**:
1. Role definition
2. Critical instructions (bold, emphasized)
3. Source context blocks with metadata
4. User question
5. Answer placeholder

**Key Techniques**:
- **Explicit Constraints**: "ONLY from provided sources"
- **Refusal Template**: Exact phrase for consistency
- **Citation Format**: Structured format for parsing
- **Negative Instructions**: What NOT to do
- **Zero Temperature**: Deterministic outputs

**Temperature: 0**:
- Eliminates randomness
- Consistent answers for same query
- Important for trust and testing
- Trade-off: Less creative, more rigid

### Citation Validation

**Format**: `[Source N: Document Name - Section]`

**Validation Steps**:
1. Parse answer for citation patterns
2. Extract source numbers (1, 2, 3...)
3. Verify source numbers match returned chunks
4. Check document names match exactly
5. Flag mismatches for review

**Current Implementation**: Implicit validation
- Sources list accompanies answer
- User can manually verify
- Future: Automated validation layer

### Failure Modes

**Insufficient Context**:
- Trigger: No chunks pass similarity threshold
- Response: Refusal message
- Logged: `answered = false`

**API Failures**:
- Trigger: Claude API error or timeout
- Response: Generic error message
- Logged: Error details for debugging

**Malformed Response**:
- Trigger: Claude returns unexpected format
- Handling: Display raw response, log issue
- Future: Retry with clarified prompt

## Operational Considerations

### Monitoring and Observability

**Key Metrics**:
1. Query latency (p50, p95, p99)
2. Refusal rate (% of unanswered queries)
3. Average similarity scores
4. Error rate by endpoint
5. Embedding generation latency

**Logging Strategy**:
- All queries logged to `query_logs` table
- Edge function errors logged to Supabase logs
- Structured logging with context
- No PII in logs (query text is meta-PII, consider hashing)

**Alerting**:
- High error rate (> 5%)
- High refusal rate (> 30%)
- P99 latency spike (> 10s)
- Database connection failures

### Performance Optimization

**Current Performance**:
- Query latency: 2-4 seconds (mostly LLM generation)
- Retrieval: <100ms (embedding + search)
- Embedding: 50-100ms
- Generation: 2-3 seconds

**Optimization Opportunities**:
1. **Caching**: Cache common queries (Redis)
2. **Parallel Retrieval**: Multiple query formulations
3. **Streaming**: Stream answer as generated (SSE)
4. **Pre-computation**: Pre-generate embeddings for common queries
5. **CDN**: Cache static responses at edge

### Cost Analysis

**Per Query**:
- Embedding generation: Free (Supabase AI)
- Vector search: Free (database included)
- Claude API: ~$0.003 per query (1K tokens in, 500 out)
- Database storage: Minimal (KB per query log)

**Monthly Costs (1000 queries/day)**:
- Claude API: ~$90/month
- Supabase: Free tier or ~$25/month (Pro plan)
- Total: ~$115/month

**Optimization**:
- Answer caching could reduce costs 50-70%
- Smaller model (Haiku) could reduce costs 10x
- Batch processing for ingestion

### Scaling Considerations

**Bottlenecks**:
1. **LLM API**: Rate limits and latency (primary bottleneck)
2. **Database connections**: Connection pool limits
3. **Embedding generation**: Sequential processing

**Scaling Strategy**:
1. **Horizontal**: Edge functions auto-scale
2. **Database**: Supabase handles scaling
3. **Caching**: Add Redis for query caching
4. **Async**: Move ingestion to background jobs

**Limits**:
- Supabase Free: 500MB database, 500K rows
- Supabase Pro: 8GB database, unlimited rows
- Edge Functions: 10M requests/month free
- Claude API: 50K requests/minute (Tier 1)

### Security Hardening

**Current Security**:
- RLS policies prevent unauthorized writes
- Service role key never exposed to client
- Input validation on all endpoints
- CORS headers restrict origins

**Additional Hardening**:
1. **Rate Limiting**: Per-user or per-IP limits
2. **Authentication**: Supabase Auth for user identity
3. **Document ACLs**: Row-level access control
4. **Audit Logging**: Track document access
5. **Input Sanitization**: SQL injection prevention (already safe with parameterized queries)
6. **Output Filtering**: PII redaction if needed

### Disaster Recovery

**Backup Strategy**:
- Supabase automatic daily backups (Pro plan)
- Point-in-time recovery (PITR) available
- Export documents periodically to S3

**Recovery Scenarios**:
1. **Database corruption**: Restore from backup
2. **Accidental deletion**: PITR recovery
3. **Region failure**: Supabase handles failover
4. **Edge function failure**: Automatic retry and failover

**Testing**:
- Regular backup restoration tests
- Chaos engineering (simulate failures)
- Load testing for capacity planning

## Future Architecture Evolution

### Phase 1: Enhanced Retrieval

- Add BM25 keyword search (hybrid retrieval)
- Implement neural re-ranker (cross-encoder)
- Query expansion using LLM
- Multi-vector retrieval (multiple embeddings per chunk)

### Phase 2: Conversational RAG

- Conversation memory and context tracking
- Follow-up question understanding
- Multi-turn dialog management
- Session management

### Phase 3: Agentic RAG

- Multi-step reasoning
- Tool use (calculator, calendar)
- Search refinement loop
- Self-correction

### Phase 4: Advanced Features

- Multi-modal support (images, tables)
- Document versioning and history
- Real-time document updates
- Collaborative feedback and corrections

## Conclusion

This architecture prioritizes correctness, transparency, and maintainability over complexity. Every component has clear responsibilities, explicit failure modes, and observable behavior.

The system is designed to evolve: add features incrementally, measure impact continuously, and maintain the core principle of grounded, verifiable answers.

Production-readiness means reliable behavior under failure, clear error messages, comprehensive logging, and a path to continuous improvement based on real usage data.
