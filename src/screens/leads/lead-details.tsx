import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Platform,
  Alert,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { LeadProps } from '../../store/typings';
import { Colors } from '../../constants/colors';
import Button from '../../component/button';
import PageBackground from '../../component/page-baground';

interface LeadDetailsRouteParams {
  lead: LeadProps;
}


const Section: React.FC<{ title: string; children: React.ReactNode }> = ({
  title,
  children,
}) => (
  <View style={styles.section}>
    <Text style={styles.sectionTitle}>{title}</Text>
    <View style={styles.infoCard}>{children}</View>
  </View>
);

const InfoRow = ({ label, value }: { label: string; value?: any }) => (
  <View style={styles.infoRow}>
    <Text style={styles.infoLabel}>{label}:</Text>
    <Text style={styles.infoValue}>{value ?? '-'}</Text>
  </View>
);

const InfoLink = ({ label, value, onPress, }: {
  label: string; value?: string; onPress: () => void;
}) => (
  <TouchableOpacity style={styles.infoRow} onPress={onPress}>
    <Text style={styles.infoLabel}>{label}:</Text>
    <Text style={[styles.infoValue, styles.linkText]}>{value}</Text>
  </TouchableOpacity>
);


const LeadDetailsScreen: React.FC = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { lead } = route.params as LeadDetailsRouteParams;

  const handleCall = () => {
    Linking.openURL(`tel:${lead.phone}`);
  };

  const handleEmail = () => {
    Linking.openURL(`mailto:${lead.email}`);
  };

  const handleDirections = async () => {
    const lat = lead.latitude;
    const lng = lead.longitude;

    const url =
      Platform.OS === 'ios'
        ? `http://maps.apple.com/?q=${lat},${lng}`
        : `geo:0,0?q=${lat},${lng}`;

    try {
      const supported = await Linking.canOpenURL(url);

      if (!supported) {
        Alert.alert('Error', 'No map application found');
        return;
      }

      await Linking.openURL(url);
    } catch (error) {
      console.error('Map open error:', error);
      Alert.alert('Error', 'Unable to open maps');
    }
  };




  const fullAddress = `${lead.address}, ${lead.city}, ${lead.state} ${lead.postalCode}`;

  return (
    <View style={styles.container}>

      <PageBackground
        isHeader={true}
        title={"Lead Details"}
        onActionBack={() => navigation.goBack()}
      >
        <View style={{ flex: 1, marginTop: 20 }}>
          <ScrollView
            style={styles.content}
            showsVerticalScrollIndicator={false}
          >
            {/* Lead Profile */}
            <View style={styles.profileCard}>
              <View style={styles.avatarContainer}>
                <Text style={styles.avatarText}>
                  {lead.firstName.charAt(0)}{lead.lastName.charAt(0)}
                </Text>
              </View>
              <View style={styles.profileInfo}>
                <Text style={styles.leadName}>{lead.name}</Text>
                <Text style={styles.leadId}>ID: {lead.id}</Text>
                <View style={styles.statusContainer}>
                  <View style={[styles.statusBadge, getStatusColor(lead.status)]}>
                    <Text style={styles.statusText}>{lead.status}</Text>
                  </View>
                  <View style={[styles.priorityBadge, getPriorityColor(lead.priority)]}>
                    <Text style={styles.priorityText}>{lead.priority}</Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Contact Information */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Contact Information</Text>
              <View style={styles.infoCard}>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Name:</Text>
                  <Text style={styles.infoValue}>{lead.name}</Text>
                </View>
                <TouchableOpacity style={styles.infoRow} onPress={handleCall}>
                  <Text style={styles.infoLabel}>Phone:</Text>
                  <Text style={[styles.infoValue, styles.linkText]}>{lead.phone}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.infoRow} onPress={handleEmail}>
                  <Text style={styles.infoLabel}>Email:</Text>
                  <Text style={[styles.infoValue, styles.linkText]}>{lead.email}</Text>
                </TouchableOpacity>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Age:</Text>
                  <Text style={styles.infoValue}>{lead.age}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Date of Birth:</Text>
                  <Text style={styles.infoValue}>{lead.dob}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>ID Number:</Text>
                  <Text style={styles.infoValue}>{lead.idNumber}</Text>
                </View>
              </View>
            </View>

            {/* Business Information */}
            {(lead.company || lead.jobTitle || lead.industry) && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Business Information</Text>
                <View style={styles.infoCard}>
                  {lead.company && (
                    <View style={styles.infoRow}>
                      <Text style={styles.infoLabel}>Company:</Text>
                      <Text style={styles.infoValue}>{lead.company}</Text>
                    </View>
                  )}
                  {lead.jobTitle && (
                    <View style={styles.infoRow}>
                      <Text style={styles.infoLabel}>Job Title:</Text>
                      <Text style={styles.infoValue}>{lead.jobTitle}</Text>
                    </View>
                  )}
                  {lead.industry && (
                    <View style={styles.infoRow}>
                      <Text style={styles.infoLabel}>Industry:</Text>
                      <Text style={styles.infoValue}>{lead.industry}</Text>
                    </View>
                  )}
                </View>
              </View>
            )}

            {/* Location Information */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Location</Text>
              <View style={styles.infoCard}>
                <TouchableOpacity style={styles.addressContainer} onPress={handleDirections}>
                  <Text style={styles.addressText}>{fullAddress}</Text>
                  <Text style={styles.directionsText}>Tap for directions →</Text>
                </TouchableOpacity>
                <View style={styles.coordinatesContainer}>
                  <Text style={styles.coordinateText}>
                    Lat: {lead.latitude.toFixed(6)}, Lng: {lead.longitude.toFixed(6)}
                  </Text>
                </View>
              </View>
            </View>

            {/* Lead Information */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Lead Information</Text>
              <View style={styles.infoCard}>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Source:</Text>
                  <Text style={styles.infoValue}>{lead.leadSource}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Status:</Text>
                  <Text style={styles.infoValue}>{lead.status}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Priority:</Text>
                  <Text style={styles.infoValue}>{lead.priority}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Created:</Text>
                  <Text style={styles.infoValue}>
                    {new Date(lead.createdAt).toLocaleDateString()}
                  </Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Updated:</Text>
                  <Text style={styles.infoValue}>
                    {new Date(lead.updatedAt).toLocaleDateString()}
                  </Text>
                </View>
              </View>
            </View>

            {/* Notes */}
            {lead.notes && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Notes</Text>
                <View style={styles.infoCard}>
                  <Text style={styles.notesText}>{lead.notes}</Text>
                </View>
              </View>
            )}

            {/* Action Buttons */}
            <View style={styles.actionSection}>
              <View style={styles.actionRow}>
                <View style={styles.actionButton}>
                  <Button title="Call" onPress={handleCall} type="success" />
                </View>
                <View style={styles.actionButton}>
                  <Button title="Email" onPress={handleEmail} type="primary" />
                </View>
              </View>
              <View style={styles.fullWidthButton}>
                <Button title="Get Directions" onPress={handleDirections} type="outline" />
              </View>
            </View>
          </ScrollView>
        </View>
      </PageBackground>
    </View>
  );
};

const getStatusColor = (status: string) => {
  switch (status.toLowerCase()) {
    case 'new':
      return { backgroundColor: Colors.success };
    case 'contacted':
      return { backgroundColor: Colors.warning };
    case 'qualified':
      return { backgroundColor: Colors.primary };
    case 'lost':
      return { backgroundColor: Colors.error };
    default:
      return { backgroundColor: Colors.gray500 };
  }
};

const getPriorityColor = (priority: string) => {
  switch (priority.toLowerCase()) {
    case 'high':
      return { backgroundColor: Colors.error };
    case 'medium':
      return { backgroundColor: Colors.warning };
    case 'low':
      return { backgroundColor: Colors.success };
    default:
      return { backgroundColor: Colors.gray500 };
  }
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.gray100,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.gray200,
  },
  backButton: {
    padding: 5,
  },
  backButtonText: {
    fontSize: 16,
    color: Colors.primary,
    fontWeight: '500',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.gray900,
    flex: 1,
    textAlign: 'center',
  },
  headerSpacer: {
    width: 50,
  },
  content: {
    flex: 1,
  },
  profileCard: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 20,
  },
  avatarText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.white,
  },
  profileInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  leadName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: Colors.gray900,
    marginBottom: 4,
  },
  leadId: {
    fontSize: 14,
    color: Colors.gray600,
    marginBottom: 12,
  },
  statusContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.white,
    textTransform: 'capitalize',
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  priorityText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.white,
    textTransform: 'capitalize',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.gray900,
    marginBottom: 10,
  },
  infoCard: {
    backgroundColor: Colors.white,
    padding: 16,
    borderRadius: 12,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 12,
    alignItems: 'flex-start',
  },
  infoLabel: {
    fontSize: 14,
    color: Colors.gray600,
    width: 100,
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 14,
    color: Colors.gray900,
    flex: 1,
  },
  linkText: {
    color: Colors.primary,
    textDecorationLine: 'underline',
  },
  addressContainer: {
    marginBottom: 8,
  },
  addressText: {
    fontSize: 14,
    color: Colors.gray900,
    lineHeight: 20,
    marginBottom: 4,
  },
  directionsText: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: '500',
  },
  coordinatesContainer: {
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: Colors.gray200,
  },
  coordinateText: {
    fontSize: 12,
    color: Colors.gray600,
    fontFamily: 'monospace',
  },
  notesText: {
    fontSize: 14,
    color: Colors.gray700,
    lineHeight: 20,
    fontStyle: 'italic',
  },
  actionSection: {
    marginTop: 10,
    marginBottom: 40,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 15,
  },
  actionButton: {
    flex: 1,
  },
  fullWidthButton: {
    width: '100%',
  },
});

export default LeadDetailsScreen;
