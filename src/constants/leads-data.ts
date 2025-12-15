export interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  address: string;
  latitude: number;
  longitude: number;
  status: 'new' | 'contacted' | 'qualified' | 'closed' | 'declined';
  priority: 'low' | 'medium' | 'high';
  notes?: string;
  assignedTo?: string;
  createdAt: string;
  updatedAt: string;
}

// Hardcoded leads dataset with real coordinates (San Francisco Bay Area)
export const HARDCODED_LEADS: Lead[] = [
  {
    id: '1',
    name: 'John Smith',
    email: 'john.smith@tech-innovators.com',
    phone: '+1-555-0123',
    company: 'Tech Innovators Inc.',
    address: '123 Market St, San Francisco, CA 94102',
    latitude: 37.7749,
    longitude: -122.4194,
    status: 'new',
    priority: 'high',
    notes: 'Interested in enterprise software solutions',
    assignedTo: 'Sales Rep 1',
    createdAt: '2024-12-01T10:00:00Z',
    updatedAt: '2024-12-01T10:00:00Z',
  },
  {
    id: '2',
    name: 'Sarah Johnson',
    email: 'sarah.johnson@green-energy.com',
    phone: '+1-555-0456',
    company: 'Green Energy Solutions',
    address: '456 Mission St, San Francisco, CA 94105',
    latitude: 37.7875,
    longitude: -122.3971,
    status: 'contacted',
    priority: 'medium',
    notes: 'Looking for sustainable energy consulting',
    assignedTo: 'Sales Rep 2',
    createdAt: '2024-12-02T14:30:00Z',
    updatedAt: '2024-12-02T15:45:00Z',
  },
  {
    id: '3',
    name: 'Michael Chen',
    email: 'michael.chen@datasci.com',
    phone: '+1-555-0789',
    company: 'DataSci Analytics',
    address: '789 Howard St, San Francisco, CA 94103',
    latitude: 37.7849,
    longitude: -122.3977,
    status: 'qualified',
    priority: 'high',
    notes: 'Ready to purchase data analytics platform',
    assignedTo: 'Sales Rep 1',
    createdAt: '2024-12-03T09:15:00Z',
    updatedAt: '2024-12-03T16:20:00Z',
  },
  {
    id: '4',
    name: 'Emily Davis',
    email: 'emily.davis@healthtech.com',
    phone: '+1-555-0321',
    company: 'HealthTech Ventures',
    address: '321 Folsom St, San Francisco, CA 94107',
    latitude: 37.7849,
    longitude: -122.3971,
    status: 'new',
    priority: 'medium',
    notes: 'Interested in health management software',
    assignedTo: 'Sales Rep 3',
    createdAt: '2024-12-04T11:00:00Z',
    updatedAt: '2024-12-04T11:00:00Z',
  },
  {
    id: '5',
    name: 'David Wilson',
    email: 'david.wilson@fintech-pro.com',
    phone: '+1-555-0654',
    company: 'FinTech Pro',
    address: '654 Montgomery St, San Francisco, CA 94111',
    latitude: 37.7946,
    longitude: -122.4042,
    status: 'contacted',
    priority: 'high',
    notes: 'Needs financial technology integration',
    assignedTo: 'Sales Rep 2',
    createdAt: '2024-12-05T13:45:00Z',
    updatedAt: '2024-12-05T14:30:00Z',
  },
  {
    id: '6',
    name: 'Lisa Martinez',
    email: 'lisa.martinez@edu-solutions.com',
    phone: '+1-555-0987',
    company: 'Educational Solutions LLC',
    address: '987 California St, San Francisco, CA 94108',
    latitude: 37.7919,
    longitude: -122.4085,
    status: 'new',
    priority: 'low',
    notes: 'Exploring educational technology options',
    assignedTo: 'Sales Rep 3',
    createdAt: '2024-12-06T08:30:00Z',
    updatedAt: '2024-12-06T08:30:00Z',
  },
  {
    id: '7',
    name: 'Robert Taylor',
    email: 'robert.taylor@manufacturing-plus.com',
    phone: '+1-555-0135',
    company: 'Manufacturing Plus',
    address: '135 Van Ness Ave, San Francisco, CA 94102',
    latitude: 37.7769,
    longitude: -122.4183,
    status: 'qualified',
    priority: 'medium',
    notes: 'Requires manufacturing process optimization',
    assignedTo: 'Sales Rep 1',
    createdAt: '2024-12-07T12:15:00Z',
    updatedAt: '2024-12-07T17:00:00Z',
  },
  {
    id: '8',
    name: 'Jennifer Brown',
    email: 'jennifer.brown@retail-innovations.com',
    phone: '+1-555-0246',
    company: 'Retail Innovations',
    address: '246 Powell St, San Francisco, CA 94102',
    latitude: 37.7876,
    longitude: -122.4089,
    status: 'closed',
    priority: 'high',
    notes: 'Successfully closed - retail management system',
    assignedTo: 'Sales Rep 2',
    createdAt: '2024-11-15T09:00:00Z',
    updatedAt: '2024-11-28T15:30:00Z',
  },
  {
    id: '9',
    name: 'Christopher Lee',
    email: 'christopher.lee@logistics-pro.com',
    phone: '+1-555-0369',
    company: 'Logistics Pro',
    address: '369 Bush St, San Francisco, CA 94104',
    latitude: 37.7908,
    longitude: -122.4059,
    status: 'declined',
    priority: 'low',
    notes: 'Declined proposal - budget constraints',
    assignedTo: 'Sales Rep 3',
    createdAt: '2024-11-20T14:20:00Z',
    updatedAt: '2024-12-01T10:15:00Z',
  },
  {
    id: '10',
    name: 'Amanda Garcia',
    email: 'amanda.garcia@creative-agency.com',
    phone: '+1-555-0147',
    company: 'Creative Agency Co.',
    address: '147 Geary St, San Francisco, CA 94108',
    latitude: 37.7874,
    longitude: -122.4089,
    status: 'new',
    priority: 'medium',
    notes: 'Looking for creative project management tools',
    assignedTo: 'Sales Rep 1',
    createdAt: '2024-12-08T16:00:00Z',
    updatedAt: '2024-12-08T16:00:00Z',
  },
  // Additional leads for Oakland area
  {
    id: '11',
    name: 'Kevin Rodriguez',
    email: 'kevin.rodriguez@oak-consulting.com',
    phone: '+1-555-0258',
    company: 'Oakland Consulting Group',
    address: '258 Broadway, Oakland, CA 94607',
    latitude: 37.8044,
    longitude: -122.2711,
    status: 'contacted',
    priority: 'high',
    notes: 'Interested in business consulting software',
    assignedTo: 'Sales Rep 2',
    createdAt: '2024-12-09T10:30:00Z',
    updatedAt: '2024-12-09T14:45:00Z',
  },
  {
    id: '12',
    name: 'Michelle Thompson',
    email: 'michelle.thompson@bay-logistics.com',
    phone: '+1-555-0741',
    company: 'Bay Area Logistics',
    address: '741 Franklin St, Oakland, CA 94607',
    latitude: 37.8059,
    longitude: -122.2702,
    status: 'qualified',
    priority: 'high',
    notes: 'Ready for logistics optimization platform',
    assignedTo: 'Sales Rep 3',
    createdAt: '2024-12-10T11:15:00Z',
    updatedAt: '2024-12-10T16:30:00Z',
  },
];

// Helper function to get leads by status
export const getLeadsByStatus = (status: Lead['status']): Lead[] => {
  return HARDCODED_LEADS.filter(lead => lead.status === status);
};

// Helper function to get leads by priority
export const getLeadsByPriority = (priority: Lead['priority']): Lead[] => {
  return HARDCODED_LEADS.filter(lead => lead.priority === priority);
};

// Helper function to get leads by assigned sales rep
export const getLeadsByAssignedTo = (assignedTo: string): Lead[] => {
  return HARDCODED_LEADS.filter(lead => lead.assignedTo === assignedTo);
};

// Helper function to get recent leads (last 7 days)
export const getRecentLeads = (): Lead[] => {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  
  return HARDCODED_LEADS.filter(lead => {
    const createdDate = new Date(lead.createdAt);
    return createdDate >= sevenDaysAgo;
  });
};

// Export default for convenience
export default HARDCODED_LEADS;
