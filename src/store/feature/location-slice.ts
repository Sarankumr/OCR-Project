import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Position } from '../../utils/location';
import { Lead } from '../../constants/leads-data';

export interface LocationState {
  currentLocation: Position | null;
  isTracking: boolean;
  lastUpdated: string | null;
  error: string | null;
  nearestLead: {
    lead: Lead | null;
    distance: number | null;
  };
  isLoadingLocation: boolean;
  locationPermissionGranted: boolean;
  trackingConfig: {
    updateInterval: number;
    idleInterval: number;
    enableHighAccuracy: boolean;
  };
}

const initialState: LocationState = {
  currentLocation: null,
  isTracking: false,
  lastUpdated: null,
  error: null,
  nearestLead: {
    lead: null,
    distance: null,
  },
  isLoadingLocation: false,
  locationPermissionGranted: false,
  trackingConfig: {
    updateInterval: 2 * 60 * 1000, // 2 minutes
    idleInterval: 5 * 60 * 1000, // 5 minutes
    enableHighAccuracy: true,
  },
};

const locationSlice = createSlice({
  name: 'location',
  initialState,
  reducers: {
    setCurrentLocation: (state, action: PayloadAction<Position>) => {
      state.currentLocation = action.payload;
      state.lastUpdated = new Date().toISOString();
      state.error = null;
    },
    setLocationTracking: (state, action: PayloadAction<boolean>) => {
      state.isTracking = action.payload;
      if (!action.payload) {
        // Clear error when stopping tracking
        state.error = null;
      }
    },
    setLocationError: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
      state.isLoadingLocation = false;
    },
    clearLocationError: (state) => {
      state.error = null;
    },
    setNearestLead: (state, action: PayloadAction<{ lead: Lead; distance: number } | null>) => {
      if (action.payload) {
        state.nearestLead.lead = action.payload.lead;
        state.nearestLead.distance = action.payload.distance;
      } else {
        state.nearestLead.lead = null;
        state.nearestLead.distance = null;
      }
    },
    setLoadingLocation: (state, action: PayloadAction<boolean>) => {
      state.isLoadingLocation = action.payload;
    },
    setLocationPermissionGranted: (state, action: PayloadAction<boolean>) => {
      state.locationPermissionGranted = action.payload;
      if (!action.payload) {
        // Clear location data if permission is denied
        state.currentLocation = null;
        state.isTracking = false;
        state.nearestLead.lead = null;
        state.nearestLead.distance = null;
      }
    },
    updateTrackingConfig: (state, action: PayloadAction<Partial<LocationState['trackingConfig']>>) => {
      state.trackingConfig = {
        ...state.trackingConfig,
        ...action.payload,
      };
    },
    resetLocationState: (state) => {
      state.currentLocation = null;
      state.isTracking = false;
      state.lastUpdated = null;
      state.error = null;
      state.nearestLead.lead = null;
      state.nearestLead.distance = null;
      state.isLoadingLocation = false;
    },
  },
});

export const {
  setCurrentLocation,
  setLocationTracking,
  setLocationError,
  clearLocationError,
  setNearestLead,
  setLoadingLocation,
  setLocationPermissionGranted,
  updateTrackingConfig,
  resetLocationState,
} = locationSlice.actions;

export default locationSlice.reducer;

// Selectors
export const selectCurrentLocation = (state: { location: LocationState }) => state.location.currentLocation;
export const selectIsTracking = (state: { location: LocationState }) => state.location.isTracking;
export const selectLocationError = (state: { location: LocationState }) => state.location.error;
export const selectNearestLead = (state: { location: LocationState }) => state.location.nearestLead;
export const selectIsLoadingLocation = (state: { location: LocationState }) => state.location.isLoadingLocation;
export const selectLocationPermissionGranted = (state: { location: LocationState }) => state.location.locationPermissionGranted;
export const selectTrackingConfig = (state: { location: LocationState }) => state.location.trackingConfig;
export const selectLastUpdated = (state: { location: LocationState }) => state.location.lastUpdated;
