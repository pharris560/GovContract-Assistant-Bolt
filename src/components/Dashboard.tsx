import React, { useState } from 'react';
import { Search, FileText, User, Home, Settings, FolderOpen, FileStack, Sparkles } from 'lucide-react';
import SearchForm from './SearchForm';
import ResultsList from './ResultsList';
import SavedSearchesList from './SavedSearchesList';
import ProposalDrafter from './ProposalDrafter';
import SavedProposals from './SavedProposals';
import Files from './Files';
import MyDocuments from './MyDocuments';
import MyAIWriter from './MyAIWriter';
import { ContractOpportunity, SearchCriteria, SavedSearch } from '../types';
import { CompanyProfileData } from './CompanyProfileSetup';

interface DashboardProps {
  apiKey: string;
  apiSource: 'highergov' | 'samgov';
  companyProfile: CompanyProfileData | null;
  opportunities: ContractOpportunity[];
  isLoading: boolean;
  error: string | null;
  expandedId: string | null;
  hasSearched: boolean;
  savedSearches: SavedSearch[];
  isSavedSearchesLoading: boolean;
  savedSearchesError: string | null;
  isDrafting: boolean;
  draftingError: string | null;
  draftedProposal: string;
  onSearch: (criteria: SearchCriteria) => void;
  onToggleExpand: (id: string) => void;
  onSelectSearch: (criteria: SearchCriteria) => void;
  onDraftProposal: (opportunityId: string) => void;
  onEditProfile: () => void;
}

type DashboardView = 'home' | 'search' | 'proposals' | 'files' | 'documents' | 'aiwriter' | 'profile';

const Dashboard: React.FC<DashboardProps> = ({
  apiKey,
  apiSource,
  companyProfile,
  opportunities,
  isLoading,
  error,
  expandedId,
  hasSearched,
  savedSearches,
  isSavedSearchesLoading,
  savedSearchesError,
  isDrafting,
  draftingError,
  draftedProposal,
  onSearch,
  onToggleExpand,
  onSelectSearch,
  onDraftProposal,
  onEditProfile,
}) => {
  const [currentView, setCurrentView] = useState<DashboardView>('home');

  const handleDraftProposal = (opportunityId: string) => {
    onDraftProposal(opportunityId);
    setCurrentView('proposals');
  };

  const menuItems = [
    { id: 'home' as DashboardView, label: 'Home', icon: Home },
    { id: 'search' as DashboardView, label: 'Search', icon: Search },
    { id: 'proposals' as DashboardView, label: 'Proposals', icon: FileText },
    { id: 'aiwriter' as DashboardView, label: 'My AI Writer', icon: Sparkles },
    { id: 'files' as DashboardView, label: 'Files', icon: FolderOpen },
    { id: 'documents' as DashboardView, label: 'My Documents', icon: FileStack },
    { id: 'profile' as DashboardView, label: 'Profile', icon: User },
  ];

  return (
    <div className="flex h-full w-full">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-800 border-r border-slate-700 flex flex-col flex-shrink-0">
        <div className="p-6 border-b border-slate-700">
          <h2 className="text-xl font-semibold text-slate-100">Dashboard</h2>
          <p className="text-xs text-slate-400 mt-1">
            {companyProfile?.companyName || 'Welcome'}
          </p>
        </div>

        <nav className="flex-1 p-4">
          <ul className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              return (
                <li key={item.id}>
                  <button
                    onClick={() => setCurrentView(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors duration-200 ${
                      isActive
                        ? 'bg-cyan-600 text-white'
                        : 'text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <span className="font-medium">{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="p-4 border-t border-slate-700">
          <button
            onClick={onEditProfile}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-slate-300 hover:bg-slate-700 transition-colors duration-200"
          >
            <Settings className="h-5 w-5" />
            <span className="font-medium">Settings</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 overflow-auto bg-slate-900">
        <div className="p-8">
          {currentView === 'home' && (
            <div className="space-y-8">
              <div>
                <h1 className="text-3xl font-bold text-slate-100 mb-2">
                  Welcome back{companyProfile?.companyName ? `, ${companyProfile.companyName}` : ''}
                </h1>
                <p className="text-slate-400">
                  Find and manage federal contract opportunities
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <button
                  onClick={() => setCurrentView('search')}
                  className="bg-slate-800 border border-slate-700 rounded-xl p-6 hover:border-cyan-500 transition-colors duration-200 text-left"
                >
                  <Search className="h-8 w-8 text-cyan-400 mb-4" />
                  <h3 className="text-lg font-semibold text-slate-100 mb-2">
                    Search Opportunities
                  </h3>
                  <p className="text-sm text-slate-400">
                    Find federal contracts matching your criteria
                  </p>
                </button>

                <button
                  onClick={() => setCurrentView('proposals')}
                  className="bg-slate-800 border border-slate-700 rounded-xl p-6 hover:border-cyan-500 transition-colors duration-200 text-left"
                >
                  <FileText className="h-8 w-8 text-cyan-400 mb-4" />
                  <h3 className="text-lg font-semibold text-slate-100 mb-2">
                    Draft Proposals
                  </h3>
                  <p className="text-sm text-slate-400">
                    Generate AI-powered proposal drafts
                  </p>
                </button>

                <button
                  onClick={() => setCurrentView('profile')}
                  className="bg-slate-800 border border-slate-700 rounded-xl p-6 hover:border-cyan-500 transition-colors duration-200 text-left"
                >
                  <User className="h-8 w-8 text-cyan-400 mb-4" />
                  <h3 className="text-lg font-semibold text-slate-100 mb-2">
                    Company Profile
                  </h3>
                  <p className="text-sm text-slate-400">
                    Manage your company information
                  </p>
                </button>
              </div>

              <div>
                <h2 className="text-xl font-semibold text-slate-100 mb-4">
                  Your Saved Searches from {apiSource === 'highergov' ? 'HigherGov' : 'SAM.gov'}
                </h2>
                <SavedSearchesList
                  searches={savedSearches}
                  isLoading={isSavedSearchesLoading}
                  error={savedSearchesError}
                  onSelectSearch={(criteria) => {
                    onSelectSearch(criteria);
                    setCurrentView('search');
                  }}
                />
              </div>
            </div>
          )}

          {currentView === 'search' && (
            <div className="space-y-8">
              <div>
                <h1 className="text-3xl font-bold text-slate-100 mb-2">
                  Search Opportunities
                </h1>
                <p className="text-slate-400">
                  Search for federal contract opportunities
                </p>
              </div>

              <SearchForm onSearch={onSearch} isLoading={isLoading} />

              <SavedSearchesList
                searches={savedSearches}
                isLoading={isSavedSearchesLoading}
                error={savedSearchesError}
                onSelectSearch={onSelectSearch}
              />

              <ResultsList
                opportunities={opportunities}
                isLoading={isLoading}
                error={error}
                expandedId={expandedId}
                onToggleExpand={onToggleExpand}
                hasSearched={hasSearched}
                onDraftProposal={handleDraftProposal}
              />
            </div>
          )}

          {currentView === 'proposals' && (
            <div className="space-y-8">
              <div>
                <h1 className="text-3xl font-bold text-slate-100 mb-2">
                  Proposals
                </h1>
                <p className="text-slate-400">
                  View your saved proposals and draft new ones
                </p>
              </div>

              <SavedProposals apiKey={apiKey} />

              <div className="border-t border-slate-700 pt-8">
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-slate-100 mb-2">
                    Draft New Proposal
                  </h2>
                  <p className="text-slate-400">
                    Generate AI-powered proposal drafts for opportunities
                  </p>
                </div>

                {!hasSearched ? (
                  <div className="bg-slate-800 border border-slate-700 rounded-xl p-8 text-center">
                    <FileText className="h-12 w-12 text-slate-600 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-slate-300 mb-2">
                      No Opportunities Selected
                    </h3>
                    <p className="text-slate-400 mb-4">
                      Search for opportunities first to generate proposals
                    </p>
                    <button
                      onClick={() => setCurrentView('search')}
                      className="px-6 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg transition-colors duration-200"
                    >
                      Go to Search
                    </button>
                  </div>
                ) : (
                  <ProposalDrafter
                    apiKey={apiKey}
                    opportunities={opportunities}
                    companyProfile={companyProfile}
                    onDraft={onDraftProposal}
                    isDrafting={isDrafting}
                    draftingError={draftingError}
                    draftedProposal={draftedProposal}
                  />
                )}
              </div>
            </div>
          )}

          {currentView === 'files' && (
            <Files apiKey={apiKey} />
          )}

          {currentView === 'aiwriter' && (
            <MyAIWriter apiKey={apiKey} opportunities={opportunities} />
          )}

          {currentView === 'documents' && (
            <div className="space-y-8">
              <div>
                <h1 className="text-3xl font-bold text-slate-100 mb-2">
                  My Documents
                </h1>
                <p className="text-slate-400">
                  Manage your company documents and reference materials
                </p>
              </div>
              <MyDocuments apiKey={apiKey} />
            </div>
          )}

          {currentView === 'profile' && (
            <div className="space-y-8">
              <div>
                <h1 className="text-3xl font-bold text-slate-100 mb-2">
                  Company Profile
                </h1>
                <p className="text-slate-400">
                  View and manage your company information
                </p>
              </div>

              <div className="bg-slate-800 border border-slate-700 rounded-xl p-8">
                {companyProfile ? (
                  <div className="space-y-6">
                    {companyProfile.logoUrl && (
                      <div className="flex justify-center mb-6">
                        <img
                          src={companyProfile.logoUrl}
                          alt={`${companyProfile.companyName} logo`}
                          className="max-h-24 max-w-full object-contain"
                        />
                      </div>
                    )}

                    <div>
                      <h3 className="text-sm font-medium text-slate-400 mb-1">Company Name</h3>
                      <p className="text-lg text-slate-100">{companyProfile.companyName}</p>
                    </div>

                    {companyProfile.companyOverview && (
                      <div>
                        <h3 className="text-sm font-medium text-slate-400 mb-2">Company Overview</h3>
                        <p className="text-slate-100 whitespace-pre-wrap">{companyProfile.companyOverview}</p>
                      </div>
                    )}

                    {companyProfile.pastExperience && (
                      <div>
                        <h3 className="text-sm font-medium text-slate-400 mb-2">Past Experience</h3>
                        <p className="text-slate-100 whitespace-pre-wrap">{companyProfile.pastExperience}</p>
                      </div>
                    )}

                    {companyProfile.awardsAndCertifications && (
                      <div>
                        <h3 className="text-sm font-medium text-slate-400 mb-2">Awards and Certifications</h3>
                        <p className="text-slate-100 whitespace-pre-wrap">{companyProfile.awardsAndCertifications}</p>
                      </div>
                    )}

                    <div className="border-t border-slate-700 pt-6 space-y-4">
                      <div>
                        <h3 className="text-sm font-medium text-slate-400 mb-2">API Keys</h3>
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-slate-300 text-sm">
                              {apiSource === 'highergov' ? 'HigherGov.com' : 'SAM.gov'}
                            </span>
                            <span className="text-slate-400 text-xs font-mono">
                              ••••{apiKey.substring(apiKey.length - 4)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div>
                        <h3 className="text-sm font-medium text-slate-400 mb-2">AI Configuration</h3>
                        <p className="text-slate-100">
                          Provider: {companyProfile.aiProvider ?
                            (companyProfile.aiProvider === 'anthropic' ? 'Anthropic (Claude)' :
                             companyProfile.aiProvider === 'openai' ? 'OpenAI (GPT)' :
                             'Google (Gemini)') : 'Not configured'}
                        </p>
                        {companyProfile.aiApiKey && (
                          <p className="text-sm text-slate-400 mt-1">API Key: Configured</p>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={onEditProfile}
                      className="px-6 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg transition-colors duration-200"
                    >
                      Edit Profile
                    </button>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <User className="h-12 w-12 text-slate-600 mx-auto mb-4" />
                    <p className="text-slate-400 mb-4">No profile information available</p>
                    <button
                      onClick={onEditProfile}
                      className="px-6 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg transition-colors duration-200"
                    >
                      Create Profile
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
