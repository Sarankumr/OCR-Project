import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Dimensions,
  Platform,
} from 'react-native';
import MapView, { Marker, Callout, PROVIDER_GOOGLE } from 'react-native-maps';
import { useDispatch, useSelector } from 'react-redux';
import { useFocusEffect } from '@react-navigation/native';
import { AppstateType } from '../../store/root-reducer';
import {
  setCurrentLocation,
  setLocationTracking,
  setLocationError,
  setNearestLead,
  setLoadingLocation,
  setLocationPermissionGranted,
  selectCurrentLocation,
  selectIsTracking,
  selectLocationError,
  selectNearestLead,
  selectIsLoadingLocation,
  selectLocationPermissionGranted,
} from '../../store/feature/location-slice';
import LocationService, { findNearestLead } from '../../utils/location-service';
import { requestLocationPermission } from '../../utils/permissions';
import { HARDCODED_LEADS, Lead } from '../../constants/leads-data';
import { Colors } from '../../constants/colors';
import LoaderModal from '../../component/loader-modal';

const { width, height } = Dimensions.get('window');
const ASPECT_RATIO = width / height;
const LATITUDE_DELTA = 0.0922;
const LONGITUDE_DELTA = LATITUDE_DELTA * ASPECT_RATIO;

interface MapScreenProps {}

const MapScreen: React.FC<MapScreenProps> = () => {
  const dispatch = useDispatch();
  const mapRef = useRef<MapView>(null);
  const locationServiceRef = useRef<LocationService | null>(null);
  
  const currentLocation = useSelector((state: AppstateType) => selectCurrentLocation(state));
  const isTracking = useSelector((state: AppstateType) => selectIsTracking(state));
  const locationError = useSelector((state: AppstateType) => selectLocationError(state));
  const nearestLead = useSelector((state: AppstateType) => selectNearestLead(state));
  const isLoadingLocation = useSelector((state: AppstateType) => selectIsLoadingLocation(state));
  const locationPermissionGranted = useSelector((state: AppstateType) => selectLocationPermissionGranted(state));

  const [mapReady, setMapReady] = useState(false);

  // Initialize location service when component mounts
  useEffect(() => {
    locationServiceRef.current = LocationService.getInstance();
    return () => {
      if (locationServiceRef.current) {
        locationServiceRef.current.cleanup();
      }
    };
  }, []);

  // Start location tracking when screen is focused
  useFocusEffect(
    React.useCallback(() => {
      initializeLocation();
      return () => {
        stopLocationTracking();
      };
    }, [])
  );

  const initializeLocation = async () => {
    try {
      dispatch(setLoadingLocation(true));
      
      // Request location permission
      const hasPermission = await requestLocationPermission();
      dispatch(setLocationPermissionGranted(hasPermission));
      
      if (!hasPermission) {
        dispatch(setLocationError('Location permission denied'));
        dispatch(setLoadingLocation(false));
        return;
      }

      // Start location tracking
      if (locationServiceRef.current && !isTracking) {
        locationServiceRef.current.startTracking(
          (position) => {
            dispatch(setCurrentLocation(position));
            dispatch(setLoadingLocation(false));
            
            // Find nearest lead
            const nearest = findNearestLead(position, HARDCODED_LEADS);
            if (nearest) {
              dispatch(setNearestLead(nearest));
            }
            
            // Center map on user location
            if (mapRef.current && mapReady) {
              mapRef.current.animateToRegion({
                latitude: position.latitude,
                longitude: position.longitude,
                latitudeDelta: LATITUDE_DELTA,
                longitudeDelta: LONGITUDE_DELTA,
              }, 1000);
            }
          },
          (error) => {
            console.error('Location tracking error:', error);
            dispatch(setLocationError(`Location error: ${error.message || 'Unknown error'}`));
            dispatch(setLoadingLocation(false));
          }
        );
        
        dispatch(setLocationTracking(true));
      }
    } catch (error) {
      console.error('Failed to initialize location:', error);
      dispatch(setLocationError('Failed to initialize location tracking'));
      dispatch(setLoadingLocation(false));
    }
  };

  const stopLocationTracking = () => {
    if (locationServiceRef.current && isTracking) {
      locationServiceRef.current.stopTracking();
      dispatch(setLocationTracking(false));
    }
  };

  const handleToggleTracking = () => {
    if (isTracking) {
      stopLocationTracking();
    } else {
      initializeLocation();
    }
  };

  const centerOnUser = () => {
    if (currentLocation && mapRef.current && mapReady) {
      mapRef.current.animateToRegion({
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
        latitudeDelta: LATITUDE_DELTA,
        longitudeDelta: LONGITUDE_DELTA,
      }, 1000);
    } else if (!currentLocation) {
      Alert.alert('Location not available', 'Please enable location tracking first.');
    }
  };

  const centerOnNearestLead = () => {
    if (nearestLead.lead && mapRef.current && mapReady) {
      mapRef.current.animateToRegion({
        latitude: nearestLead.lead.latitude,
        longitude: nearestLead.lead.longitude,
        latitudeDelta: LATITUDE_DELTA,
        longitudeDelta: LONGITUDE_DELTA,
      }, 1000);
    } else if (!nearestLead.lead) {
      Alert.alert('No nearest lead', 'Please ensure location tracking is enabled to find the nearest lead.');
    }
  };

  const getMarkerColor = (status: Lead['status']) => {
    switch (status) {
      case 'new':
        return '#4CAF50'; // Green
      case 'contacted':
        return '#FF9800'; // Orange
      case 'qualified':
        return '#2196F3'; // Blue
      case 'closed':
        return '#9C27B0'; // Purple
      case 'declined':
        return '#F44336'; // Red
      default:
        return '#757575'; // Grey
    }
  };

  const handleLeadPress = (lead: Lead) => {
    Alert.alert(
      lead.name,
      `Company: ${lead.company}\nStatus: ${lead.status}\nPhone: ${lead.phone}\nDistance: ${nearestLead.lead?.id === lead.id ? `${nearestLead.distance?.toFixed(2)} km` : 'Calculating...'}`,
      [
        { text: 'Close', style: 'cancel' },
        { text: 'View Details', onPress: () => console.log('Navigate to lead details') },
      ]
    );
  };

  const defaultRegion = {
    latitude: 37.7749, // San Francisco default
    longitude: -122.4194,
    latitudeDelta: LATITUDE_DELTA,
    longitudeDelta: LONGITUDE_DELTA,
  };

  const initialRegion = currentLocation
    ? {
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
        latitudeDelta: LATITUDE_DELTA,
        longitudeDelta: LONGITUDE_DELTA,
      }
    : defaultRegion;

  return (
    <View style={styles.container}>
      <LoaderModal visible={isLoadingLocation} />
      
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
        initialRegion={initialRegion}
        showsUserLocation={true}
        showsMyLocationButton={false}
        showsCompass={true}
        showsScale={true}
        onMapReady={() => setMapReady(true)}
      >
        {/* User location marker */}
        {currentLocation && (
          <Marker
            coordinate={currentLocation}
            title="Your Location"
            description="You are here"
            pinColor="#2196F3"
          />
        )}

        {/* Leads markers */}
        {HARDCODED_LEADS.map((lead) => (
          <Marker
            key={lead.id}
            coordinate={{
              latitude: lead.latitude,
              longitude: lead.longitude,
            }}
            pinColor={getMarkerColor(lead.status)}
            onPress={() => handleLeadPress(lead)}
          >
            <Callout>
              <View style={styles.calloutContainer}>
                <Text style={styles.calloutTitle}>{lead.name}</Text>
                <Text style={styles.calloutSubtitle}>{lead.company}</Text>
                <Text style={[styles.calloutStatus, { color: getMarkerColor(lead.status) }]}>
                  Status: {lead.status.toUpperCase()}
                </Text>
                {nearestLead.lead?.id === lead.id && (
                  <Text style={styles.calloutDistance}>
                    📍 Nearest Lead ({nearestLead.distance?.toFixed(2)} km)
                  </Text>
                )}
              </View>
            </Callout>
          </Marker>
        ))}
      </MapView>

      {/* Control Panel */}
      <View style={styles.controlPanel}>
        {locationError && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{locationError}</Text>
          </View>
        )}
        
        {nearestLead.lead && (
          <View style={styles.nearestLeadContainer}>
            <Text style={styles.nearestLeadTitle}>📍 Nearest Lead</Text>
            <Text style={styles.nearestLeadName}>{nearestLead.lead.name}</Text>
            <Text style={styles.nearestLeadCompany}>{nearestLead.lead.company}</Text>
            <Text style={styles.nearestLeadDistance}>
              {nearestLead.distance?.toFixed(2)} km away
            </Text>
          </View>
        )}

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.button, isTracking ? styles.buttonStop : styles.buttonStart]}
            onPress={handleToggleTracking}
          >
            <Text style={styles.buttonText}>
              {isTracking ? '⏹️ Stop Tracking' : '▶️ Start Tracking'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.button} onPress={centerOnUser}>
            <Text style={styles.buttonText}>📍 Center on Me</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.button} onPress={centerOnNearestLead}>
            <Text style={styles.buttonText}>🎯 Nearest Lead</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Status Indicator */}
      <View style={styles.statusIndicator}>
        <View style={[styles.statusDot, isTracking ? styles.statusActive : styles.statusInactive]} />
        <Text style={styles.statusText}>
          {isTracking ? 'Tracking Active' : 'Tracking Stopped'}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  map: {
    flex: 1,
  },
  controlPanel: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  errorContainer: {
    backgroundColor: '#FFEBEE',
    padding: 8,
    borderRadius: 6,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#F44336',
  },
  errorText: {
    color: '#C62828',
    fontSize: 12,
    fontWeight: '500',
  },
  nearestLeadContainer: {
    backgroundColor: '#E8F5E8',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  nearestLeadTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: 4,
  },
  nearestLeadName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1B5E20',
    marginBottom: 2,
  },
  nearestLeadCompany: {
    fontSize: 14,
    color: '#388E3C',
    marginBottom: 4,
  },
  nearestLeadDistance: {
    fontSize: 12,
    color: '#689F38',
    fontWeight: '500',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  button: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    marginBottom: 8,
    flex: 1,
    marginHorizontal: 2,
    alignItems: 'center',
  },
  buttonStart: {
    backgroundColor: '#4CAF50',
  },
  buttonStop: {
    backgroundColor: '#F44336',
  },
  buttonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  statusIndicator: {
    position: 'absolute',
    top: 50,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
    elevation: 3,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  statusActive: {
    backgroundColor: '#4CAF50',
  },
  statusInactive: {
    backgroundColor: '#F44336',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
  },
  calloutContainer: {
    width: 200,
    padding: 8,
  },
  calloutTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  calloutSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  calloutStatus: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  calloutDistance: {
    fontSize: 12,
    color: '#4CAF50',
    fontWeight: 'bold',
  },
});

export default MapScreen;
