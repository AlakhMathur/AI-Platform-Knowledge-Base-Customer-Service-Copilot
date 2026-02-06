# Production RAG System for Company Knowledge Base

A production-quality Retrieval-Augmented Generation (RAG) system that provides accurate, source-cited answers from internal company documents. The system strictly avoids hallucinations by only answering based on indexed documents.

## Table of Contents

- [Architecture Overview](#architecture-overview)
- [Key Features](#key-features)
- [Technical Stack](#technical-stack)
- [System Architecture](#system-architecture)
- [Setup Instructions](#setup-instructions)
- [Usage Guide](#usage-guide)
- [Technical Decisions](#technical-decisions)
- [Chunking Strategy](#chunking-strategy)
- [Retrieval Parameters](#retrieval-parameters)
- [Prompt Design](#prompt-design)
- [Citation Logic](#citation-logic)
- [Safety Guardrails](#safety-guardrails)
- [Limitations](#limitations)
- [Future Improvements](#future-improvements)
- [API Documentation](#api-documentation)

## Architecture Overview

This RAG system follows a clean separation of concerns with distinct layers:

```
┌─────────────────────────────────────────────────────────┐
│                     Frontend (React)                     │
│  - Query Interface                                       │
│  - Answer Display with Citations                        │
│  - Expandable Source Viewer                             │
└─────────────────┬───────────────────────────────────────┘
                  │
                  │ HTTPS API Calls
                  │
┌─────────────────▼───────────────────────────────────────┐
│              Edge Functions (Deno)                       │
│  ┌─────────────────────┐  ┌──────────────────────────┐ │
│  │ ingest-document     │  │ query-knowledge-base     │ │
│  │ - Chunking          │  │ - Embedding Generation   │ │
│  │ - Embedding         │  │ - Semantic Search        │ │
│  │ - Storage           │  │ - Answer Generation      │ │
│  └─────────────────────┘  └──────────────────────────┘ │
└─────────────────┬───────────────────────────────────────┘
                  │
                  │ Database Operations
                  │
┌─────────────────▼───────────────────────────────────────┐
│           Supabase PostgreSQL + pgvector                 │
│  - documents: Source document storage                    │
│  - document_chunks: Chunked text + embeddings            │
│  - query_logs: Analytics and auditing                    │
│  - Vector similarity search (HNSW index)                 │
└──────────────────────────────────────────────────────────┘
```

## Key Features

### Core Capabilities

- **Document Ingestion**: Automatically chunks and indexes documents with metadata
- **Semantic Search**: Vector similarity search using pgvector with HNSW indexing
- **Context-Only Generation**: LLM answers strictly from retrieved context
- **Source Citation**: Every answer includes inline citations with document references
- **Refusal Behavior**: Explicitly states when information isn't available
- **Query Logging**: Tracks all queries for analytics and improvement

### Quality Guardrails

- **Similarity Threshold**: 0.5 minimum cosine similarity for retrieval
- **Top-K Filtering**: Returns maximum 5 most relevant chunks
- **Constrained Prompting**: Zero-temperature generation from context only
- **Citation Validation**: All facts map to retrieved chunks
- **Graceful Failures**: Clear error messages and fallback responses

## Technical Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for development and building
- **Tailwind CSS** for styling
- **Lucide React** for icons

### Backend
- **Supabase Edge Functions** (Deno runtime)
- **PostgreSQL with pgvector** for vector storage
- **Supabase AI** (gte-small model) for embeddings
- **Groq / Llama 3.3 70B** for answer generation (free tier)

### Infrastructure
- **Supabase** for database, edge functions, and hosting
- **Row Level Security** for data access control
- **HNSW Index** for fast approximate nearest neighbor search

## System Architecture

### 1. Document Ingestion Pipeline

**Input**: Document (name, content, type)

**Process**:
1. Store full document in `documents` table
2. Split content into semantic chunks (300-500 tokens with 50-token overlap)
3. Extract section titles from markdown headers
4. Generate embeddings for each chunk using gte-small
5. Store chunks with embeddings and metadata in `document_chunks` table

**Output**: Document ID and chunk count

### 2. Query Processing Pipeline

**Input**: User query string

**Process**:
1. Generate query embedding using same gte-small model
2. Perform vector similarity search against all chunks
3. Filter by similarity threshold (0.5) and return top-5 chunks
4. Build constrained prompt with retrieved context
5. Generate answer using Groq (Llama 3.3 70B) with low temperature
6. Extract citations from answer
7. Log query and results

**Output**: Answer with sources, or refusal if insufficient context

### 3. Data Model

#### documents
```sql
- id: uuid (primary key)
- name: text (document title)
- content: text (full document content)
- document_type: text (hr_policy, onboarding, compliance, faq)
- created_at: timestamptz
- updated_at: timestamptz
```

#### document_chunks
```sql
- id: uuid (primary key)
- document_id: uuid (foreign key)
- content: text (chunk text, 300-500 tokens)
- section_title: text (markdown heading)
- chunk_index: integer (position in document)
- embedding: vector(384) (semantic embedding)
- token_count: integer
- metadata: jsonb (extensible metadata)
- created_at: timestamptz
```

#### query_logs
```sql
- id: uuid (primary key)
- query: text
- answer: text
- sources_count: integer
- max_similarity: float
- answered: boolean
- created_at: timestamptz
```

## Setup Instructions

### Prerequisites

- Node.js 18+ and npm
- Supabase account and project
- Groq API key (free at [console.groq.com/keys](https://console.groq.com/keys))

### 1. Clone and Install

```bash
git clone <repository-url>
cd project
npm install
```

### 2. Environment Configuration

Create `.env` file in project root:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

The Supabase service role key is automatically available in edge functions.

### 3. Configure Groq API Key (Free LLM)

In your Supabase project dashboard:
1. Navigate to **Project Settings** > **Edge Functions** > **Secrets**
2. Add secret: `GROQ_API_KEY` with your key from [console.groq.com/keys](https://console.groq.com/keys)

### 4. Database Setup

Migrations are already applied if you deployed through the deployment tool. The schema includes:
- pgvector extension
- documents, document_chunks, and query_logs tables
- Vector similarity search function (match_documents)
- HNSW index for fast similarity search
- Row Level Security policies

### 5. Seed Initial Documents

The system includes mock company documents (HR policies, onboarding guide, compliance guidelines, FAQs).

To seed the database:

```bash
npm run dev
```

Then in a separate terminal:

```bash
npm run seed
```

This will ingest all mock documents, chunk them, generate embeddings, and store them in the database.

### 6. Run the Application

```bash
npm run dev
```

Navigate to `http://localhost:5173`

## Usage Guide

### Querying the Knowledge Base

1. **Enter a Question**: Type your question in the search box
2. **Submit**: Press Enter or click the search icon
3. **Review Answer**: The system displays the generated answer with inline citations
4. **Check Sources**: Expand source documents to verify the information
5. **Refine Query**: Ask follow-up questions or reformulate for better results

### Example Queries

**Good Queries** (specific, document-grounded):
- "How much PTO do I get per year?"
- "What is the 401k matching policy?"
- "What should I do if I suspect a phishing email?"
- "When is open enrollment for health insurance?"

**Poor Queries** (too broad, opinion-based, or not in documents):
- "What's the best investment strategy?" (not in documents)
- "Should I take PTO next week?" (subjective)
- "Tell me everything about HR" (too broad)

### Understanding Results

**Successful Answer**:
- Green checkmark icon
- Answer text with inline citations like [Source 1: Document Name - Section]
- Expandable sources section with similarity scores
- All facts traceable to specific document excerpts

**Insufficient Information**:
- Amber alert icon
- Message: "I don't know based on the available documents"
- Explanation that no relevant information was found
- No sources displayed (or low-relevance sources)

## Technical Decisions

### Why RAG Over Fine-Tuning?

**RAG is chosen because**:

1. **Freshness**: Documents can be updated without retraining
2. **Transparency**: Every answer includes verifiable sources
3. **Accuracy**: Model can refuse when information isn't available
4. **Cost**: No expensive fine-tuning or model hosting
5. **Flexibility**: Easy to add/remove documents or change retrieval logic
6. **Auditability**: Clear provenance for compliance requirements
7. **Debugging**: Can inspect retrieved chunks and understand failures

**Fine-tuning limitations**:
- Expensive and slow to update
- Risk of hallucinations without grounding
- No source attribution
- Requires large training datasets
- Difficult to verify correctness

### Why Supabase?

- **Integrated Stack**: Database, vector search, edge functions, and auth in one platform
- **pgvector**: Production-ready vector similarity search with HNSW indexing
- **Edge Functions**: Serverless compute with Deno for TypeScript consistency
- **Built-in AI**: gte-small embedding model available without external APIs
- **RLS**: Fine-grained access control for multi-tenant scenarios
- **Scalability**: Handles growth without infrastructure management

### Why Groq (Llama 3.3 70B) for Generation?

- **Free Tier**: Generous free usage at [console.groq.com](https://console.groq.com)
- **Speed**: Ultra-low latency inference (hundreds of tokens/second)
- **Context Understanding**: Strong performance on long context (131K tokens)
- **Instruction Following**: Reliably follows constrained RAG prompting rules
- **Refusal Behavior**: Good at saying "I don't know" when appropriate
- **Citation Quality**: Generates well-formatted inline citations

## Chunking Strategy

### Semantic Chunking Algorithm

**Approach**: Sentence-based chunking with overlap

**Parameters**:
- **Target Size**: 400 tokens per chunk
- **Overlap**: 50 tokens between adjacent chunks
- **Token Estimation**: 1.3 tokens per word (approximation)

**Process**:
1. Split document by sentences (using punctuation and paragraph breaks)
2. Accumulate sentences until reaching target size
3. Create chunk and extract section title from nearest markdown header
4. Roll back 50 tokens worth of sentences for overlap
5. Continue until document is fully chunked

**Benefits**:
- Preserves semantic coherence (doesn't split mid-sentence)
- Overlap ensures context continuity across chunks
- Section titles provide navigational context
- Consistent chunk sizes for balanced retrieval

**Quality Validation**:
- Minimum 50 tokens (filters out tiny chunks)
- Maximum 600 tokens (safety limit)
- Non-empty content validation

### Why These Parameters?

- **400 tokens**: Balance between context and specificity. Large enough for meaningful information, small enough for precise retrieval.
- **50-token overlap**: Ensures query terms near chunk boundaries are still captured. About 2-3 sentences of context.
- **Sentence boundaries**: Maintains readability and semantic units. Users see complete thoughts in sources.

## Retrieval Parameters

### Similarity Threshold: 0.5

**Rationale**:
- Cosine similarity ranges from 0 (orthogonal) to 1 (identical)
- 0.5 threshold filters out weakly related chunks
- Prevents low-quality context from polluting the generation
- Allows system to refuse when no good matches exist

**Tested thresholds**:
- 0.3: Too permissive, includes tangentially related content
- 0.5: Good balance, filters noise while capturing relevant chunks
- 0.7: Too strict, misses valid variations in phrasing

### Top-K: 5 Chunks

**Rationale**:
- Provides sufficient context without overwhelming the LLM
- ~2000 tokens of context (5 chunks × 400 tokens)
- Balances diversity of sources with coherence
- Keeps prompt under token limits with headroom

**Tested values**:
- K=3: Sometimes insufficient context for complete answers
- K=5: Sweet spot for most queries
- K=10: Redundant information, slower generation, higher cost

## Prompt Design

### Constrained Prompt Structure

```
ROLE: Internal company knowledge base assistant

CRITICAL INSTRUCTIONS:
- Answer ONLY from provided sources
- Cite sources inline [Source N: Document - Section]
- Refuse with "I don't know based on available documents" if insufficient
- No external knowledge or assumptions
- Concise and professional

SOURCES: [context blocks with document metadata]

QUESTION: [user query]

ANSWER: [generated response]
```

### Key Design Choices

1. **Explicit Role**: Frames task as assistant with specific constraints
2. **CRITICAL INSTRUCTIONS**: Emphasizes importance of staying grounded
3. **Refusal Phrase**: Provides exact wording for consistent behavior
4. **Source Format**: Specifies citation structure for parsability
5. **Zero Temperature**: Deterministic generation reduces variability

### Prompt Engineering Principles

- **Clarity**: Unambiguous instructions
- **Constraints**: Explicit boundaries on acceptable responses
- **Format**: Structured output for reliable parsing
- **Examples**: Implicit through phrase specification
- **Fallback**: Clear path for insufficient information

## Citation Logic

### Inline Citation Format

Format: `[Source N: Document Name - Section Title]`

Example: `[Source 1: HR Policy Handbook 2024 - Paid Time Off]`

### Citation Requirements

1. **Every Fact**: Each factual statement must have a citation
2. **Source Numbering**: Sequential (1, 2, 3...) matching sources list
3. **Document + Section**: Both identifiers for precise traceability
4. **Inline Placement**: Citation immediately after the fact, not at end

### Verification Process

1. User sees answer with inline citations
2. Sources section shows all retrieved chunks
3. User can expand each source to read full excerpt
4. Citation numbers match between answer and sources
5. User verifies facts against source text

### Benefits

- **Transparency**: Users know exactly where information comes from
- **Trust**: Verifiable facts build confidence in the system
- **Correction**: Easy to identify and fix incorrect attributions
- **Compliance**: Audit trail for regulated industries
- **Learning**: Users discover source documents for deeper reading

## Safety Guardrails

### 1. Similarity Threshold

**Prevents**: Low-quality retrieval contaminating answers

**Behavior**: Requires 0.5+ cosine similarity for inclusion

**Failure Mode**: Returns empty results → triggers refusal response

### 2. Refusal Behavior

**Prevents**: Hallucinations and confident misinformation

**Behavior**: Explicit "I don't know" when no relevant chunks found

**Logged**: `answered: false` flag in query_logs for monitoring

### 3. Context-Only Prompting

**Prevents**: Injection of external knowledge or opinions

**Behavior**: Zero-temperature generation strictly from retrieved text

**Validation**: Citations must reference provided sources only

### 4. Error Handling

**Prevents**: Silent failures and poor user experience

**Behavior**: Try-catch blocks with informative error messages

**Fallback**: "I'm sorry, but I encountered an error" with user-friendly explanation

### 5. Input Validation

**Prevents**: Malformed requests and injection attacks

**Behavior**: Validate query non-empty, sanitize inputs

**Database**: RLS policies restrict write access to service role

### 6. Query Logging

**Prevents**: Undetected system degradation

**Behavior**: Log every query with results and relevance scores

**Analytics**: Track refusal rate, similarity scores, and source counts

## Limitations

### Current Limitations

1. **Static Knowledge**: Documents must be manually re-ingested for updates
2. **No Multi-Turn**: Each query is independent, no conversation memory
3. **English Only**: Embedding model and documents are English
4. **Single Language Model**: Groq (Llama 3.3 70B), no model selection in UI
5. **No Re-Ranking**: Uses raw similarity scores without neural re-ranker
6. **No Access Control**: All documents visible to all users
7. **Embedding Model**: gte-small is smaller/less powerful than multilingual models
8. **No Document Upload UI**: Requires API calls or scripts to ingest new documents
9. **No Feedback Loop**: Can't learn from user corrections or ratings
10. **Limited Analytics**: Basic query logging without dashboard

### Known Edge Cases

1. **Cross-Document Answers**: Synthesizing information across multiple documents may miss connections
2. **Numerical Reasoning**: Cannot perform calculations or comparisons beyond source text
3. **Temporal Queries**: No understanding of "current" or "latest" without explicit dates
4. **Ambiguous Queries**: May retrieve irrelevant chunks for vague questions
5. **Long Documents**: Very long documents may have important info split across distant chunks

### Failure Modes

1. **No Relevant Documents**: Returns refusal message
2. **Conflicting Information**: May present both without resolving conflict
3. **Partial Information**: States what's known and what's missing
4. **API Failures**: Shows error message and prompts retry
5. **Embedding Generation Failure**: Falls back to error state with logging

## Future Improvements

### Near-Term Enhancements

1. **Neural Re-Ranking**: Add cross-encoder model to re-rank top-K chunks
2. **Hybrid Search**: Combine vector similarity with BM25 keyword search
3. **Query Expansion**: Automatically reformulate queries for better retrieval
4. **Document Upload UI**: Web interface for non-technical users to add documents
5. **Feedback Buttons**: Thumbs up/down on answers to track quality
6. **Conversation Memory**: Multi-turn conversations with context tracking
7. **Access Control**: Document-level permissions based on user roles
8. **Analytics Dashboard**: Visualize query patterns, refusal rates, popular topics

### Medium-Term Enhancements

1. **Automatic Document Updates**: Webhook-based ingestion from document management systems
2. **Multi-Language Support**: Multilingual embeddings and language-specific models
3. **Document Versioning**: Track document changes and query against specific versions
4. **Smart Chunking**: Use semantic segmentation instead of fixed-size chunking
5. **Answer Caching**: Cache common queries for faster responses and cost savings
6. **A/B Testing**: Framework for experimenting with prompts and parameters
7. **User Personas**: Customize answers based on user role or department

### Long-Term Enhancements

1. **Agentic RAG**: Multi-step reasoning with tool use and search refinement
2. **GraphRAG**: Knowledge graph construction for relational queries
3. **Fine-Tuned Retriever**: Train custom embedding model on company data
4. **Streaming Responses**: Show answer incrementally as it's generated
5. **Multi-Modal Support**: Index images, tables, and charts from documents
6. **Automated Evaluation**: Continuous testing against ground-truth Q&A pairs
7. **Document Quality Scoring**: Identify outdated or low-quality source material
8. **Integration Hub**: Connect to Slack, Teams, email for embedded querying

## API Documentation

### Edge Functions

#### POST /functions/v1/ingest-document

Ingests a document, chunks it, generates embeddings, and stores in database.

**Request Body**:
```json
{
  "name": "Document Title",
  "content": "Full document content...",
  "documentType": "hr_policy" | "onboarding" | "compliance" | "faq"
}
```

**Response**:
```json
{
  "success": true,
  "documentId": "uuid",
  "chunksCreated": 42
}
```

**Error Response**:
```json
{
  "error": "Error message"
}
```

#### POST /functions/v1/query-knowledge-base

Processes a user query and returns an answer with sources.

**Request Body**:
```json
{
  "query": "How much PTO do I get per year?"
}
```

**Response**:
```json
{
  "answer": "All full-time employees are entitled to 20 days of paid time off per calendar year [Source 1: HR Policy Handbook 2024 - Paid Time Off]. PTO accrues at a rate of 1.67 days per month.",
  "sources": [
    {
      "documentName": "HR Policy Handbook 2024",
      "sectionTitle": "Paid Time Off",
      "content": "All full-time employees are entitled to 20 days of paid time off per calendar year. PTO accrues at a rate of 1.67 days per month...",
      "similarity": 0.87
    }
  ],
  "answered": true
}
```

**Refusal Response**:
```json
{
  "answer": "I don't know based on the available documents. The knowledge base doesn't contain information relevant to your question.",
  "sources": [],
  "answered": false
}
```

**Error Response**:
```json
{
  "error": "Error message",
  "answer": "I'm sorry, but I encountered an error processing your question. Please try again later.",
  "sources": [],
  "answered": false
}
```

### Database Functions

#### match_documents(query_embedding, match_threshold, match_count)

Vector similarity search function.

**Parameters**:
- `query_embedding`: vector(384) - Query embedding vector
- `match_threshold`: float - Minimum similarity (0-1)
- `match_count`: int - Maximum results to return

**Returns**: Table with columns:
- `id`: uuid
- `content`: text
- `document_name`: text
- `section_title`: text
- `similarity`: float

## Project Structure

```
project/
├── backend/
│   ├── data/
│   │   └── mock-documents.ts        # Sample company documents
│   ├── scripts/
│   │   └── seed-documents.ts        # Database seeding script
│   └── utils/
│       └── chunking.ts              # Chunking algorithms (unused in edge functions)
├── supabase/
│   └── functions/
│       ├── ingest-document/
│       │   └── index.ts             # Document ingestion endpoint
│       └── query-knowledge-base/
│           └── index.ts             # Query processing endpoint
├── src/
│   ├── components/
│   │   ├── AnswerDisplay.tsx        # Answer with status indicator
│   │   ├── LoadingIndicator.tsx     # Loading state UI
│   │   ├── QueryInterface.tsx       # Search input
│   │   └── SourcesDisplay.tsx       # Expandable sources list
│   ├── types/
│   │   └── index.ts                 # TypeScript interfaces
│   ├── App.tsx                      # Main application component
│   ├── index.css                    # Global styles
│   └── main.tsx                     # Application entry point
├── .env.example                     # Environment template
├── README.md                        # This file
└── package.json                     # Dependencies and scripts
```

## Deployment

**Quick deploy**: See [DEPLOY.md](DEPLOY.md) for step-by-step Vercel + Supabase deployment (free tier).

### Production Checklist

1. **Environment Variables**: Set all required environment variables in Supabase project settings
2. **Database Migrations**: Ensure all migrations are applied
3. **Edge Functions**: Deploy both edge functions
4. **Document Ingestion**: Seed production database with actual company documents
5. **Access Control**: Configure RLS policies for user-specific access if needed
6. **Monitoring**: Set up logging and alerting for edge function errors
7. **Rate Limiting**: Configure rate limits on edge functions if necessary
8. **CORS**: Verify CORS headers allow your frontend domain
9. **Analytics**: Set up query log analysis for quality monitoring
10. **Documentation**: Update internal wiki with usage guidelines

### Build and Deploy Frontend

```bash
npm run build
```

Deploy the `dist/` directory to your hosting provider (Vercel, Netlify, etc.)

### Monitoring and Maintenance

- **Query Logs**: Regularly review `query_logs` table for refusal patterns
- **Similarity Scores**: Monitor average similarity scores to detect retrieval issues
- **Error Rates**: Track edge function error rates and latency
- **Document Freshness**: Establish process for updating documents
- **User Feedback**: Collect feedback on answer quality and missing information

---

## Support and Contact

For questions, issues, or contributions, please contact the development team or open an issue in the repository.

This is a production-ready RAG system designed for accuracy, transparency, and maintainability. All design decisions prioritize correctness over cleverness, with explicit failure modes and comprehensive logging for continuous improvement.
# AI-Platform-Knowledge-Base-Customer-Service-Copilot
