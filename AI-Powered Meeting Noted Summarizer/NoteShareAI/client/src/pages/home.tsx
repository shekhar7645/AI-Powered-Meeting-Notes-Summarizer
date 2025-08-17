import { useState } from "react";
import FileUpload from "@/components/file-upload";
import CustomPrompt from "@/components/custom-prompt";
import GenerateSummary from "@/components/generate-summary";
import EditableSummary from "@/components/editable-summary";
import EmailSharing from "@/components/email-sharing";
import RecentSummaries from "@/components/recent-summaries";
import { Bot } from "lucide-react";

export default function Home() {
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [customPrompt, setCustomPrompt] = useState(
    "Summarize the meeting in bullet points with key decisions, action items, and next steps. Focus on executive-level insights."
  );
  const [currentSummary, setCurrentSummary] = useState<any>(null);

  return (
    <div className="bg-gray-50 font-inter min-h-screen">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <Bot className="text-blue-600 text-2xl w-8 h-8" />
            <h1 className="text-2xl font-bold text-gray-900">AI Meeting Notes Summarizer</h1>
          </div>
          <p className="text-gray-600 mt-2">Upload transcripts, customize prompts, and generate AI-powered summaries</p>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <FileUpload 
          onFileSelected={setUploadedFile}
          uploadedFile={uploadedFile}
        />
        
        <CustomPrompt 
          value={customPrompt}
          onChange={setCustomPrompt}
        />
        
        <GenerateSummary 
          uploadedFile={uploadedFile}
          customPrompt={customPrompt}
          onSummaryGenerated={setCurrentSummary}
        />
        
        {currentSummary && (
          <>
            <EditableSummary 
              summary={currentSummary}
              onSummaryUpdated={setCurrentSummary}
            />
            
            <EmailSharing 
              summary={currentSummary}
            />
          </>
        )}
        
        <RecentSummaries />
      </main>

      <footer className="bg-white border-t border-gray-200 mt-16">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="text-center text-gray-500 text-sm">
            <p>AI Meeting Notes Summarizer • Powered by Groq API</p>
            <p className="mt-1">© 2024 • Built with React & Express.js</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
