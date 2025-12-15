import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { LeadProps } from '../typings';


interface NotificationState {
    activeLead: LeadProps | null;
    declinedLeads: LeadProps[];
}

const initialState: NotificationState = {
    activeLead: null,
    declinedLeads: [],
};

const notificationSlice = createSlice({
    name: 'notification',
    initialState,
    reducers: {
        receiveNotification(state, action: PayloadAction<LeadProps>) {
            state.activeLead = action.payload;
        },
        acceptLead(state) {
            state.activeLead = null;
        },
        rejectLead(state) {
            if (state.activeLead) {
                state.declinedLeads.push(state.activeLead);
            }
            state.activeLead = null;
        },
    },
});

export const {
    receiveNotification,
    acceptLead,
    rejectLead,
} = notificationSlice.actions;

export const notificationReducer = notificationSlice.reducer;

