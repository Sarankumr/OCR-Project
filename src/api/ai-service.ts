import { LeadProps } from '../store/typings';

export interface AIResponse {
  success: boolean;
  data?: {
    message: string;
    leads?: LeadProps[];
  };
  error?: string;
}

class AIService {
  private mockLeads: LeadProps[] = [
    { id: '1', place_id: '1', name: 'Tech Solutions Inc', vicinity: '123 Main St', rating: 4.5, latitude: 40.7128, longitude: -74.0060 },
    { id: '2', place_id: '2', name: 'Digital Marketing Pro', vicinity: '456 Oak Ave', rating: 4.2, latitude: 40.7589, longitude: -73.9851 },
    { id: '3', place_id: '3', name: 'Web Development Co', vicinity: '789 Pine St', rating: 4.8, latitude: 40.7505, longitude: -73.9934 },
    { id: '4', place_id: '4', name: 'Creative Agency Plus', vicinity: '321 Elm St', rating: 4.3, latitude: 40.7414, longitude: -74.0055 },
    { id: '5', place_id: '5', name: 'Software Innovations LLC', vicinity: '654 Maple Ave', rating: 4.6, latitude: 40.7580, longitude: -73.9855 },
  ];

  private mockResponses = [
    "I understand you're looking for leads. Let me help you with that.",
    "Based on your query, here are some relevant leads I found.",
    "I've searched our database and found these potential leads for you.",
    "Here are some businesses that might be interested in your services.",
    "I found several companies that match your criteria.",
    "Let me provide you with some leads that could be valuable for your business.",
  ];

  private getRandomResponse(): string {
    return this.mockResponses[Math.floor(Math.random() * this.mockResponses.length)];
  }

  private filterLeadsByQuery(query: string): LeadProps[] {
    if (!query.trim()) {
      return this.mockLeads.slice(0, 3); // Return first 3 leads by default
    }

    const lowercaseQuery = query.toLowerCase();
    const filtered = this.mockLeads.filter(lead =>
      lead.name.toLowerCase().includes(lowercaseQuery) ||
      lead.vicinity.toLowerCase().includes(lowercaseQuery)
    );

    // If no matches found, return some random leads
    if (filtered.length === 0) {
      const shuffled = [...this.mockLeads].sort(() => 0.5 - Math.random());
      return shuffled.slice(0, Math.min(3, this.mockLeads.length));
    }

    return filtered.slice(0, 5); // Return max 5 leads
  }

  /**
   * Send a message to AI and get response with potential leads
   */
  async sendMessage(message: string, conversationHistory?: Array<{text: string, sender: string}>): Promise<AIResponse> {
    try {
      // Simulate API delay
      await new Promise<void>(resolve => setTimeout(() => resolve(), 1000 + Math.random() * 2000));

      // Simulate potential API errors (5% chance)
      if (Math.random() < 0.05) {
        throw new Error('AI service temporarily unavailable');
      }

      const isLeadRequest = this.isLeadRelatedQuery(message);
      
      if (isLeadRequest) {
        const leads = this.filterLeadsByQuery(message);
        return {
          success: true,
          data: {
            message: this.getRandomResponse(),
            leads: leads,
          }
        };
      } else {
        // General conversation response
        const response = await this.generateGeneralResponse(message, conversationHistory);
        return {
          success: true,
          data: {
            message: response,
          }
        };
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get AI response'
      };
    }
  }

  /**
   * Check if the message is requesting leads
   */
  private isLeadRelatedQuery(message: string): boolean {
    const leadKeywords = [
      'lead', 'leads', 'prospect', 'prospects', 'client', 'clients',
      'customer', 'customers', 'business', 'company', 'companies',
      'find', 'search', 'looking for', 'need', 'show me'
    ];

    const lowercaseMessage = message.toLowerCase();
    return leadKeywords.some(keyword => lowercaseMessage.includes(keyword));
  }

  /**
   * Generate a general conversational response
   */
  private async generateGeneralResponse(message: string, history?: Array<{text: string, sender: string}>): Promise<string> {
    const generalResponses = [
      "I'm here to help you with your business needs. Feel free to ask about leads, prospects, or any other questions you might have.",
      "That's an interesting point. How can I assist you further with your business development?",
      "I understand. Is there anything specific you'd like to know about finding new business opportunities?",
      "Great question! I'm here to help you grow your business. What would you like to focus on?",
      "Thanks for sharing that. Would you like me to help you find some potential leads or clients?",
      "I see. Let me know if you need help finding prospects or have any other business-related questions.",
    ];

    // Simple context-aware responses
    const lowercaseMessage = message.toLowerCase();
    
    if (lowercaseMessage.includes('hello') || lowercaseMessage.includes('hi') || lowercaseMessage.includes('hey')) {
      return "Hello! I'm your AI assistant here to help you find leads and grow your business. How can I assist you today?";
    }
    
    if (lowercaseMessage.includes('thank') || lowercaseMessage.includes('thanks')) {
      return "You're welcome! I'm always here to help you with your business needs. Is there anything else you'd like to know?";
    }

    if (lowercaseMessage.includes('help')) {
      return "I'd be happy to help! I can assist you with finding leads, prospects, and potential clients for your business. Just ask me what you're looking for.";
    }

    // Return a random general response
    return generalResponses[Math.floor(Math.random() * generalResponses.length)];
  }

  /**
   * Get leads by specific criteria
   */
  async getLeadsByQuery(query: string): Promise<LeadProps[]> {
    // Simulate API delay
    await new Promise<void>(resolve => setTimeout(() => resolve(), 500));
    return this.filterLeadsByQuery(query);
  }

  /**
   * Check if AI service is available
   */
  async checkHealth(): Promise<boolean> {
    try {
      await new Promise<void>(resolve => setTimeout(() => resolve(), 100));
      return true;
    } catch {
      return false;
    }
  }
}

export const aiService = new AIService();
export default aiService;
