import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '../store';
import { ImageDetailsProps, initialStateType } from '../typings';




const initialState: initialStateType = {
    onBoardingCompleted: false,
    modalVisible: false,
    isLoading: false,
    isNetworkError: false,
    isServerError: false,
    imageDetails: [],
    idCounter: 1,
};

export const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        showModal: state => {
            state.modalVisible = true;
        },
        hideModal: state => {
            state.modalVisible = false;
        },
        setLoader: (state, action) => {
            state.isLoading = action.payload;
        },
        setNetworkError: (state, action) => {
            state.isNetworkError = action.payload;
        },
        setServerError: (state, action) => {
            state.isServerError = action.payload;
        },
        setUserImageDetails: (state, action: PayloadAction<ImageDetailsProps[]>) => {
            state.imageDetails = action.payload;
        },
        addImageDetails: (state, action: PayloadAction<ImageDetailsProps>) => {
            state.imageDetails.push(action.payload);
        },
        removeImageDetails: (state, action: PayloadAction<string>) => {
            state.imageDetails = state.imageDetails.filter(item => item.id !== action.payload);
        },
        updateImageDetails: (state, action: PayloadAction<ImageDetailsProps>) => {
            const index = state.imageDetails.findIndex(item => item.id === action.payload.id);
            if (index !== -1) {
                state.imageDetails[index] = action.payload;
            }
        },
        clearImageDetails: (state) => {
            state.imageDetails = [];
        },
        setOnBoardingCompleted: (state, action) => {
            state.onBoardingCompleted = action.payload;
        },
        incrementIdCounter: (state) => {
            state.idCounter += 1;
        },
        setIdCounter: (state, action: PayloadAction<number>) => {
            state.idCounter = action.payload;
        },
    }
});

export const {
    showModal,
    hideModal,
    setLoader,
    setNetworkError,
    setServerError,
    setUserImageDetails,
    addImageDetails,
    removeImageDetails,
    updateImageDetails,
    clearImageDetails,
    setOnBoardingCompleted,
    incrementIdCounter,
    setIdCounter,
} = authSlice.actions;


export const authReducer = authSlice.reducer;

// Selectors
export const selectIdCounter = (state: RootState) => state.userAuth.idCounter;
export const selectNextId = (state: RootState) => state.userAuth.idCounter.toString();
export const selectImageDetails = (state: RootState) => state.userAuth.imageDetails;
export const selectImageDetailsCount = (state: RootState) => state.userAuth.imageDetails.length;
export const selectImageDetailsById = (id: string) => (state: RootState) => 
    state.userAuth.imageDetails.find(item => item.id === id);
