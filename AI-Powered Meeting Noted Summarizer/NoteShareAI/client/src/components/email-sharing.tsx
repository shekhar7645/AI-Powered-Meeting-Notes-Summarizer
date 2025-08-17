import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Share, NotebookPen, Copy, Download, CheckCircle } from "lucide-react";

interface EmailSharingProps {
  summary: any;
}

export default function EmailSharing({ summary }: EmailSharingProps) {
  const [recipients, setRecipients] = useState("");
  const [subject, setSubject] = useState(`Meeting Summary - ${summary.title}`);
  const [message, setMessage] = useState(`Hi team,

Please find the summary from today's meeting attached below. Let me know if you have any questions or need clarification on any of the action items.

Best regards`);
  const [showSuccess, setShowSuccess] = useState(false);
  const [sentCount, setSentCount] = useState(0);

  const emailMutation = useMutation({
    mutationFn: async () => {
      const emailList = recipients
        .split(',')
        .map(email => email.trim())
        .filter(email => email.length > 0);

      if (emailList.length === 0) {
        throw new Error('Please enter at least one email address');
      }

      const response = await apiRequest('POST', `/api/summaries/${summary.id}/email`, {
        recipients: emailList,
        subject,
        message
      });
      return response.json();
    },
    onSuccess: (data) => {
      setSentCount(data.sentCount);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 5000);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    emailMutation.mutate();
  };

  const handleCopyToClipboard = async () => {
    const summaryContent = summary.editedSummary || summary.aiSummary;
    const textContent = `${summary.title}\n\n${summaryContent.replace(/<[^>]*>/g, '')}`;
    
    try {
      await navigator.clipboard.writeText(textContent);
      // Could show a toast here
    } catch (err) {
      console.error('Failed to copy to clipboard:', err);
    }
  };

  const handleDownload = () => {
    const summaryContent = summary.editedSummary || summary.aiSummary;
    const textContent = `${summary.title}\n\n${summaryContent.replace(/<[^>]*>/g, '')}`;
    
    const blob = new Blob([textContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${summary.title}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
        <Share className="text-blue-600 w-5 h-5" />
        Step 5: Share Summary
      </h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="email-recipients" className="block text-sm font-medium text-gray-700 mb-2">
            Email Recipients
          </label>
          <textarea 
            id="email-recipients" 
            rows={3} 
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            placeholder="Enter email addresses separated by commas (e.g., john@company.com, sarah@company.com)"
            value={recipients}
            onChange={(e) => setRecipients(e.target.value)}
          />
          <p className="text-xs text-gray-500 mt-1">Separate multiple email addresses with commas</p>
        </div>
        
        <div>
          <label htmlFor="email-subject" className="block text-sm font-medium text-gray-700 mb-2">
            Email Subject
          </label>
          <input 
            type="text" 
            id="email-subject"
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />
        </div>
        
        <div>
          <label htmlFor="email-message" className="block text-sm font-medium text-gray-700 mb-2">
            Additional Message (Optional)
          </label>
          <textarea 
            id="email-message" 
            rows={5} 
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            placeholder="Add a personal message to include with the summary"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
        </div>
        
        <div className="flex gap-3">
          <button 
            type="submit"
            disabled={emailMutation.isPending}
            className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors font-medium flex items-center justify-center gap-2 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {emailMutation.isPending ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Sending...
              </>
            ) : (
              <>
                <NotebookPen className="w-4 h-4" />
                Send Email
              </>
            )}
          </button>
          
          <button 
            type="button"
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
            onClick={handleCopyToClipboard}
          >
            <Copy className="w-4 h-4" />
          </button>
          
          <button 
            type="button"
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
            onClick={handleDownload}
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </form>
      
      {showSuccess && (
        <div className="mt-4 p-4 bg-green-50 rounded-md border border-green-200">
          <div className="flex items-center gap-3">
            <CheckCircle className="text-green-600 w-5 h-5" />
            <p className="text-green-800">Summary sent successfully to {sentCount} recipients!</p>
          </div>
        </div>
      )}

      {emailMutation.error && (
        <div className="mt-4 p-4 bg-red-50 rounded-md border border-red-200">
          <p className="text-red-800">{(emailMutation.error as Error).message}</p>
        </div>
      )}
    </div>
  );
}
