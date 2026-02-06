import { AlertCircle, CheckCircle2 } from 'lucide-react';

interface AnswerDisplayProps {
  answer: string;
  answered: boolean;
}

export function AnswerDisplay({ answer, answered }: AnswerDisplayProps) {
  return (
    <div className="bg-white rounded-lg border-2 border-gray-200 p-6">
      <div className="flex items-start gap-3 mb-4">
        {answered ? (
          <CheckCircle2 className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" />
        ) : (
          <AlertCircle className="w-6 h-6 text-amber-600 flex-shrink-0 mt-0.5" />
        )}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-1">
            {answered ? 'Answer' : 'Insufficient Information'}
          </h3>
          <p className="text-sm text-gray-600">
            {answered
              ? 'Based on company knowledge base'
              : 'No relevant information found in knowledge base'}
          </p>
        </div>
      </div>

      <div className="prose prose-sm max-w-none">
        <div className="text-gray-800 leading-relaxed whitespace-pre-wrap">
          {answer}
        </div>
      </div>
    </div>
  );
}
