import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
// import firebase from '@react-native-firebase/app';

import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';

import ToasterWrapper from './src/component/toaster-wrapper';
import { navigationRef } from './src/navigation/navigation-ref';
import RootNavigator from './src/navigation/root-navigation';
import { persistor, store } from './src/store/store';


function App() {
  // Temporarily commenting out Firebase initialization
  // React.useEffect(() => {
  //   const checkFirebaseInit = () => {
  //     try {
  //       // This will throw an error if no default app exists
  //       firebase.app();
  //       console.log('Firebase app already initialized');
  //     } catch (error) {
  //       console.log('Firebase not initialized, error:', error);
  //       // Firebase will be auto-initialized from google-services.json and GoogleService-Info.plist
  //     }
  //   };
    
  //   checkFirebaseInit();
  // }, []);

  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <View style={styles.container}>
          <SafeAreaProvider>
            <View style={styles.container}>
              <NavigationContainer ref={navigationRef}>
                <ToasterWrapper>
                  <RootNavigator />
                </ToasterWrapper>
              </NavigationContainer>
            </View>
          </SafeAreaProvider>
        </View>
      </PersistGate>
    </Provider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default App;
