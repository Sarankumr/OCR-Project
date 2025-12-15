import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '../store';
import { MessageProps } from '../typings';

/** Conversation structure */
export interface ConversationProps {
  name: string;              // lead name (can be replaced with leadId later)
  chat: MessageProps[];
}

interface ChatStateType {
  getAllChatConversation: ConversationProps[];
  isLoading: boolean;
}

const initialState: ChatStateType = {
  getAllChatConversation: [],
  isLoading: false,
};

interface UpsertPayload {
  name: string;
  messages: MessageProps[];
}

export const chatConversationSlice = createSlice({
  name: 'chatConversation',
  initialState,
  reducers: {
    /** Create conversation if not exists OR append messages */
    upsertChatConversation: (
      state,
      action: PayloadAction<UpsertPayload>
    ) => {
      const { name, messages } = action.payload;

      const existingConversation = state.getAllChatConversation.find(
        c => c.name === name
      );

      if (existingConversation) {
        existingConversation.chat.push(...messages);
      } else {
        state.getAllChatConversation.push({
          name,
          chat: [...messages],
        });
      }
    },

    setChatLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },

    clearAllChatConversation: (state) => {
      state.getAllChatConversation = [];
    },
  },
});

export const {
  upsertChatConversation,
  setChatLoading,
  clearAllChatConversation,
} = chatConversationSlice.actions;

export const chatConversationReducer = chatConversationSlice.reducer;

export const selectAllChatConversations = (state: RootState) => state.chatConversation.getAllChatConversation;

export const selectChatLoading = (state: RootState) => state.chatConversation.isLoading;

export const selectMessagesByLeadName = (leadName?: string) => (state: RootState) =>
  state.chatConversation.getAllChatConversation.find(
    c => c.name === leadName
  )?.chat || [];
