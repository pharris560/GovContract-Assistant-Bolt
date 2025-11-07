import React from 'react';
import { FileText, LogOut } from 'lucide-react';

interface HeaderProps {
  isKeySet: boolean;
  onResetKey: () => void;
}

const Header: React.FC<HeaderProps> = ({ isKeySet, onResetKey }) => {
  return (
    <header className="bg-slate-800 border-b border-slate-700 shadow-lg">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <FileText className="h-8 w-8 text-cyan-400" />
          <div>
            <h1 className="text-2xl font-bold text-slate-100">GovContract Assistant</h1>
            <p className="text-xs text-slate-400">Powered by Adeline Technology Systems</p>
          </div>
        </div>

        {isKeySet && (
          <button
            onClick={onResetKey}
            className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg transition-colors duration-200 text-sm font-medium"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        )}
      </div>
    </header>
  );
};

export default Header;
