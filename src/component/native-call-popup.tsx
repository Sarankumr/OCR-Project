import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  PanResponder,
  Dimensions,
  DeviceEventEmitter,
  Vibration,
  Alert,
} from 'react-native';
import { FullScreenNotificationData } from '../utils/full-screen-notification';

const { width, height } = Dimensions.get('window');

interface NativeCallPopupProps {
  visible: boolean;
  notificationData: FullScreenNotificationData;
  onAccept: () => void;
  onDecline: () => void;
  onDismiss: () => void;
}

const NativeCallPopup: React.FC<NativeCallPopupProps> = ({
  visible,
  notificationData,
  onAccept,
  onDecline,
  onDismiss,
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const slideAnim = useRef(new Animated.Value(-height)).current;
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const autoHideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Pan responder for swipe gestures
  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (evt, gestureState) => {
        return Math.abs(gestureState.dy) > 20;
      },
      onPanResponderMove: (evt, gestureState) => {
        if (gestureState.dy < 0) {
          slideAnim.setValue(gestureState.dy);
        }
      },
      onPanResponderRelease: (evt, gestureState) => {
        if (gestureState.dy < -50) {
          // Swipe up to dismiss
          handleDismiss();
        } else {
          // Snap back
          Animated.spring(slideAnim, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
        }
      },
    })
  ).current;

  useEffect(() => {
    if (visible) {
      setIsVisible(true);
      showPopup();
      startAutoHide();
      
      // Start pulsing animation
      startPulseAnimation();
      
      // Vibrate to get attention
      Vibration.vibrate([200, 100, 200]);
    } else {
      hidePopup();
    }

    return () => {
      if (autoHideTimer.current) {
        clearTimeout(autoHideTimer.current);
      }
    };
  }, [visible]);

  const startPulseAnimation = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  const startAutoHide = () => {
    autoHideTimer.current = setTimeout(() => {
      handleDismiss();
    }, 30000); // Auto hide after 30 seconds
  };

  const showPopup = () => {
    Animated.parallel([
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 100,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 100,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const hidePopup = () => {
    if (autoHideTimer.current) {
      clearTimeout(autoHideTimer.current);
    }
    
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: -height,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setIsVisible(false);
    });
  };

  const handleAccept = () => {
    console.log('Call accepted from native popup');
    hidePopup();
    setTimeout(() => onAccept(), 300);
  };

  const handleDecline = () => {
    console.log('Call declined from native popup');
    hidePopup();
    setTimeout(() => onDecline(), 300);
  };

  const handleDismiss = () => {
    console.log('Call popup dismissed');
    hidePopup();
    setTimeout(() => onDismiss(), 300);
  };

  const handleFullScreen = () => {
    console.log('Opening full screen notification');
    hidePopup();
    // Emit event to show full screen
    DeviceEventEmitter.emit('ShowFullScreenNotification', {
      notificationData,
    });
  };

  if (!isVisible) return null;

  return (
    <View style={styles.overlay} pointerEvents="box-none">
      <Animated.View
        style={[
          styles.popup,
          {
            transform: [
              { translateY: slideAnim },
              { scale: scaleAnim },
            ],
          },
        ]}
        {...panResponder.panHandlers}
      >
        {/* Swipe indicator */}
        <View style={styles.swipeIndicator} />
        
        {/* Priority indicator */}
        <View style={[styles.priorityIndicator, 
          { backgroundColor: notificationData.priority === 'high' ? '#ff4444' : '#ff9500' }
        ]}>
          <Text style={styles.priorityText}>
            {notificationData.priority.toUpperCase()} PRIORITY
          </Text>
        </View>

        {/* Lead info */}
        <View style={styles.content}>
          <Animated.View style={[styles.avatarContainer, { transform: [{ scale: pulseAnim }] }]}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {notificationData.name.charAt(0).toUpperCase()}
              </Text>
            </View>
          </Animated.View>

          <Text style={styles.leadName}>{notificationData.name}</Text>
          <Text style={styles.leadSource}>From: {notificationData.leadSource}</Text>
          <Text style={styles.leadLocation}>
            📍 {notificationData.city}, {notificationData.state}
          </Text>
        </View>

        {/* Action buttons */}
        <View style={styles.buttonsContainer}>
          <TouchableOpacity style={styles.declineButton} onPress={handleDecline}>
            <Text style={styles.declineButtonText}>Decline</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.fullScreenButton} onPress={handleFullScreen}>
            <Text style={styles.fullScreenButtonText}>📱</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.acceptButton} onPress={handleAccept}>
            <Text style={styles.acceptButtonText}>Accept</Text>
          </TouchableOpacity>
        </View>

        {/* Quick actions */}
        <Text style={styles.hintText}>
          Swipe up to dismiss • Tap 📱 for full screen
        </Text>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1000,
    justifyContent: 'flex-start',
    paddingTop: 50,
  },
  popup: {
    backgroundColor: '#1a1a1a',
    marginHorizontal: 20,
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 15,
    borderWidth: 1,
    borderColor: '#333',
  },
  swipeIndicator: {
    width: 40,
    height: 4,
    backgroundColor: '#666',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 15,
  },
  priorityIndicator: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    alignSelf: 'center',
    marginBottom: 15,
  },
  priorityText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  content: {
    alignItems: 'center',
    marginBottom: 20,
  },
  avatarContainer: {
    marginBottom: 12,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#024f71',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#fff',
  },
  avatarText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  leadName: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  leadSource: {
    color: '#ccc',
    fontSize: 14,
    marginBottom: 2,
  },
  leadLocation: {
    color: '#ccc',
    fontSize: 14,
  },
  buttonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  declineButton: {
    backgroundColor: '#666',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    flex: 0.3,
    alignItems: 'center',
  },
  declineButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  fullScreenButton: {
    backgroundColor: '#333',
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#555',
  },
  fullScreenButtonText: {
    fontSize: 20,
  },
  acceptButton: {
    backgroundColor: '#024f71',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    flex: 0.3,
    alignItems: 'center',
  },
  acceptButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  hintText: {
    color: '#888',
    fontSize: 10,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});

export default NativeCallPopup;
