import { useDispatch, useSelector } from 'react-redux';
import { useCallback } from 'react';
import { RootState, AppDispatch } from '../store/store';
import {
    createConversation,
    createOrGetConversationByLead,
    setActiveConversation,
    updateConversationTitle,
    deleteConversation,
    clearAllConversations,
    addMessage,
    updateMessage,
    deleteMessage,
    clearConversationMessages,
    setChatLoading,
    setChatError,
    updateMessageMetadata,
    selectAllConversations,
    selectActiveConversation,
    selectActiveConversationId,
    selectConversationById,
    selectConversationByLeadId,
    selectConversationsByLead,
    selectGeneralConversations,
    selectChatLoading,
    selectChatError,
    selectConversationCount,
    selectActiveMessages,
    selectMessagesByConversationId,
    selectRecentConversations,
} from '../store/feature/chat-slice';
import { MessageProps, ConversationProps, LeadProps } from '../store/typings';
import { aiService } from '../api/ai-service';

export const useChatStore = () => {
    const dispatch = useDispatch<AppDispatch>();

    // Selectors
    const conversations = useSelector(selectAllConversations);
    const activeConversation = useSelector(selectActiveConversation);
    const activeConversationId = useSelector(selectActiveConversationId);
    const isLoading = useSelector(selectChatLoading);
    const error = useSelector(selectChatError);
    const conversationCount = useSelector(selectConversationCount);
    const activeMessages = useSelector(selectActiveMessages);

    // Actions with useCallback for stable references
    const createNewConversation = useCallback((title?: string, firstMessage?: MessageProps) => {
        dispatch(createConversation({ title, firstMessage }));
    }, [dispatch]);

    const createOrGetLeadConversation = useCallback((leadId: string, leadName: string) => {
        dispatch(createOrGetConversationByLead({ leadId, leadName }));
    }, [dispatch]);

    const switchToConversation = useCallback((conversationId: string) => {
        dispatch(setActiveConversation(conversationId));
    }, [dispatch]);

    const renameConversation = useCallback((id: string, title: string) => {
        dispatch(updateConversationTitle({ id, title }));
    }, [dispatch]);

    const removeConversation = useCallback((id: string) => {
        dispatch(deleteConversation(id));
    }, [dispatch]);

    const clearAllChats = useCallback(() => {
        dispatch(clearAllConversations());
    }, [dispatch]);

    // Message Management with useCallback
    const sendMessage = useCallback((text: string, type: MessageProps['type'] = 'text', metadata?: MessageProps['metadata']) => {
        const message: Omit<MessageProps, 'id'> = {
            text,
            sender: 'user',
            timestamp: Date.now(),
            type,
            metadata,
        };
        dispatch(addMessage({ message }));
    }, [dispatch]);

    const sendAIMessage = useCallback(async (userMessage: string): Promise<void> => {
        // Add user message
        const userMsg: Omit<MessageProps, 'id'> = {
            text: userMessage,
            sender: 'user',
            timestamp: Date.now(),
            type: 'text',
        };
        dispatch(addMessage({ message: userMsg }));

        // Set loading state
        dispatch(setChatLoading(true));
        dispatch(setChatError(null));

        // Add loading message
        const loadingMsg: Omit<MessageProps, 'id'> = {
            text: 'Thinking...',
            sender: 'ai',
            timestamp: Date.now(),
            type: 'text',
            metadata: { isLoading: true },
        };
        dispatch(addMessage({ message: loadingMsg }));

        try {
            // Get conversation history for context
            const currentConversation = activeConversation;
            const conversationHistory = currentConversation?.messages?.map(msg => ({
                text: msg.text,
                sender: msg.sender,
            })) || [];

            // Send message to AI service
            const response = await aiService.sendMessage(userMessage, conversationHistory);

            if (response.success && response.data) {
                const { message, leads } = response.data;
                
                // Update the loading message with AI response
                const aiMsg: Omit<MessageProps, 'id'> = {
                    text: message,
                    sender: 'ai',
                    timestamp: Date.now(),
                    type: leads && leads.length > 0 ? 'leads' : 'text',
                    metadata: {
                        leads,
                        isLoading: false,
                    },
                };

                // Remove the loading message and add the actual response
                const activeConvId = activeConversationId;
                if (activeConvId) {
                    const conv = conversations.find(c => c.id === activeConvId);
                    if (conv && conv.messages.length > 0) {
                        const lastMsg = conv.messages[conv.messages.length - 1];
                        if (lastMsg.metadata?.isLoading) {
                            dispatch(updateMessage({ 
                                conversationId: activeConvId, 
                                messageId: lastMsg.id, 
                                text: aiMsg.text 
                            }));
                            dispatch(updateMessageMetadata({ 
                                conversationId: activeConvId, 
                                messageId: lastMsg.id, 
                                metadata: aiMsg.metadata 
                            }));
                            } else {
                                dispatch(addMessage({ message: aiMsg }));
                            }
                        }
                    }
                } else {
                    throw new Error(response.error || 'Failed to get AI response');
                }
            } catch (error) {
                const errorMessage = error instanceof Error ? error.message : 'Failed to get AI response';
                dispatch(setChatError(errorMessage));

                // Update loading message with error
                const errorMsg: Omit<MessageProps, 'id'> = {
                    text: `Sorry, I encountered an error: ${errorMessage}`,
                    sender: 'ai',
                    timestamp: Date.now(),
                    type: 'text',
                    metadata: { isLoading: false, error: errorMessage },
                };

                const activeConvId = activeConversationId;
                if (activeConvId) {
                    const conv = conversations.find(c => c.id === activeConvId);
                    if (conv && conv.messages.length > 0) {
                        const lastMsg = conv.messages[conv.messages.length - 1];
                        if (lastMsg.metadata?.isLoading) {
                            dispatch(updateMessage({ 
                                conversationId: activeConvId, 
                                messageId: lastMsg.id, 
                                text: errorMsg.text 
                            }));
                            dispatch(updateMessageMetadata({ 
                                conversationId: activeConvId, 
                                messageId: lastMsg.id, 
                                metadata: errorMsg.metadata 
                            }));
                        }
                    }
                }
            } finally {
                dispatch(setChatLoading(false));
            }
        },

    const addBotMessage = useCallback((text: string, type: MessageProps['type'] = 'text', metadata?: MessageProps['metadata']) => {
        const message: Omit<MessageProps, 'id'> = {
            text,
            sender: 'bot',
            timestamp: Date.now(),
            type,
            metadata,
        };
        dispatch(addMessage({ message }));
    }, [dispatch]);

    const addMessageToConversation = useCallback((conversationId: string, message: Omit<MessageProps, 'id'>) => {
        dispatch(addMessage({ conversationId, message }));
    }, [dispatch]);

    const editMessage = useCallback((conversationId: string, messageId: string, text: string) => {
        dispatch(updateMessage({ conversationId, messageId, text }));
    }, [dispatch]);

    const removeMessage = useCallback((conversationId: string, messageId: string) => {
        dispatch(deleteMessage({ conversationId, messageId }));
    }, [dispatch]);

    const clearMessages = useCallback((conversationId: string) => {
        dispatch(clearConversationMessages(conversationId));
    }, [dispatch]);

    const updateMessageData = useCallback((conversationId: string, messageId: string, metadata: MessageProps['metadata']) => {
        dispatch(updateMessageMetadata({ conversationId, messageId, metadata }));
    }, [dispatch]);

    // UI State Management
    const setLoading = useCallback((loading: boolean) => {
        dispatch(setChatLoading(loading));
    }, [dispatch]);

    const setError = useCallback((error: string | null) => {
        dispatch(setChatError(error));
    }, [dispatch]);
    };

    // Helper functions
    const helpers = {
        getConversation: (id: string): ConversationProps | undefined => {
            return conversations.find(conv => conv.id === id);
        },

        getMessages: (conversationId: string): MessageProps[] => {
            const conversation = conversations.find(conv => conv.id === conversationId);
            return conversation?.messages || [];
        },

        getRecentConversations: (limit: number = 10): ConversationProps[] => {
            return [...conversations]
                .sort((a, b) => b.updatedAt - a.updatedAt)
                .slice(0, limit);
        },

        hasConversations: (): boolean => {
            return conversations.length > 0;
        },

        hasActiveConversation: (): boolean => {
            return activeConversation !== undefined;
        },

        searchConversations: (query: string): ConversationProps[] => {
            if (!query) return conversations;
            
            const lowercaseQuery = query.toLowerCase();
            return conversations.filter(conv => 
                conv.title.toLowerCase().includes(lowercaseQuery) ||
                conv.messages.some(msg => 
                    msg.text.toLowerCase().includes(lowercaseQuery)
                )
            );
        },

        getConversationWithImageDetails: (imageDetailsId: string): ConversationProps | undefined => {
            return conversations.find(conv =>
                conv.messages.some(msg =>
                    msg.metadata?.imageDetails?.id === imageDetailsId
                )
            );
        },

        // Lead-specific helpers
        getConversationByLead: (leadId: string): ConversationProps | undefined => {
            return conversations.find(conv => conv.leadId === leadId);
        },

        getLeadConversations: (): ConversationProps[] => {
            return conversations.filter(conv => conv.leadId !== undefined);
        },

        hasConversationWithLead: (leadId: string): boolean => {
            return conversations.some(conv => conv.leadId === leadId);
        },

        createLeadConversationIfNeeded: (leadId: string, leadName: string): void => {
            if (!helpers.hasConversationWithLead(leadId)) {
                actions.createOrGetLeadConversation(leadId, leadName);
            }
        },
    };

    return {
        // State
        conversations,
        activeConversation,
        activeConversationId,
        isLoading,
        error,
        conversationCount,
        activeMessages,
        
        // Actions
        ...actions,
        
        // Helpers
        ...helpers,
    };
};

// Additional custom hooks for specific use cases
export const useActiveConversation = () => {
    const activeConversation = useSelector(selectActiveConversation);
    const activeMessages = useSelector(selectActiveMessages);
    
    return {
        conversation: activeConversation,
        messages: activeMessages,
        hasConversation: !!activeConversation,
        messageCount: activeMessages.length,
        isLeadConversation: !!activeConversation?.leadId,
        leadName: activeConversation?.leadName,
        leadId: activeConversation?.leadId,
    };
};

export const useConversationMessages = (conversationId: string) => {
    const messages = useSelector(selectMessagesByConversationId(conversationId));
    const conversation = useSelector(selectConversationById(conversationId));
    
    return {
        messages,
        conversation,
        messageCount: messages.length,
        lastMessage: messages[messages.length - 1],
    };
};

export const useLeadConversation = (leadId: string) => {
    const conversation = useSelector(selectConversationByLeadId(leadId));
    const messages = conversation?.messages || [];
    
    return {
        conversation,
        messages,
        hasConversation: !!conversation,
        messageCount: messages.length,
        lastMessage: messages[messages.length - 1],
    };
};

export const useRecentConversations = (limit: number = 10) => {
    return useSelector(selectRecentConversations(limit));
};
