import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Image 
} from 'react-native';
import Toast from 'react-native-toast-notifications';

import { Colors, Images } from '../constants';




const CustomToaster = (props) => {
  const data = props?.message?.data;
  const bcg = data?.type == 'success' ? Colors.success : '#EE404C';
  return (
    <View style={[styles.container, { backgroundColor: bcg }]}>
      <View style={styles.childContainer}>
        <Text style={styles.messageText}>{data?.message}</Text>
        <TouchableOpacity 
          onPress={() => props.onHide()}
          style={styles.closeButton}
        >
          <View style={styles.closeButtonContainer}>
            <Image source={Images.close} style={{ width: 15, height: 15, tintColor: '#000' }} />
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const ToasterWrapper = ({ children }) => {
  const toastProps = {
    placement: 'bottom',
    duration: 3000,
    offset: 50,
    offsetTop: 40,
    swipeEnabled: true,
    renderToast: CustomToaster,
  };

  return (
    <>
      <Toast ref={ref => (globalThis['toast'] = ref)} {...toastProps} />
      {children}
    </>
  );
};

export default ToasterWrapper;

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fffccc',
    borderRadius: 10,
    width: '90%',
    flex: 1,
    padding: 5
  },
  childContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 10,
    gap: 10
  },
  messageText: {
    fontWeight: '500',
    flex: 1,
    color: '#fff',
    fontSize: 13
  },
  closeButton: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonContainer: {
    width: 20,
    height: 20,
    borderRadius: 100,
    backgroundColor: Colors.white,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
