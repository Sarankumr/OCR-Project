import Geolocation from 'react-native-geolocation-service';
import { LocationData } from '../screens/leads/typings';

// Interface for coordinate position
export interface Position {
  latitude: number;
  longitude: number;
}

// Error types for location operations
export type LocationError = 'PERMISSION_DENIED' | 'POSITION_UNAVAILABLE' | 'TIMEOUT' | 'UNKNOWN';

// Get current location with promise-based approach
export const getCurrentLocation = (): Promise<Position> => {
  return new Promise((resolve, reject) => {
    Geolocation.getCurrentPosition(
      position => {
        const { latitude, longitude } = position.coords;
        resolve({ latitude, longitude });
      },
      error => {
        console.log('Location error:', error);
        let errorType: LocationError = 'UNKNOWN';
        switch (error.code) {
          case 1:
            errorType = 'PERMISSION_DENIED';
            break;
          case 2:
            errorType = 'POSITION_UNAVAILABLE';
            break;
          case 3:
            errorType = 'TIMEOUT';
            break;
        }
        reject({ type: errorType, message: error.message });
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 10000,
      }
    );
  });
};

// Watch location changes
export const getLocation = (onUpdate: (position: Position) => void) => {
  return Geolocation.watchPosition(
    position => {
      const { latitude, longitude } = position.coords;
      onUpdate({ latitude, longitude });
    },
    error => console.log(error),
    {
      enableHighAccuracy: false,
      distanceFilter: 50,
      interval: 120000, 
      fastestInterval: 60000,
    }
  );
};

// Reverse geocoding function (mock implementation - replace with actual service like Google Maps)
export const reverseGeocode = async (latitude: number, longitude: number): Promise<LocationData> => {
  try {
    // This is a mock implementation. In a real app, you would use:
    // - Google Maps Geocoding API
    // - Apple Maps Geocoding
    // - OpenStreetMap Nominatim
    // - Or any other geocoding service
    
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`
    );
    
    if (!response.ok) {
      throw new Error('Geocoding failed');
    }
    
    const data = await response.json();
    
    return {
      latitude,
      longitude,
      address: data.display_name || '',
      city: data.address?.city || data.address?.town || data.address?.village || '',
      state: data.address?.state || data.address?.province || '',
      country: data.address?.country || '',
      postalCode: data.address?.postcode || '',
    };
  } catch (error) {
    console.error('Reverse geocoding error:', error);
    return {
      latitude,
      longitude,
      address: 'Unable to fetch address',
      city: '',
      state: '',
      country: '',
      postalCode: '',
    };
  }
};

// Format address string
export const formatAddress = (locationData: LocationData): string => {
  const parts = [
    locationData.address,
    locationData.city,
    locationData.state,
    locationData.postalCode,
    locationData.country,
  ].filter(part => part && part.trim() !== '');
  
  return parts.join(', ');
};

// Calculate distance between two points (Haversine formula)
export const calculateDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  const R = 6371; // Radius of the Earth in kilometers
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in kilometers
};

// Validate coordinates
export const isValidCoordinate = (lat: number, lon: number): boolean => {
  return (
    lat >= -90 &&
    lat <= 90 &&
    lon >= -180 &&
    lon <= 180 &&
    !isNaN(lat) &&
    !isNaN(lon)
  );
};
