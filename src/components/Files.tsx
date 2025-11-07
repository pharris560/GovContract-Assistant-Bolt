import React, { useState, useEffect } from 'react';
import { FileText, Upload, Trash2, Download, AlertCircle, Folder, Calendar } from 'lucide-react';
import { getFiles, saveFile, deleteFile, FileRecord } from '../services/fileService';

interface FilesProps {
  apiKey: string;
}

const Files: React.FC<FilesProps> = ({ apiKey }) => {
  const [files, setFiles] = useState<FileRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  useEffect(() => {
    loadFiles();
  }, [apiKey]);

  const loadFiles = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const fetchedFiles = await getFiles(apiKey);
      const nonProposalFiles = fetchedFiles.filter(file => file.file_type !== 'proposal');
      setFiles(nonProposalFiles);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load files');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadError(null);

    const allowedTypes = [
      'text/plain',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];

    const allowedExtensions = ['.txt', '.pdf', '.doc', '.docx'];

    const maxFileSize = 10 * 1024 * 1024;

    try {
      const fileExtension = file.name.toLowerCase().match(/\.[^.]*$/)?.[0];
      if (!fileExtension || !allowedExtensions.includes(fileExtension)) {
        setUploadError('Invalid file type. Only .txt, .pdf, .doc, and .docx files are allowed.');
        setIsUploading(false);
        event.target.value = '';
        return;
      }

      if (!allowedTypes.includes(file.type) && file.type !== '') {
        setUploadError('Invalid file type. Only text and document files are allowed.');
        setIsUploading(false);
        event.target.value = '';
        return;
      }

      if (file.size > maxFileSize) {
        setUploadError('File size exceeds 10MB limit.');
        setIsUploading(false);
        event.target.value = '';
        return;
      }

      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const content = e.target?.result as string;
          const fileSize = file.size;

          const sanitizedContent = content
            .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x9F]/g, '')
            .substring(0, 5 * 1024 * 1024);

          await saveFile(
            apiKey,
            file.name,
            'document',
            sanitizedContent,
            fileSize
          );

          await loadFiles();
          setIsUploading(false);
          event.target.value = '';
        } catch (err) {
          setUploadError(err instanceof Error ? err.message : 'Failed to save file');
          setIsUploading(false);
          event.target.value = '';
        }
      };

      reader.onerror = () => {
        setUploadError('Failed to read file');
        setIsUploading(false);
        event.target.value = '';
      };

      reader.readAsText(file);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Failed to upload file');
      setIsUploading(false);
      event.target.value = '';
    }
  };

  const handleDeleteFile = async (fileId: string) => {
    if (!confirm('Are you sure you want to delete this file?')) return;

    try {
      await deleteFile(fileId);
      await loadFiles();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete file');
    }
  };

  const handleDownloadFile = (file: FileRecord) => {
    if (file.file_name.endsWith('.pdf') && file.file_content.startsWith('data:application/pdf')) {
      const link = document.createElement('a');
      link.href = file.file_content;
      link.download = file.file_name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      const blob = new Blob([file.file_content], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = file.file_name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-100 mb-2">Files</h1>
          <p className="text-slate-400">Manage your workspace files and documents</p>
        </div>
        <label className="cursor-pointer">
          <input
            type="file"
            className="hidden"
            onChange={handleFileUpload}
            disabled={isUploading}
            accept=".txt,.pdf,.doc,.docx"
          />
          <div className="flex items-center gap-2 px-6 py-3 bg-cyan-600 hover:bg-cyan-700 disabled:bg-slate-600 text-white font-semibold rounded-lg transition-colors duration-200 shadow-lg">
            {isUploading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                Uploading...
              </>
            ) : (
              <>
                <Upload className="h-5 w-5" />
                Upload File
              </>
            )}
          </div>
        </label>
      </div>

      {uploadError && (
        <div className="p-4 bg-red-900/50 border border-red-700 rounded-lg">
          <div className="flex items-start gap-2">
            <AlertCircle className="h-5 w-5 text-red-400 flex-shrink-0 mt-0.5" />
            <p className="text-red-200 text-sm">{uploadError}</p>
          </div>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-900/50 border border-red-700 rounded-lg">
          <div className="flex items-start gap-2">
            <AlertCircle className="h-5 w-5 text-red-400 flex-shrink-0 mt-0.5" />
            <p className="text-red-200 text-sm">{error}</p>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-500"></div>
        </div>
      ) : files.length === 0 ? (
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-12 text-center">
          <Folder className="h-16 w-16 text-slate-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-slate-300 mb-2">No Files Yet</h3>
          <p className="text-slate-400 mb-6">
            Upload documents or save proposals to get started
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {files.map((file) => (
            <div
              key={file.id}
              className="bg-slate-800 border border-slate-700 rounded-lg p-5 hover:border-slate-600 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4 flex-1">
                  <div className="p-3 bg-cyan-900/30 rounded-lg">
                    <FileText className="h-6 w-6 text-cyan-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold text-slate-200 mb-1 truncate">
                      {file.file_name}
                    </h3>
                    <div className="flex flex-wrap gap-3 text-sm text-slate-400 mb-2">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        {formatDate(file.created_at)}
                      </span>
                      <span>{formatFileSize(file.file_size)}</span>
                      <span className="px-2 py-0.5 bg-slate-700 rounded text-xs">
                        {file.file_type}
                      </span>
                    </div>
                    {file.opportunity_title && (
                      <div className="text-xs text-slate-500">
                        <span className="font-medium">Related to:</span> {file.opportunity_title}
                        {file.solicitation_number && ` (${file.solicitation_number})`}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 ml-4">
                  <button
                    onClick={() => handleDownloadFile(file)}
                    className="p-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
                    title="Download file"
                  >
                    <Download className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteFile(file.id)}
                    className="p-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
                    title="Delete file"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Files;
