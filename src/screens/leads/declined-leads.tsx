import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { RootState } from '../../store/store';
import { receiveNotification } from '../../store/feature/notification-slice';
import { LeadProps } from '../../store/typings';
import { Colors } from '../../constants/colors';
import { ROUTE } from '../../navigation/route-nav';
import PageBackground from '../../component/page-baground';

const DeclinedLeadsScreen: React.FC = () => {

  
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const { declinedLeads } = useSelector((state: RootState) => state.notification);

  const handleLeadPress = (lead: LeadProps) => {
    // Navigate to lead details
    (navigation as any).navigate(ROUTE.leadDetails, { lead });
  };

  const handleReconsiderLead = (lead: LeadProps) => {
    // Move the lead back to active notification
    dispatch(receiveNotification(lead));
    (navigation as any).navigate(ROUTE.notification);
  };

  const renderLeadItem = ({ item }: { item: LeadProps }) => (
    <TouchableOpacity
      style={styles.leadItem}
      onPress={() => handleLeadPress(item)}
    >
      <View style={styles.leadHeader}>
        <View style={styles.avatarContainer}>
          <Text style={styles.avatarText}>
            {item.firstName.charAt(0)}{item.lastName.charAt(0)}
          </Text>
        </View>
        <View style={styles.leadInfo}>
          <Text style={styles.leadName}>{item.name}</Text>
          <Text style={styles.leadSource}>Source: {item.leadSource}</Text>
          <Text style={styles.leadLocation}>{item.city}, {item.state}</Text>
        </View>
        <View style={styles.leadActions}>
          <TouchableOpacity
            style={styles.reconsiderButton}
            onPress={() => handleReconsiderLead(item)}
          >
            <Text style={styles.reconsiderText}>Reconsider</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.leadDetails}>
        <Text style={styles.declinedDate}>
          Declined: {new Date(item.updatedAt).toLocaleDateString()}
        </Text>
        <View style={styles.priorityBadge}>
          <Text style={styles.priorityText}>{item.priority}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyTitle}>No Declined Leads</Text>
      <Text style={styles.emptyMessage}>
        Leads that you decline will appear here for future reference.
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <PageBackground
        isHeader={true}
        title={"Declined Leads"}
        onActionBack={() => (navigation as any).goBack()}
      >
        <View style={styles.content}>
          <Text style={styles.subtitle}>
            {declinedLeads.length} declined lead{declinedLeads.length !== 1 ? 's' : ''}
          </Text>

          <FlatList
            data={declinedLeads}
            renderItem={renderLeadItem}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={renderEmptyState}
            contentContainerStyle={declinedLeads.length === 0 ? styles.emptyContainer : undefined}
          />
        </View>
      </PageBackground>
    </View>
  );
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
    paddingTop: 20,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.gray600,
    marginBottom: 20,
    textAlign: 'center',
  },
  leadItem: {
    backgroundColor: Colors.white,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderLeftWidth: 4,
    borderLeftColor: Colors.error,
  },
  leadHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  avatarContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: Colors.gray500,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.white,
  },
  leadInfo: {
    flex: 1,
  },
  leadName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.gray900,
    marginBottom: 2,
  },
  leadSource: {
    fontSize: 12,
    color: Colors.gray600,
    marginBottom: 2,
  },
  leadLocation: {
    fontSize: 12,
    color: Colors.gray600,
  },
  leadActions: {
    alignItems: 'flex-end',
  },
  reconsiderButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  reconsiderText: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: '500',
  },
  leadDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: Colors.gray200,
  },
  declinedDate: {
    fontSize: 12,
    color: Colors.gray600,
    fontStyle: 'italic',
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: Colors.gray500,
  },
  priorityText: {
    fontSize: 10,
    fontWeight: '600',
    color: Colors.white,
    textTransform: 'uppercase',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyState: {
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.gray700,
    marginBottom: 10,
  },
  emptyMessage: {
    fontSize: 16,
    color: Colors.gray600,
    textAlign: 'center',
    lineHeight: 22,
  },
});

export default DeclinedLeadsScreen;
