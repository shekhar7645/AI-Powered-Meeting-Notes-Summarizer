import { useRef } from "react";
import { Upload, FileText, X } from "lucide-react";

interface FileUploadProps {
  onFileSelected: (file: File | null) => void;
  uploadedFile: File | null;
}

export default function FileUpload({ onFileSelected, uploadedFile }: FileUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (file: File) => {
    if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
      onFileSelected(file);
    } else {
      alert('Please select a .txt file');
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const formatFileSize = (bytes: number): string => {
    return `${(bytes / 1024).toFixed(1)} KB`;
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
        <Upload className="text-blue-600 w-5 h-5" />
        Step 1: Upload Transcript
      </h2>
      
      <div 
        className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors cursor-pointer"
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        onClick={() => fileInputRef.current?.click()}
      >
        <FileText className="w-16 h-16 text-gray-400 mb-4 mx-auto" />
        <p className="text-lg font-medium text-gray-700 mb-2">Drop your transcript file here</p>
        <p className="text-gray-500 mb-4">or click to browse</p>
        <input 
          ref={fileInputRef}
          type="file" 
          className="hidden" 
          accept=".txt"
          onChange={handleFileInputChange}
        />
        <button 
          type="button" 
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
        >
          Choose File
        </button>
      </div>
      
      {uploadedFile && (
        <div className="mt-4 p-4 bg-gray-50 rounded-md border">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <FileText className="text-blue-600 w-5 h-5" />
              <div>
                <p className="font-medium text-gray-900">{uploadedFile.name}</p>
                <p className="text-sm text-gray-500">{formatFileSize(uploadedFile.size)}</p>
              </div>
            </div>
            <button 
              className="text-red-600 hover:text-red-700"
              onClick={() => onFileSelected(null)}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
