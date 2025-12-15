


export const findMessage = async (query: string): Promise<{
    text: string
    cardType?: string;
    timestamp?: number;
    menu?: { id: string; title: string; action: string, place_id?: string, matchScore?: number, business_type?: string, industry?: string, [key: string]: any }[];
}> => {
    // Simulate API delay
    await new Promise<void>(resolve => setTimeout(resolve, 1000));
    const lowerQuery = query.toLowerCase();

    if (["hi", "hello", "hai", "hey"].some(greet => lowerQuery.includes(greet))) {
        return {
            timestamp: Date.now(),
            text: "Hello! Welcome to LeadBot � I'm here to help you find the best leads for your business! What can I help you with today?",
            menu: [
                { id: '1', title: 'Show Top Leads', action: 'get_top_leads' },
                { id: '2', title: 'Find Leads Near Me', action: 'get_nearby_leads' },
                { id: '3', title: 'Search Specific Leads', action: 'search_leads' },
                { id: '4', title: 'Help & Support', action: 'get_help' },
            ]
        };
    }

    if (lowerQuery.includes('help')) {
        return {
            timestamp: Date.now(),
            text: "I'm here to help you find and manage leads! Here's what I can do:",
            menu: [
                { id: '1', title: 'How to Search Leads', action: 'help_search_leads' },
                { id: '2', title: 'Find Leads by Location', action: 'help_location_leads' },
                { id: '3', title: 'Understanding Match Scores', action: 'help_match_scores' },
                { id: '4', title: 'Contact Support', action: 'contact_support' },
                { id: '5', title: 'Lead Management Tips', action: 'help_lead_management' },
                { id: '6', title: 'Improve Lead Quality', action: 'help_lead_quality' },
            ]
        };
    }

    if (lowerQuery.includes('thanks') || lowerQuery.includes('thank you')) {
        return { text: "You're welcome! 😊 I hope these leads help grow your business! Feel free to ask if you need more assistance." };
    }

    if (lowerQuery.includes('best leads') || lowerQuery.includes('recommend leads') || lowerQuery.includes('suggest leads') || lowerQuery.includes('top')) {
        return {
            timestamp: Date.now(),
            text: "🏆 Here are our top-performing leads with the highest match scores:",
            cardType: 'leads',
            menu: [
                {
                    id: '1', place_id: 'top_1', name: 'AI Innovation Labs', vicinity: '100 Technology Plaza, San Francisco', 
                    rating: 4.9, matchScore: 98, latitude: 37.7749, longitude: -122.4194, title: "View Details",
                    action: "view_lead_details", business_type: 'Artificial Intelligence', industry: 'Machine Learning'
                },
                {
                    id: '2', place_id: 'top_2', name: 'Quantum Computing Corp', vicinity: '200 Quantum Drive, Mountain View', 
                    rating: 4.8, matchScore: 94, latitude: 37.3861, longitude: -122.0839, title: "View Details",
                    action: "view_lead_details", business_type: 'Technology', industry: 'Quantum Computing'
                },
                {
                    id: '3', place_id: 'top_3', name: 'BioTech Solutions Inc', vicinity: '300 Life Sciences Blvd, South San Francisco', 
                    rating: 4.7, matchScore: 91, latitude: 37.6547, longitude: -122.4077, title: "View Details",
                    action: "view_lead_details", business_type: 'Biotechnology', industry: 'Life Sciences'
                },
            ]
        };
    }

    if (lowerQuery.includes('near me') || lowerQuery.includes('nearby') || lowerQuery.includes('find')) {
        return {
            timestamp: Date.now(),
            text: "📍 Here are the top leads near your location:",
            cardType: 'leads',
            menu: [
                {
                    id: '1', place_id: 'lead_1', name: 'TechStart Solutions', vicinity: '123 Innovation Drive, San Francisco', 
                    rating: 4.8, matchScore: 95, latitude: 37.7749, longitude: -122.4194, title: "View Details",
                    action: "view_lead_details", business_type: 'Technology', industry: 'SaaS'
                },
                {
                    id: '2', place_id: 'lead_2', name: 'Green Energy Corp', vicinity: '456 Sustainable Ave, Palo Alto', 
                    rating: 4.2, matchScore: 87, latitude: 37.4419, longitude: -122.1430, title: "View Details",
                    action: "view_lead_details", business_type: 'Energy', industry: 'Renewable Energy'
                },
                {
                    id: '3', place_id: 'lead_3', name: 'Digital Marketing Hub', vicinity: '789 Creative Blvd, Mountain View', 
                    rating: 4.6, matchScore: 92, latitude: 37.3861, longitude: -122.0839, title: "View Details",
                    action: "view_lead_details", business_type: 'Marketing', industry: 'Digital Services'
                },
                {
                    id: '4', place_id: 'lead_4', name: 'HealthTech Innovations', vicinity: '321 Medical Center Dr, Redwood City', 
                    rating: 4.4, matchScore: 78, latitude: 37.4852, longitude: -122.2364, title: "View Details",
                    action: "view_lead_details", business_type: 'Healthcare', industry: 'Medical Technology'
                },
                {
                    id: '5', place_id: 'lead_5', name: 'Finance Forward LLC', vicinity: '654 Banking St, San Mateo', 
                    rating: 4.7, matchScore: 89, latitude: 37.5630, longitude: -122.3255, title: "View Details",
                    action: "view_lead_details", business_type: 'Finance', industry: 'Fintech'
                },
            ]
        };
    }

    if (lowerQuery.includes('lead') || lowerQuery.includes('show') || lowerQuery.includes('search')) {
        return {
            timestamp: Date.now(),
            text: "🔍 Here are some high-quality leads I found for you:",
            cardType: 'leads',
            menu: [
                {
                    id: '1', place_id: 'lead_6', name: 'Startup Accelerator Inc', vicinity: '111 Venture Capital Way, San Jose', 
                    rating: 4.9, matchScore: 96, latitude: 37.3382, longitude: -121.8863, title: "View Details",
                    action: "view_lead_details", business_type: 'Venture Capital', industry: 'Investment'
                },
                {
                    id: '2', place_id: 'lead_7', name: 'CloudSync Technologies', vicinity: '222 Cloud Computing St, Santa Clara', 
                    rating: 4.5, matchScore: 88, latitude: 37.3541, longitude: -121.9552, title: "View Details",
                    action: "view_lead_details", business_type: 'Technology', industry: 'Cloud Services'
                },
                {
                    id: '3', place_id: 'lead_8', name: 'EcoSolutions Ltd', vicinity: '333 Environment Ave, Berkeley', 
                    rating: 4.3, matchScore: 82, latitude: 37.8715, longitude: -122.2730, title: "View Details",
                    action: "view_lead_details", business_type: 'Environmental', industry: 'Sustainability'
                },
            ]
        };
    }

    if (["location", "address", "where"].some(loc => lowerQuery.includes(loc))) {
        return {
            timestamp: Date.now(),
            text: "📍 To show you the most relevant leads in your area, please share your location with us.",
            menu: [
                { id: '1', title: '📍 Share My Location', action: 'request_location' },
                { id: '2', title: '⌨️ Enter Address Manually', action: 'manual_address' },
                { id: '3', title: '� Use Business Address', action: 'use_business_address' },
            ]
        };
    }

    // Handle business and lead-related queries
    if (lowerQuery.includes('business') || lowerQuery.includes('company') || lowerQuery.includes('client') || lowerQuery.includes('prospect')) {
        return {
            timestamp: Date.now(),
            text: "💼 Here are some excellent business prospects for you:",
            cardType: 'leads',
            menu: [
                {
                    id: '1', place_id: 'biz_1', name: 'Enterprise Solutions Group', vicinity: '500 Corporate Center, Sunnyvale', 
                    rating: 4.6, matchScore: 85, latitude: 37.3688, longitude: -122.0363, title: "View Details",
                    action: "view_lead_details", business_type: 'Enterprise Software', industry: 'B2B Solutions'
                },
                {
                    id: '2', place_id: 'biz_2', name: 'Global Trade Partners', vicinity: '600 Commerce Way, Fremont', 
                    rating: 4.4, matchScore: 79, latitude: 37.5485, longitude: -121.9886, title: "View Details",
                    action: "view_lead_details", business_type: 'Import/Export', industry: 'International Trade'
                },
            ]
        };
    }

    // Handle industry-specific queries
    if (lowerQuery.includes('tech') || lowerQuery.includes('technology') || lowerQuery.includes('startup')) {
        return {
            timestamp: Date.now(),
            text: "� Here are some promising technology leads:",
            cardType: 'leads',
            menu: [
                {
                    id: '1', place_id: 'tech_1', name: 'NextGen Robotics', vicinity: '700 Innovation Circle, Cupertino', 
                    rating: 4.8, matchScore: 93, latitude: 37.3230, longitude: -122.0322, title: "View Details",
                    action: "view_lead_details", business_type: 'Robotics', industry: 'Automation'
                },
                {
                    id: '2', place_id: 'tech_2', name: 'CyberSecurity Plus', vicinity: '800 Security Blvd, San Jose', 
                    rating: 4.5, matchScore: 87, latitude: 37.3382, longitude: -121.8863, title: "View Details",
                    action: "view_lead_details", business_type: 'Security', industry: 'Cybersecurity'
                },
            ]
        };
    }

    return { text: "🤔 I couldn't find specific leads for that query. Try asking about 'leads near me', 'top leads', or mention a specific industry like 'tech companies'!" };
}