import React, { useState, useEffect } from 'react';
import { Sparkles, FileText, Download, Eye, Trash2, AlertCircle, Clock } from 'lucide-react';
import { getFilesByType, deleteFile, FileRecord } from '../services/fileService';
import ProposalDrafter from './ProposalDrafter';
import { ContractOpportunity } from '../types';

interface MyAIWriterProps {
  apiKey: string;
  opportunities: ContractOpportunity[];
}

const MyAIWriter: React.FC<MyAIWriterProps> = ({ apiKey, opportunities }) => {
  const [proposals, setProposals] = useState<FileRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [showDrafter, setShowDrafter] = useState<boolean>(false);
  const [useTemplate, setUseTemplate] = useState<boolean>(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    loadProposals();
  }, [apiKey]);

  const loadProposals = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getFilesByType(apiKey, 'proposal');
      setProposals(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load proposals');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this proposal?')) return;

    setDeletingId(id);
    try {
      await deleteFile(id);
      setProposals(proposals.filter(p => p.id !== id));
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to delete proposal');
    } finally {
      setDeletingId(null);
    }
  };

  const handleDownload = (proposal: FileRecord) => {
    if (proposal.file_content.startsWith('data:application/pdf')) {
      const link = document.createElement('a');
      link.href = proposal.file_content;
      link.download = proposal.file_name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleView = (proposal: FileRecord) => {
    if (proposal.file_content.startsWith('data:application/pdf')) {
      const pdfWindow = window.open('', '_blank');
      if (pdfWindow) {
        pdfWindow.document.write(`
          <html>
            <head>
              <title>${proposal.file_name}</title>
              <style>
                body { margin: 0; }
                iframe { border: none; width: 100%; height: 100vh; }
              </style>
            </head>
            <body>
              <iframe src="${proposal.file_content}"></iframe>
            </body>
          </html>
        `);
      }
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'numeric',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const handleProposalSaved = () => {
    setShowDrafter(false);
    loadProposals();
  };

  if (showDrafter) {
    return (
      <div>
        <button
          onClick={() => setShowDrafter(false)}
          className="mb-6 text-slate-400 hover:text-slate-200 transition-colors"
        >
          ← Back to My Proposals
        </button>
        <ProposalDrafter
          apiKey={apiKey}
          opportunities={opportunities}
          useTemplate={useTemplate}
          onProposalSaved={handleProposalSaved}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-cyan-500/10 rounded-lg">
            <FileText className="h-8 w-8 text-cyan-400" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-100">My Proposals</h1>
            <p className="text-slate-400 mt-1">
              Manage your drafted and submitted proposals.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              setUseTemplate(false);
              setShowDrafter(true);
            }}
            className="px-6 py-3 bg-yellow-600 hover:bg-yellow-500 text-white font-semibold rounded-lg transition-colors flex items-center gap-2 shadow-lg"
          >
            <Sparkles className="h-5 w-5" />
            Write with AI
          </button>
          <button
            onClick={() => {
              setUseTemplate(false);
              setShowDrafter(true);
            }}
            className="px-6 py-3 bg-slate-700 hover:bg-slate-600 text-slate-200 font-semibold rounded-lg transition-colors"
          >
            New Blank Proposal
          </button>
          <button
            onClick={() => {
              setUseTemplate(true);
              setShowDrafter(true);
            }}
            className="px-6 py-3 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold rounded-lg transition-colors"
          >
            Use My Template
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-900/50 border border-red-700 rounded-lg p-4">
          <div className="flex items-start gap-2">
            <AlertCircle className="h-5 w-5 text-red-400 flex-shrink-0 mt-0.5" />
            <p className="text-red-200">{error}</p>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-500"></div>
          <span className="ml-3 text-slate-400">Loading proposals...</span>
        </div>
      ) : proposals.length === 0 ? (
        <div className="bg-slate-800/50 rounded-lg border border-slate-700 p-12">
          <div className="text-center">
            <FileText className="h-16 w-16 text-slate-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-slate-300 mb-2">No Proposals Yet</h3>
            <p className="text-slate-400 mb-6">
              Get started by creating your first proposal using AI or a blank template.
            </p>
            <button
              onClick={() => {
                setUseTemplate(false);
                setShowDrafter(true);
              }}
              className="px-6 py-3 bg-yellow-600 hover:bg-yellow-500 text-white font-semibold rounded-lg transition-colors inline-flex items-center gap-2"
            >
              <Sparkles className="h-5 w-5" />
              Write with AI
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {proposals.map((proposal) => {
            const isDeleting = deletingId === proposal.id;

            return (
              <div
                key={proposal.id}
                className="bg-slate-800 rounded-lg border border-slate-700 p-6 hover:border-slate-600 transition-colors"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-slate-100 mb-1">
                      {proposal.opportunity_title || 'Untitled Proposal'}
                    </h3>
                    <div className="inline-block px-2 py-1 bg-yellow-600/20 text-yellow-400 text-xs font-medium rounded">
                      Draft
                    </div>
                  </div>
                </div>

                <p className="text-slate-400 text-sm mb-4">
                  {proposal.solicitation_number || 'No solicitation number'}
                </p>

                <p className="text-slate-300 text-sm mb-4 line-clamp-3">
                  {proposal.opportunity_title ?
                    `Proposal for ${proposal.opportunity_title}` :
                    'AI-generated proposal content'
                  }
                </p>

                <div className="flex items-center gap-2 text-xs text-slate-400 mb-4">
                  <Clock className="h-3 w-3" />
                  <span>Saved: {formatDate(proposal.created_at)}</span>
                </div>

                <div className="flex items-center gap-2 text-sm pt-4 border-t border-slate-700">
                  <button
                    onClick={() => handleView(proposal)}
                    className="text-cyan-400 hover:text-cyan-300 transition-colors"
                  >
                    View
                  </button>
                  <span className="text-slate-600">•</span>
                  <button
                    onClick={() => handleDownload(proposal)}
                    className="text-cyan-400 hover:text-cyan-300 transition-colors"
                  >
                    Download
                  </button>
                  <span className="text-slate-600">•</span>
                  <button
                    onClick={() => handleDelete(proposal.id)}
                    disabled={isDeleting}
                    className="text-cyan-400 hover:text-cyan-300 transition-colors disabled:opacity-50"
                  >
                    {isDeleting ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyAIWriter;
