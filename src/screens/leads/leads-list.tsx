import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
    FlatList,
    Image,
    KeyboardAvoidingView,
    Platform,
    RefreshControl,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    Alert,
} from 'react-native';
import ContactListCard from '../../component/contact-list-card';
import PageBackground from '../../component/page-baground';
import { NavigationProp, ParamListBase, useNavigation } from '@react-navigation/native';
import memberData from '../../localization/api-responce.json';
import CustomTextInput from '../../component/custom-input';
import { ROUTE } from '../../navigation/route-nav';
import { Colors, Images } from '../../constants';
import { useDispatch, useSelector } from 'react-redux';
import { selectLeadsList, selectLeadsLoading, selectLeadsCount, deleteLead } from '../../store/feature/leads-slice';
import { LeadProps } from '../../store/typings';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Legacy interface for backward compatibility
interface Lead {
    place_id: string;
    name: string;
    vicinity: string;
    distance_meters: number;
    latitude: number;
    longitude: number;
    rating: number;
    total_ratings: number;
    types: string[];
    opening_hours: {
        open_now: boolean;
        weekday_text: string[];
    };
    price_level: string;
}



const PAGE_SIZE = 10;

export const LeadsListScreen: React.FC = () => {

    const navigation = useNavigation<NavigationProp<ParamListBase>>();
    const dispatch = useDispatch();

    // Redux state
    const reduxLeads = useSelector(selectLeadsList);
    const reduxLeadsCount = useSelector(selectLeadsCount);
    const reduxLeadsLoading = useSelector(selectLeadsLoading);

    // Legacy state
    const [memberList, setMemberList] = useState<Lead[]>([]);
    const [text, setText] = useState('');
    const [refreshing, setRefreshing] = useState(false);
    const [loading, setLoading] = useState(false);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [showReduxLeads, setShowReduxLeads] = useState(true);

    const listRef = useRef<FlatList<any> | null>(null);

    const getMembers = async (): Promise<Lead[]> => {
        const findMemberList = memberData.results as Lead[];
        return findMemberList;
    };

    const fetchMembers = async (pageToFetch = 1, isShowToast: boolean = false) => {
        setLoading(true);
        try {
            const members = await getMembers();
            if (pageToFetch === 1) {
                setMemberList(members);
                isShowToast && globalThis.toast.show({ data: { message: 'Data fetched successfully', type: 'success' } })
            } else {
                setMemberList(prev => {
                    const merged = [...prev, ...members.slice((pageToFetch - 1) * PAGE_SIZE, pageToFetch * PAGE_SIZE)];
                    setHasMore(merged.length < members.length);
                    return merged;
                });
            }
        } catch (err) {
            console.warn('fetchMembers error', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMembers(1);
    }, []);

    const handleDeleteReduxLead = (leadId: string) => {
        dispatch(deleteLead(leadId));
        globalThis.toast?.show({
            data: {
                message: 'Lead deleted successfully!',
                type: 'success'
            }
        });
    };

    // Filter Redux leads
    const filteredReduxLeads = useMemo(() => {
        if (!text.trim()) return reduxLeads;
        const q = text.trim().toLowerCase();
        return reduxLeads.filter(
            lead =>
                (lead.name && lead.name.toLowerCase().includes(q)) ||
                (lead.email && lead.email.toLowerCase().includes(q)) ||
                (lead.company && lead.company.toLowerCase().includes(q)) ||
                (lead.city && lead.city.toLowerCase().includes(q))
        );
    }, [text, reduxLeads]);

    const filteredMembers = useMemo(() => {
        if (!text.trim()) return memberList;
        const q = text.trim().toLowerCase();
        return memberList.filter(
            m =>
                (m.name && m.name.toLowerCase().includes(q)) ||
                (m.vicinity && m.vicinity.toLowerCase().includes(q))
        );
    }, [text, memberList]);

    // Combined data source
    const combinedData = useMemo(() => {
        if (showReduxLeads) {
            // Only show Redux leads when "My Leads" tab is selected
            return filteredReduxLeads.map(lead => ({ ...lead, type: 'redux' }));
        } else {
            // Only show legacy leads when "Sample Data" tab is selected
            const dataToUse = text.trim() ? filteredMembers : filteredMembers.slice(0, page * PAGE_SIZE);
            return dataToUse.map(lead => ({ ...lead, type: 'legacy' }));
        }
    }, [showReduxLeads, filteredReduxLeads, filteredMembers, page, text]);

    useEffect(() => {
        fetchMembers(1);
    }, []);

    useEffect(() => {
        setPage(1);
        setTimeout(() => listRef.current?.scrollToOffset({ offset: 0, animated: true }), 50);
    }, [text]);

    const handleRefresh = async () => {
        setRefreshing(true);
        setPage(1);
        await fetchMembers(1, true);
        setRefreshing(false);
    };

    const handleEndReached = () => {
        if (hasMore && !loading) {
            setPage(prev => prev + 1);
        }
    };

    const renderCardItems = ({ item, index }: { item: any; index: number }) => {
        if (item.type === 'redux') {
            return (
                <TouchableOpacity
                    key={`redux-${item.id}`}
                    onPress={() => {
                        navigation.navigate(ROUTE.leadDetails, { lead: item });
                    }}
                >
                    <ContactListCard lead={item} />
                </TouchableOpacity>
            );
        } else {
            return (
                <TouchableOpacity
                    key={`legacy-${index}`}
                    onPress={() => {
                        console.log('Legacy Lead selected:', item);
                        navigation.navigate(ROUTE.chat, { lead: item });
                    }}
                >
                    <ContactListCard lead={item} />
                </TouchableOpacity>
            );
        }
    };


    const insets = useSafeAreaInsets();

    return (
        <View style={{ flex: 1 }}>
            <PageBackground
                title={`All Leads (${reduxLeadsCount + memberList.length})`}
                isHeader
                rightIcon={'add'}
                isEditIconVisible={true}
                onActionEdit={() => { navigation.navigate(ROUTE.addLeads); }}
                onActionBack={() => { navigation.goBack(); }}
            >
                <View style={styles.container}>
                    {/* Toggle between Redux and Legacy leads */}
                    <View style={styles.toggleContainer}>
                        <TouchableOpacity
                            style={[styles.toggleButton, showReduxLeads && styles.toggleButtonActive]}
                            onPress={() => {
                                setShowReduxLeads(true);
                                setText(''); // Clear search when switching tabs
                            }}
                        >
                            <Text style={[styles.toggleText, showReduxLeads && styles.toggleTextActive]}>
                                My Leads ({reduxLeadsCount})
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.toggleButton, !showReduxLeads && styles.toggleButtonActive]}
                            onPress={() => {
                                setShowReduxLeads(false);
                                setText(''); // Clear search when switching tabs
                            }}
                        >
                            <Text style={[styles.toggleText, !showReduxLeads && styles.toggleTextActive]}>
                                Sample Data ({memberList.length})
                            </Text>
                        </TouchableOpacity>
                    </View>

                    <CustomTextInput
                        placeholder={showReduxLeads ? "Search My Leads..." : "Search Sample Data..."}
                        value={text}
                        onChangeText={(inputText: string) => {
                            setText(inputText);
                        }}
                        rightIcon={!text.length ? Images.search : Images.close}
                        buttonSubmit={() => { setText(''); }}
                    />

                    <FlatList
                        ref={listRef}
                        data={combinedData}
                        keyExtractor={(item, index) => item.id || item.place_id || index.toString()}
                        renderItem={renderCardItems}
                        initialNumToRender={PAGE_SIZE}
                        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={Colors.primary} colors={[Colors.primary]} />}
                        onEndReachedThreshold={0.5}
                        onEndReached={handleEndReached}
                        ListFooterComponent={() =>
                            loading ? <Text style={{ textAlign: 'center', padding: 10 }}>Loading...</Text> : null
                        }
                        ListEmptyComponent={() =>
                            !loading ? (
                                <View style={styles.emptyState}>
                                    <Text style={styles.emptyStateTitle}>
                                        {showReduxLeads ? 'No Leads Created Yet' : 'No Sample Data Found'}
                                    </Text>
                                    <Text style={styles.emptyStateText}>
                                        {showReduxLeads
                                            ? 'Start building your pipeline by adding your first lead!'
                                            : 'Switch to "My Leads" to see your created leads.'}
                                    </Text>
                                    {showReduxLeads && (
                                        <TouchableOpacity
                                            style={styles.addFirstLeadButton}
                                            onPress={() => navigation.navigate(ROUTE.addLeads)}
                                        >
                                            <Text style={styles.addFirstLeadButtonText}>Add Your First Lead</Text>
                                        </TouchableOpacity>
                                    )}
                                </View>
                            ) : null
                        }
                        extraData={text}
                    />
                </View>
            </PageBackground>

            {/* Floating Action Button for Chat */}
            <TouchableOpacity
                style={[styles.mapFab, { bottom: insets.bottom + 20 }]}
                onPress={() => { navigation.navigate(ROUTE.chat); }}
                activeOpacity={0.8}
            >
                <Image source={Images.bot} style={styles.mapFabIcon} />
                {/* <Text style={styles.mapFabText}>Chat</Text> */}
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    toggleContainer: {
        flexDirection: 'row',
        backgroundColor: Colors.gray100 || '#f8f9fa',
        borderRadius: 8,
        padding: 4,
        // marginBottom: 15,
    },
    toggleButton: {
        flex: 1,
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 6,
        alignItems: 'center',
    },
    toggleButtonActive: {
        backgroundColor: Colors.primary || '#007AFF',
    },
    toggleText: {
        fontSize: 14,
        fontWeight: '500',
        color: Colors.gray600 || '#6c757d',
    },
    toggleTextActive: {
        color: Colors.white,
    },
    reduxLeadCard: {
        backgroundColor: Colors.white,
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
        borderWidth: 1,
        borderColor: Colors.gray200 || '#e9ecef',
    },
    leadHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    leadName: {
        fontSize: 16,
        fontWeight: '600',
        color: Colors.black,
        marginBottom: 4,
    },
    leadEmail: {
        fontSize: 12,
        color: Colors.gray600,
        marginBottom: 2,
    },
    leadPhone: {
        fontSize: 12,
        color: Colors.gray600,
        marginBottom: 2,
    },
    leadCompany: {
        fontSize: 12,
        color: Colors.gray600,
        fontWeight: '500',
    },
    leadActions: {
        alignItems: 'flex-end',
        gap: 8,
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
    },
    statusText: {
        color: Colors.white,
        fontSize: 10,
        fontWeight: '600',
    },
    deleteButton: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: '#dc3545',
        alignItems: 'center',
        justifyContent: 'center',
    },
    deleteButtonText: {
        color: Colors.white,
        fontSize: 16,
        fontWeight: 'bold',
    },
    leadLocation: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    leadLocationText: {
        fontSize: 12,
        color: Colors.gray600,
    },
    leadSource: {
        fontSize: 10,
        color: Colors.gray500,
        fontStyle: 'italic',
    },
    emptyState: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 40,
        paddingVertical: 60,
    },
    emptyStateTitle: {
        fontSize: 20,
        fontWeight: '600',
        color: Colors.black,
        marginBottom: 12,
        textAlign: 'center',
    },
    emptyStateText: {
        fontSize: 14,
        color: Colors.gray600,
        textAlign: 'center',
        lineHeight: 20,
        marginBottom: 25,
    },
    addFirstLeadButton: {
        backgroundColor: Colors.primary || '#007AFF',
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 8,
    },
    addFirstLeadButtonText: {
        color: Colors.white,
        fontSize: 14,
        fontWeight: '600',
    },
    mapFab: {
        position: 'absolute',
        bottom: 20,
        right: 20,
        backgroundColor: Colors.primary || '#007AFF',
        borderRadius: 28,
        width: 56,
        height: 56,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.3,
        shadowRadius: 4.65,
    },
    mapFabIcon: {
        width: 20,
        height: 20,
        tintColor: Colors.white,
    },
    mapFabText: {
        color: Colors.white,
        fontSize: 10,
        fontWeight: '600',
        marginTop: 2,
    },
});
