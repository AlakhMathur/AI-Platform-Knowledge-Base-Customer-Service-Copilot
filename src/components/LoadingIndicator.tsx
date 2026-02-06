import { Loader2 } from 'lucide-react';

export function LoadingIndicator() {
  return (
    <div className="bg-white rounded-lg border-2 border-gray-200 p-8 flex flex-col items-center justify-center">
      <Loader2 className="w-8 h-8 text-blue-600 animate-spin mb-3" />
      <p className="text-gray-600 font-medium">Searching knowledge base...</p>
      <p className="text-sm text-gray-500 mt-1">Analyzing documents and generating answer</p>
    </div>
  );
}
