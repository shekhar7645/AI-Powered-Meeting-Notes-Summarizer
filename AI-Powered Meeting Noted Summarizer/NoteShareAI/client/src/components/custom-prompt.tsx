import { Edit3 } from "lucide-react";

interface CustomPromptProps {
  value: string;
  onChange: (value: string) => void;
}

export default function CustomPrompt({ value, onChange }: CustomPromptProps) {
  const templates = {
    'executive': 'Provide an executive summary with key decisions, financial implications, and strategic outcomes. Keep it concise and business-focused.',
    'action-items': 'Extract and list only the action items with assigned owners and deadlines. Format as a clear checklist.',
    'detailed': 'Create a comprehensive summary including all discussion points, decisions, concerns raised, and follow-up items.',
    'decisions': 'Focus specifically on decisions made during the meeting, including rationale and impact assessment.'
  };

  const applyTemplate = (template: keyof typeof templates) => {
    onChange(templates[template]);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
        <Edit3 className="text-blue-600 w-5 h-5" />
        Step 2: Customize Instructions
      </h2>
      
      <div className="space-y-4">
        <div>
          <label htmlFor="custom-prompt" className="block text-sm font-medium text-gray-700 mb-2">
            Custom Prompt/Instructions
          </label>
          <textarea 
            id="custom-prompt" 
            rows={4} 
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            placeholder="e.g., 'Summarize in bullet points for executives' or 'Highlight only action items and deadlines'"
            value={value}
            onChange={(e) => onChange(e.target.value)}
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Quick Templates</label>
          <div className="flex flex-wrap gap-2">
            <button 
              className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200 transition-colors"
              onClick={() => applyTemplate('executive')}
            >
              Executive Summary
            </button>
            <button 
              className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200 transition-colors"
              onClick={() => applyTemplate('action-items')}
            >
              Action Items Only
            </button>
            <button 
              className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200 transition-colors"
              onClick={() => applyTemplate('detailed')}
            >
              Detailed Notes
            </button>
            <button 
              className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200 transition-colors"
              onClick={() => applyTemplate('decisions')}
            >
              Key Decisions
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
