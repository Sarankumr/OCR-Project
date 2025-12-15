import React from "react";
import {
    Image,
    ImageStyle,
    Linking,
    StyleProp,
    StyleSheet,
    Text,
    TextStyle,
    TouchableOpacity,
    View,
    ViewStyle
} from "react-native";

import { Colors, Images } from "../constants";
import ContactListCard from "./contact-list-card";


export interface ChartCardProps {
    data: any;
    menuActionHandler?: (action: string) => void;
}


const NumberOrString: React.FC<{ value: string }> = ({ value }) => {
    const isNumber = !isNaN(Number(value));
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

    const openLink = () => {
        if (isNumber) {
            Linking.openURL(`tel:${value}`);
        } else if (isEmail) {7
            Linking.openURL(`mailto:${value}`);
        }
    }
    return (
        <View pointerEvents={(isNumber || isEmail) ? 'auto' : 'none'}>
            {/* @ts-ignore */}
            <Text style={styles.userText(isNumber || isEmail)} onPress={() => openLink()}>
                {value}
            </Text>
        </View>
    );
}


const ChartCard: React.FC<ChartCardProps> = ({ 
    data, 
    menuActionHandler = (action: string) => {}
}) => {

    const timestamp = data.timestamp || Date.now();

    if (data.type === 'user') {
        const filteredText = data.text?.replace(/\s+/g, ' ').trim();
        return (
            <View style={styles.cardMainContainerStyle}>
                <View style={styles.userBubble}>
                    {/* @ts-ignore */}
                    <NumberOrString value={filteredText} />
                </View>
                {/* @ts-ignore */}
                <Text style={styles.userTimestamp(data.type === 'user')}>{new Date(timestamp).toLocaleTimeString()}</Text>
            </View>
        );
    }
    if (data.type === 'bot') {
        const endUserText = data.text?.replace(/\s+/g, ' ').trim();
        const menu = data.menu;
        const type = data.cardType;
        if (menu && menu.length > 0) {
            return (
                <View style={styles.cardMainContainerStyle}>
                    {/* @ts-ignore */}
                    <View style={styles.botBubble(type == 'leads')}>
                        <Text style={styles.botLabel}>{endUserText}</Text>
                        {menu.map((m: any) => {
                            if (type == 'leads') {
                                return <ContactListCard key={m.id} lead={m as any}  isHighlighted={true} />;
                            }
                            return (
                                <TouchableOpacity 
                                    key={m.id} 
                                    style={styles.menuListItem}
                                    onPress={() => { menuActionHandler(m); }}
                                >
                                    <Text style={styles.menuListItemText}>{m.title}</Text>
                                    <Image source={Images.backArrow} style={styles.menuListItemIcon as ImageStyle} />
                                </TouchableOpacity>
                            )
                        })}
                    </View>
                    {/* @ts-ignore */}
                    <Text style={styles.userTimestamp(data.type === 'user')}>{new Date(timestamp).toLocaleTimeString()}</Text>
                </View>
            );
        }
        if (endUserText) {
            return (
                <View style={styles.cardMainContainerStyle}>
                    <View style={styles.botBubble}>
                        <NumberOrString value={endUserText} />
                    </View>
                    {/* @ts-ignore */}
                    <Text style={styles.userTimestamp(data.type === 'user')}>{new Date(timestamp).toLocaleTimeString()}</Text>
                </View>
            );
        }
        // bot message with leads
        return (
            <View style={styles.cardMainContainerStyle}>
                <View style={styles.botBubble}>
                    <Text style={styles.botLabel}>Here are the leads I found:</Text>
                    {!data.leads || data.leads.length === 0 ? (
                        <Text style={{ marginTop: 8 }}>No leads found.</Text>
                    ) : (
                        data.leads.map((l: any) => <ContactListCard key={l.id} lead={l} />)
                    )}
                </View>
                {/* @ts-ignore */}
                <Text style={styles.userTimestamp(data.type === 'user')}>{new Date(timestamp).toLocaleTimeString()}</Text>
            </View>
        );
    }
};



const styles = StyleSheet.create({
    cardContainer: {
        backgroundColor: '#fff',
        borderRadius: 10,
        padding: 15,
        marginVertical: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 5,
        elevation: 3,
    },
    userBubble: {
        alignSelf: 'flex-end',
        backgroundColor: '#e6f3ff',
        padding: 10,
        // marginVertical: 8,
        maxWidth: '80%',
        borderRadius: 12,
        paddingHorizontal: 15,
    },
    // @ts-ignore
    userText: (isNumber: boolean) => ({
        fontWeight: '500',
        fontSize: 15,
        color: isNumber ? Colors.link : Colors.black,
        textDecorationLine: isNumber ? 'underline' : 'none',
    }),
    //@ts-ignore
    botBubble: (cardType?: string): StyleProp<ViewStyle> => ( {
        alignSelf: 'flex-start',
        backgroundColor: '#f0f0f0',
        padding: 10,
        marginVertical: 8,
        borderRadius: 12,
        maxWidth: cardType === 'leads' ? '80%' : '100%',
        width: cardType === 'leads' ? '80%' : '100%',
    } ),
    botLabel: {
        fontWeight: '700',
        marginBottom: 8
    },
    menuListItem: {
        paddingVertical: 8,
        paddingHorizontal: 12,
        backgroundColor: Colors.primary,
        borderRadius: 8,
        marginTop: 6,
    },
    menuListItemText: {
        fontSize: 14,
        color: Colors.white,
        fontWeight: '500',
    },
    menuListItemIcon: {
        width: 16,
        height: 16,
        position: 'absolute',
        right: 10,
        top: 8,
        // tintColor: Colors.primary,
        transform: [{ rotate: '180deg' }],
    } as ImageStyle,
    cardMainContainerStyle: {
        flex: 1,
        gap: 2,
        marginVertical: 8,
    },
    // @ts-ignore
    userTimestamp: (isUser?: boolean): StyleProp<TextStyle> => ({
        fontSize: 10,
        color: isUser ? Colors.gray500 : Colors.black,
        alignSelf: isUser ? 'flex-end' : 'flex-start',
        marginHorizontal: 4,
        marginTop: isUser ? 2 : -6,
        fontWeight: '400'
    }),
});
export default ChartCard;