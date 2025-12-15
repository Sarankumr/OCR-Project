import { Platform, DeviceEventEmitter, Alert } from 'react-native';
import { LeadProps } from '../store/typings';
import { navigationRef } from '../navigation/navigation-ref';
import { ROUTE } from '../navigation/route-nav';
import { store } from '../store/store';
import { receiveNotification } from '../store/feature/notification-slice';

export interface FullScreenNotificationData {
  id: string;
  name: string;
  priority: string;
  leadSource: string;
  city: string;
  state: string;
  phoneNumber?: string;
  avatar?: string;
}

export class FullScreenNotificationService {
  private static instance: FullScreenNotificationService;
  private currentNotificationId: string | null = null;
  private idCounter: number = 0;

  private constructor() {
    this.initialize();
  }

  public static getInstance(): FullScreenNotificationService {
    if (!FullScreenNotificationService.instance) {
      FullScreenNotificationService.instance = new FullScreenNotificationService();
    }
    return FullScreenNotificationService.instance;
  }

  private generateUniqueId(): string {
    this.idCounter++;
    return `lead_${Date.now()}_${this.idCounter}`;
  }

  private initialize() {
    // Set up iOS custom listeners
    this.setupIOSListeners();
  }

  private setupIOSListeners() {
    // For custom implementation on both platforms
    DeviceEventEmitter.addListener('FullScreenNotificationAccepted', (data) => {
      console.log('Notification accepted:', data);
      this.handleAccept(data.id);
    });

    DeviceEventEmitter.addListener('FullScreenNotificationDeclined', (data) => {
      console.log('Notification declined:', data);
      this.handleDecline(data.id);
    });

    DeviceEventEmitter.addListener('FullScreenNotificationDismissed', (data) => {
      console.log('Notification dismissed:', data);
      this.handleDismiss(data.id);
    });
  }

  public async showFullScreenNotification(lead: LeadProps) {
    const notificationId = this.generateUniqueId();
    this.currentNotificationId = notificationId;

    console.log('Showing full screen notification for lead:', lead.name, 'with ID:', notificationId);

    // Dispatch to store
    store.dispatch(receiveNotification(lead));

    const notificationData: FullScreenNotificationData = {
      id: notificationId,
      name: lead.name,
      priority: lead.priority,
      leadSource: lead.leadSource,
      city: lead.city,
      state: lead.state,
      phoneNumber: lead.phone,
      avatar: lead.url || '',
    };

    // Use custom full screen notification for both platforms
    await this.showCustomFullScreenNotification(notificationData);
  }

  private async showCustomFullScreenNotification(data: FullScreenNotificationData) {
    try {
      // Navigate to custom full screen notification screen
      (navigationRef as any).navigate(ROUTE.fullScreenNotification, {
        notificationData: data,
      });
    } catch (error) {
      console.error('Error showing custom full screen notification:', error);
      // Fallback to alert if navigation fails
      Alert.alert(
        `New ${data.priority} Priority Lead`,
        `${data.name} from ${data.leadSource}\n${data.city}, ${data.state}`,
        [
          {
            text: 'Decline',
            style: 'destructive',
            onPress: () => this.handleDecline(data.id),
          },
          {
            text: 'Accept',
            style: 'default',
            onPress: () => this.handleAccept(data.id),
          },
        ],
        { cancelable: false }
      );
    }
  }

  private handleAccept(notificationId: string) {
    console.log('Lead accepted:', notificationId);
    this.currentNotificationId = null;
    
    // Navigate to notification/lead details
    setTimeout(() => {
      try {
        (navigationRef as any).navigate(ROUTE.notification);
      } catch (error) {
        console.error('Navigation error after accept:', error);
      }
    }, 500);
  }

  private handleDecline(notificationId: string) {
    console.log('Lead declined:', notificationId);
    this.currentNotificationId = null;
    
    // You can add logic to handle declined leads here
    Alert.alert('Lead Declined', 'The lead has been declined.', [{ text: 'OK' }]);
  }

  private handleDismiss(notificationId: string) {
    console.log('Notification dismissed:', notificationId);
    this.currentNotificationId = null;
  }

  public dismissCurrentNotification() {
    if (this.currentNotificationId) {
      DeviceEventEmitter.emit('FullScreenNotificationDismissed', {
        id: this.currentNotificationId,
      });
    }
  }
}

export const fullScreenNotificationService = FullScreenNotificationService.getInstance();
