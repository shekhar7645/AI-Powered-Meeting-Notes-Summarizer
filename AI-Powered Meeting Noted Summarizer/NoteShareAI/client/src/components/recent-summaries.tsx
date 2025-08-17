import { useQuery } from "@tanstack/react-query";
import { History, FileText, Eye, Share } from "lucide-react";

export default function RecentSummaries() {
  const { data: summaries, isLoading } = useQuery<any[]>({
    queryKey: ['/api/summaries'],
  });

  const formatDate = (date: string | Date) => {
    const d = new Date(date);
    return d.toLocaleDateString('en-US', { 
      month: 'long', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <History className="text-blue-600 w-5 h-5" />
          Recent Summaries
        </h2>
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="flex items-center justify-between p-3 border border-gray-200 rounded-md">
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 bg-gray-300 rounded"></div>
                  <div>
                    <div className="w-48 h-4 bg-gray-300 rounded mb-1"></div>
                    <div className="w-32 h-3 bg-gray-300 rounded"></div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
        <History className="text-blue-600 w-5 h-5" />
        Recent Summaries
      </h2>
      
      <div className="space-y-3">
        {summaries && summaries.length > 0 ? (
          summaries.slice(0, 5).map((summary: any) => (
            <div key={summary.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-md hover:bg-gray-50 transition-colors">
              <div className="flex items-center gap-3">
                <FileText className="text-gray-400 w-5 h-5" />
                <div>
                  <p className="font-medium text-gray-900">{summary.title}</p>
                  <p className="text-sm text-gray-500">
                    {formatDate(summary.createdAt)} • {summary.fileSize || 'Unknown size'}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <button className="text-blue-600 hover:text-blue-700 text-sm flex items-center gap-1">
                  <Eye className="w-4 h-4" />
                  View
                </button>
                <button className="text-gray-500 hover:text-gray-700 text-sm flex items-center gap-1">
                  <Share className="w-4 h-4" />
                  Share
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-8 text-gray-500">
            <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p>No summaries yet</p>
            <p className="text-sm">Upload a transcript to get started</p>
          </div>
        )}
        
        {summaries && summaries.length > 5 && (
          <div className="text-center pt-3">
            <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
              View All Summaries →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
