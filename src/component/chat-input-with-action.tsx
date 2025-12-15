import React from "react";
import { 
    ActivityIndicator,
    Image, 
    StyleSheet, 
    TextInput, 
    TouchableOpacity, 
    View 
} from "react-native";

import { Colors, Images } from "../constants";



const ChatInputWithAction: React.FC<{
    text: string;
    isLoading?: boolean;
    setText: (text: string) => void;
    onSend: (val: string) => void;
}> = ({ text, setText, onSend, isLoading }) => {
    return (
        <View style={styles.inputContainer}>
            <TextInput
                value={text}
                multiline={true}
                onChangeText={setText}
                style={styles.textInput}
                placeholder={"Type a message..."}
                placeholderTextColor={Colors.gray500}
            />
            <TouchableOpacity
                onPress={() => onSend(text)}
                style={styles.sendButton}
                disabled={isLoading}
            >
                {isLoading ? (
                    <ActivityIndicator color="#fff" size="small" />
                ) : (
                    <Image source={Images.send} style={styles.sendButtonImage} />
                )}
            </TouchableOpacity>
        </View>
    );
};



const styles = StyleSheet.create({
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 7,
        backgroundColor: '#f0f0f0',
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 100,
        marginHorizontal: 10,
    },
    textInput: {
        flex: 1,
        borderRadius: 20,
        paddingHorizontal: 15,
        marginRight: 8,
        padding: 10,
        fontSize: 15,
        color: Colors.black,
        fontWeight: '500',
    },
    sendButton: {
        backgroundColor: Colors.primary,
        borderRadius: 100,
        padding: 11,
        justifyContent: 'center',
        alignItems: 'center',
    },
    sendButtonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 14,
    },
    sendButtonImage: {
        width: 20,
        height: 20,
        tintColor: 'white',
    },
});


export default ChatInputWithAction;