import { useState } from 'react';
import { BookOpen, AlertCircle } from 'lucide-react';
import { QueryInterface } from './components/QueryInterface';
import { AnswerDisplay } from './components/AnswerDisplay';
import { SourcesDisplay } from './components/SourcesDisplay';
import { LoadingIndicator } from './components/LoadingIndicator';
import { QueryResponse } from './types';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

function App() {
  const [queryState, setQueryState] = useState({
    query: '',
    response: null as QueryResponse | null,
    isLoading: false,
    error: null as string | null,
  });

  const handleQuery = async (query: string) => {
    setQueryState({
      query,
      response: null,
      isLoading: true,
      error: null,
    });

    try {
      const apiUrl = `${SUPABASE_URL}/functions/v1/query-knowledge-base`;

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({ query }),
      });

      if (!response.ok) {
        throw new Error('Failed to query knowledge base');
      }

      const data: QueryResponse = await response.json();

      setQueryState({
        query,
        response: data,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      setQueryState({
        query,
        response: null,
        isLoading: false,
        error: error instanceof Error ? error.message : 'An error occurred',
      });
    }
  };

  const exampleQueries = [
    'How much PTO do I get per year?',
    'What is the 401k matching policy?',
    'How do I request time off?',
    'What happens to my stock options if I leave?',
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <header className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-3">
            <BookOpen className="w-10 h-10 text-blue-600" />
            <h1 className="text-4xl font-bold text-gray-900">
              Company Knowledge Base
            </h1>
          </div>
          <p className="text-gray-600 text-lg">
            Get accurate answers from internal company documents
          </p>
        </header>

        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <QueryInterface onSubmit={handleQuery} isLoading={queryState.isLoading} />

            {!queryState.response && !queryState.isLoading && !queryState.error && (
              <div className="mt-6">
                <p className="text-sm font-medium text-gray-700 mb-3">
                  Try asking:
                </p>
                <div className="flex flex-wrap gap-2">
                  {exampleQueries.map((example, index) => (
                    <button
                      key={index}
                      onClick={() => handleQuery(example)}
                      className="px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full transition-colors"
                    >
                      {example}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {queryState.error && (
            <div className="bg-red-50 border-2 border-red-200 rounded-lg p-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-red-900 mb-1">Error</h3>
                <p className="text-red-700 text-sm">{queryState.error}</p>
              </div>
            </div>
          )}

          {queryState.isLoading && <LoadingIndicator />}

          {queryState.response && (
            <>
              <AnswerDisplay
                answer={queryState.response.answer}
                answered={queryState.response.answered}
              />

              {queryState.response.sources.length > 0 && (
                <SourcesDisplay sources={queryState.response.sources} />
              )}
            </>
          )}
        </div>

        <footer className="mt-12 pt-8 border-t border-gray-200 text-center text-sm text-gray-600">
          <p className="mb-2">
            This RAG system answers questions using only indexed company documents
          </p>
          <p>
            All answers are cited with sources for transparency and verification
          </p>
        </footer>
      </div>
    </div>
  );
}

export default App;
