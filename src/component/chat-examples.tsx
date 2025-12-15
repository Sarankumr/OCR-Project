// Example usage of the Chat Store in React Native components

import React from 'react';
import { View, Text, TouchableOpacity, TextInput, FlatList } from 'react-native';
import { useChatStore, useActiveConversation } from '../hooks/useChatStore';

// Example: Chat List Component
export const ChatListExample = () => {
    const { conversations, createNewConversation, switchToConversation, removeConversation } = useChatStore();

    return (
        <View>
            <TouchableOpacity onPress={() => createNewConversation()}>
                <Text>Start New Chat</Text>
            </TouchableOpacity>
            
            <FlatList
                data={conversations}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <TouchableOpacity
                        onPress={() => switchToConversation(item.id)}
                        onLongPress={() => removeConversation(item.id)}
                    >
                        <View>
                            <Text>{item.title}</Text>
                            <Text>{item.messages.length} messages</Text>
                            <Text>{new Date(item.updatedAt).toLocaleString()}</Text>
                        </View>
                    </TouchableOpacity>
                )}
            />
        </View>
    );
};

// Example: Active Chat Component
export const ActiveChatExample = () => {
    const { conversation, messages } = useActiveConversation();
    const { sendMessage, addBotMessage, isLoading, setLoading } = useChatStore();
    const [inputText, setInputText] = React.useState('');

    const handleSendMessage = async () => {
        if (!inputText.trim()) return;

        // Send user message
        sendMessage(inputText);
        setInputText('');
        
        // Simulate bot response
        setLoading(true);
        setTimeout(() => {
            addBotMessage(`Bot response to: ${inputText}`);
            setLoading(false);
        }, 1000);
    };

    if (!conversation) {
        return (
            <View>
                <Text>No active conversation</Text>
            </View>
        );
    }

    return (
        <View style={{ flex: 1 }}>
            {/* Messages List */}
            <FlatList
                data={messages}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <View style={{
                        padding: 10,
                        backgroundColor: item.sender === 'user' ? '#e3f2fd' : '#f5f5f5',
                        marginVertical: 2,
                    }}>
                        <Text style={{ fontWeight: 'bold' }}>
                            {item.sender === 'user' ? 'You' : 'Bot'}
                        </Text>
                        <Text>{item.text}</Text>
                        <Text style={{ fontSize: 12, color: '#666' }}>
                            {new Date(item.timestamp).toLocaleTimeString()}
                        </Text>
                    </View>
                )}
            />

            {/* Input Area */}
            <View style={{ flexDirection: 'row', padding: 10 }}>
                <TextInput
                    style={{ flex: 1, borderWidth: 1, borderColor: '#ccc', padding: 10 }}
                    value={inputText}
                    onChangeText={setInputText}
                    placeholder="Type a message..."
                    multiline
                />
                <TouchableOpacity
                    onPress={handleSendMessage}
                    disabled={isLoading || !inputText.trim()}
                    style={{
                        padding: 10,
                        backgroundColor: isLoading ? '#ccc' : '#007bff',
                        marginLeft: 10,
                    }}
                >
                    <Text style={{ color: 'white' }}>
                        {isLoading ? 'Sending...' : 'Send'}
                    </Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

// Example: How to integrate with OCR/Image functionality
export const OCRChatIntegration = () => {
    const { 
        sendMessage, 
        addBotMessage, 
        createNewConversation, 
        updateMessageData,
        getConversationWithImageDetails 
    } = useChatStore();

    // Function to handle OCR results
    const handleOCRResult = (imageDetails: any) => {
        // Check if there's already a conversation for this image
        let existingConversation = getConversationWithImageDetails(imageDetails.id);
        
        if (!existingConversation) {
            // Create new conversation with OCR result
            const ocrMessage = {
                text: `OCR processed for ${imageDetails.name}`,
                sender: 'bot' as const,
                timestamp: Date.now(),
                type: 'image' as const,
                metadata: {
                    imageUrl: imageDetails.url,
                    imageDetails: imageDetails,
                }
            };
            
            createNewConversation(`OCR: ${imageDetails.name}`, ocrMessage);
        }
        
        // Add OCR text as a bot message
        addBotMessage(
            `Extracted text:\n${imageDetails.extractedText || 'No text found'}`,
            'text',
            { imageDetails }
        );
    };

    // Function to ask questions about OCR results
    const askAboutOCR = (question: string, imageDetails: any) => {
        sendMessage(question, 'text', { imageDetails });
        
        // Simulate AI response based on OCR data
        setTimeout(() => {
            addBotMessage(
                `Based on the OCR data from ${imageDetails.name}, here's my response...`,
                'text',
                { imageDetails }
            );
        }, 1000);
    };

    return null; // This is just an example of the logic
};

// Example: Conversation Management
export const ConversationManager = () => {
    const { 
        conversations, 
        clearAllChats, 
        renameConversation,
        searchConversations,
        getRecentConversations 
    } = useChatStore();
    
    const [searchQuery, setSearchQuery] = React.useState('');

    const filteredConversations = searchQuery 
        ? searchConversations(searchQuery)
        : getRecentConversations(10);

    return (
        <View>
            <TextInput
                placeholder="Search conversations..."
                value={searchQuery}
                onChangeText={setSearchQuery}
                style={{ padding: 10, borderWidth: 1, borderColor: '#ccc' }}
            />
            
            <TouchableOpacity onPress={clearAllChats}>
                <Text style={{ color: 'red', padding: 10 }}>Clear All Conversations</Text>
            </TouchableOpacity>
            
            <FlatList
                data={filteredConversations}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <View style={{ padding: 10, borderBottomWidth: 1, borderBottomColor: '#eee' }}>
                        <TouchableOpacity
                            onPress={() => {
                                const newTitle = prompt('Enter new title:');
                                if (newTitle) {
                                    renameConversation(item.id, newTitle);
                                }
                            }}
                        >
                            <Text style={{ fontWeight: 'bold' }}>{item.title}</Text>
                        </TouchableOpacity>
                        <Text>{item.messages.length} messages</Text>
                        <Text>Last updated: {new Date(item.updatedAt).toLocaleString()}</Text>
                    </View>
                )}
            />
        </View>
    );
};
