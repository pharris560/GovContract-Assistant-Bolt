export interface Contact {
  name: string;
  title: string;
  email: string;
  phone: string;
}

export interface Attachment {
    name: string;
    url: string;
}

export interface PastAward {
    solicitationNumber: string;
    title: string;
    awardee: string;
    value: number;
    date: string;
}

export interface ContractOpportunity {
  id: string;
  title: string;
  agency: string;
  postedDate: string;
  dueDate: string;
  value: number;
  description: string;
  solicitationNumber: string;
  primaryContact: Contact;
  secondaryContact: Contact | null;
  setAside: string;
  placeOfPerformance: string;
  solicitationUrl: string;
  attachments: Attachment[];
  pastAwards: PastAward[];
}

export interface SearchCriteria {
  keyword: string;
  agency: string;
}

export interface SavedSearch {
  id: string;
  name: string;
  criteria: SearchCriteria;
}

export interface CompanyProfile {
  companyName: string;
  companyOverview: string;
  pastExperience: string;
  awardsAndCertifications: string;
}

export class ApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

export class InvalidApiKeyError extends ApiError {
  constructor() {
    super('The provided API key is invalid or has expired. Please verify your key and try again.');
    this.name = 'InvalidApiKeyError';
  }
}

export class RateLimitError extends ApiError {
  constructor() {
    super('You have made too many requests in a short period. Please wait a moment before trying again.');
    this.name = 'RateLimitError';
  }
}

export class NetworkError extends ApiError {
  constructor() {
    super('A network error occurred. Please check your internet connection and try again.');
    this.name = 'NetworkError';
  }
}
