import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Sparkles, AlertTriangle } from "lucide-react";

interface GenerateSummaryProps {
  uploadedFile: File | null;
  customPrompt: string;
  onSummaryGenerated: (summary: any) => void;
}

export default function GenerateSummary({ uploadedFile, customPrompt, onSummaryGenerated }: GenerateSummaryProps) {
  const [error, setError] = useState<string | null>(null);

  const generateMutation = useMutation({
    mutationFn: async () => {
      if (!uploadedFile) {
        throw new Error("Please upload a transcript file first");
      }
      
      if (!customPrompt.trim()) {
        throw new Error("Please provide a custom prompt");
      }

      const formData = new FormData();
      formData.append('transcript', uploadedFile);
      formData.append('customPrompt', customPrompt);

      const response = await fetch('/api/summaries', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to generate summary');
      }

      return response.json();
    },
    onSuccess: (data) => {
      setError(null);
      onSummaryGenerated(data);
      // Scroll to summary section
      setTimeout(() => {
        const summaryElement = document.getElementById('summary-section');
        summaryElement?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    },
    onError: (error: Error) => {
      setError(error.message);
    },
  });

  const handleGenerate = () => {
    setError(null);
    generateMutation.mutate();
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
        <Sparkles className="text-blue-600 w-5 h-5" />
        Step 3: Generate Summary
      </h2>
      
      <button 
        onClick={handleGenerate}
        disabled={generateMutation.isPending || !uploadedFile}
        className="w-full bg-blue-600 text-white py-3 px-6 rounded-md hover:bg-blue-700 transition-colors font-medium flex items-center justify-center gap-2 disabled:bg-gray-400 disabled:cursor-not-allowed"
      >
        {generateMutation.isPending ? (
          <>
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
            Processing...
          </>
        ) : (
          <>
            <Sparkles className="w-5 h-5" />
            Generate AI Summary
          </>
        )}
      </button>
      
      {generateMutation.isPending && (
        <div className="mt-4 p-4 bg-blue-50 rounded-md border border-blue-200">
          <div className="flex items-center gap-3">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
            <p className="text-blue-800">Processing your transcript with AI...</p>
          </div>
        </div>
      )}

      {error && (
        <div className="mt-4 p-4 bg-red-50 rounded-md border border-red-200">
          <div className="flex items-center gap-3">
            <AlertTriangle className="text-red-600 w-5 h-5" />
            <p className="text-red-800">{error}</p>
          </div>
        </div>
      )}
    </div>
  );
}
