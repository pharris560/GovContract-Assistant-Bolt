import React from 'react';
import { Bookmark } from 'lucide-react';
import { SavedSearch, SearchCriteria } from '../types';

interface SavedSearchesListProps {
  searches: SavedSearch[];
  isLoading: boolean;
  error: string | null;
  onSelectSearch: (criteria: SearchCriteria) => void;
}

const SavedSearchesList: React.FC<SavedSearchesListProps> = ({
  searches,
  isLoading,
  error,
  onSelectSearch,
}) => {
  if (isLoading) {
    return (
      <div className="bg-slate-800 rounded-lg shadow-lg p-6 border border-slate-700">
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-400"></div>
          <span className="ml-3 text-slate-400">Loading saved searches...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-slate-800 rounded-lg shadow-lg p-6 border border-slate-700">
        <div className="text-center py-4">
          <p className="text-red-400">{error}</p>
        </div>
      </div>
    );
  }

  if (searches.length === 0) {
    return null;
  }

  return (
    <div className="bg-slate-800 rounded-lg shadow-lg p-6 border border-slate-700">
      <h2 className="text-xl font-bold text-slate-100 mb-4 flex items-center gap-2">
        <Bookmark className="h-5 w-5 text-cyan-400" />
        Saved Searches
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {searches.map((search) => (
          <button
            key={search.id}
            onClick={() => onSelectSearch(search.criteria)}
            className="bg-slate-900 hover:bg-slate-700 border border-slate-600 rounded-lg p-4 text-left transition-colors duration-200"
          >
            <h3 className="font-semibold text-slate-200 mb-2">{search.name}</h3>
            <div className="text-xs text-slate-400 space-y-1">
              {search.criteria.keyword && (
                <p>Keyword: {search.criteria.keyword}</p>
              )}
              {search.criteria.agency && (
                <p>Agency: {search.criteria.agency}</p>
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default SavedSearchesList;
