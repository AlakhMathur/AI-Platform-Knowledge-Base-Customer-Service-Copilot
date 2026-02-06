/*
  # Create Vector Similarity Search Function

  ## Overview
  This migration creates a PostgreSQL function for performing semantic similarity search
  on document chunks using cosine similarity with vector embeddings.

  ## New Functions

  ### `match_documents`
  Performs vector similarity search to find the most relevant document chunks
  - Parameters:
    - `query_embedding` (vector(384)) - The embedding vector of the user's query
    - `match_threshold` (float) - Minimum similarity score (0-1) for results
    - `match_count` (int) - Maximum number of results to return
  - Returns: Table with chunk content, document metadata, and similarity scores
  - Uses cosine similarity (1 - cosine distance) for scoring
  - Results ordered by similarity (highest first)

  ## Purpose
  This function enables efficient semantic search by:
  1. Computing similarity between query embedding and all chunk embeddings
  2. Filtering results by minimum threshold to ensure relevance
  3. Joining with documents table to include document metadata
  4. Limiting results to top-k most similar chunks
  5. Using the HNSW index for fast approximate nearest neighbor search
*/

-- Create function for vector similarity search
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
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    dc.id,
    dc.content,
    d.name as document_name,
    dc.section_title,
    1 - (dc.embedding <=> query_embedding) as similarity
  FROM document_chunks dc
  JOIN documents d ON dc.document_id = d.id
  WHERE 1 - (dc.embedding <=> query_embedding) > match_threshold
  ORDER BY dc.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;
