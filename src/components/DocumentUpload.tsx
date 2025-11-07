import React, { useRef, useState } from 'react';
import { Upload, File, X, CheckCircle, AlertCircle } from 'lucide-react';

interface DocumentUploadProps {
  label: string;
  description: string;
  file: File | null;
  onFileChange: (file: File | null) => void;
  accept?: string;
  maxSize?: number;
  disabled?: boolean;
}

const DocumentUpload: React.FC<DocumentUploadProps> = ({
  label,
  description,
  file,
  onFileChange,
  accept = '.pdf',
  maxSize = 10 * 1024 * 1024,
  disabled = false,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    setError(null);

    if (selectedFile) {
      if (selectedFile.size > maxSize) {
        setError(`File size must be less than ${maxSize / (1024 * 1024)}MB`);
        return;
      }

      if (accept && !selectedFile.type.includes('pdf')) {
        setError('Please upload a PDF file');
        return;
      }

      onFileChange(selectedFile);
    }
  };

  const handleRemove = () => {
    onFileChange(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <div>
      <label className="block text-sm font-medium text-slate-300 mb-2">
        {label} <span className="text-slate-500 text-xs">(optional)</span>
      </label>

      {file ? (
        <div className="bg-slate-900 border border-slate-600 rounded-lg p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 flex-1 min-w-0">
              <div className="flex-shrink-0 mt-0.5">
                <CheckCircle className="h-5 w-5 text-green-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-200 truncate">
                  {file.name}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  {formatFileSize(file.size)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleRemove}
              disabled={disabled}
              className="flex-shrink-0 bg-red-600 hover:bg-red-500 disabled:bg-slate-600 disabled:cursor-not-allowed text-white rounded-full p-1.5 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : (
        <>
          <input
            ref={fileInputRef}
            type="file"
            accept={accept}
            onChange={handleFileChange}
            disabled={disabled}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={disabled}
            className="w-full px-4 py-6 bg-slate-900 border-2 border-dashed border-slate-600 rounded-lg hover:border-cyan-500 disabled:hover:border-slate-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 flex flex-col items-center justify-center gap-2 group"
          >
            <File className="h-7 w-7 text-slate-500 group-hover:text-cyan-400 transition-colors" />
            <span className="text-slate-400 group-hover:text-slate-300 text-sm font-medium">
              Click to upload PDF
            </span>
            <span className="text-xs text-slate-500">
              {description}
            </span>
          </button>
        </>
      )}

      {error && (
        <div className="mt-2 p-2 bg-red-900/20 border border-red-700/50 rounded flex items-start gap-2">
          <AlertCircle className="h-4 w-4 text-red-400 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-red-200">{error}</p>
        </div>
      )}
    </div>
  );
};

export default DocumentUpload;
