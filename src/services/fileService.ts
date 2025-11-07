import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase environment variables');
}

const supabase = createClient(supabaseUrl, supabaseKey);

export { supabase };

export interface FileRecord {
  id: string;
  api_key: string;
  file_name: string;
  file_type: string;
  file_content: string;
  file_size: number;
  opportunity_id?: string;
  opportunity_title?: string;
  solicitation_number?: string;
  created_at: string;
  updated_at: string;
}

export async function saveFile(
  apiKey: string,
  fileName: string,
  fileType: string,
  fileContent: string,
  fileSize: number,
  opportunityId?: string,
  opportunityTitle?: string,
  solicitationNumber?: string
): Promise<FileRecord> {
  const { data, error } = await supabase
    .from('files')
    .insert({
      api_key: apiKey,
      file_name: fileName,
      file_type: fileType,
      file_content: fileContent,
      file_size: fileSize,
      opportunity_id: opportunityId,
      opportunity_title: opportunityTitle,
      solicitation_number: solicitationNumber,
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to save file: ${error.message}`);
  }

  return data;
}

export async function getFiles(apiKey: string): Promise<FileRecord[]> {
  const { data, error } = await supabase
    .from('files')
    .select('*')
    .eq('api_key', apiKey)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Failed to fetch files: ${error.message}`);
  }

  return data || [];
}

export async function getFilesByType(apiKey: string, fileType: string): Promise<FileRecord[]> {
  const { data, error } = await supabase
    .from('files')
    .select('*')
    .eq('api_key', apiKey)
    .eq('file_type', fileType)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Failed to fetch files: ${error.message}`);
  }

  return data || [];
}

export async function updateFile(
  id: string,
  fileContent: string,
  fileSize: number
): Promise<FileRecord> {
  const { data, error } = await supabase
    .from('files')
    .update({
      file_content: fileContent,
      file_size: fileSize,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update file: ${error.message}`);
  }

  return data;
}

export async function deleteFile(id: string): Promise<void> {
  const { error } = await supabase
    .from('files')
    .delete()
    .eq('id', id);

  if (error) {
    throw new Error(`Failed to delete file: ${error.message}`);
  }
}
