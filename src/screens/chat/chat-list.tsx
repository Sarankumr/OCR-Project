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
} from 'react-native';
import ContactListCard from '../../component/contact-list-card';
import PageBackground from '../../component/page-baground';
import { NavigationProp, ParamListBase, useNavigation } from '@react-navigation/native';
import memberData from '../../localization/api-responce.json';
import CustomTextInput from '../../component/custom-input';
import { ROUTE } from '../../navigation/route-nav';
import { Colors, Images } from '../../constants';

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

export const ChatListScreen: React.FC = () => {

    const navigation = useNavigation<NavigationProp<ParamListBase>>();

    const [memberList, setMemberList] = useState<Lead[]>([]);
    const [text, setText] = useState('');
    const [refreshing, setRefreshing] = useState(false);
    const [loading, setLoading] = useState(false);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);

    const listRef = useRef<FlatList<Lead> | null>(null);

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
                isShowToast && globalThis.toast.show({data: { message: 'Data fetched successfully', type: 'success'}})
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

    const filteredMembers = useMemo(() => {
        if (!text.trim()) return [];
        const q = text.trim().toLowerCase();
        return memberList.filter(
            m =>
                (m.name && m.name.toLowerCase().includes(q)) ||
                (m.vicinity && m.vicinity.toLowerCase().includes(q))
        );
    }, [text, memberList]);

    const pagedData = useMemo(() => {
        const source = text.trim() ? filteredMembers : memberList;
        const slice = source.slice(0, page * PAGE_SIZE);
        setHasMore(slice.length < source.length);
        return slice;
    }, [text, filteredMembers, memberList, page]);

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

    const renderCardItems = ({ item, index }: { item: Lead; index: number }) => {
        return (
            <TouchableOpacity
                key={index}
                onPress={() => {
                    console.log('Lead selected:', item);
                    navigation.navigate(ROUTE.chat, { lead: item });
                }}
            >
                <ContactListCard lead={item} />
            </TouchableOpacity>
        );
    };

    return (
        <View style={{ flex: 1 }}>
            <PageBackground
                title="Chat with Leads"
                isHeader
                onActionBack={() => {
                    navigation.goBack();
                }}
            >
                <View style={styles.container}>
                    <CustomTextInput
                        placeholder="Search Leads..."
                        value={text}
                        onChangeText={(inputText: string) => {
                            setText(inputText);
                        }}
                        rightIcon={!text.length ? Images.search : Images.close}
                        buttonSubmit={() => { setText(''); }}  
                    />

                    <FlatList
                        ref={listRef}
                        data={pagedData}
                        keyExtractor={(item, index) => item.place_id || index.toString()}
                        renderItem={renderCardItems}
                        initialNumToRender={PAGE_SIZE}
                        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={Colors.primary} colors={[Colors.primary]} />}
                        onEndReachedThreshold={0.5}
                        onEndReached={handleEndReached}
                        ListFooterComponent={() =>
                            loading ? <Text style={{ textAlign: 'center', padding: 10 }}>Loading...</Text> : null
                        }
                        ListEmptyComponent={() =>
                            !loading ? <Text style={{ textAlign: 'center', padding: 10 }}>No leads found.</Text> : null
                        }
                        extraData={text}
                    />
                </View>
            </PageBackground>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
});
