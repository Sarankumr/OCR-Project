import React, { useRef, useEffect, useState } from 'react';
import {
    FlatList,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    View,
} from 'react-native';
import PageBackground from '../../component/page-baground';
import ChatInputWithAction from '../../component/chat-input-with-action';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Colors } from '../../constants';
import { findMessage } from './chat-utils';
import ChartCard from '../../component/chart-card';
import { useDispatch, useSelector } from 'react-redux';
import {
    upsertChatConversation,
    setChatLoading,
    selectChatLoading,
    selectMessagesByLeadName,
} from '../../store/feature/chat-conversaction';
import { MessageProps } from '../../store/typings';

interface Lead {
    id: string;
    name: string;
}

export const ChatScreen: React.FC = () => {
    const dispatch = useDispatch();
    const route = useRoute<any>();
    const navigation = useNavigation();
    const lead: Lead | undefined = route.params?.lead;

    const [text, setText] = useState('');
    const listRef = useRef<FlatList<MessageProps>>(null);

    const messages = useSelector(selectMessagesByLeadName(lead?.name));
    const isLoading = useSelector(selectChatLoading);

    /** Ensure conversation exists */
    useEffect(() => {
        if (lead?.name) {
            dispatch(
                upsertChatConversation({
                    name: lead.name,
                    messages: [],
                })
            );
        }
    }, [lead?.name]);

    const send = async (values: string) => {
        if (!text.trim() || !lead?.name || !values.trim()) return;

        const userMsg: MessageProps = {
            id: Date.now().toString(),
            type: 'user',
            text,
            timestamp: Date.now(),
        };

        dispatch(
            upsertChatConversation({
                name: lead.name,
                messages: [userMsg],
            })
        );

        setText('');
        dispatch(setChatLoading(true));

        const { text: botText, menu, cardType } = await findMessage(userMsg.text);

        const botMsg: MessageProps = {
            id: (Date.now() + 1).toString(),
            type: 'bot',
            text: botText,
            menu,
            cardType,
            timestamp: Date.now(),
            sender: 'user'
        };

        dispatch(
            upsertChatConversation({
                name: lead.name,
                messages: [botMsg],
            })
        );

        dispatch(setChatLoading(false));

        setTimeout(() => {
            listRef.current?.scrollToEnd({ animated: true });
        }, 100);
    };

    return (
        <View style={{ flex: 1 }}>
            <PageBackground
                title={lead?.name || 'Chat'}
                isHeader
                childContainer={{ flex: 1 }}
                pageBackgroundColor={Colors.white}
                onActionBack={() => navigation.goBack()}
            >
                <KeyboardAvoidingView
                    style={{ flex: 1 }}
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                >
                    <View style={styles.container}>
                        <FlatList
                            ref={listRef}
                            data={messages}
                            keyExtractor={item => item.id}
                            contentContainerStyle={{ padding: 12 }}
                            renderItem={({ item }) => (
                                <ChartCard
                                    data={item}
                                    menuActionHandler={(data: any) => {
                                        setText(data.title);
                                        send(data.title);
                                    }}
                                />
                            )}
                            showsVerticalScrollIndicator={false}
                        />

                        <ChatInputWithAction
                            text={text}
                            setText={setText}
                            onSend={send}
                            isLoading={isLoading}
                        />
                    </View>
                </KeyboardAvoidingView>
            </PageBackground>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        marginTop: 30,
    },
});
