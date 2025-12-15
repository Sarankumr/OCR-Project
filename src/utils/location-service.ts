import Geolocation from 'react-native-geolocation-service';
import { AppState, AppStateStatus } from 'react-native';
import { Position } from './location';

// Interface for location tracking configuration
export interface LocationConfig {
  updateInterval: number; // milliseconds
  idleInterval: number; // milliseconds when app is in background
  enableHighAccuracy: boolean;
  timeout: number;
  maximumAge: number;
}

// Default configuration for battery optimization
const DEFAULT_CONFIG: LocationConfig = {
  updateInterval: 2 * 60 * 1000, // 2 minutes
  idleInterval: 5 * 60 * 1000, // 5 minutes when app is backgrounded
  enableHighAccuracy: true,
  timeout: 15000,
  maximumAge: 30000,
};

// Battery-aware configuration for different power states
export const BATTERY_OPTIMIZED_CONFIG: LocationConfig = {
  updateInterval: 5 * 60 * 1000, // 5 minutes
  idleInterval: 10 * 60 * 1000, // 10 minutes when backgrounded
  enableHighAccuracy: false, // Use network location to save battery
  timeout: 30000,
  maximumAge: 60000,
};

export class LocationService {
  private static instance: LocationService;
  private watchId: number | null = null;
  private intervalId: ReturnType<typeof setInterval> | null = null;
  private isTracking: boolean = false;
  private config: LocationConfig;
  private appState: AppStateStatus = 'active';
  private onLocationUpdate?: (position: Position) => void;
  private onError?: (error: any) => void;
  private appStateSubscription: any = null;

  private constructor(config: LocationConfig = DEFAULT_CONFIG) {
    this.config = config;
    this.setupAppStateListener();
  }

  public static getInstance(config?: LocationConfig): LocationService {
    if (!LocationService.instance) {
      LocationService.instance = new LocationService(config);
    }
    return LocationService.instance;
  }

  private setupAppStateListener() {
    this.appStateSubscription = AppState.addEventListener('change', this.handleAppStateChange);
  }

  private handleAppStateChange = (nextAppState: AppStateStatus) => {
    console.log('App state changed from', this.appState, 'to', nextAppState);
    
    if (this.appState.match(/inactive|background/) && nextAppState === 'active') {
      // App came to foreground - resume normal tracking
      console.log('App came to foreground - resuming normal location tracking');
      if (this.isTracking) {
        this.adjustTrackingFrequency();
      }
    } else if (this.appState === 'active' && nextAppState.match(/inactive|background/)) {
      // App went to background - reduce tracking frequency
      console.log('App went to background - reducing location tracking frequency');
      if (this.isTracking) {
        this.adjustTrackingFrequency();
      }
    }
    
    this.appState = nextAppState;
  };

  private adjustTrackingFrequency() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }

    const interval = this.appState === 'active' 
      ? this.config.updateInterval 
      : this.config.idleInterval;

    console.log(`Setting location update interval to ${interval / 1000} seconds`);

    this.intervalId = setInterval(() => {
      this.getCurrentLocationOnce();
    }, interval);
  }

  private getCurrentLocationOnce() {
    Geolocation.getCurrentPosition(
      (position) => {
        const locationData: Position = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };
        console.log('Location updated:', locationData);
        this.onLocationUpdate?.(locationData);
      },
      (error) => {
        console.error('Location error:', error);
        this.onError?.(error);
      },
      {
        enableHighAccuracy: this.config.enableHighAccuracy,
        timeout: this.config.timeout,
        maximumAge: this.config.maximumAge,
      }
    );
  }

  public startTracking(
    onLocationUpdate: (position: Position) => void,
    onError?: (error: any) => void
  ): void {
    if (this.isTracking) {
      console.log('Location tracking already started');
      return;
    }

    this.onLocationUpdate = onLocationUpdate;
    this.onError = onError;
    this.isTracking = true;

    console.log('Starting location tracking...');

    // Get initial location immediately
    this.getCurrentLocationOnce();

    // Set up interval-based tracking for battery optimization
    this.adjustTrackingFrequency();
  }

  public stopTracking(): void {
    if (!this.isTracking) {
      return;
    }

    console.log('Stopping location tracking...');

    if (this.watchId !== null) {
      Geolocation.clearWatch(this.watchId);
      this.watchId = null;
    }

    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }

    this.isTracking = false;
    this.onLocationUpdate = undefined;
    this.onError = undefined;
  }

  public updateConfig(newConfig: Partial<LocationConfig>): void {
    this.config = { ...this.config, ...newConfig };
    
    if (this.isTracking) {
      // Restart tracking with new config
      const currentOnUpdate = this.onLocationUpdate;
      const currentOnError = this.onError;
      
      this.stopTracking();
      
      if (currentOnUpdate) {
        this.startTracking(currentOnUpdate, currentOnError);
      }
    }
  }

  public getConfig(): LocationConfig {
    return { ...this.config };
  }

  public isCurrentlyTracking(): boolean {
    return this.isTracking;
  }

  // Get single location without starting tracking
  public async getCurrentLocation(): Promise<Position> {
    return new Promise((resolve, reject) => {
      Geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
        },
        (error) => {
          reject(error);
        },
        {
          enableHighAccuracy: this.config.enableHighAccuracy,
          timeout: this.config.timeout,
          maximumAge: this.config.maximumAge,
        }
      );
    });
  }

  public cleanup(): void {
    this.stopTracking();
    if (this.appStateSubscription) {
      this.appStateSubscription.remove();
      this.appStateSubscription = null;
    }
  }
}

// Utility function to calculate distance between two coordinates
export const calculateDistance = (
  pos1: Position,
  pos2: Position
): number => {
  const R = 6371; // Earth's radius in kilometers
  const dLat = toRadians(pos2.latitude - pos1.latitude);
  const dLon = toRadians(pos2.longitude - pos1.longitude);
  const lat1 = toRadians(pos1.latitude);
  const lat2 = toRadians(pos2.latitude);

  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.sin(dLon/2) * Math.sin(dLon/2) * Math.cos(lat1) * Math.cos(lat2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  
  return R * c;
};

// Find nearest lead from user's current position
export const findNearestLead = (
  userPosition: Position,
  leads: Array<{ id: string; latitude: number; longitude: number; [key: string]: any }>
): { lead: any; distance: number } | null => {
  if (!leads || leads.length === 0) {
    return null;
  }

  let nearestLead = null;
  let minDistance = Infinity;

  for (const lead of leads) {
    const leadPosition: Position = {
      latitude: lead.latitude,
      longitude: lead.longitude,
    };
    
    const distance = calculateDistance(userPosition, leadPosition);
    
    if (distance < minDistance) {
      minDistance = distance;
      nearestLead = lead;
    }
  }

  return nearestLead ? { lead: nearestLead, distance: minDistance } : null;
};

const toRadians = (degrees: number): number => {
  return degrees * (Math.PI / 180);
};

export default LocationService;
