
import React, { useState, useCallback, useRef } from 'react';
import { GoogleGenAI } from '@google/genai';
import { ContractOpportunity, SearchCriteria, SavedSearch, ApiError, CompanyProfile } from './types';
import { fetchOpportunities, fetchSavedSearches } from './services/higherGovService';
import ApiKeyInput from './components/ApiKeyInput';
import SearchForm from './components/SearchForm';
import ResultsList from './components/ResultsList';
import Header from './components/Header';
import Footer from './components/Footer';
import SavedSearchesList from './components/SavedSearchesList';
import ProposalDrafter from './components/ProposalDrafter';

const App: React.FC = () => {
  const [apiKey, setApiKey] = useState<string>('');
  const [isKeySubmitted, setIsKeySubmitted] = useState<boolean>(false);
  const [opportunities, setOpportunities] = useState<ContractOpportunity[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState<boolean>(false);
  const [savedSearches, setSavedSearches] = useState<SavedSearch[]>([]);
  const [isSavedSearchesLoading, setIsSavedSearchesLoading] = useState<boolean>(false);
  const [savedSearchesError, setSavedSearchesError] = useState<string | null>(null);

  // State for Proposal Drafter
  const [isDrafting, setIsDrafting] = useState<boolean>(false);
  const [draftingError, setDraftingError] = useState<string | null>(null);
  const [draftedProposal, setDraftedProposal] = useState<string>('');
  const geminiAi = useRef<any>(null);


  const loadSavedSearches = useCallback(async (key: string) => {
    setIsSavedSearchesLoading(true);
    setSavedSearchesError(null);
    try {
      const results = await fetchSavedSearches(key);
      setSavedSearches(results);
    } catch (err) {
      if (err instanceof ApiError) {
        setSavedSearchesError(err.message);
      } else if (err instanceof Error) {
        setSavedSearchesError(err.message);
      } else {
        setSavedSearchesError("An unknown error occurred while fetching saved searches.");
      }
    } finally {
      setIsSavedSearchesLoading(false);
    }
  }, []);
  
  const handleKeySubmit = useCallback((key: string) => {
    setApiKey(key);
    setIsKeySubmitted(true);
    loadSavedSearches(key);
  }, [loadSavedSearches]);

  const handleResetKey = () => {
    setApiKey('');
    setIsKeySubmitted(false);
    setOpportunities([]);
    setError(null);
    setHasSearched(false);
    setSavedSearches([]);
    setSavedSearchesError(null);
    setDraftedProposal('');
    setDraftingError(null);
  };

  const handleSearch = useCallback(async (criteria: SearchCriteria) => {
    if (!apiKey) {
      setError("API Key is not set.");
      return;
    }
    setHasSearched(true);
    setIsLoading(true);
    setError(null);
    setOpportunities([]);
    setExpandedId(null);
    setDraftedProposal('');
    setDraftingError(null);
    
    try {
      const results = await fetchOpportunities(apiKey, criteria);
      setOpportunities(results);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("An unknown error occurred.");
      }
    } finally {
      setIsLoading(false);
    }
  }, [apiKey]);

  const handleDraftProposal = async (profile: CompanyProfile, opportunityId: string) => {
    if (!process.env.API_KEY) {
        setDraftingError("The API key for the AI assistant is not configured.");
        return;
    }
    if (!opportunityId) {
        setDraftingError("Please select a contract opportunity to draft a proposal for.");
        return;
    }

    setIsDrafting(true);
    setDraftingError(null);
    setDraftedProposal('');

    try {
        if (!geminiAi.current) {
            geminiAi.current = new GoogleGenAI({ apiKey: process.env.API_KEY });
        }

        const opportunity = opportunities.find(o => o.id === opportunityId);
        if (!opportunity) {
            throw new Error("Selected opportunity not found.");
        }

        const prompt = `
            As an expert proposal writer for government contracts, draft a compelling proposal on behalf of ${profile.companyName} for the following solicitation:

            **Solicitation Title:** ${opportunity.title}
            **Solicitation Number:** ${opportunity.solicitationNumber}
            **Agency:** ${opportunity.agency}
            **Description:** ${opportunity.description}

            **Company Profile:**
            - **Company Overview:** ${profile.companyOverview}
            - **Past Experience:** ${profile.pastExperience}
            - **Awards and Certifications:** ${profile.awardsAndCertifications}

            The proposal should be well-structured, professional, and directly address the needs outlined in the solicitation description. Highlight the company's strengths from its profile, connecting past experiences and awards to the specific requirements of this contract. Start with a strong executive summary and break down the response into logical sections.
        `;
        
        const response = await geminiAi.current.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        setDraftedProposal(response.text ?? '');

    } catch (err) {
      console.error("Error drafting proposal:", err);
      if (err instanceof Error) {
        setDraftingError(`Failed to draft proposal: ${err.message}`);
      } else {
        setDraftingError("An unknown error occurred while drafting the proposal.");
      }
    } finally {
        setIsDrafting(false);
    }
  };


  const toggleExpand = (id: string) => {
    setExpandedId(prevId => (prevId === id ? null : id));
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 font-sans flex flex-col">
      <Header isKeySet={isKeySubmitted} onResetKey={handleResetKey} />
      <main className="flex-grow container mx-auto p-4 md:p-8">
        {!isKeySubmitted ? (
          <ApiKeyInput onSubmit={handleKeySubmit} />
        ) : (
          <div className="space-y-8">
            <SearchForm onSearch={handleSearch} isLoading={isLoading} />
            <SavedSearchesList
              searches={savedSearches}
              isLoading={isSavedSearchesLoading}
              error={savedSearchesError}
              onSelectSearch={handleSearch}
            />
             {hasSearched && !isLoading && (
              <ProposalDrafter 
                opportunities={opportunities}
                onDraft={handleDraftProposal}
                isDrafting={isDrafting}
                draftingError={draftingError}
                draftedProposal={draftedProposal}
              />
            )}
            <ResultsList
              opportunities={opportunities}
              isLoading={isLoading}
              error={error}
              expandedId={expandedId}
              onToggleExpand={toggleExpand}
              hasSearched={hasSearched}
            />
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default App;
