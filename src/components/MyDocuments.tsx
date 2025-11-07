import React, { useState, useEffect } from 'react';
import { FileStack, Upload, Trash2, Download, AlertCircle, FileText } from 'lucide-react';
import { supabase } from '../services/fileService';

interface Document {
  id: string;
  api_key: string;
  file_name: string;
  file_type: string;
  file_content: string;
  file_size: number;
  created_at: string;
}

interface MyDocumentsProps {
  apiKey: string;
}

const MyDocuments: React.FC<MyDocumentsProps> = ({ apiKey }) => {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  useEffect(() => {
    loadDocuments();
  }, [apiKey]);

  const loadDocuments = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('files')
        .select('*')
        .eq('api_key', apiKey)
        .eq('file_type', 'document')
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;
      setDocuments(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load documents');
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
          const sanitizedContent = content
            .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x9F]/g, '')
            .substring(0, 5 * 1024 * 1024);

          const { error: saveError } = await supabase
            .from('files')
            .insert({
              api_key: apiKey,
              file_name: file.name,
              file_type: 'document',
              file_content: sanitizedContent,
              file_size: file.size
            });

          if (saveError) throw saveError;

          await loadDocuments();
          setIsUploading(false);
          event.target.value = '';
        } catch (err) {
          setUploadError(err instanceof Error ? err.message : 'Failed to save document');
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
      setUploadError(err instanceof Error ? err.message : 'Failed to upload document');
      setIsUploading(false);
      event.target.value = '';
    }
  };

  const handleDeleteDocument = async (documentId: string) => {
    if (!confirm('Are you sure you want to delete this document?')) return;

    try {
      const { error: deleteError } = await supabase
        .from('files')
        .delete()
        .eq('id', documentId);

      if (deleteError) throw deleteError;
      await loadDocuments();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete document');
    }
  };

  const handleDownloadDocument = (document: Document) => {
    if (document.file_name.endsWith('.pdf') && document.file_content.startsWith('data:application/pdf')) {
      const link = window.document.createElement('a');
      link.href = document.file_content;
      link.download = document.file_name;
      window.document.body.appendChild(link);
      link.click();
      window.document.body.removeChild(link);
    } else {
      const blob = new Blob([document.file_content], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const link = window.document.createElement('a');
      link.href = url;
      link.download = document.file_name;
      window.document.body.appendChild(link);
      link.click();
      window.document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="space-y-6">
      <div className="bg-slate-800 rounded-lg shadow-lg p-6 border border-slate-700">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <FileStack className="h-5 w-5 text-cyan-400" />
            My Documents
          </h2>
          <label className="cursor-pointer">
            <input
              type="file"
              className="hidden"
              onChange={handleFileUpload}
              disabled={isUploading}
              accept=".txt,.pdf,.doc,.docx"
            />
            <div className="flex items-center gap-2 px-4 py-2 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-600 disabled:cursor-not-allowed text-white rounded-lg transition-colors duration-200">
              {isUploading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span className="text-sm font-medium">Uploading...</span>
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" />
                  <span className="text-sm font-medium">Upload Document</span>
                </>
              )}
            </div>
          </label>
        </div>

        {uploadError && (
          <div className="mb-4 p-3 bg-red-900/50 border border-red-700 rounded-lg">
            <div className="flex items-start gap-2">
              <AlertCircle className="h-4 w-4 text-red-400 flex-shrink-0 mt-0.5" />
              <p className="text-red-200 text-xs">{uploadError}</p>
            </div>
          </div>
        )}

        <p className="text-slate-400 text-sm mb-4">
          Upload company documents, past proposals, capability statements, and other reference materials.
          Supported formats: .txt, .pdf, .doc, .docx (max 10MB)
        </p>

        {error && (
          <div className="mb-4 p-3 bg-red-900/50 border border-red-700 rounded-lg">
            <div className="flex items-start gap-2">
              <AlertCircle className="h-4 w-4 text-red-400 flex-shrink-0 mt-0.5" />
              <p className="text-red-200 text-sm">{error}</p>
            </div>
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-400"></div>
        </div>
      ) : documents.length === 0 ? (
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-12 text-center">
          <FileText className="h-12 w-12 text-slate-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-300 mb-2">No Documents Yet</h3>
          <p className="text-slate-400 text-sm">
            Upload your first document to get started
          </p>
        </div>
      ) : (
        <div className="bg-slate-800 rounded-lg shadow-lg border border-slate-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-900 border-b border-slate-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                    File Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                    Size
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                    Uploaded
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-slate-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700">
                {documents.map((doc) => (
                  <tr key={doc.id} className="hover:bg-slate-700/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-cyan-400 flex-shrink-0" />
                        <span className="text-slate-200 text-sm">{doc.file_name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-300 text-sm">
                      {formatFileSize(doc.file_size)}
                    </td>
                    <td className="px-6 py-4 text-slate-300 text-sm">
                      {formatDate(doc.created_at)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleDownloadDocument(doc)}
                          className="p-2 text-cyan-400 hover:bg-slate-600 rounded-lg transition-colors"
                          title="Download"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteDocument(doc.id)}
                          className="p-2 text-red-400 hover:bg-slate-600 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyDocuments;
