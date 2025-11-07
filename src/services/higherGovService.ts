import { ContractOpportunity, SearchCriteria, SavedSearch, InvalidApiKeyError, RateLimitError, NetworkError } from '../types';

const MOCK_OPPORTUNITIES: ContractOpportunity[] = [
  {
    id: '1',
    title: 'Cloud Infrastructure Modernization Services',
    agency: 'Department of Defense',
    postedDate: '2025-10-15',
    dueDate: '2025-12-01',
    value: 5000000,
    description: 'The Department of Defense seeks qualified contractors to provide comprehensive cloud infrastructure modernization services. This includes migration of legacy systems to modern cloud platforms, implementation of security best practices, and ongoing support and maintenance.',
    solicitationNumber: 'DOD-2025-CLOUD-001',
    primaryContact: {
      name: 'John Smith',
      title: 'Contracting Officer',
      email: 'john.smith@dod.gov',
      phone: '(703) 555-0100'
    },
    secondaryContact: {
      name: 'Sarah Johnson',
      title: 'Technical Program Manager',
      email: 'sarah.johnson@dod.gov',
      phone: '(703) 555-0101'
    },
    setAside: 'Small Business',
    placeOfPerformance: 'Arlington, VA',
    solicitationUrl: 'https://sam.gov/opp/DOD-2025-CLOUD-001',
    attachments: [
      {
        name: 'Statement of Work.pdf',
        url: 'https://example.com/sow.pdf'
      },
      {
        name: 'Technical Requirements.pdf',
        url: 'https://example.com/tech-req.pdf'
      }
    ],
    pastAwards: [
      {
        solicitationNumber: 'DOD-2024-CLOUD-005',
        title: 'Cloud Migration Phase 1',
        awardee: 'TechCorp Solutions',
        value: 3500000,
        date: '2024-06-15'
      }
    ]
  },
  {
    id: '2',
    title: 'Cybersecurity Assessment and Compliance Services',
    agency: 'Department of Homeland Security',
    postedDate: '2025-10-20',
    dueDate: '2025-11-30',
    value: 2500000,
    description: 'DHS requires comprehensive cybersecurity assessment services to evaluate current security posture, identify vulnerabilities, and ensure compliance with federal security standards including NIST 800-53 and FedRAMP requirements.',
    solicitationNumber: 'DHS-2025-CYBER-042',
    primaryContact: {
      name: 'Michael Chen',
      title: 'Procurement Specialist',
      email: 'michael.chen@dhs.gov',
      phone: '(202) 555-0200'
    },
    secondaryContact: null,
    setAside: '8(a) Small Business',
    placeOfPerformance: 'Washington, DC',
    solicitationUrl: 'https://sam.gov/opp/DHS-2025-CYBER-042',
    attachments: [
      {
        name: 'Security Requirements.pdf',
        url: 'https://example.com/sec-req.pdf'
      }
    ],
    pastAwards: []
  },
  {
    id: '3',
    title: 'Data Analytics Platform Development',
    agency: 'General Services Administration',
    postedDate: '2025-10-25',
    dueDate: '2025-12-15',
    value: 3750000,
    description: 'GSA seeks contractors to design, develop, and implement a modern data analytics platform to support agency-wide data-driven decision making. The solution must integrate with existing systems and provide advanced visualization and reporting capabilities.',
    solicitationNumber: 'GSA-2025-DATA-128',
    primaryContact: {
      name: 'Emily Rodriguez',
      title: 'Contracting Officer',
      email: 'emily.rodriguez@gsa.gov',
      phone: '(202) 555-0300'
    },
    secondaryContact: {
      name: 'David Kim',
      title: 'Data Architecture Lead',
      email: 'david.kim@gsa.gov',
      phone: '(202) 555-0301'
    },
    setAside: 'Unrestricted',
    placeOfPerformance: 'Remote/Various Locations',
    solicitationUrl: 'https://sam.gov/opp/GSA-2025-DATA-128',
    attachments: [
      {
        name: 'System Architecture.pdf',
        url: 'https://example.com/arch.pdf'
      },
      {
        name: 'Data Requirements.pdf',
        url: 'https://example.com/data-req.pdf'
      },
      {
        name: 'Integration Specifications.pdf',
        url: 'https://example.com/integration.pdf'
      }
    ],
    pastAwards: [
      {
        solicitationNumber: 'GSA-2024-DATA-095',
        title: 'Analytics Platform Phase 1',
        awardee: 'DataVision Inc',
        value: 2000000,
        date: '2024-03-20'
      },
      {
        solicitationNumber: 'GSA-2023-DATA-072',
        title: 'Data Warehouse Modernization',
        awardee: 'Analytics Solutions LLC',
        value: 1800000,
        date: '2023-11-10'
      }
    ]
  }
];

const MOCK_SAVED_SEARCHES: SavedSearch[] = [
  {
    id: 's1',
    name: 'Cloud Infrastructure Opportunities',
    criteria: {
      keyword: 'cloud',
      agency: 'Department of Defense'
    }
  },
  {
    id: 's2',
    name: 'Cybersecurity Projects',
    criteria: {
      keyword: 'cybersecurity',
      agency: 'Department of Homeland Security'
    }
  },
  {
    id: 's3',
    name: 'Data Analytics Contracts',
    criteria: {
      keyword: 'data analytics',
      agency: 'General Services Administration'
    }
  }
];

export async function fetchOpportunities(apiKey: string, criteria: SearchCriteria): Promise<ContractOpportunity[]> {
  await new Promise(resolve => setTimeout(resolve, 1500));

  if (!apiKey || apiKey.length < 10) {
    throw new InvalidApiKeyError();
  }

  const filteredOpportunities = MOCK_OPPORTUNITIES.filter(opp => {
    const keywordMatch = criteria.keyword
      ? opp.title.toLowerCase().includes(criteria.keyword.toLowerCase()) ||
        opp.description.toLowerCase().includes(criteria.keyword.toLowerCase())
      : true;

    const agencyMatch = criteria.agency
      ? opp.agency.toLowerCase().includes(criteria.agency.toLowerCase())
      : true;

    return keywordMatch && agencyMatch;
  });

  return filteredOpportunities;
}

export async function fetchSavedSearches(apiKey: string): Promise<SavedSearch[]> {
  await new Promise(resolve => setTimeout(resolve, 800));

  if (!apiKey || apiKey.length < 10) {
    throw new InvalidApiKeyError();
  }

  return MOCK_SAVED_SEARCHES;
}
