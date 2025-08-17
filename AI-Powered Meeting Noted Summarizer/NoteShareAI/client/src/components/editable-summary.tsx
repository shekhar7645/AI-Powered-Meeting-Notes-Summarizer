import { useState, useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { FileText, RotateCcw, Save, Info } from "lucide-react";

interface EditableSummaryProps {
  summary: any;
  onSummaryUpdated: (summary: any) => void;
}

export default function EditableSummary({ summary, onSummaryUpdated }: EditableSummaryProps) {
  const [editedContent, setEditedContent] = useState(summary.editedSummary || summary.aiSummary);
  const [isEditing, setIsEditing] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();

  const saveMutation = useMutation({
    mutationFn: async (editedSummary: string) => {
      const response = await apiRequest('PATCH', `/api/summaries/${summary.id}`, {
        editedSummary
      });
      return response.json();
    },
    onSuccess: (data) => {
      onSummaryUpdated(data);
      queryClient.invalidateQueries({ queryKey: ['/api/summaries'] });
    },
  });

  const handleContentChange = () => {
    if (contentRef.current) {
      setEditedContent(contentRef.current.innerHTML);
      setIsEditing(true);
    }
  };

  const handleSave = () => {
    saveMutation.mutate(editedContent);
    setIsEditing(false);
  };

  const handleReset = () => {
    const originalContent = summary.aiSummary;
    setEditedContent(originalContent);
    if (contentRef.current) {
      contentRef.current.innerHTML = originalContent;
    }
    setIsEditing(false);
  };

  const formatDate = (date: string | Date) => {
    const d = new Date(date);
    return d.toLocaleDateString() + ' at ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div id="summary-section" className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
        <FileText className="text-blue-600 w-5 h-5" />
        Step 4: Review & Edit Summary
      </h2>
      
      <div className="space-y-4">
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-gray-600">Click anywhere in the summary to edit</p>
          <div className="flex gap-2">
            <button 
              className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors flex items-center gap-1"
              onClick={handleReset}
              disabled={saveMutation.isPending}
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
            {isEditing && (
              <button 
                className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors flex items-center gap-1"
                onClick={handleSave}
                disabled={saveMutation.isPending}
              >
                <Save className="w-3 h-3" />
                {saveMutation.isPending ? 'Saving...' : 'Save Draft'}
              </button>
            )}
          </div>
        </div>
        
        <div 
          ref={contentRef}
          className="min-h-64 p-4 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent cursor-text prose prose-sm max-w-none"
          contentEditable={true}
          dangerouslySetInnerHTML={{ __html: editedContent }}
          onInput={handleContentChange}
          onFocus={() => setIsEditing(true)}
        />
        
        <div className="text-sm text-gray-500 border-t pt-3 flex items-center gap-1">
          <Info className="w-4 h-4" />
          <span>Summary generated on {formatDate(summary.createdAt)}</span>
        </div>
      </div>
    </div>
  );
}
