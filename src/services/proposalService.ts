import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase environment variables');
}

const supabase = createClient(supabaseUrl, supabaseKey);

export interface SavedProposal {
  id: string;
  api_key: string;
  opportunity_id: string;
  opportunity_title: string;
  solicitation_number: string;
  proposal_content: string;
  created_at: string;
  updated_at: string;
}

export async function saveProposal(
  apiKey: string,
  opportunityId: string,
  opportunityTitle: string,
  solicitationNumber: string,
  proposalContent: string
): Promise<SavedProposal> {
  const { data, error } = await supabase
    .from('saved_proposals')
    .insert({
      api_key: apiKey,
      opportunity_id: opportunityId,
      opportunity_title: opportunityTitle,
      solicitation_number: solicitationNumber,
      proposal_content: proposalContent,
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to save proposal: ${error.message}`);
  }

  return data;
}

export async function getSavedProposals(apiKey: string): Promise<SavedProposal[]> {
  const { data, error } = await supabase
    .from('saved_proposals')
    .select('*')
    .eq('api_key', apiKey)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Failed to fetch saved proposals: ${error.message}`);
  }

  return data || [];
}

export async function updateProposal(
  id: string,
  proposalContent: string
): Promise<SavedProposal> {
  const { data, error } = await supabase
    .from('saved_proposals')
    .update({
      proposal_content: proposalContent,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update proposal: ${error.message}`);
  }

  return data;
}

export async function deleteProposal(id: string): Promise<void> {
  const { error } = await supabase
    .from('saved_proposals')
    .delete()
    .eq('id', id);

  if (error) {
    throw new Error(`Failed to delete proposal: ${error.message}`);
  }
}
