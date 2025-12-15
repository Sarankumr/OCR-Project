import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import BatteryOptimizationGuide from './battery-optimization';
import { 
  BatteryOptimizationManager, 
  requestAllPermissions 
} from '../utils/permissions';

const PermissionSetupScreen: React.FC = () => {
  const [showBatteryGuide, setShowBatteryGuide] = useState(false);
  const [permissions, setPermissions] = useState({
    camera: false,
    location: false,
    notification: false,
    allGranted: false,
  });
  const [batteryOptimized, setBatteryOptimized] = useState<boolean | null>(null);

  useEffect(() => {
    checkBatteryOptimization();
  }, []);

  const checkBatteryOptimization = async () => {
    if (Platform.OS === 'android') {
      try {
        const isOptimized = await BatteryOptimizationManager.isBatteryOptimizationIgnored();
        setBatteryOptimized(isOptimized);
      } catch (error) {
        console.warn('Error checking battery optimization:', error);
      }
    } else {
      setBatteryOptimized(true); // iOS doesn't need manual battery optimization
    }
  };

  const handleRequestPermissions = async () => {
    try {
      const result = await requestAllPermissions();
      setPermissions(result);
      
      // If all permissions granted but battery not optimized, show guide
      if (result.allGranted && Platform.OS === 'android' && !batteryOptimized) {
        setTimeout(() => {
          setShowBatteryGuide(true);
        }, 1000);
      }
    } catch (error) {
      console.warn('Error requesting permissions:', error);
    }
  };

  const handleShowBatteryGuide = () => {
    setShowBatteryGuide(true);
  };

  const handleCloseBatteryGuide = () => {
    setShowBatteryGuide(false);
    checkBatteryOptimization(); // Recheck status after closing
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>App Setup</Text>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Permissions</Text>
        <View style={styles.permissionRow}>
          <Text style={styles.permissionLabel}>Camera:</Text>
          <Text style={[styles.permissionStatus, permissions.camera ? styles.granted : styles.denied]}>
            {permissions.camera ? 'Granted' : 'Denied'}
          </Text>
        </View>
        <View style={styles.permissionRow}>
          <Text style={styles.permissionLabel}>Location:</Text>
          <Text style={[styles.permissionStatus, permissions.location ? styles.granted : styles.denied]}>
            {permissions.location ? 'Granted' : 'Denied'}
          </Text>
        </View>
        <View style={styles.permissionRow}>
          <Text style={styles.permissionLabel}>Notifications:</Text>
          <Text style={[styles.permissionStatus, permissions.notification ? styles.granted : styles.denied]}>
            {permissions.notification ? 'Granted' : 'Denied'}
          </Text>
        </View>
      </View>

      {Platform.OS === 'android' && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Battery Optimization</Text>
          <View style={styles.permissionRow}>
            <Text style={styles.permissionLabel}>Status:</Text>
            <Text style={[
              styles.permissionStatus, 
              batteryOptimized ? styles.granted : styles.denied
            ]}>
              {batteryOptimized === null 
                ? 'Checking...'
                : batteryOptimized 
                  ? 'Optimized' 
                  : 'Not Optimized'
              }
            </Text>
          </View>
        </View>
      )}

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, styles.primaryButton]}
          onPress={handleRequestPermissions}
        >
          <Text style={styles.primaryButtonText}>Request Permissions</Text>
        </TouchableOpacity>

        {Platform.OS === 'android' && (
          <TouchableOpacity
            style={[styles.button, styles.secondaryButton]}
            onPress={handleShowBatteryGuide}
          >
            <Text style={styles.secondaryButtonText}>Battery Optimization Guide</Text>
          </TouchableOpacity>
        )}
      </View>

      <BatteryOptimizationGuide
        visible={showBatteryGuide}
        onClose={handleCloseBatteryGuide}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 30,
    textAlign: 'center',
  },
  section: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  permissionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  permissionLabel: {
    fontSize: 16,
    color: '#666',
  },
  permissionStatus: {
    fontSize: 16,
    fontWeight: '600',
  },
  granted: {
    color: '#4CAF50',
  },
  denied: {
    color: '#F44336',
  },
  buttonContainer: {
    gap: 12,
  },
  button: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
  },
  primaryButton: {
    backgroundColor: '#007AFF',
  },
  primaryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#007AFF',
  },
  secondaryButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default PermissionSetupScreen;
