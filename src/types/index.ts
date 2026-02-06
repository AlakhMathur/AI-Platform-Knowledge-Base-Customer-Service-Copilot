export interface Source {
  documentName: string;
  sectionTitle: string | null;
  content: string;
  similarity: number;
}

export interface QueryResponse {
  answer: string;
  sources: Source[];
  answered: boolean;
}

export interface QueryState {
  query: string;
  response: QueryResponse | null;
  isLoading: boolean;
  error: string | null;
}
