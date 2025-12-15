/**
 * @format
 */
import 'react-native-gesture-handler';
import { enableScreens } from 'react-native-screens';
import messaging from '@react-native-firebase/messaging';
import { showFullScreenLead } from './src/utils/notification-service';
enableScreens(); 


import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';

messaging().onMessage(async (remoteMessage) => {
  if (remoteMessage.data?.type === 'new_lead') {
    const lead = {
      id: remoteMessage.messageId,
      name: remoteMessage.data.name,
      location: remoteMessage.data.location,
    };
    const action = await showFullScreenLead(lead);
    console.log('User action on lead notification:', action);
    // Optionally send action back to server
  }
});

messaging().setBackgroundMessageHandler(async (remoteMessage) => {
    console.log('Message handled in the background!', remoteMessage);
  // Handle background (use Notifee actions for Accept/Reject)
});

AppRegistry.registerComponent(appName, () => App);
