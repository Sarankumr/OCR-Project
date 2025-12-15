import notifee, { AndroidImportance, TriggerType } from '@notifee/react-native';
import { Platform } from 'react-native';
import { LeadProps } from '../store/typings';
import { navigationRef } from '../navigation/navigation-ref';
import { ROUTE } from '../navigation/route-nav';
import { store } from '../store/store';
import { receiveNotification } from '../store/feature/notification-slice';
import leadsList from '../localization/leads.json';
import { fullScreenNotificationService } from './full-screen-notification';

export class NotificationService {
  private static instance: NotificationService;
  private channelId = 'lead-alerts';

  private constructor() {
    this.initialize();
  }

  public static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  private async initialize() {
    if (Platform.OS === 'android') {
      await notifee.createChannel({
        id: this.channelId,
        name: 'Lead Alerts',
        importance: AndroidImportance.HIGH,
        description: 'Notifications for new lead opportunities',
      });
    }

    // Set up notification event handlers
    notifee.onForegroundEvent(({ type, detail }) => {
      if (type === 1) { // PRESS event
        this.handleNotificationPress(detail);
      }
    });

    notifee.onBackgroundEvent(async ({ type, detail }) => {
      if (type === 1) { // PRESS event
        this.handleNotificationPress(detail);
      }
    });
  }

  private handleNotificationPress(detail: any) {
    if (detail?.notification?.data?.leadData) {
      try {
        const leadData = JSON.parse(detail.notification.data.leadData);
        // Dispatch the lead to the store
        store.dispatch(receiveNotification(leadData));
        // Navigate to notification screen
        (navigationRef as any).navigate(ROUTE.notification);
      } catch (error) {
        console.error('Error parsing lead data from notification:', error);
      }
    }
  }

  public async showLeadNotification(lead: LeadProps) {
    // Dispatch to store first
    store.dispatch(receiveNotification(lead));

    const notificationBody = `New ${lead.priority} priority lead from ${lead.leadSource}\n${lead.city}, ${lead.state}`;

    await notifee.displayNotification({
      title: `New Lead: ${lead.name}`,
      body: notificationBody,
      android: {
        channelId: this.channelId,
        importance: AndroidImportance.HIGH,
        pressAction: {
          id: 'default',
        },
        actions: [
          {
            title: 'Accept',
            pressAction: {
              id: 'accept',
            },
          },
          {
            title: 'Decline',
            pressAction: {
              id: 'decline',
            },
          },
        ],
      },
      ios: {
        categoryId: 'lead-alert',
      },
      data: {
        leadData: JSON.stringify(lead),
        action: 'lead_notification',
      },
    });

    // For testing: also navigate directly to notification screen if app is in foreground
    if (navigationRef.isReady()) {
      (navigationRef as any).navigate(ROUTE.notification);
    }
  }

  public async scheduleTestNotification(delaySeconds: number = 5) {
    const mockLead: LeadProps = {
      id: `lead_${Date.now()}`,
      firstName: 'John',
      lastName: 'Smith',
      name: 'John Smith',
      idNumber: 'ID123456789',
      dob: '1985-03-15',
      age: '38',
      email: 'john.smith@example.com',
      phone: '+1-555-0123',
      company: 'Tech Solutions Inc',
      jobTitle: 'Software Engineer',
      industry: 'Technology',
      address: '123 Main Street',
      city: 'San Francisco',
      state: 'CA',
      country: 'USA',
      postalCode: '94102',
      latitude: 37.7749,
      longitude: -122.4194,
      leadSource: 'Website Contact Form',
      status: 'new',
      priority: 'high',
      notes: 'Interested in our enterprise solution. Mentioned budget of $50k+',
      url: 'https://example.com/leads/john-smith',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    // Schedule the notification
    await notifee.createTriggerNotification(
      {
        title: `New Lead: ${mockLead.name}`,
        body: `New ${mockLead.priority} priority lead from ${mockLead.leadSource}\n${mockLead.city}, ${mockLead.state}`,
        android: {
          channelId: this.channelId,
          importance: AndroidImportance.HIGH,
        },
        data: {
          leadData: JSON.stringify(mockLead),
          action: 'lead_notification',
        },
      },
      {
        type: TriggerType.TIMESTAMP,
        timestamp: Date.now() + delaySeconds * 1000,
      }
    );

    console.log(`Test notification scheduled for ${delaySeconds} seconds from now`);
  }

  public generateMockLead(): LeadProps {
    const mockLeads = leadsList
    const randomLead = mockLeads[Math.floor(Math.random() * mockLeads.length)];
    const timestamp = Date.now();

    return {
      id: `lead_${timestamp}`,
      firstName: randomLead.firstName,
      lastName: randomLead.lastName,
      name: `${randomLead.firstName} ${randomLead.lastName}`,
      idNumber: `ID${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
      dob: `198${Math.floor(Math.random() * 9)}-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`,
      age: String(Math.floor(Math.random() * 20) + 25),
      email: `${randomLead.firstName.toLowerCase()}.${randomLead.lastName.toLowerCase()}@${randomLead.company.toLowerCase().replace(/[^a-z]/g, '')}.com`,
      phone: `+1-555-${String(Math.floor(Math.random() * 9000) + 1000)}`,
      company: randomLead.company,
      jobTitle: randomLead.jobTitle,
      industry: randomLead.industry,
      address: `${Math.floor(Math.random() * 9999) + 1} ${['Main', 'Oak', 'Pine', 'Elm', 'Cedar'][Math.floor(Math.random() * 5)]} Street`,
      city: randomLead.city,
      state: randomLead.state,
      country: 'USA',
      postalCode: String(Math.floor(Math.random() * 90000) + 10000),
      latitude: 37.7749 + (Math.random() - 0.5) * 0.1,
      longitude: -122.4194 + (Math.random() - 0.5) * 0.1,
      leadSource: randomLead.leadSource,
      status: 'new',
      priority: randomLead.priority,
      notes: randomLead.notes,
      url: `https://example.com/leads/${randomLead.firstName.toLowerCase()}-${randomLead.lastName.toLowerCase()}`,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
  }

  public async simulateIncomingLead() {
    const mockLead = this.generateMockLead();
    await this.showLeadNotification(mockLead);
    console.log('Simulated incoming lead notification:', mockLead.name);
  }

  public async simulateFullScreenNotification() {
    const mockLead = this.generateMockLead();
    await fullScreenNotificationService.showFullScreenNotification(mockLead);
    console.log('Simulated full screen notification:', mockLead.name);
  }
}

// Export singleton instance
export const notificationService = NotificationService.getInstance();
