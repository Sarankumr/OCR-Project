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

    // Conversation Management Actions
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

    // Message Management Actions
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

    // Helper functions
    const getConversation = useCallback((id: string): ConversationProps | undefined => {
        return conversations.find(conv => conv.id === id);
    }, [conversations]);

    const getMessages = useCallback((conversationId: string): MessageProps[] => {
        const conversation = conversations.find(conv => conv.id === conversationId);
        return conversation?.messages || [];
    }, [conversations]);

    const getRecentConversations = useCallback((limit: number = 10): ConversationProps[] => {
        return [...conversations]
            .sort((a, b) => b.updatedAt - a.updatedAt)
            .slice(0, limit);
    }, [conversations]);

    const hasConversations = useCallback((): boolean => {
        return conversations.length > 0;
    }, [conversations]);

    const hasActiveConversation = useCallback((): boolean => {
        return activeConversation !== undefined;
    }, [activeConversation]);

    const searchConversations = useCallback((query: string): ConversationProps[] => {
        if (!query) return conversations;
        
        const lowercaseQuery = query.toLowerCase();
        return conversations.filter(conv => 
            conv.title.toLowerCase().includes(lowercaseQuery) ||
            conv.messages.some(msg => 
                msg.text.toLowerCase().includes(lowercaseQuery)
            )
        );
    }, [conversations]);

    const getConversationWithImageDetails = useCallback((imageDetailsId: string): ConversationProps | undefined => {
        return conversations.find(conv =>
            conv.messages.some(msg =>
                msg.metadata?.imageDetails?.id === imageDetailsId
            )
        );
    }, [conversations]);

    // Lead-specific helpers
    const getConversationByLead = useCallback((leadId: string): ConversationProps | undefined => {
        return conversations.find(conv => conv.leadId === leadId);
    }, [conversations]);

    const getLeadConversations = useCallback((): ConversationProps[] => {
        return conversations.filter(conv => conv.leadId !== undefined);
    }, [conversations]);

    const hasConversationWithLead = useCallback((leadId: string): boolean => {
        return conversations.some(conv => conv.leadId === leadId);
    }, [conversations]);

    const createLeadConversationIfNeeded = useCallback((leadId: string, leadName: string): void => {
        if (!hasConversationWithLead(leadId)) {
            createOrGetLeadConversation(leadId, leadName);
        }
    }, [hasConversationWithLead, createOrGetLeadConversation]);

    return {
        // State
        conversations,
        activeConversation,
        activeConversationId,
        isLoading,
        error,
        conversationCount,
        activeMessages,
        
        // Conversation Actions
        createNewConversation,
        createOrGetLeadConversation,
        switchToConversation,
        renameConversation,
        removeConversation,
        clearAllChats,
        
        // Message Actions
        sendMessage,
        addBotMessage,
        addMessageToConversation,
        editMessage,
        removeMessage,
        clearMessages,
        updateMessageData,
        
        // UI State Actions
        setLoading,
        setError,
        
        // Helpers
        getConversation,
        getMessages,
        getRecentConversations,
        hasConversations,
        hasActiveConversation,
        searchConversations,
        getConversationWithImageDetails,
        getConversationByLead,
        getLeadConversations,
        hasConversationWithLead,
        createLeadConversationIfNeeded,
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
