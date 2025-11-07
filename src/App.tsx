import React, { useState, useCallback, useRef, useEffect } from 'react';
import Anthropic from '@anthropic-ai/sdk';
import { ContractOpportunity, SearchCriteria, SavedSearch, ApiError, CompanyProfile } from './types';
import { fetchOpportunities, fetchSavedSearches } from './services/higherGovService';
import { saveCompanyProfile, getCompanyProfile } from './services/companyProfileService';
import ApiKeyInput from './components/ApiKeyInput';
import Header from './components/Header';
import Footer from './components/Footer';
import CompanyProfileSetup, { CompanyProfileData } from './components/CompanyProfileSetup';
import Dashboard from './components/Dashboard';

const App: React.FC = () => {
  const [apiKey, setApiKey] = useState<string>('');
  const [apiSource, setApiSource] = useState<'highergov' | 'samgov'>('highergov');
  const [isKeySubmitted, setIsKeySubmitted] = useState<boolean>(false);
  const [companyProfile, setCompanyProfile] = useState<CompanyProfileData | null>(null);
  const [isProfileSetup, setIsProfileSetup] = useState<boolean>(false);
  const [isProfileLoading, setIsProfileLoading] = useState<boolean>(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [opportunities, setOpportunities] = useState<ContractOpportunity[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState<boolean>(false);
  const [savedSearches, setSavedSearches] = useState<SavedSearch[]>([]);
  const [isSavedSearchesLoading, setIsSavedSearchesLoading] = useState<boolean>(false);
  const [savedSearchesError, setSavedSearchesError] = useState<string | null>(null);
  const [isEditingProfile, setIsEditingProfile] = useState<boolean>(false);

  const [isDrafting, setIsDrafting] = useState<boolean>(false);
  const [draftingError, setDraftingError] = useState<string | null>(null);
  const [draftedProposal, setDraftedProposal] = useState<string>('');
  const anthropicClient = useRef<Anthropic | null>(null);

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

  const handleKeySubmit = useCallback(async (key: string, source: 'highergov' | 'samgov') => {
    setApiKey(key);
    setApiSource(source);
    setIsKeySubmitted(true);
    loadSavedSearches(key);

    setIsProfileLoading(true);
    try {
      const existingProfile = await getCompanyProfile(key);
      if (existingProfile) {
        setCompanyProfile(existingProfile);
        setIsProfileSetup(true);
      }
    } catch (err) {
      console.error('Error loading company profile:', err);
    } finally {
      setIsProfileLoading(false);
    }
  }, [loadSavedSearches]);

  const handleResetKey = () => {
    setApiKey('');
    setIsKeySubmitted(false);
    setCompanyProfile(null);
    setIsProfileSetup(false);
    setIsEditingProfile(false);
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

  const handleProfileComplete = async (profile: CompanyProfileData) => {
    setIsProfileLoading(true);
    setProfileError(null);

    try {
      await saveCompanyProfile(apiKey, profile);
      setCompanyProfile(profile);
      setIsProfileSetup(true);
      setIsEditingProfile(false);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to save company profile';
      setProfileError(errorMessage);
    } finally {
      setIsProfileLoading(false);
    }
  };

  const handleSkipProfile = () => {
    setIsProfileSetup(true);
  };

  const handleEditProfile = () => {
    setIsEditingProfile(true);
  };

  const handleCancelEdit = () => {
    setIsEditingProfile(false);
    setProfileError(null);
  };

  const handleDraftProposal = async (opportunityId: string) => {
    const anthropicApiKey = import.meta.env.VITE_ANTHROPIC_API_KEY;

    if (!anthropicApiKey) {
        setDraftingError("The Claude API key is not configured. Please add VITE_ANTHROPIC_API_KEY to your .env file.");
        return;
    }
    if (!opportunityId) {
        setDraftingError("Please select a contract opportunity to draft a proposal for.");
        return;
    }
    if (!companyProfile) {
        setDraftingError("Please complete your company profile first to draft proposals.");
        return;
    }

    setIsDrafting(true);
    setDraftingError(null);
    setDraftedProposal('');

    try {
        if (!anthropicClient.current) {
            anthropicClient.current = new Anthropic({
                apiKey: anthropicApiKey,
                dangerouslyAllowBrowser: true
            });
        }

        const opportunity = opportunities.find(o => o.id === opportunityId);
        if (!opportunity) {
            throw new Error("Selected opportunity not found.");
        }

        const prompt = `As an expert proposal writer for government contracts, draft a compelling proposal on behalf of ${companyProfile.companyName} for the following solicitation:

**Solicitation Title:** ${opportunity.title}
**Solicitation Number:** ${opportunity.solicitationNumber}
**Agency:** ${opportunity.agency}
**Description:** ${opportunity.description}

**Company Profile:**
- **Company Overview:** ${companyProfile.companyOverview}
- **Past Experience:** ${companyProfile.pastExperience}
- **Awards and Certifications:** ${companyProfile.awardsAndCertifications}

The proposal should be well-structured, professional, and directly address the needs outlined in the solicitation description. Highlight the company's strengths from its profile, connecting past experiences and awards to the specific requirements of this contract. Start with a strong executive summary and break down the response into logical sections.`;

        const message = await anthropicClient.current.messages.create({
            model: 'claude-3-haiku-20240307',
            max_tokens: 4096,
            messages: [{
                role: 'user',
                content: prompt
            }]
        });

        const text = message.content[0].type === 'text' ? message.content[0].text : '';
        setDraftedProposal(text);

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
      {!isKeySubmitted || !isProfileSetup || isEditingProfile ? (
        <main className="flex-grow container mx-auto p-4 md:p-8">
          {!isKeySubmitted ? (
            <ApiKeyInput onSubmit={handleKeySubmit} />
          ) : (
            <CompanyProfileSetup
              onComplete={handleProfileComplete}
              onSkip={isEditingProfile ? undefined : handleSkipProfile}
              onCancel={isEditingProfile ? handleCancelEdit : undefined}
              isLoading={isProfileLoading}
              error={profileError}
              existingProfile={isEditingProfile ? companyProfile : null}
            />
          )}
        </main>
      ) : (
        <main className="flex-grow flex">
          <Dashboard
            apiKey={apiKey}
            apiSource={apiSource}
            companyProfile={companyProfile}
            opportunities={opportunities}
            isLoading={isLoading}
            error={error}
            expandedId={expandedId}
            hasSearched={hasSearched}
            savedSearches={savedSearches}
            isSavedSearchesLoading={isSavedSearchesLoading}
            savedSearchesError={savedSearchesError}
            isDrafting={isDrafting}
            draftingError={draftingError}
            draftedProposal={draftedProposal}
            onSearch={handleSearch}
            onToggleExpand={toggleExpand}
            onSelectSearch={handleSearch}
            onDraftProposal={handleDraftProposal}
            onEditProfile={handleEditProfile}
          />
        </main>
      )}
      <Footer />
    </div>
  );
};

export default App;
