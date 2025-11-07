import React, { useState, useRef, useEffect } from 'react';
import { Building2, Upload, AlertCircle, Image, X } from 'lucide-react';
import DocumentUpload from './DocumentUpload';

interface CompanyProfileSetupProps {
  onComplete: (profile: CompanyProfileData) => void;
  onSkip?: () => void;
  onCancel?: () => void;
  isLoading?: boolean;
  error?: string | null;
  existingProfile?: CompanyProfileData | null;
}

export interface CompanyProfileData {
  companyName: string;
  companyOverview: string;
  pastExperience: string;
  awardsAndCertifications: string;
  logoUrl?: string;
  logoFile?: File;
  missionStatementFile?: File;
  resumeFile?: File;
  certificationsFile?: File;
  aiProvider?: 'openai' | 'anthropic' | 'google';
  aiApiKey?: string;
}

const CompanyProfileSetup: React.FC<CompanyProfileSetupProps> = ({
  onComplete,
  onSkip,
  onCancel,
  isLoading = false,
  error = null,
  existingProfile = null,
}) => {
  const [companyName, setCompanyName] = useState('');
  const [companyOverview, setCompanyOverview] = useState('');
  const [pastExperience, setPastExperience] = useState('');
  const [awardsAndCertifications, setAwardsAndCertifications] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [missionStatementFile, setMissionStatementFile] = useState<File | null>(null);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [certificationsFile, setCertificationsFile] = useState<File | null>(null);
  const [aiProvider, setAiProvider] = useState<'openai' | 'anthropic' | 'google'>('anthropic');
  const [aiApiKey, setAiApiKey] = useState('');
  const [showAiKey, setShowAiKey] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (existingProfile) {
      setCompanyName(existingProfile.companyName || '');
      setCompanyOverview(existingProfile.companyOverview || '');
      setPastExperience(existingProfile.pastExperience || '');
      setAwardsAndCertifications(existingProfile.awardsAndCertifications || '');
      setLogoUrl(existingProfile.logoUrl || '');
      if (existingProfile.logoUrl) {
        setLogoPreview(existingProfile.logoUrl);
      }
      setAiProvider(existingProfile.aiProvider || 'anthropic');
      setAiApiKey(existingProfile.aiApiKey || '');
    }
  }, [existingProfile]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('File size must be less than 5MB');
        return;
      }

      if (!file.type.startsWith('image/')) {
        alert('Please upload an image file');
        return;
      }

      setLogoFile(file);
      setLogoUrl('');

      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveLogo = () => {
    setLogoFile(null);
    setLogoPreview(null);
    setLogoUrl('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const profile: CompanyProfileData = {
      companyName,
      companyOverview,
      pastExperience,
      awardsAndCertifications,
      logoUrl: logoUrl.trim() || undefined,
      logoFile: logoFile || undefined,
      missionStatementFile: missionStatementFile || undefined,
      resumeFile: resumeFile || undefined,
      certificationsFile: certificationsFile || undefined,
      aiProvider,
      aiApiKey: aiApiKey.trim() || undefined,
    };

    onComplete(profile);
  };

  return (
    <div className="max-w-3xl mx-auto mt-8">
      <div className="bg-slate-800 rounded-lg shadow-xl p-8 border border-slate-700">
        <div className="flex items-center justify-center mb-6">
          <Building2 className="h-12 w-12 text-cyan-400" />
        </div>

        <h2 className="text-2xl font-bold text-center mb-2 text-slate-100">
          Set Up Your Company Profile
        </h2>
        <p className="text-center text-slate-400 mb-8">
          Complete your company information once and use it for all proposals
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="companyName" className="block text-sm font-medium text-slate-300 mb-2">
              Company Name <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              id="companyName"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              placeholder="Enter your company name"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Company Logo <span className="text-slate-500 text-xs">(optional)</span>
            </label>

            {logoPreview ? (
              <div className="relative inline-block">
                <img
                  src={logoPreview}
                  alt="Logo preview"
                  className="w-32 h-32 object-contain bg-slate-900 border-2 border-slate-600 rounded-lg p-2"
                />
                <button
                  type="button"
                  onClick={handleRemoveLogo}
                  className="absolute -top-2 -right-2 bg-red-600 hover:bg-red-500 text-white rounded-full p-1.5 transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  id="logoFile"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full px-4 py-8 bg-slate-900 border-2 border-dashed border-slate-600 rounded-lg hover:border-cyan-500 transition-colors duration-200 flex flex-col items-center justify-center gap-2 group"
                >
                  <Upload className="h-8 w-8 text-slate-500 group-hover:text-cyan-400 transition-colors" />
                  <span className="text-slate-400 group-hover:text-slate-300 text-sm font-medium">
                    Click to upload logo
                  </span>
                  <span className="text-xs text-slate-500">
                    PNG, JPG, or SVG (max 5MB)
                  </span>
                </button>

                <div className="relative flex items-center">
                  <div className="flex-grow border-t border-slate-700"></div>
                  <span className="px-3 text-xs text-slate-500">OR</span>
                  <div className="flex-grow border-t border-slate-700"></div>
                </div>

                <div className="relative">
                  <Image className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-500" />
                  <input
                    type="url"
                    id="logoUrl"
                    value={logoUrl}
                    onChange={(e) => setLogoUrl(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                    placeholder="Paste logo URL"
                  />
                </div>
              </div>
            )}
          </div>

          <div>
            <label htmlFor="companyOverview" className="block text-sm font-medium text-slate-300 mb-2">
              Company Overview <span className="text-red-400">*</span>
            </label>
            <textarea
              id="companyOverview"
              value={companyOverview}
              onChange={(e) => setCompanyOverview(e.target.value)}
              rows={4}
              className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              placeholder="Brief overview of your company, mission, and core capabilities..."
              required
            />
            <p className="mt-2 text-xs text-slate-500">
              Describe your company's mission, services, and what makes you unique
            </p>
          </div>

          <DocumentUpload
            label="Mission Statement Document"
            description="Upload your company mission statement PDF (max 10MB)"
            file={missionStatementFile}
            onFileChange={setMissionStatementFile}
            disabled={isLoading}
          />

          <div>
            <label htmlFor="pastExperience" className="block text-sm font-medium text-slate-300 mb-2">
              Past Experience <span className="text-red-400">*</span>
            </label>
            <textarea
              id="pastExperience"
              value={pastExperience}
              onChange={(e) => setPastExperience(e.target.value)}
              rows={4}
              className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              placeholder="Highlight relevant past projects, contracts, and accomplishments..."
              required
            />
            <p className="mt-2 text-xs text-slate-500">
              List relevant projects, government contracts, and industry experience
            </p>
          </div>

          <DocumentUpload
            label="Resume / Past Experience Document"
            description="Upload your company resume or past projects PDF (max 10MB)"
            file={resumeFile}
            onFileChange={setResumeFile}
            disabled={isLoading}
          />

          <div>
            <label htmlFor="awards" className="block text-sm font-medium text-slate-300 mb-2">
              Awards and Certifications <span className="text-slate-500 text-xs">(optional)</span>
            </label>
            <textarea
              id="awards"
              value={awardsAndCertifications}
              onChange={(e) => setAwardsAndCertifications(e.target.value)}
              rows={3}
              className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              placeholder="List notable awards, certifications, and recognitions..."
            />
            <p className="mt-2 text-xs text-slate-500">
              Include industry certifications, awards, and special designations
            </p>
          </div>

          <DocumentUpload
            label="Certifications Document"
            description="Upload your awards and certifications PDF (max 10MB)"
            file={certificationsFile}
            onFileChange={setCertificationsFile}
            disabled={isLoading}
          />

          <div className="border-t border-slate-700 pt-6 space-y-6">
            <h3 className="text-lg font-semibold text-slate-200">AI Service Configuration</h3>
            <p className="text-sm text-slate-400">Configure your AI service for proposal generation</p>

            <div>
              <label htmlFor="aiProvider" className="block text-sm font-medium text-slate-300 mb-2">
                AI Provider <span className="text-red-400">*</span>
              </label>
              <select
                id="aiProvider"
                value={aiProvider}
                onChange={(e) => setAiProvider(e.target.value as 'openai' | 'anthropic' | 'google')}
                className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                required
              >
                <option value="anthropic">Anthropic (Claude)</option>
                <option value="openai">OpenAI (GPT)</option>
                <option value="google">Google (Gemini)</option>
              </select>
            </div>

            <div>
              <label htmlFor="aiApiKey" className="block text-sm font-medium text-slate-300 mb-2">
                {aiProvider === 'anthropic' && 'Anthropic API Key'}
                {aiProvider === 'openai' && 'OpenAI API Key'}
                {aiProvider === 'google' && 'Google AI API Key'}
                {' '}<span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <input
                  type={showAiKey ? 'text' : 'password'}
                  id="aiApiKey"
                  value={aiApiKey}
                  onChange={(e) => setAiApiKey(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent pr-12"
                  placeholder="Enter your API key"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowAiKey(!showAiKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-300 transition-colors"
                >
                  {showAiKey ? (
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                  ) : (
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
              <div className="mt-3 p-3 bg-slate-900 border border-slate-600 rounded-lg">
                <p className="text-xs font-medium text-slate-300 mb-1">How to get your API key:</p>
                {aiProvider === 'anthropic' && (
                  <ol className="text-xs text-slate-400 space-y-1 ml-3">
                    <li>1. Visit{' '}
                      <a
                        href="https://console.anthropic.com/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-cyan-400 hover:text-cyan-300 underline"
                      >
                        console.anthropic.com
                      </a>
                    </li>
                    <li>2. Sign in or create an account</li>
                    <li>3. Navigate to API Keys in settings</li>
                    <li>4. Create a new API key and copy it</li>
                  </ol>
                )}
                {aiProvider === 'openai' && (
                  <ol className="text-xs text-slate-400 space-y-1 ml-3">
                    <li>1. Visit{' '}
                      <a
                        href="https://platform.openai.com/api-keys"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-cyan-400 hover:text-cyan-300 underline"
                      >
                        platform.openai.com
                      </a>
                    </li>
                    <li>2. Sign in to your account</li>
                    <li>3. Go to API Keys section</li>
                    <li>4. Create a new secret key and copy it</li>
                  </ol>
                )}
                {aiProvider === 'google' && (
                  <ol className="text-xs text-slate-400 space-y-1 ml-3">
                    <li>1. Visit{' '}
                      <a
                        href="https://makersuite.google.com/app/apikey"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-cyan-400 hover:text-cyan-300 underline"
                      >
                        Google AI Studio
                      </a>
                    </li>
                    <li>2. Sign in with your Google account</li>
                    <li>3. Create a new API key</li>
                    <li>4. Copy the generated key</li>
                  </ol>
                )}
              </div>
            </div>
          </div>

          {error && (
            <div className="p-4 bg-red-900 border border-red-700 rounded-lg">
              <div className="flex items-start gap-2">
                <AlertCircle className="h-5 w-5 text-red-400 flex-shrink-0 mt-0.5" />
                <p className="text-red-200 text-sm">{error}</p>
              </div>
            </div>
          )}

          <div className="flex gap-4">
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 shadow-lg hover:shadow-xl"
            >
              {isLoading ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Saving...
                </div>
              ) : (
                existingProfile ? 'Save Changes' : 'Complete Setup'
              )}
            </button>

            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                disabled={isLoading}
                className="px-6 py-3 bg-slate-700 hover:bg-slate-600 disabled:bg-slate-600 disabled:cursor-not-allowed text-slate-300 font-medium rounded-lg transition-colors duration-200"
              >
                Cancel
              </button>
            )}

            {onSkip && !onCancel && (
              <button
                type="button"
                onClick={onSkip}
                disabled={isLoading}
                className="px-6 py-3 bg-slate-700 hover:bg-slate-600 disabled:bg-slate-600 disabled:cursor-not-allowed text-slate-300 font-medium rounded-lg transition-colors duration-200"
              >
                Skip for Now
              </button>
            )}
          </div>
        </form>

        <div className="mt-6 p-4 bg-slate-900 rounded-lg border border-slate-700">
          <h3 className="text-sm font-semibold text-slate-300 mb-2">Why complete your profile?</h3>
          <ul className="text-xs text-slate-400 space-y-1">
            <li>• Generate AI-powered proposals instantly</li>
            <li>• Your information is saved for future use</li>
            <li>• Create professional, tailored proposals quickly</li>
            <li>• Edit your profile anytime from settings</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default CompanyProfileSetup;
