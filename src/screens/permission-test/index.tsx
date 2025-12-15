import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { requestCameraPermission, requestLocationPermission, requestNotificationPermission } from '../../utils/permissions';

const PermissionTestScreen: React.FC = () => {
  const [cameraStatus, setCameraStatus] = useState<'unknown' | 'granted' | 'denied'>('unknown');
  const [locationStatus, setLocationStatus] = useState<'unknown' | 'granted' | 'denied'>('unknown');
  const [notificationStatus, setNotificationStatus] = useState<'unknown' | 'granted' | 'denied'>('unknown');

  const testCameraPermission = async () => {
    try {
      const result = await requestCameraPermission();
      setCameraStatus(result ? 'granted' : 'denied');
      Alert.alert('Camera Permission', result ? 'Granted' : 'Denied');
    } catch (error) {
      Alert.alert('Error', 'Failed to request camera permission');
    }
  };

  const testLocationPermission = async () => {
    try {
      const result = await requestLocationPermission();
      setLocationStatus(result ? 'granted' : 'denied');
      Alert.alert('Location Permission', result ? 'Granted' : 'Denied');
    } catch (error) {
      Alert.alert('Error', 'Failed to request location permission');
    }
  };

  const testNotificationPermission = async () => {
    try {
      const result = await requestNotificationPermission();
      setNotificationStatus(result ? 'granted' : 'denied');
      Alert.alert('Notification Permission', result ? 'Granted' : 'Denied');
    } catch (error) {
      Alert.alert('Error', 'Failed to request notification permission');
    }
  };

  const getStatusColor = (status: 'unknown' | 'granted' | 'denied') => {
    switch (status) {
      case 'granted': return '#4CAF50';
      case 'denied': return '#F44336';
      default: return '#9E9E9E';
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Permission Test Screen</Text>
      
      <View style={styles.permissionItem}>
        <Text style={styles.permissionText}>Camera Permission</Text>
        <Text style={[styles.status, { color: getStatusColor(cameraStatus) }]}>
          {cameraStatus.toUpperCase()}
        </Text>
        <TouchableOpacity style={styles.button} onPress={testCameraPermission}>
          <Text style={styles.buttonText}>Test Camera</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.permissionItem}>
        <Text style={styles.permissionText}>Location Permission</Text>
        <Text style={[styles.status, { color: getStatusColor(locationStatus) }]}>
          {locationStatus.toUpperCase()}
        </Text>
        <TouchableOpacity style={styles.button} onPress={testLocationPermission}>
          <Text style={styles.buttonText}>Test Location</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.permissionItem}>
        <Text style={styles.permissionText}>Notification Permission</Text>
        <Text style={[styles.status, { color: getStatusColor(notificationStatus) }]}>
          {notificationStatus.toUpperCase()}
        </Text>
        <TouchableOpacity style={styles.button} onPress={testNotificationPermission}>
          <Text style={styles.buttonText}>Test Notifications</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30,
    marginTop: 50,
  },
  permissionItem: {
    marginBottom: 30,
    padding: 20,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
  },
  permissionText: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  status: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  button: {
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default PermissionTestScreen;
