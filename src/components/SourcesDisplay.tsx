import { useState } from 'react';
import { ChevronDown, ChevronUp, FileText } from 'lucide-react';
import { Source } from '../types';

interface SourcesDisplayProps {
  sources: Source[];
}

export function SourcesDisplay({ sources }: SourcesDisplayProps) {
  const [expandedSources, setExpandedSources] = useState<Set<number>>(new Set());

  if (sources.length === 0) {
    return null;
  }

  const toggleSource = (index: number) => {
    const newExpanded = new Set(expandedSources);
    if (newExpanded.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
    }
    setExpandedSources(newExpanded);
  };

  return (
    <div className="bg-white rounded-lg border-2 border-gray-200 p-6">
      <div className="flex items-center gap-2 mb-4">
        <FileText className="w-5 h-5 text-blue-600" />
        <h3 className="text-lg font-semibold text-gray-900">
          Sources ({sources.length})
        </h3>
      </div>

      <p className="text-sm text-gray-600 mb-4">
        The answer above was generated using these excerpts from the company knowledge base:
      </p>

      <div className="space-y-3">
        {sources.map((source, index) => {
          const isExpanded = expandedSources.has(index);
          const similarityPercent = (source.similarity * 100).toFixed(1);

          return (
            <div
              key={index}
              className="border border-gray-300 rounded-lg overflow-hidden transition-all"
            >
              <button
                onClick={() => toggleSource(index)}
                className="w-full px-4 py-3 bg-gray-50 hover:bg-gray-100 transition-colors flex items-center justify-between gap-3 text-left"
              >
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-gray-900 truncate">
                    {source.documentName}
                  </div>
                  {source.sectionTitle && (
                    <div className="text-sm text-gray-600 truncate">
                      {source.sectionTitle}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="text-xs font-medium text-gray-500 bg-white px-2 py-1 rounded">
                    {similarityPercent}% match
                  </span>
                  {isExpanded ? (
                    <ChevronUp className="w-5 h-5 text-gray-500" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-500" />
                  )}
                </div>
              </button>

              {isExpanded && (
                <div className="px-4 py-3 bg-white border-t border-gray-200">
                  <div className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                    {source.content}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
