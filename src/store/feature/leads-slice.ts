import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '../store';
import { LeadsStateType, LeadProps } from '../typings';

const initialState: LeadsStateType = {
    leadsList: [],
    isLoading: false,
    error: null,
};

export const leadsSlice = createSlice({
    name: 'leads',
    initialState,
    reducers: {
        setLeadsList(state, action: PayloadAction<LeadProps[]>) {
            state.leadsList = action.payload;
        },
        addLead(state, action: PayloadAction<LeadProps>) {
            state.leadsList.push(action.payload);
        },
        updateLead(state, action: PayloadAction<LeadProps>) {
            const index = state.leadsList.findIndex(lead => lead.id === action.payload.id);
            if (index !== -1) {
                state.leadsList[index] = action.payload;
            }
        },
        deleteLead(state, action: PayloadAction<string>) {
            state.leadsList = state.leadsList.filter(lead => lead.id !== action.payload);
        },
        setLeadsLoading(state, action: PayloadAction<boolean>) {
            state.isLoading = action.payload;
        },
        setLeadsError(state, action: PayloadAction<string | null>) {
            state.error = action.payload;
        },
        clearLeadsError(state) {
            state.error = null;
        },
    }
});

export const {
    setLeadsList,
    addLead,
    updateLead,
    deleteLead,
    setLeadsLoading,
    setLeadsError,
    clearLeadsError
} = leadsSlice.actions;

export const leadsReducer = leadsSlice.reducer;

// Selectors
export const selectLeadsList = (state: RootState) => state.leads.leadsList;
export const selectLeadsLoading = (state: RootState) => state.leads.isLoading;
export const selectLeadsError = (state: RootState) => state.leads.error;
export const selectLeadById = (state: RootState, leadId: string) =>  state.leads.leadsList.find(lead => lead.id === leadId);
export const selectLeadsCount = (state: RootState) => state.leads.leadsList.length;
