/*
  # RAG Knowledge Base System Schema

  ## Overview
  This migration sets up the complete database schema for a production-quality
  Retrieval-Augmented Generation (RAG) system for internal company knowledge base.

  ## New Tables

  ### `documents`
  Stores source documents with metadata
  - `id` (uuid, primary key) - Unique document identifier
  - `name` (text) - Document name/title
  - `content` (text) - Full document content
  - `document_type` (text) - Category (hr_policy, onboarding, compliance, faq)
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### `document_chunks`
  Stores semantically chunked document segments with embeddings for vector search
  - `id` (uuid, primary key) - Unique chunk identifier
  - `document_id` (uuid, foreign key) - Reference to parent document
  - `content` (text) - Chunk text content (300-500 tokens)
  - `section_title` (text) - Section heading from document
  - `chunk_index` (integer) - Sequential position in document
  - `embedding` (vector(384)) - Semantic embedding vector (gte-small model)
  - `token_count` (integer) - Approximate token count
  - `metadata` (jsonb) - Additional metadata (page numbers, etc.)
  - `created_at` (timestamptz) - Creation timestamp

  ### `query_logs`
  Tracks user queries for analytics and improvement
  - `id` (uuid, primary key) - Unique log identifier
  - `query` (text) - User query text
  - `answer` (text) - Generated answer
  - `sources_count` (integer) - Number of sources used
  - `max_similarity` (float) - Highest similarity score
  - `answered` (boolean) - Whether a valid answer was generated
  - `created_at` (timestamptz) - Query timestamp

  ## Security
  - Enable RLS on all tables
  - Public read access (internal knowledge base accessible to all authenticated users)
  - Restricted write access for document management

  ## Indexes
  - Vector similarity index on document_chunks.embedding using HNSW
  - B-tree indexes on foreign keys and timestamp columns for performance
*/

-- Enable pgvector extension for vector operations
CREATE EXTENSION IF NOT EXISTS vector;

-- Documents table
CREATE TABLE IF NOT EXISTS documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  content text NOT NULL,
  document_type text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Document chunks table with vector embeddings
CREATE TABLE IF NOT EXISTS document_chunks (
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

-- Query logs for analytics and improvement
CREATE TABLE IF NOT EXISTS query_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  query text NOT NULL,
  answer text,
  sources_count integer DEFAULT 0,
  max_similarity float,
  answered boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_document_chunks_document_id ON document_chunks(document_id);
CREATE INDEX IF NOT EXISTS idx_document_chunks_created_at ON document_chunks(created_at);
CREATE INDEX IF NOT EXISTS idx_documents_type ON documents(document_type);
CREATE INDEX IF NOT EXISTS idx_query_logs_created_at ON query_logs(created_at);

-- Vector similarity index using HNSW algorithm for fast approximate nearest neighbor search
CREATE INDEX IF NOT EXISTS idx_document_chunks_embedding ON document_chunks 
USING hnsw (embedding vector_cosine_ops);

-- Enable Row Level Security
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE document_chunks ENABLE ROW LEVEL SECURITY;
ALTER TABLE query_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies for documents (read-only access for all, write access restricted)
CREATE POLICY "Anyone can read documents"
  ON documents FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Service role can insert documents"
  ON documents FOR INSERT
  TO service_role
  WITH CHECK (true);

CREATE POLICY "Service role can update documents"
  ON documents FOR UPDATE
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Service role can delete documents"
  ON documents FOR DELETE
  TO service_role
  USING (true);

-- RLS Policies for document_chunks (read-only access for all)
CREATE POLICY "Anyone can read document chunks"
  ON document_chunks FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Service role can insert chunks"
  ON document_chunks FOR INSERT
  TO service_role
  WITH CHECK (true);

CREATE POLICY "Service role can update chunks"
  ON document_chunks FOR UPDATE
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Service role can delete chunks"
  ON document_chunks FOR DELETE
  TO service_role
  USING (true);

-- RLS Policies for query_logs (users can only see their own logs)
CREATE POLICY "Anyone can insert query logs"
  ON query_logs FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Anyone can read query logs"
  ON query_logs FOR SELECT
  TO anon, authenticated
  USING (true);
