export interface LocationData {
    latitude: number;
    longitude: number;
    address?: string;
    city?: string;
    state?: string;
    country?: string;
    postalCode?: string;
}

export interface LeadDetailsFormData {
    // Personal Information
    firstName: string;
    lastName: string;
    name: string;
    idNumber: string;
    dob: string;
    age: string;
    email: string;
    phone: string;
    
    // Business Information
    company?: string;
    jobTitle?: string;
    industry?: string;
    
    // Address Information
    address: string;
    city: string;
    state: string;
    country: string;
    postalCode: string;
    
    // Location Data
    location?: LocationData;
    
    // Lead Information
    leadSource: string;
    status: string;
    priority: string;
    notes?: string;
    
    // System Fields
    url: string;
    id?: string;
}
