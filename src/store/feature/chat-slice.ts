import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '../store';
import { ChatStateType, ConversationProps, MessageProps } from '../typings';

const initialState: ChatStateType = {
    conversations: [],
    activeConversationId: null,
    isLoading: false,
    error: null,
    messageIdCounter: 1,
    conversationIdCounter: 1,
};

export const chatSlice = createSlice({
    name: 'chat',
    initialState,
    reducers: {
        // Conversation Management
        createConversation: (state, action: PayloadAction<{ 
            title?: string; 
            firstMessage?: MessageProps;
            leadId?: string;
            leadName?: string;
        }>) => {
            const { title, firstMessage, leadId, leadName } = action.payload;
            const newConversation: ConversationProps = {
                id: state.conversationIdCounter.toString(),
                title: title || leadName || `Conversation ${state.conversationIdCounter}`,
                messages: firstMessage ? [firstMessage] : [],
                createdAt: Date.now(),
                updatedAt: Date.now(),
                isActive: true,
                leadId,
                leadName,
            };
            
            // Set all other conversations to inactive
            state.conversations.forEach(conv => conv.isActive = false);
            
            state.conversations.unshift(newConversation);
            state.activeConversationId = newConversation.id;
            state.conversationIdCounter += 1;
            
            if (firstMessage) {
                state.messageIdCounter += 1;
            }
        },

        createOrGetConversationByLead: (state, action: PayloadAction<{ 
            leadId: string; 
            leadName: string; 
        }>) => {
            const { leadId, leadName } = action.payload;
            
            // Look for existing conversation with this lead
            const existingConversation = state.conversations.find(conv => conv.leadId === leadId);
            
            if (existingConversation) {
                // Set existing conversation as active
                state.conversations.forEach(conv => conv.isActive = false);
                existingConversation.isActive = true;
                state.activeConversationId = existingConversation.id;
            } else {
                // Create new conversation for this lead
                const newConversation: ConversationProps = {
                    id: state.conversationIdCounter.toString(),
                    title: `Chat with ${leadName}`,
                    messages: [],
                    createdAt: Date.now(),
                    updatedAt: Date.now(),
                    isActive: true,
                    leadId,
                    leadName,
                };
                
                // Set all other conversations to inactive
                state.conversations.forEach(conv => conv.isActive = false);
                
                state.conversations.unshift(newConversation);
                state.activeConversationId = newConversation.id;
                state.conversationIdCounter += 1;
            }
        },

        setActiveConversation: (state, action: PayloadAction<string>) => {
            const conversationId = action.payload;
            
            // Set all conversations to inactive
            state.conversations.forEach(conv => conv.isActive = false);
            
            // Set the selected conversation as active
            const conversation = state.conversations.find(conv => conv.id === conversationId);
            if (conversation) {
                conversation.isActive = true;
                state.activeConversationId = conversationId;
            }
        },

        updateConversationTitle: (state, action: PayloadAction<{ id: string; title: string }>) => {
            const { id, title } = action.payload;
            const conversation = state.conversations.find(conv => conv.id === id);
            if (conversation) {
                conversation.title = title;
                conversation.updatedAt = Date.now();
            }
        },

        deleteConversation: (state, action: PayloadAction<string>) => {
            const conversationId = action.payload;
            const conversationIndex = state.conversations.findIndex(conv => conv.id === conversationId);
            
            if (conversationIndex !== -1) {
                state.conversations.splice(conversationIndex, 1);
                
                // If deleted conversation was active, set next conversation as active
                if (state.activeConversationId === conversationId) {
                    if (state.conversations.length > 0) {
                        const nextConversation = state.conversations[0];
                        nextConversation.isActive = true;
                        state.activeConversationId = nextConversation.id;
                    } else {
                        state.activeConversationId = null;
                    }
                }
            }
        },

        clearAllConversations: (state) => {
            state.conversations = [];
            state.activeConversationId = null;
        },

        // Message Management
        addMessage: (state, action: PayloadAction<{ conversationId?: string; message: Omit<MessageProps, 'id'> }>) => {
            const { conversationId, message } = action.payload;
            const targetConversationId = conversationId || state.activeConversationId;
            
            if (!targetConversationId) {
                // Create a new conversation if none exists
                const newConversation: ConversationProps = {
                    id: state.conversationIdCounter.toString(),
                    title: `Conversation ${state.conversationIdCounter}`,
                    messages: [],
                    createdAt: Date.now(),
                    updatedAt: Date.now(),
                    isActive: true,
                };
                
                state.conversations.unshift(newConversation);
                state.activeConversationId = newConversation.id;
                state.conversationIdCounter += 1;
            }
            
            const conversation = state.conversations.find(conv => 
                conv.id === (targetConversationId || state.activeConversationId)
            );
            
            if (conversation) {
                const newMessage: MessageProps = {
                    ...message,
                    id: state.messageIdCounter.toString(),
                };
                
                conversation.messages.push(newMessage);
                conversation.updatedAt = Date.now();
                state.messageIdCounter += 1;
                
                // Auto-generate conversation title from first user message
                if (conversation.messages.length === 1 && message.sender === 'user') {
                    conversation.title = message.text.substring(0, 50) + (message.text.length > 50 ? '...' : '');
                }
            }
        },

        updateMessage: (state, action: PayloadAction<{ conversationId: string; messageId: string; text: string }>) => {
            const { conversationId, messageId, text } = action.payload;
            const conversation = state.conversations.find(conv => conv.id === conversationId);
            
            if (conversation) {
                const message = conversation.messages.find(msg => msg.id === messageId);
                if (message) {
                    message.text = text;
                    conversation.updatedAt = Date.now();
                }
            }
        },

        deleteMessage: (state, action: PayloadAction<{ conversationId: string; messageId: string }>) => {
            const { conversationId, messageId } = action.payload;
            const conversation = state.conversations.find(conv => conv.id === conversationId);
            
            if (conversation) {
                const messageIndex = conversation.messages.findIndex(msg => msg.id === messageId);
                if (messageIndex !== -1) {
                    conversation.messages.splice(messageIndex, 1);
                    conversation.updatedAt = Date.now();
                }
            }
        },

        clearConversationMessages: (state, action: PayloadAction<string>) => {
            const conversationId = action.payload;
            const conversation = state.conversations.find(conv => conv.id === conversationId);
            
            if (conversation) {
                conversation.messages = [];
                conversation.updatedAt = Date.now();
            }
        },

        // Typing and Loading States
        setChatLoading: (state, action: PayloadAction<boolean>) => {
            state.isLoading = action.payload;
        },

        setChatError: (state, action: PayloadAction<string | null>) => {
            state.error = action.payload;
        },

        // Bulk operations
        importConversations: (state, action: PayloadAction<ConversationProps[]>) => {
            state.conversations = action.payload;
            if (action.payload.length > 0) {
                const activeConv = action.payload.find(conv => conv.isActive) || action.payload[0];
                state.activeConversationId = activeConv.id;
                
                // Update counters
                const maxConvId = Math.max(...action.payload.map(conv => parseInt(conv.id) || 0));
                const maxMsgId = Math.max(...action.payload.flatMap(conv => 
                    conv.messages.map(msg => parseInt(msg.id) || 0)
                ));
                
                state.conversationIdCounter = maxConvId + 1;
                state.messageIdCounter = maxMsgId + 1;
            }
        },

        // Message status and metadata
        updateMessageMetadata: (state, action: PayloadAction<{
            conversationId: string;
            messageId: string;
            metadata: MessageProps['metadata'];
        }>) => {
            const { conversationId, messageId, metadata } = action.payload;
            const conversation = state.conversations.find(conv => conv.id === conversationId);
            
            if (conversation) {
                const message = conversation.messages.find(msg => msg.id === messageId);
                if (message) {
                    message.metadata = { ...message.metadata, ...metadata };
                }
            }
        },
    }
});

export const {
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
    importConversations,
    updateMessageMetadata,
} = chatSlice.actions;

export const chatReducer = chatSlice.reducer;

// Selectors
export const selectAllConversations = (state: RootState) => state.chat.conversations;
export const selectActiveConversation = (state: RootState) => 
    state.chat.conversations.find(conv => conv.id === state.chat.activeConversationId);
export const selectActiveConversationId = (state: RootState) => state.chat.activeConversationId;
export const selectConversationById = (id: string) => (state: RootState) =>
    state.chat.conversations.find(conv => conv.id === id);
export const selectConversationByLeadId = (leadId: string) => (state: RootState) =>
    state.chat.conversations.find(conv => conv.leadId === leadId);
export const selectConversationsByLead = (state: RootState) =>
    state.chat.conversations.filter(conv => conv.leadId !== undefined);
export const selectGeneralConversations = (state: RootState) =>
    state.chat.conversations.filter(conv => conv.leadId === undefined);
export const selectChatLoading = (state: RootState) => state.chat.isLoading;
export const selectChatError = (state: RootState) => state.chat.error;
export const selectConversationCount = (state: RootState) => state.chat.conversations.length;
export const selectActiveMessages = (state: RootState) => 
    state.chat.conversations.find(conv => conv.id === state.chat.activeConversationId)?.messages || [];
export const selectMessagesByConversationId = (conversationId: string) => (state: RootState) =>
    state.chat.conversations.find(conv => conv.id === conversationId)?.messages || [];
export const selectRecentConversations = (limit: number = 10) => (state: RootState) =>
    state.chat.conversations
        .sort((a, b) => b.updatedAt - a.updatedAt)
        .slice(0, limit);
