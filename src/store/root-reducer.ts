import { combineReducers } from "@reduxjs/toolkit";
import { authReducer } from "./feature/auth-slice";
import { chatReducer } from "./feature/chat-slice";
import { chatConversationReducer } from "./feature/chat-conversaction";
import { notificationReducer } from "./feature/notification-slice";
import { leadsReducer } from "./feature/leads-slice";
import locationReducer from "./feature/location-slice";

export const rootReducer = combineReducers({
  // api: apiSlice.reducer,
  userAuth: authReducer,
  chat: chatReducer,
  chatConversation: chatConversationReducer,
  notification: notificationReducer,
  leads: leadsReducer,
  location: locationReducer,
});

export type AppstateType = ReturnType<typeof rootReducer>;
