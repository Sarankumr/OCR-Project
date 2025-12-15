import React, { useEffect, useState } from "react";
import {
    Button,
    Image,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    Alert
} from "react-native";
import { useNavigation } from "@react-navigation/native";

import PageBackground from "../../component/page-baground";
import { Images } from "../../constants/images";
import { ROUTE } from "../../navigation/route-nav";
import { getLocation } from "../../utils/location";
import { notificationService } from "../../utils/notification-service";
import { BatteryOptimization } from "../../component";

const LoginScreen: React.FC = () => {

    const navigation = useNavigation();
    const [uniqueId, setUniqueId] = useState<string>('');
    const [batteryOptimized, setBatteryOptimized] = useState<boolean>(false);

    // Generate unique ID for the session
    useEffect(() => {
        const generateUniqueId = () => {
            const timestamp = Date.now();
            const random = Math.random().toString(36).substring(2, 15);
            return `user_${timestamp}_${random}`;
        };
        setUniqueId(generateUniqueId());
    }, []);

    const BUTTON_ARRAY = [
        { title: "Camera", image: Images.camera, route: ROUTE.camera },
        { title: "Chat", image: Images.bubble, route: ROUTE.leadsList },
        { title: "Declined Leads", image: Images.decline, route: ROUTE.declinedLeads },
        // { title: "Settings", image: Images.settings, route: ROUTE.settings },
    ];

    const handleSimulateNotification = () => {
        Alert.alert(
            "Simulate Notification",
            "Choose how to simulate a lead notification:",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Regular",
                    onPress: () => notificationService.simulateIncomingLead()
                },
                {
                    text: "Full Screen",
                    onPress: () => {
                        // Pass the unique ID along with the notification
                        console.log('Triggering full screen notification with ID:', uniqueId);
                        notificationService.simulateFullScreenNotification();
                    }
                },
                {
                    text: "5 seconds",
                    onPress: () => notificationService.scheduleTestNotification(5)
                },
            ]
        );
    };

    useEffect(() => {
        // Any initialization if needed
        getLocation((location: any) => {
            console.log("Current Location:", location);
        });
        // requestNotificationPermission();
        // requestLocationPermission();
    }, []);

    return (
        <View style={styles.container}>
            <PageBackground
                isHeader={true}
                title={"Options"}
                hideBackButton={true}
            >
                <View style={styles.innerContainer}>
                    <Text style={styles.description}>Choose an option</Text>

                    {/* Display Unique ID */}
                    <View style={styles.idContainer}>
                        <Text style={styles.idLabel}>Session ID:</Text>
                        <Text style={styles.idText}>{uniqueId}</Text>
                        <TouchableOpacity
                            style={styles.copyButton}
                            onPress={() => {
                                Alert.alert('Session ID', uniqueId);
                            }}
                        >
                            <Text style={styles.copyButtonText}>📋</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.buttonContainer}>
                        {BUTTON_ARRAY.map((button, index) => (
                            <TouchableOpacity
                                key={index}
                                style={styles.button}
                                onPress={() => {
                                    (navigation as any).navigate(button.route);
                                }}
                            >
                                <Image source={button.image} style={styles.buttonImage} />
                                <Text style={styles.buttonText}>{button.title}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    {/* Test Notification Button */}
                    <TouchableOpacity
                        style={styles.testButton}
                        onPress={handleSimulateNotification}
                    >
                        <Text style={styles.testButtonText}>Test Lead Notification</Text>
                    </TouchableOpacity>

                    {/* Quick Full Screen Test Button */}
                    <TouchableOpacity
                        style={[styles.testButton, styles.fullScreenButton]}
                        onPress={() => {
                            console.log('Quick test with ID:', uniqueId);
                            notificationService.simulateFullScreenNotification();
                        }}
                    >
                        <Text style={styles.testButtonText}>Quick Full Screen Test</Text>
                    </TouchableOpacity>


                    <TouchableOpacity
                        style={styles.testButton}
                        onPress={() => {
                            setBatteryOptimized(true);
                            console.log('Quick test with ID:', uniqueId);
                            // notificationService.simulateFullScreenNotification();
                        }}
                    >
                        <Text style={styles.testButtonText}>Battery Optimization</Text>
                    </TouchableOpacity>
                </View>
                <BatteryOptimization onClose={() => setBatteryOptimized(false)} visible={batteryOptimized} />
            </PageBackground>
        </View>
    );
}


const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    innerContainer: {
        flex: 0.7,
        justifyContent: 'center',
        alignItems: 'center',
    },
    text: {
        fontSize: 20,
        fontWeight: 'bold',
    },
    buttonContainer: {
        gap: 20,
        flexWrap: 'wrap',
        flexDirection: 'row',
        marginBottom: 20,
        marginHorizontal: 20,
    },
    buttonImage: {
        width: 40,
        height: 40,
        resizeMode: 'contain',
        marginBottom: 5,
    },
    buttonText: {
        fontSize: 16,
        color: '#000',
        textAlign: 'center',
    },
    button: {
        alignItems: 'center',
        padding: 10,
        backgroundColor: '#fff',
        borderRadius: 10,
        // flex: 1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.5,
        shadowRadius: 5,
        elevation: 5,
        width: '45%',
    },
    description: {
        fontSize: 18,
        marginBottom: 30,
        color: '#000',
        fontWeight: 'bold',
    },
    idContainer: {
        backgroundColor: '#f0f0f0',
        padding: 15,
        borderRadius: 10,
        marginBottom: 20,
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#ddd',
        alignSelf: 'stretch',
        marginHorizontal: 20,
    },
    idLabel: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#666',
        marginRight: 10,
    },
    idText: {
        fontSize: 12,
        color: '#333',
        flex: 1,
        fontFamily: 'monospace',
    },
    copyButton: {
        backgroundColor: '#024f71',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 6,
        marginLeft: 10,
    },
    copyButtonText: {
        color: '#fff',
        fontSize: 16,
    },
    testButton: {
        backgroundColor: '#024f71',
        padding: 15,
        borderRadius: 10,
        marginTop: 20,
        marginHorizontal: 20,
        alignSelf: 'stretch',
    },
    testButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    fullScreenButton: {
        backgroundColor: '#ff4444',
        marginTop: 10,
    },
});

export default LoginScreen; 