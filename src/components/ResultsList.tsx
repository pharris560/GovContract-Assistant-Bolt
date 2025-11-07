import React from 'react';
import { ContractOpportunity } from '../types';
import OpportunityCard from './OpportunityCard';
import { AlertCircle } from 'lucide-react';

interface ResultsListProps {
  opportunities: ContractOpportunity[];
  isLoading: boolean;
  error: string | null;
  expandedId: string | null;
  onToggleExpand: (id: string) => void;
  hasSearched: boolean;
  onDraftProposal?: (opportunityId: string) => void;
}

const ResultsList: React.FC<ResultsListProps> = ({
  opportunities,
  isLoading,
  error,
  expandedId,
  onToggleExpand,
  hasSearched,
  onDraftProposal,
}) => {
  if (isLoading) {
    return (
      <div className="bg-slate-800 rounded-lg shadow-lg p-8 border border-slate-700">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-400"></div>
          <span className="ml-4 text-lg text-slate-400">Searching opportunities...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-slate-800 rounded-lg shadow-lg p-8 border border-red-900">
        <div className="flex items-start gap-3">
          <AlertCircle className="h-6 w-6 text-red-400 flex-shrink-0 mt-1" />
          <div>
            <h3 className="text-lg font-semibold text-red-400 mb-2">Error</h3>
            <p className="text-slate-300">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!hasSearched) {
    return null;
  }

  if (opportunities.length === 0) {
    return (
      <div className="bg-slate-800 rounded-lg shadow-lg p-8 border border-slate-700">
        <div className="text-center py-12">
          <AlertCircle className="h-12 w-12 text-slate-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-slate-300 mb-2">No Opportunities Found</h3>
          <p className="text-slate-400">
            Try adjusting your search criteria to find relevant contract opportunities.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-slate-800 rounded-lg shadow-lg p-6 border border-slate-700">
        <h2 className="text-xl font-bold text-slate-100 mb-1">
          Search Results
        </h2>
        <p className="text-slate-400 text-sm">
          Found {opportunities.length} contract {opportunities.length === 1 ? 'opportunity' : 'opportunities'}
        </p>
      </div>

      <div className="space-y-4">
        {opportunities.map((opportunity) => (
          <OpportunityCard
            key={opportunity.id}
            opportunity={opportunity}
            isExpanded={expandedId === opportunity.id}
            onToggleExpand={() => onToggleExpand(opportunity.id)}
            onDraftProposal={onDraftProposal}
          />
        ))}
      </div>
    </div>
  );
};

export default ResultsList;
