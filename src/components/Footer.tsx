import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-800 border-t border-slate-700 mt-12">
      <div className="container mx-auto px-4 py-6">
        <div className="text-center text-slate-400 text-sm">
          <p className="mb-2">
            GovContract Assistant - Federal Contract Opportunity Search Tool
          </p>
          <p className="text-xs text-slate-500">
            This tool uses the APIs to search and display federal contract opportunities.
            <br />
            For more information, visit{' '}
            <a
              href="https://www.adelinetechsystems.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-cyan-400 hover:text-cyan-300 underline"
            >
              AdelineTechSystems.com
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
