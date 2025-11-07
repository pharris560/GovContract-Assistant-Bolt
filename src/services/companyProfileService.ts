import { createClient } from '@supabase/supabase-js';
import { CompanyProfileData } from '../components/CompanyProfileSetup';
import { extractTextFromPDF } from '../utils/pdfExtractor';
import { saveFile } from './fileService';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function hashApiKey(apiKey: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(apiKey);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  return hashHex;
}

async function encryptApiKey(apiKey: string, userKeyHash: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(apiKey);
  const keyMaterial = encoder.encode(userKeyHash);

  const key = await crypto.subtle.importKey(
    'raw',
    keyMaterial.slice(0, 32),
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt']
  );

  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    data
  );

  const combined = new Uint8Array(iv.length + encrypted.byteLength);
  combined.set(iv);
  combined.set(new Uint8Array(encrypted), iv.length);

  return btoa(String.fromCharCode(...combined));
}

async function decryptApiKey(encryptedData: string, userKeyHash: string): Promise<string> {
  const encoder = new TextEncoder();
  const keyMaterial = encoder.encode(userKeyHash);

  const key = await crypto.subtle.importKey(
    'raw',
    keyMaterial.slice(0, 32),
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt']
  );

  const combined = Uint8Array.from(atob(encryptedData), c => c.charCodeAt(0));
  const iv = combined.slice(0, 12);
  const data = combined.slice(12);

  const decrypted = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    key,
    data
  );

  return new TextDecoder().decode(decrypted);
}

async function uploadLogoFile(
  apiKey: string,
  file: File
): Promise<string> {
  const apiKeyHash = await hashApiKey(apiKey);
  const fileExt = file.name.split('.').pop();
  const fileName = `${apiKeyHash}-${Date.now()}.${fileExt}`;
  const filePath = `${fileName}`;

  const { data: existingProfile } = await supabase
    .from('company_profiles')
    .select('logo_url')
    .eq('user_api_key_hash', apiKeyHash)
    .maybeSingle();

  if (existingProfile?.logo_url) {
    const oldFileName = existingProfile.logo_url.split('/').pop();
    if (oldFileName) {
      await supabase.storage
        .from('company-logos')
        .remove([oldFileName]);
    }
  }

  const { data, error } = await supabase.storage
    .from('company-logos')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: true,
    });

  if (error) {
    throw new Error(`Failed to upload logo: ${error.message}`);
  }

  const { data: publicUrlData } = supabase.storage
    .from('company-logos')
    .getPublicUrl(data.path);

  return publicUrlData.publicUrl;
}

async function uploadDocumentFile(
  apiKey: string,
  file: File,
  docType: 'mission-statement' | 'resume' | 'certifications'
): Promise<{ url: string; text: string }> {
  const apiKeyHash = await hashApiKey(apiKey);
  const fileExt = file.name.split('.').pop();
  const fileName = `${apiKeyHash}-${docType}-${Date.now()}.${fileExt}`;
  const filePath = `${fileName}`;

  const { data, error } = await supabase.storage
    .from('company-documents')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: true,
    });

  if (error) {
    throw new Error(`Failed to upload document: ${error.message}`);
  }

  const { data: publicUrlData } = supabase.storage
    .from('company-documents')
    .getPublicUrl(data.path);

  const extractedText = await extractTextFromPDF(file);

  try {
    const docTypeLabels = {
      'mission-statement': 'Mission Statement',
      'resume': 'Resume',
      'certifications': 'Certifications'
    };
    const displayName = `${docTypeLabels[docType]} - ${file.name}`;

    await saveFile(
      apiKey,
      displayName,
      'document',
      extractedText,
      file.size
    );
  } catch (err) {
    console.error('Failed to save document to My Documents:', err);
  }

  return {
    url: publicUrlData.publicUrl,
    text: extractedText,
  };
}

export async function saveCompanyProfile(
  apiKey: string,
  profile: CompanyProfileData
): Promise<void> {
  const apiKeyHash = await hashApiKey(apiKey);

  let logoUrl = profile.logoUrl || null;

  if (profile.logoFile) {
    logoUrl = await uploadLogoFile(apiKey, profile.logoFile);
  }

  let missionStatementUrl = null;
  let missionStatementText = null;
  if (profile.missionStatementFile) {
    const result = await uploadDocumentFile(apiKey, profile.missionStatementFile, 'mission-statement');
    missionStatementUrl = result.url;
    missionStatementText = result.text;
  }

  let resumeUrl = null;
  let resumeText = null;
  if (profile.resumeFile) {
    const result = await uploadDocumentFile(apiKey, profile.resumeFile, 'resume');
    resumeUrl = result.url;
    resumeText = result.text;
  }

  let certificationsUrl = null;
  let certificationsText = null;
  if (profile.certificationsFile) {
    const result = await uploadDocumentFile(apiKey, profile.certificationsFile, 'certifications');
    certificationsUrl = result.url;
    certificationsText = result.text;
  }

  const { data: existingProfile } = await supabase
    .from('company_profiles')
    .select('id')
    .eq('user_api_key_hash', apiKeyHash)
    .maybeSingle();

  let encryptedAiKey = null;
  if (profile.aiApiKey) {
    encryptedAiKey = await encryptApiKey(profile.aiApiKey, apiKeyHash);
  }

  const profileData = {
    company_name: profile.companyName,
    company_overview: profile.companyOverview,
    past_experience: profile.pastExperience,
    awards_and_certifications: profile.awardsAndCertifications,
    logo_url: logoUrl,
    ...(missionStatementUrl && { mission_statement_url: missionStatementUrl }),
    ...(missionStatementText && { mission_statement_text: missionStatementText }),
    ...(resumeUrl && { resume_url: resumeUrl }),
    ...(resumeText && { resume_text: resumeText }),
    ...(certificationsUrl && { certifications_url: certificationsUrl }),
    ...(certificationsText && { certifications_text: certificationsText }),
    ...(profile.aiProvider && { ai_provider: profile.aiProvider }),
    ...(encryptedAiKey && { ai_api_key_encrypted: encryptedAiKey }),
  };

  if (existingProfile) {
    const { error } = await supabase
      .from('company_profiles')
      .update({
        ...profileData,
        updated_at: new Date().toISOString(),
      })
      .eq('user_api_key_hash', apiKeyHash);

    if (error) {
      throw new Error(`Failed to update company profile: ${error.message}`);
    }
  } else {
    const { error } = await supabase
      .from('company_profiles')
      .insert({
        user_api_key_hash: apiKeyHash,
        ...profileData,
      });

    if (error) {
      throw new Error(`Failed to save company profile: ${error.message}`);
    }
  }
}

export async function getCompanyProfile(
  apiKey: string
): Promise<CompanyProfileData | null> {
  const apiKeyHash = await hashApiKey(apiKey);

  const { data, error } = await supabase
    .from('company_profiles')
    .select('*')
    .eq('user_api_key_hash', apiKeyHash)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to fetch company profile: ${error.message}`);
  }

  if (!data) {
    return null;
  }

  let companyOverview = data.company_overview;
  if (data.mission_statement_text) {
    companyOverview = `${companyOverview}\n\n[From Mission Statement Document]:\n${data.mission_statement_text}`;
  }

  let pastExperience = data.past_experience;
  if (data.resume_text) {
    pastExperience = `${pastExperience}\n\n[From Resume Document]:\n${data.resume_text}`;
  }

  let awardsAndCertifications = data.awards_and_certifications;
  if (data.certifications_text) {
    awardsAndCertifications = `${awardsAndCertifications}\n\n[From Certifications Document]:\n${data.certifications_text}`;
  }

  return {
    companyName: data.company_name,
    companyOverview,
    pastExperience,
    awardsAndCertifications,
    logoUrl: data.logo_url || undefined,
    aiProvider: data.ai_provider || undefined,
  };
}

export async function getAiApiKey(
  apiKey: string
): Promise<string | null> {
  const apiKeyHash = await hashApiKey(apiKey);

  const { data, error } = await supabase
    .from('company_profiles')
    .select('ai_api_key_encrypted')
    .eq('user_api_key_hash', apiKeyHash)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to fetch AI API key: ${error.message}`);
  }

  if (!data || !data.ai_api_key_encrypted) {
    return null;
  }

  return await decryptApiKey(data.ai_api_key_encrypted, apiKeyHash);
}
