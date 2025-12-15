


export interface ImageDetailsProps {
    id: string;
    name: string;
    idNumber: string;
    dob: string;
    url: string;
}

export interface LeadProps {
    id: string;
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
    latitude: number;
    longitude: number;
    
    // Lead Information
    leadSource: string;
    status: string;
    priority: string;
    notes?: string;
    
    // System Fields
    url: string;
    createdAt: number;
    updatedAt: number;
    
    // Legacy fields for backward compatibility
    place_id?: string;
    vicinity?: string;
    rating?: number;
}

export interface MessageProps {
    id: string;
    text: string;
    sender?: 'user' | 'bot' | 'ai';
    type: 'text' | 'image' | 'file' | 'leads' | 'bot' | 'user' | 'ai';
    metadata?: {
        imageUrl?: string;
        fileName?: string;
        fileSize?: number;
        imageDetails?: ImageDetailsProps;
        leads?: LeadProps[];
        isLoading?: boolean;
        error?: string;
    };
    menu?: any[];
    cardType?: string;
    timestamp?: number;
}

export interface ConversationProps {
    id: string;
    title: string;
    messages: MessageProps[];
    createdAt: number;
    updatedAt: number;
    isActive: boolean;
    leadId?: string;
    leadName?: string;
}

export type initialStateType = {
    onBoardingCompleted: boolean;
    modalVisible: boolean;
    isLoading: boolean;
    isNetworkError: boolean;
    isServerError: boolean;
    imageDetails: ImageDetailsProps[];
    idCounter: number;
};

export type ChatStateType = {
    getAllChatConversation: ConversationProps[];
    conversations: ConversationProps[];
    activeConversationId: string | null;
    isLoading: boolean;
    error: string | null;
    messageIdCounter: number;
    conversationIdCounter: number;
};


export type LeadsStateType = {
    leadsList: LeadProps[];
    isLoading: boolean;
    error: string | null;
};