import React, { useState, useRef } from 'react';
import { Sparkles, Upload, FileText, AlertCircle, Loader, Check } from 'lucide-react';
import Anthropic from '@anthropic-ai/sdk';
import { ContractOpportunity } from '../types';
import { saveFile } from '../services/fileService';
import { jsPDF } from 'jspdf';

interface ProposalDrafterProps {
  apiKey: string;
  opportunities: ContractOpportunity[];
  useTemplate: boolean;
  onProposalSaved: () => void;
}

interface ProposalSection {
  name: string;
  selected: boolean;
}

const ProposalDrafter: React.FC<ProposalDrafterProps> = ({
  apiKey,
  opportunities,
  useTemplate,
  onProposalSaved
}) => {
  const [customTemplate, setCustomTemplate] = useState<string>('');
  const [uploadedProposal, setUploadedProposal] = useState<string>('');
  const [selectedOpportunityId, setSelectedOpportunityId] = useState<string>('');
  const [sections, setSections] = useState<ProposalSection[]>([
    { name: 'Executive Summary', selected: true },
    { name: 'Technical Approach', selected: true },
    { name: 'Management Plan', selected: true },
    { name: 'Past Performance', selected: true },
    { name: 'Pricing Strategy', selected: true },
    { name: 'Risk Management', selected: true },
  ]);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generatedProposal, setGeneratedProposal] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);
  const templateFileRef = useRef<HTMLInputElement>(null);
  const proposalFileRef = useRef<HTMLInputElement>(null);
  const anthropicClient = useRef<Anthropic | null>(null);

  const handleTemplateUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      setCustomTemplate(content);
    };
    reader.readAsText(file);
  };

  const handleProposalUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      setUploadedProposal(content);
    };
    reader.readAsText(file);
  };

  const toggleSection = (index: number) => {
    const newSections = [...sections];
    newSections[index].selected = !newSections[index].selected;
    setSections(newSections);
  };

  const handleGenerateProposal = async () => {
    const anthropicApiKey = import.meta.env.VITE_ANTHROPIC_API_KEY;

    if (!anthropicApiKey) {
      setError('Claude API key is not configured. Please add VITE_ANTHROPIC_API_KEY to your .env file.');
      return;
    }

    if (!selectedOpportunityId) {
      setError('Please select a solicitation.');
      return;
    }

    const selectedSections = sections.filter(s => s.selected);
    if (selectedSections.length === 0) {
      setError('Please select at least one section to generate.');
      return;
    }

    setIsGenerating(true);
    setError(null);
    setGeneratedProposal('');

    try {
      if (!anthropicClient.current) {
        anthropicClient.current = new Anthropic({
          apiKey: anthropicApiKey,
          dangerouslyAllowBrowser: true
        });
      }

      const opportunity = opportunities.find(o => o.id === selectedOpportunityId);
      if (!opportunity) {
        throw new Error('Selected opportunity not found.');
      }

      const sectionNames = selectedSections.map(s => s.name).join(', ');

      let prompt = `You are an expert government proposal writer. Generate a professional proposal for the following solicitation:\n\n`;
      prompt += `**Solicitation Title:** ${opportunity.title}\n`;
      prompt += `**Solicitation Number:** ${opportunity.solicitationNumber}\n`;
      prompt += `**Agency:** ${opportunity.agency}\n`;
      prompt += `**Description:** ${opportunity.description}\n\n`;

      if (customTemplate) {
        prompt += `**Custom Template Instructions:**\n${customTemplate}\n\n`;
      }

      if (uploadedProposal) {
        prompt += `**Reference Proposal (use this as a style guide):**\n${uploadedProposal.substring(0, 5000)}\n\n`;
      }

      prompt += `Generate the following sections: ${sectionNames}\n\n`;
      prompt += `Create a compelling, well-structured proposal that addresses the requirements in the solicitation. Each section should be clearly labeled and comprehensive.`;

      const message = await anthropicClient.current.messages.create({
        model: 'claude-3-haiku-20240307',
        max_tokens: 4096,
        messages: [{
          role: 'user',
          content: prompt
        }]
      });

      const text = message.content[0].type === 'text' ? message.content[0].text : '';
      setGeneratedProposal(text);
    } catch (err) {
      console.error('Error generating proposal:', err);
      setError(err instanceof Error ? err.message : 'Failed to generate proposal');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveProposal = async () => {
    const selectedOpp = opportunities.find(opp => opp.id === selectedOpportunityId);
    if (!selectedOpp) return;

    setIsSaving(true);
    setError(null);
    setSaveSuccess(false);

    try {
      const fileName = `AI-Proposal-${selectedOpp.solicitationNumber}.pdf`;

      const pdf = new jsPDF();
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 20;
      const maxWidth = pageWidth - (margin * 2);
      const lineHeight = 7;
      let yPosition = margin;

      pdf.setFontSize(16);
      pdf.text('Proposal', margin, yPosition);
      yPosition += 10;

      pdf.setFontSize(12);
      pdf.text(`Solicitation: ${selectedOpp.solicitationNumber}`, margin, yPosition);
      yPosition += 8;
      pdf.text(`Title: ${selectedOpp.title}`, margin, yPosition);
      yPosition += 12;

      pdf.setFontSize(10);
      const lines = pdf.splitTextToSize(generatedProposal, maxWidth);

      for (let i = 0; i < lines.length; i++) {
        if (yPosition + lineHeight > pageHeight - margin) {
          pdf.addPage();
          yPosition = margin;
        }
        pdf.text(lines[i], margin, yPosition);
        yPosition += lineHeight;
      }

      const pdfBlob = pdf.output('blob');
      const reader = new FileReader();

      reader.onloadend = async () => {
        try {
          const base64data = reader.result as string;
          const fileSize = pdfBlob.size;

          await saveFile(
            apiKey,
            fileName,
            'proposal',
            base64data,
            fileSize,
            selectedOpp.id,
            selectedOpp.title,
            selectedOpp.solicitationNumber
          );
          setSaveSuccess(true);
          setTimeout(() => {
            setSaveSuccess(false);
            onProposalSaved();
          }, 1500);
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Failed to save proposal');
        } finally {
          setIsSaving(false);
        }
      };

      reader.readAsDataURL(pdfBlob);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save proposal');
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-100 mb-2">Create New Proposal</h2>
        <p className="text-slate-400">
          {useTemplate ? 'Use your custom template' : 'Create a proposal with AI assistance'}
        </p>
      </div>

      {useTemplate && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-slate-800 rounded-lg border border-slate-700 p-6">
            <h3 className="text-xl font-semibold text-slate-100 mb-4 flex items-center gap-2">
              <Upload className="h-5 w-5 text-cyan-400" />
              Upload Template
            </h3>
            <p className="text-sm text-slate-400 mb-4">
              Upload a template with instructions for how your proposals should be structured
            </p>
            <input
              ref={templateFileRef}
              type="file"
              className="hidden"
              accept=".txt,.doc,.docx"
              onChange={handleTemplateUpload}
            />
            <button
              onClick={() => templateFileRef.current?.click()}
              className="w-full px-4 py-3 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              <Upload className="h-4 w-4" />
              {customTemplate ? 'Template Uploaded' : 'Choose Template File'}
            </button>
            {customTemplate && (
              <div className="mt-3 flex items-center gap-2 text-sm text-green-400">
                <Check className="h-4 w-4" />
                Template loaded successfully
              </div>
            )}
          </div>

          <div className="bg-slate-800 rounded-lg border border-slate-700 p-6">
            <h3 className="text-xl font-semibold text-slate-100 mb-4 flex items-center gap-2">
              <FileText className="h-5 w-5 text-cyan-400" />
              Upload Reference Proposal
            </h3>
            <p className="text-sm text-slate-400 mb-4">
              Upload a past proposal to use as a reference for writing style and structure
            </p>
            <input
              ref={proposalFileRef}
              type="file"
              className="hidden"
              accept=".txt,.doc,.docx"
              onChange={handleProposalUpload}
            />
            <button
              onClick={() => proposalFileRef.current?.click()}
              className="w-full px-4 py-3 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              <FileText className="h-4 w-4" />
              {uploadedProposal ? 'Proposal Uploaded' : 'Choose Proposal File'}
            </button>
            {uploadedProposal && (
              <div className="mt-3 flex items-center gap-2 text-sm text-green-400">
                <Check className="h-4 w-4" />
                Reference proposal loaded successfully
              </div>
            )}
          </div>
        </div>
      )}

      <div className="bg-slate-800 rounded-lg border border-slate-700 p-6">
        <h3 className="text-xl font-semibold text-slate-100 mb-4">Select Solicitation</h3>
        <select
          value={selectedOpportunityId}
          onChange={(e) => setSelectedOpportunityId(e.target.value)}
          className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
        >
          <option value="">Choose a solicitation...</option>
          {opportunities.map((opp) => (
            <option key={opp.id} value={opp.id}>
              {opp.solicitationNumber} - {opp.title}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-slate-800 rounded-lg border border-slate-700 p-6">
        <h3 className="text-xl font-semibold text-slate-100 mb-4">Select Sections to Generate</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {sections.map((section, index) => (
            <button
              key={index}
              onClick={() => toggleSection(index)}
              className={`px-4 py-3 rounded-lg border-2 transition-all ${
                section.selected
                  ? 'bg-cyan-600 border-cyan-500 text-white'
                  : 'bg-slate-700 border-slate-600 text-slate-300 hover:border-slate-500'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium">{section.name}</span>
                {section.selected && <Check className="h-4 w-4" />}
              </div>
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="bg-red-900/50 border border-red-700 rounded-lg p-4">
          <div className="flex items-start gap-2">
            <AlertCircle className="h-5 w-5 text-red-400 flex-shrink-0 mt-0.5" />
            <p className="text-red-200">{error}</p>
          </div>
        </div>
      )}

      <button
        onClick={handleGenerateProposal}
        disabled={isGenerating || !selectedOpportunityId}
        className="w-full bg-yellow-600 hover:bg-yellow-500 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-semibold py-4 px-6 rounded-lg transition-colors duration-200 shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
      >
        {isGenerating ? (
          <>
            <Loader className="h-5 w-5 animate-spin" />
            Generating Proposal...
          </>
        ) : (
          <>
            <Sparkles className="h-5 w-5" />
            Write with AI
          </>
        )}
      </button>

      {generatedProposal && (
        <div className="bg-slate-800 rounded-lg border border-slate-700 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold text-slate-100 flex items-center gap-2">
              <FileText className="h-5 w-5 text-cyan-400" />
              Generated Proposal
            </h3>
            <button
              onClick={handleSaveProposal}
              disabled={isSaving || saveSuccess}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors flex items-center gap-2"
            >
              {isSaving ? (
                <>
                  <Loader className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : saveSuccess ? (
                <>
                  <Check className="h-4 w-4" />
                  Saved!
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" />
                  Save to Proposals
                </>
              )}
            </button>
          </div>
          {saveSuccess && (
            <div className="mb-4 p-3 bg-green-900/50 border border-green-700 rounded-lg">
              <div className="flex items-start gap-2">
                <Check className="h-4 w-4 text-green-400 flex-shrink-0 mt-0.5" />
                <p className="text-green-200 text-sm">Proposal saved successfully!</p>
              </div>
            </div>
          )}
          <div className="prose prose-invert prose-sm max-w-none">
            <div className="text-slate-300 whitespace-pre-wrap leading-relaxed bg-slate-900 p-6 rounded-lg">
              {generatedProposal}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProposalDrafter;
