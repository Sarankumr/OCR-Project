import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import OnboardingScreen from '../screens/auth/onboading';
import { ROUTE } from './route-nav';
import LoginScreen from '../screens/auth/login';
import CameraScreen from '../screens/camera';
import GalleryDetailScreen from '../screens/gallery';
import { useSelector } from 'react-redux';
import { RootState } from '../store/store';
import EditGalleryDetailScreen from '../screens/gallery/edit-galleryDetails';
import { ChatListScreen } from '../screens/chat/chat-list';
import { ChatScreen } from '../screens/chat';
import { LeadsListScreen } from '../screens/leads/leads-list';
import { AddLeadsScreen } from '../screens/leads/add-leads';
import { EditLeadsScreen } from '../screens/leads/edit-leads';
import NotificationScreen from '../screens/notification/notification';
import LeadDetailsScreen from '../screens/leads/lead-details';
import DeclinedLeadsScreen from '../screens/leads/declined-leads';
import MapScreen from '../screens/map';
import FullScreenNotificationScreen from '../screens/notification/FullScreenNotificationScreen';

const Stack = createNativeStackNavigator();

export default function RootNavigator() {

    const isOnBoardingCompleted = useSelector((state: RootState) => state.userAuth.onBoardingCompleted);
    
    return (
        <Stack.Navigator 
            screenOptions={{ headerShown: true }}
            initialRouteName={isOnBoardingCompleted ? ROUTE.login : ROUTE.onboarding}
        >
            <Stack.Screen name={ROUTE.onboarding} component={OnboardingScreen} options={{ headerShown: false }} />
            <Stack.Screen name={ROUTE.login} component={LoginScreen} options={{ headerShown: false }} />
            <Stack.Screen name={ROUTE.camera} component={CameraScreen} options={{ headerShown: false }} />
            <Stack.Screen name={ROUTE.chat} component={ChatScreen} options={{ headerShown: false }} />
            <Stack.Screen name={ROUTE.galleryDetail} component={GalleryDetailScreen} options={{ headerShown: false }} />
            <Stack.Screen name={ROUTE.editGalleryDetail} component={EditGalleryDetailScreen} options={{ headerShown: false }} />
            <Stack.Screen name={ROUTE.chatList} component={ChatListScreen} options={{ headerShown: false }} />
            <Stack.Screen name={ROUTE.leadsList} component={LeadsListScreen} options={{ headerShown: false }} />
            <Stack.Screen name={ROUTE.addLeads} component={AddLeadsScreen} options={{ headerShown: false }} />
            <Stack.Screen name={ROUTE.editLeads} component={EditLeadsScreen} options={{ headerShown: false }} />
            <Stack.Screen name={ROUTE.notification} component={NotificationScreen} options={{ headerShown: false }} />
            <Stack.Screen name={ROUTE.fullScreenNotification} component={FullScreenNotificationScreen} options={{ headerShown: false, presentation: 'fullScreenModal' }} />
            <Stack.Screen name={ROUTE.leadDetails} component={LeadDetailsScreen} options={{ headerShown: false }} />
            <Stack.Screen name={ROUTE.declinedLeads} component={DeclinedLeadsScreen} options={{ headerShown: false }} />
            <Stack.Screen name={ROUTE.map} component={MapScreen} options={{ title: 'Map View', headerShown: true }} />
            {/* <Stack.Screen name={ROUTE.dashboard} component={DashboardScreen} options={{ headerShown: false }} />
            <Stack.Screen name={ROUTE.login} component={LoginScreen} />
            <Stack.Screen name={ROUTE.signup} component={SignupScreen} /> */}
        </Stack.Navigator>
    );
}