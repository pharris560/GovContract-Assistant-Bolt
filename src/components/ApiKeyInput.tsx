import React, { useState } from 'react';
import { Shield } from 'lucide-react';
import { EyeIcon, EyeSlashIcon } from './icons/VisibilityIcons';

interface ApiKeyInputProps {
  onSubmit: (apiKey: string, source: 'highergov' | 'samgov') => void;
}

const ApiKeyInput: React.FC<ApiKeyInputProps> = ({ onSubmit }) => {
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [samApiKey, setSamApiKey] = useState('');
  const [showSamKey, setShowSamKey] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (apiKey.trim()) {
      onSubmit(apiKey.trim(), 'highergov');
    }
  };

  const handleSamSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (samApiKey.trim()) {
      onSubmit(samApiKey.trim(), 'samgov');
    }
  };

  return (
    <div className="max-w-5xl mx-auto mt-16 px-4">
      <div className="flex items-center justify-center mb-6">
        <Shield className="h-12 w-12 text-cyan-400" />
      </div>
      <h2 className="text-2xl font-bold text-center mb-2 text-slate-100">
        Welcome to GovContract Assistant
      </h2>
      <p className="text-center text-slate-400 mb-8">
        Connect to your preferred data source to access federal contract opportunities
      </p>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-slate-800 rounded-lg shadow-xl p-8 border border-slate-700">
          <h3 className="text-xl font-bold text-slate-100 mb-4">HigherGov</h3>
          <form onSubmit={handleSubmit}>
            <div className="mb-6">
              <label htmlFor="apiKey" className="block text-sm font-medium text-slate-300 mb-2">
                HigherGov API Key
              </label>
            <div className="relative">
              <input
                type={showKey ? 'text' : 'password'}
                id="apiKey"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent pr-12"
                placeholder="Enter your API key"
                autoComplete="off"
                required
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-300 transition-colors"
              >
                {showKey ? <EyeSlashIcon /> : <EyeIcon />}
              </button>
            </div>
              <div className="mt-3 space-y-2">
                <p className="text-xs text-slate-500">
                  Don't have an API key?{' '}
                  <a
                    href="https://www.highergov.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-cyan-400 hover:text-cyan-300 underline"
                  >
                    Sign up at HigherGov
                  </a>
                </p>
                <div className="p-3 bg-slate-900 border border-slate-600 rounded-lg">
                  <p className="text-xs font-medium text-slate-300 mb-1">How to find your API Key:</p>
                  <ol className="text-xs text-slate-400 space-y-1 ml-3">
                    <li>1. Log in to your HigherGov account</li>
                    <li>2. Navigate to Account Settings</li>
                    <li>3. Look for the API section or Developer Tools</li>
                    <li>4. Copy your API key and paste it above</li>
                  </ol>
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 shadow-lg hover:shadow-xl"
            >
              Connect to HigherGov
            </button>
          </form>

          <div className="mt-6 p-4 bg-slate-900 rounded-lg border border-slate-700">
            <h4 className="text-sm font-semibold text-slate-300 mb-2">Features</h4>
            <ul className="text-xs text-slate-400 space-y-1">
              <li>• Advanced search capabilities</li>
              <li>• Detailed solicitation information</li>
              <li>• Contact details and attachments</li>
              <li>• Past award history</li>
            </ul>
          </div>
        </div>

        <div className="bg-slate-800 rounded-lg shadow-xl p-8 border border-slate-700">
          <h3 className="text-xl font-bold text-slate-100 mb-4">SAM.gov</h3>
          <form onSubmit={handleSamSubmit}>
            <div className="mb-6">
              <label htmlFor="samApiKey" className="block text-sm font-medium text-slate-300 mb-2">
                SAM.gov API Key
              </label>
              <div className="relative">
                <input
                  type={showSamKey ? 'text' : 'password'}
                  id="samApiKey"
                  value={samApiKey}
                  onChange={(e) => setSamApiKey(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent pr-12"
                  placeholder="Enter your API key"
                  autoComplete="off"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowSamKey(!showSamKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-300 transition-colors"
                >
                  {showSamKey ? <EyeSlashIcon /> : <EyeIcon />}
                </button>
              </div>
              <div className="mt-3 space-y-2">
                <p className="text-xs text-slate-500">
                  Don't have an API key?{' '}
                  <a
                    href="https://sam.gov/data-services/Contract%20Opportunities/datagov"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-cyan-400 hover:text-cyan-300 underline"
                  >
                    Sign up at SAM.gov
                  </a>
                </p>
                <div className="p-3 bg-slate-900 border border-slate-600 rounded-lg">
                  <p className="text-xs font-medium text-slate-300 mb-1">How to find your API Key:</p>
                  <ol className="text-xs text-slate-400 space-y-1 ml-3">
                    <li>1. Log in to SAM.gov</li>
                    <li>2. Navigate to your Account Details</li>
                    <li>3. Select "System Account" under Account Details</li>
                    <li>4. Generate a new API key or copy existing key</li>
                    <li>5. Paste your API key above</li>
                  </ol>
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 shadow-lg hover:shadow-xl"
            >
              Connect to SAM.gov
            </button>
          </form>

          <div className="mt-6 p-4 bg-slate-900 rounded-lg border border-slate-700">
            <h4 className="text-sm font-semibold text-slate-300 mb-2">Features</h4>
            <ul className="text-xs text-slate-400 space-y-1">
              <li>• Direct government source</li>
              <li>• Official contract opportunities</li>
              <li>• Entity registration data</li>
              <li>• Federal award information</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApiKeyInput;
