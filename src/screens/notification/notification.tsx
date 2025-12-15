import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  Image,
  Alert,
  SafeAreaView,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { RootState } from '../../store/store';
import { acceptLead, rejectLead } from '../../store/feature/notification-slice';
import Button from '../../component/button';
import { Colors } from '../../constants/colors';
import { ROUTE } from '../../navigation/route-nav';
import { navigationRef } from '../../navigation/navigation-ref';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const NotificationScreen: React.FC = () => {
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const { activeLead } = useSelector((state: RootState) => state.notification);

  useEffect(() => {
    if (!activeLead) {
      // If no active lead, navigate back to dashboard
      navigation.goBack();
    }
  }, [activeLead, navigation]);

  const handleAccept = () => {
    if (activeLead) {
      // dispatch(acceptLead());
      // Navigate to lead details screen
      (navigation as any).navigate(ROUTE.leadDetails, { lead: activeLead });
    }
  };

  const handleReject = () => {
    Alert.alert(
      'Decline Lead',
      'Are you sure you want to decline this lead?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Decline',
          style: 'destructive',
          onPress: () => {
            dispatch(rejectLead());
            navigation.goBack();
          },
        },
      ]
    );
  };

  if (!activeLead) {
    return null;
  }

  const fullAddress = `${activeLead.address}, ${activeLead.city}, ${activeLead.state} ${activeLead.postalCode}`;

  const insets = useSafeAreaInsets();
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />
      
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <Text style={styles.headerTitle}>New Lead Alert</Text>
        <Text style={styles.headerSubtitle}>You have a new lead opportunity</Text>
      </View>

      {/* Lead Info Card */}
      <View style={styles.leadCard}>
        <View style={styles.leadHeader}>
          <View style={styles.avatarContainer}>
            <Text style={styles.avatarText}>
              {activeLead.firstName.charAt(0)}{activeLead.lastName.charAt(0)}
            </Text>
          </View>
          <View style={styles.leadNameContainer}>
            <Text style={styles.leadName}>{activeLead.name}</Text>
            <Text style={styles.leadSource}>Source: {activeLead.leadSource}</Text>
          </View>
          <View style={styles.priorityBadge}>
            <Text style={styles.priorityText}>{activeLead.priority}</Text>
          </View>
        </View>

        {/* Contact Information */}
        <View style={styles.infoSection}>
          <Text style={styles.sectionTitle}>Contact Information</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Phone:</Text>
            <Text style={styles.infoValue}>{activeLead.phone}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Email:</Text>
            <Text style={styles.infoValue}>{activeLead.email}</Text>
          </View>
          {activeLead.company && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Company:</Text>
              <Text style={styles.infoValue}>{activeLead.company}</Text>
            </View>
          )}
        </View>

        {/* Location Information */}
        <View style={styles.infoSection}>
          <Text style={styles.sectionTitle}>Location</Text>
          <Text style={styles.addressText}>{fullAddress}</Text>
        </View>

        {/* Notes */}
        {activeLead.notes && (
          <View style={styles.infoSection}>
            <Text style={styles.sectionTitle}>Notes</Text>
            <Text style={styles.notesText}>{activeLead.notes}</Text>
          </View>
        )}
      </View>

      {/* Action Buttons */}
      <View style={styles.actionContainer}>
        <View style={styles.declineButton}>
          <Button
            title="Decline"
            onPress={handleReject}
            type="outline-destroy"
          />
        </View>
        <View style={styles.acceptButton}>
          <Button
            title="Accept Lead"
            onPress={handleAccept}
            type="success"
          />
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.primary,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 30,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.white,
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: Colors.gray200,
    textAlign: 'center',
  },
  leadCard: {
    flex: 1,
    backgroundColor: Colors.white,
    marginHorizontal: 20,
    marginVertical: 20,
    borderRadius: 16,
    padding: 20,
    shadowColor: Colors.black,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
  },
  leadHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  avatarContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  avatarText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.white,
  },
  leadNameContainer: {
    flex: 1,
  },
  leadName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.gray900,
    marginBottom: 4,
  },
  leadSource: {
    fontSize: 14,
    color: Colors.gray600,
  },
  priorityBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: Colors.warning,
  },
  priorityText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.white,
    textTransform: 'uppercase',
  },
  infoSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.gray900,
    marginBottom: 10,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 14,
    color: Colors.gray600,
    width: 80,
  },
  infoValue: {
    fontSize: 14,
    color: Colors.gray900,
    flex: 1,
  },
  addressText: {
    fontSize: 14,
    color: Colors.gray900,
    lineHeight: 20,
  },
  notesText: {
    fontSize: 14,
    color: Colors.gray700,
    lineHeight: 20,
    fontStyle: 'italic',
  },
  actionContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingBottom: 30,
    gap: 15,
  },
  declineButton: {
    flex: 1,
  },
  acceptButton: {
    flex: 2,
  },
});

export default NotificationScreen;