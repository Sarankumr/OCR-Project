import { DeviceEventEmitter } from 'react-native';
import { LeadProps } from '../store/typings';
import { FullScreenNotificationData } from './full-screen-notification';

export interface NativeCallPopupState {
  visible: boolean;
  notificationData: FullScreenNotificationData | null;
}

export class NativeCallPopupService {
  private static instance: NativeCallPopupService;
  private currentState: NativeCallPopupState = {
    visible: false,
    notificationData: null,
  };

  private constructor() {
    this.initialize();
  }

  public static getInstance(): NativeCallPopupService {
    if (!NativeCallPopupService.instance) {
      NativeCallPopupService.instance = new NativeCallPopupService();
    }
    return NativeCallPopupService.instance;
  }

  private initialize() {
    // Listen for full screen requests
    DeviceEventEmitter.addListener('ShowFullScreenNotification', (data) => {
      console.log('Received full screen notification request:', data);
      // You can handle transition to full screen here
      this.hidePopup();
    });
  }

  public showCallPopup(lead: LeadProps): void {
    const notificationData: FullScreenNotificationData = {
      id: `call_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: lead.name,
      priority: lead.priority,
      leadSource: lead.leadSource,
      city: lead.city,
      state: lead.state,
      phoneNumber: lead.phone,
      avatar: lead.url || '',
    };

    this.currentState = {
      visible: true,
      notificationData,
    };

    // Emit event to show the popup
    DeviceEventEmitter.emit('NativeCallPopup:Show', {
      ...this.currentState,
    });

    console.log('Native call popup shown for:', lead.name);
  }

  public hidePopup(): void {
    this.currentState = {
      visible: false,
      notificationData: null,
    };

    DeviceEventEmitter.emit('NativeCallPopup:Hide');
    console.log('Native call popup hidden');
  }

  public handleAccept(): void {
    console.log('Call accepted via native popup');
    this.hidePopup();
    
    // Emit accept event
    DeviceEventEmitter.emit('NativeCallPopup:Accept', {
      notificationData: this.currentState.notificationData,
    });
  }

  public handleDecline(): void {
    console.log('Call declined via native popup');
    this.hidePopup();
    
    // Emit decline event
    DeviceEventEmitter.emit('NativeCallPopup:Decline', {
      notificationData: this.currentState.notificationData,
    });
  }

  public handleDismiss(): void {
    console.log('Call popup dismissed');
    this.hidePopup();
    
    // Emit dismiss event
    DeviceEventEmitter.emit('NativeCallPopup:Dismiss', {
      notificationData: this.currentState.notificationData,
    });
  }

  public getCurrentState(): NativeCallPopupState {
    return { ...this.currentState };
  }
}

export const nativeCallPopupService = NativeCallPopupService.getInstance();
