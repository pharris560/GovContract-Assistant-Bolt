import React from 'react';
import { ChevronDown, ChevronUp, Building2, Calendar, DollarSign, ExternalLink, Sparkles } from 'lucide-react';
import { ContractOpportunity } from '../types';
import {
  UserCircleIcon,
  EnvelopeIcon,
  PhoneIcon,
  BriefcaseIcon,
  InfoIcon,
  ShieldCheckIcon,
  MapPinIcon,
  LinkIcon,
  PaperclipIcon,
  TrophyIcon,
} from './icons/FormIcons';
import { DocumentTextIcon } from './icons/DocumentTextIcon';

interface OpportunityCardProps {
  opportunity: ContractOpportunity;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onDraftProposal?: (opportunityId: string) => void;
}

const OpportunityCard: React.FC<OpportunityCardProps> = ({
  opportunity,
  isExpanded,
  onToggleExpand,
  onDraftProposal,
}) => {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <div className="bg-slate-800 rounded-lg shadow-lg border border-slate-700 overflow-hidden transition-all duration-200 hover:border-slate-600">
      <div className="p-6">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex-grow">
            <h3 className="text-xl font-bold text-slate-100 mb-2">{opportunity.title}</h3>
            <div className="flex flex-wrap gap-4 text-sm text-slate-400">
              <span className="flex items-center gap-1">
                <Building2 className="h-4 w-4" />
                {opportunity.agency}
              </span>
              <span className="flex items-center gap-1">
                <DollarSign className="h-4 w-4" />
                {formatCurrency(opportunity.value)}
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                Due: {formatDate(opportunity.dueDate)}
              </span>
            </div>
          </div>
          <button
            onClick={onToggleExpand}
            className="flex-shrink-0 p-2 hover:bg-slate-700 rounded-lg transition-colors"
          >
            {isExpanded ? (
              <ChevronUp className="h-6 w-6 text-cyan-400" />
            ) : (
              <ChevronDown className="h-6 w-6 text-cyan-400" />
            )}
          </button>
        </div>

        <div className="mb-4">
          <span className="inline-block px-3 py-1 bg-cyan-900 text-cyan-300 rounded-full text-xs font-semibold">
            {opportunity.solicitationNumber}
          </span>
          <span className="inline-block ml-2 px-3 py-1 bg-slate-700 text-slate-300 rounded-full text-xs font-semibold">
            {opportunity.setAside}
          </span>
        </div>

        <p className="text-slate-300 text-sm leading-relaxed mb-4">
          {opportunity.description.substring(0, 200)}
          {opportunity.description.length > 200 && !isExpanded && '...'}
        </p>

        {!isExpanded && (
          <button
            onClick={onToggleExpand}
            className="text-cyan-400 hover:text-cyan-300 text-sm font-semibold flex items-center gap-1"
          >
            View Details
            <ChevronDown className="h-4 w-4" />
          </button>
        )}
      </div>

      {isExpanded && (
        <div className="border-t border-slate-700 bg-slate-900 p-6 space-y-6">
          <div>
            <h4 className="text-lg font-semibold text-slate-200 mb-3 flex items-center gap-2">
              <InfoIcon />
              Full Description
            </h4>
            <p className="text-slate-300 text-sm leading-relaxed">{opportunity.description}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="text-lg font-semibold text-slate-200 mb-3 flex items-center gap-2">
                <UserCircleIcon />
                Primary Contact
              </h4>
              <div className="bg-slate-800 rounded-lg p-4 space-y-2 text-sm">
                <p className="text-slate-300 font-medium">{opportunity.primaryContact.name}</p>
                <p className="text-slate-400">{opportunity.primaryContact.title}</p>
                <div className="flex items-center gap-2 text-slate-400">
                  <EnvelopeIcon />
                  <a href={`mailto:${opportunity.primaryContact.email}`} className="hover:text-cyan-400">
                    {opportunity.primaryContact.email}
                  </a>
                </div>
                <div className="flex items-center gap-2 text-slate-400">
                  <PhoneIcon />
                  <a href={`tel:${opportunity.primaryContact.phone}`} className="hover:text-cyan-400">
                    {opportunity.primaryContact.phone}
                  </a>
                </div>
              </div>
            </div>

            {opportunity.secondaryContact && (
              <div>
                <h4 className="text-lg font-semibold text-slate-200 mb-3 flex items-center gap-2">
                  <UserCircleIcon />
                  Secondary Contact
                </h4>
                <div className="bg-slate-800 rounded-lg p-4 space-y-2 text-sm">
                  <p className="text-slate-300 font-medium">{opportunity.secondaryContact.name}</p>
                  <p className="text-slate-400">{opportunity.secondaryContact.title}</p>
                  <div className="flex items-center gap-2 text-slate-400">
                    <EnvelopeIcon />
                    <a href={`mailto:${opportunity.secondaryContact.email}`} className="hover:text-cyan-400">
                      {opportunity.secondaryContact.email}
                    </a>
                  </div>
                  <div className="flex items-center gap-2 text-slate-400">
                    <PhoneIcon />
                    <a href={`tel:${opportunity.secondaryContact.phone}`} className="hover:text-cyan-400">
                      {opportunity.secondaryContact.phone}
                    </a>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-800 rounded-lg p-4">
              <div className="flex items-center gap-2 text-slate-300 mb-2">
                <MapPinIcon />
                <span className="font-semibold text-sm">Place of Performance</span>
              </div>
              <p className="text-slate-400 text-sm">{opportunity.placeOfPerformance}</p>
            </div>

            <div className="bg-slate-800 rounded-lg p-4">
              <div className="flex items-center gap-2 text-slate-300 mb-2">
                <ShieldCheckIcon />
                <span className="font-semibold text-sm">Set-Aside</span>
              </div>
              <p className="text-slate-400 text-sm">{opportunity.setAside}</p>
            </div>

            <div className="bg-slate-800 rounded-lg p-4">
              <div className="flex items-center gap-2 text-slate-300 mb-2">
                <Calendar />
                <span className="font-semibold text-sm">Posted Date</span>
              </div>
              <p className="text-slate-400 text-sm">{formatDate(opportunity.postedDate)}</p>
            </div>

            <div className="bg-slate-800 rounded-lg p-4">
              <div className="flex items-center gap-2 text-slate-300 mb-2">
                <BriefcaseIcon />
                <span className="font-semibold text-sm">Contract Value</span>
              </div>
              <p className="text-slate-400 text-sm">{formatCurrency(opportunity.value)}</p>
            </div>
          </div>

          {opportunity.attachments.length > 0 && (
            <div>
              <h4 className="text-lg font-semibold text-slate-200 mb-3 flex items-center gap-2">
                <PaperclipIcon />
                Attachments
              </h4>
              <div className="space-y-2">
                {opportunity.attachments.map((attachment, index) => (
                  <a
                    key={index}
                    href={attachment.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 bg-slate-800 rounded-lg p-3 text-sm text-slate-300 hover:bg-slate-700 transition-colors"
                  >
                    <DocumentTextIcon />
                    <span className="flex-grow">{attachment.name}</span>
                    <ExternalLink className="h-4 w-4 text-slate-500" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {opportunity.pastAwards.length > 0 && (
            <div>
              <h4 className="text-lg font-semibold text-slate-200 mb-3 flex items-center gap-2">
                <TrophyIcon />
                Past Awards
              </h4>
              <div className="space-y-3">
                {opportunity.pastAwards.map((award, index) => (
                  <div key={index} className="bg-slate-800 rounded-lg p-4">
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <h5 className="font-semibold text-slate-300 text-sm">{award.title}</h5>
                      <span className="text-xs text-slate-500">{award.solicitationNumber}</span>
                    </div>
                    <div className="flex flex-wrap gap-4 text-xs text-slate-400">
                      <span>Awardee: {award.awardee}</span>
                      <span>{formatCurrency(award.value)}</span>
                      <span>{formatDate(award.date)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href={opportunity.solicitationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 shadow-lg hover:shadow-xl"
            >
              <LinkIcon />
              View Full Solicitation on SAM.gov
              <ExternalLink className="h-4 w-4" />
            </a>
            {onDraftProposal && (
              <button
                onClick={() => onDraftProposal(opportunity.id)}
                className="inline-flex items-center gap-2 bg-yellow-600 hover:bg-yellow-500 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 shadow-lg hover:shadow-xl"
              >
                <Sparkles className="h-5 w-5" />
                Draft AI Proposal
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default OpportunityCard;
