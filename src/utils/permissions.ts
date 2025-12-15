import { PermissionsAndroid, Platform, Alert, Linking } from "react-native";
import { PERMISSIONS, request, check, RESULTS, requestMultiple } from 'react-native-permissions';
import SendIntentAndroid from 'react-native-send-intent';

// Import battery optimization library with any type to avoid TypeScript errors
const BatteryOptimizationCheck = require('react-native-battery-optimization-check');

/**
 * Battery optimization utilities for Android devices
 * Handles checking and requesting battery optimization exemptions
 */
export class BatteryOptimizationManager {
  /**
   * Check if battery optimization is enabled for the app
   * Android only - iOS handles this automatically
   */
  static async isBatteryOptimizationIgnored(): Promise<boolean> {
    if (Platform.OS !== 'android') {
      return true; // iOS doesn't have user-controllable battery optimization
    }
    
    try {
      // Use the battery optimization library to check status
      const isEnabled = await BatteryOptimizationCheck.isBatteryOptimizationEnabled();
      // isBatteryOptimizationEnabled returns true if optimization is ON
      // We want to return true if optimization is OFF (ignored)
      return !isEnabled;
    } catch (error) {
      console.warn('Error checking battery optimization status:', error);
      return false;
    }
  }

  /**
   * Request battery optimization exemption
   * Shows system dialog to whitelist the app
   */
  static async requestBatteryOptimizationExemption(): Promise<boolean> {
    if (Platform.OS !== 'android') {
      return true;
    }

    try {
      // Show custom alert explaining why exemption is needed
      return new Promise((resolve) => {
        Alert.alert(
          'Battery Optimization',
          'To ensure the app works properly in the background for location tracking and notifications, please disable battery optimization for this app.',
          [
            {
              text: 'Cancel',
              style: 'cancel',
              onPress: () => resolve(false),
            },
            {
              text: 'Open Settings',
              onPress: async () => {
                try {
                  // Use the library's native method to open battery optimization settings
                  BatteryOptimizationCheck.openBatteryModal();
                  resolve(true);
                } catch (error) {
                  console.warn('Could not open battery settings with library:', error);
                  // Fallback to manual intents using SendIntentAndroid
                  try {
                    // Try to open ignore battery optimizations settings
                    SendIntentAndroid.showIgnoreBatteryOptimizationsSettings();
                    resolve(true);
                  } catch (intentError) {
                    console.warn('Could not open battery optimization settings:', intentError);
                    // Final fallback to app info settings
                    try {
                      // Open app settings page
                      await Linking.openURL('app-settings:');
                      resolve(true);
                    } catch (appSettingsError) {
                      console.warn('Could not open app settings:', appSettingsError);
                      // Last resort - open general settings
                      try {
                        await Linking.openSettings();
                        resolve(true);
                      } catch (generalError) {
                        console.warn('Could not open any settings:', generalError);
                        resolve(false);
                      }
                    }
                  }
                }
              },
            },
          ]
        );
      });
    } catch (error) {
      console.warn('Error requesting battery optimization exemption:', error);
      return false;
    }
  }

  /**
   * Show manufacturer-specific battery optimization instructions
   */
  static showManufacturerInstructions(): void {
    const instructions = this.getManufacturerInstructions();
    
    Alert.alert(
      'Battery Optimization Guide',
      instructions,
      [
        { text: 'Got it', style: 'default' },
        {
          text: 'Open App Settings',
          onPress: async () => {
            try {
              // Try opening app settings with SendIntentAndroid
              SendIntentAndroid.showIgnoreBatteryOptimizationsSettings();
            } catch (error) {
              console.warn('Could not open battery settings:', error);
              // Fallback to general settings
              try {
                await Linking.openSettings();
              } catch (fallbackError) {
                console.warn('Could not open any settings:', fallbackError);
              }
            }
          },
        },
      ]
    );
  }

  /**
   * Get device-specific instructions for disabling battery optimization
   */
  private static getManufacturerInstructions(): string {
    // You can use react-native-device-info to get manufacturer
    // For now, providing generic instructions
    return 'To ensure the app works properly:\n\n' +
           '1. Go to Settings → Battery\n' +
           '2. Find "Battery optimization" or "App optimization"\n' +
           '3. Find this app in the list\n' +
           '4. Select "Don\'t optimize" or "No restrictions"\n\n' +
           'Different manufacturers may have slightly different paths.';
  }
}

export const requestCameraPermission = async () => {
    try {
        if (Platform.OS === 'android') {
            const granted = await PermissionsAndroid.request(
                PermissionsAndroid.PERMISSIONS.CAMERA,
                {
                    title: 'Camera Permission',
                    message: 'This app needs camera access to capture ID images.',
                    buttonPositive: 'OK',
                }
            );
            return granted === PermissionsAndroid.RESULTS.GRANTED;
        } else {
            // iOS
            const permission = PERMISSIONS.IOS.CAMERA;
            const status = await check(permission);
            
            if (status === RESULTS.GRANTED) {
                return true;
            }
            
            if (status === RESULTS.DENIED) {
                const result = await request(permission);
                return result === RESULTS.GRANTED;
            }
            
            if (status === RESULTS.BLOCKED) {
                Alert.alert(
                    'Camera Permission Required',
                    'Camera access is blocked. Please enable it in Settings to capture images.',
                    [
                        { text: 'Cancel', style: 'cancel' },
                        { text: 'Open Settings', onPress: () => Linking.openSettings() }
                    ]
                );
                return false;
            }
            
            return false;
        }
    } catch (err) {
        console.warn('Camera permission request error', err);
        return false;
    }
};




export const requestNotificationPermission = async () => {
  try {
    if (Platform.OS === 'android') {
      if (Platform.Version < 33) {
        // Android 12 and below → permission granted by default
        return true;
      }

      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
        {
          title: 'Notification Permission',
          message:
            'This app needs notification permission to show incoming lead alerts.',
          buttonPositive: 'Allow',
          buttonNegative: 'Deny',
        }
      );

      const result = granted === PermissionsAndroid.RESULTS.GRANTED;
      
      // If notifications granted, suggest battery optimization exemption
      if (result) {
        setTimeout(() => {
          BatteryOptimizationManager.requestBatteryOptimizationExemption();
        }, 2000);
      }

      return result;
    } else {
      // iOS - notifications are handled automatically by the system
      // when you try to send notifications
      return true;
    }
  } catch (error) {
    console.warn('Notification permission error', error);
    return false;
  }
};


export const requestLocationPermission = async () => {
  try {
    if (Platform.OS === 'android') {
      const fineGranted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        {
          title: 'Location Permission',
          message:
            'Location access is required to show nearby leads and incoming requests.',
          buttonPositive: 'Allow',
          buttonNegative: 'Deny',
        }
      );

      let locationGranted = false;
      if (fineGranted === PermissionsAndroid.RESULTS.GRANTED) {
        locationGranted = true;
      } else {
        const coarseGranted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION
        );
        locationGranted = coarseGranted === PermissionsAndroid.RESULTS.GRANTED;
      }

      // If location granted, check background location (Android 10+)
      if (locationGranted && Platform.Version >= 29) {
        const backgroundGranted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_BACKGROUND_LOCATION,
          {
            title: 'Background Location Permission',
            message:
              'Allow location access in the background to receive leads even when the app is closed.',
            buttonPositive: 'Allow',
            buttonNegative: 'Deny',
          }
        );

        // If background location granted, strongly suggest battery optimization exemption
        if (backgroundGranted === PermissionsAndroid.RESULTS.GRANTED) {
          setTimeout(() => {
            Alert.alert(
              'Optimize App Performance',
              'To ensure you receive leads in the background, please disable battery optimization for this app.',
              [
                { text: 'Later', style: 'cancel' },
                {
                  text: 'Optimize Now',
                  onPress: () => BatteryOptimizationManager.requestBatteryOptimizationExemption(),
                },
              ]
            );
          }, 3000);
        }
      }

      return locationGranted;
    } else {
      // iOS
      const permission = PERMISSIONS.IOS.LOCATION_WHEN_IN_USE;
      const status = await check(permission);
      
      if (status === RESULTS.GRANTED) {
        return true;
      }
      
      if (status === RESULTS.DENIED) {
        const result = await request(permission);
        return result === RESULTS.GRANTED;
      }
      
      if (status === RESULTS.BLOCKED) {
        Alert.alert(
          'Location Permission Required',
          'Location access is blocked. Please enable it in Settings to show nearby leads.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Open Settings', onPress: () => Linking.openSettings() }
          ]
        );
        return false;
      }
      
      return false;
    }
  } catch (error) {
    console.warn('Location permission error', error);
    return false;
  }
};

/**
 * Request all permissions with battery optimization considerations
 */
export const requestAllPermissions = async () => {
  try {
    const results = await Promise.all([
      requestCameraPermission(),
      requestLocationPermission(),
      requestNotificationPermission(),
    ]);

    const allGranted = results.every(result => result);

    // If all permissions granted on Android, show battery optimization info
    if (allGranted && Platform.OS === 'android') {
      setTimeout(async () => {
        const isOptimized = await BatteryOptimizationManager.isBatteryOptimizationIgnored();
        if (!isOptimized) {
          BatteryOptimizationManager.showManufacturerInstructions();
        }
      }, 5000);
    }

    return {
      camera: results[0],
      location: results[1],
      notification: results[2],
      allGranted,
    };
  } catch (error) {
    console.warn('Error requesting permissions:', error);
    return {
      camera: false,
      location: false,
      notification: false,
      allGranted: false,
    };
  }
};