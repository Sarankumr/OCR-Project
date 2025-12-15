import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
  DeviceEventEmitter,
  StatusBar,
  Animated,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { FullScreenNotificationData } from '../../utils/full-screen-notification';

const { width, height } = Dimensions.get('window');

const FullScreenNotificationScreen: React.FC = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { notificationData } = route.params as { notificationData: FullScreenNotificationData };
  
  const [fadeAnim] = useState(new Animated.Value(0));
  const [slideAnim] = useState(new Animated.Value(height));

  useEffect(() => {
    // Animate in
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 100,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();

    // Auto dismiss after 30 seconds
    const timer = setTimeout(() => {
      handleDismiss();
    }, 30000);

    return () => clearTimeout(timer);
  }, []);

  const handleAccept = () => {
    DeviceEventEmitter.emit('FullScreenNotificationAccepted', {
      id: notificationData.id,
    });
    navigation.goBack();
  };

  const handleDecline = () => {
    DeviceEventEmitter.emit('FullScreenNotificationDeclined', {
      id: notificationData.id,
    });
    navigation.goBack();
  };

  const handleDismiss = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: height,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      DeviceEventEmitter.emit('FullScreenNotificationDismissed', {
        id: notificationData.id,
      });
      navigation.goBack();
    });
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="rgba(0,0,0,0.8)" />
      
      {/* Background overlay */}
      <Animated.View 
        style={[
          styles.overlay, 
          { opacity: fadeAnim }
        ]} 
      />
      
      {/* Main notification content */}
      <Animated.View 
        style={[
          styles.notificationCard,
          {
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.pulseContainer}>
            <View style={styles.pulse} />
            <View style={styles.pulse} />
            <View style={styles.pulse} />
          </View>
          <Text style={styles.headerText}>Incoming Lead</Text>
          <TouchableOpacity onPress={handleDismiss} style={styles.dismissButton}>
            <Text style={styles.dismissText}>×</Text>
          </TouchableOpacity>
        </View>

        {/* Avatar */}
        <View style={styles.avatarContainer}>
          {notificationData.avatar ? (
            <Image 
              source={{ uri: notificationData.avatar }} 
              style={styles.avatar}
            />
          ) : (
            <View style={styles.defaultAvatar}>
              <Text style={styles.avatarText}>
                {notificationData.name.charAt(0).toUpperCase()}
              </Text>
            </View>
          )}
        </View>

        {/* Lead Information */}
        <View style={styles.infoContainer}>
          <Text style={styles.leadName}>{notificationData.name}</Text>
          <Text style={styles.priority}>
            {notificationData.priority.toUpperCase()} PRIORITY
          </Text>
          <Text style={styles.source}>
            From: {notificationData.leadSource}
          </Text>
          <Text style={styles.location}>
            📍 {notificationData.city}, {notificationData.state}
          </Text>
          {notificationData.phoneNumber && (
            <Text style={styles.phone}>
              📞 {notificationData.phoneNumber}
            </Text>
          )}
        </View>

        {/* Action Buttons */}
        <View style={styles.buttonsContainer}>
          <TouchableOpacity 
            style={[styles.button, styles.declineButton]} 
            onPress={handleDecline}
          >
            <Text style={styles.declineButtonText}>Decline</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.button, styles.acceptButton]} 
            onPress={handleAccept}
          >
            <Text style={styles.acceptButtonText}>Accept</Text>
          </TouchableOpacity>
        </View>

        {/* Swipe hint */}
        <Text style={styles.swipeHint}>
          Swipe up to dismiss • Auto-dismiss in 30s
        </Text>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
  },
  notificationCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 20,
    padding: 24,
    marginHorizontal: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 20,
    borderWidth: 1,
    borderColor: '#333',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  pulseContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pulse: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ff4444',
    marginRight: 4,
    opacity: 0.8,
  },
  headerText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'center',
  },
  dismissButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dismissText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  avatarContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    borderColor: '#024f71',
  },
  defaultAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#024f71',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#fff',
  },
  avatarText: {
    color: '#fff',
    fontSize: 32,
    fontWeight: 'bold',
  },
  infoContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  leadName: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  priority: {
    color: '#ff4444',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
    paddingHorizontal: 12,
    paddingVertical: 4,
    backgroundColor: 'rgba(255, 68, 68, 0.2)',
    borderRadius: 12,
  },
  source: {
    color: '#ccc',
    fontSize: 16,
    marginBottom: 4,
  },
  location: {
    color: '#ccc',
    fontSize: 16,
    marginBottom: 4,
  },
  phone: {
    color: '#ccc',
    fontSize: 16,
    marginBottom: 4,
  },
  buttonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
    marginBottom: 16,
  },
  button: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  declineButton: {
    backgroundColor: '#666',
    borderWidth: 1,
    borderColor: '#888',
  },
  acceptButton: {
    backgroundColor: '#024f71',
    borderWidth: 1,
    borderColor: '#036794',
  },
  declineButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  acceptButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  swipeHint: {
    color: '#888',
    fontSize: 12,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});

export default FullScreenNotificationScreen;
