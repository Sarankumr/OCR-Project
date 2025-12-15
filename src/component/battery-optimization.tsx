import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Alert,
    Linking,
    Platform,
    ScrollView,
    TouchableOpacity,
    Modal,
    StatusBar,
} from 'react-native';
import { BatteryOptimizationManager } from '../utils/permissions';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface BatteryOptimizationProps {
    onClose?: () => void;
    visible: boolean;
}

const BatteryOptimization: React.FC<BatteryOptimizationProps> = ({
    onClose,
    visible,
}) => {
    const [isOptimizationIgnored, setIsOptimizationIgnored] = useState<boolean | null>(null);

    useEffect(() => {
        if (visible && Platform.OS === 'android') {
            checkOptimizationStatus();
        }
    }, [visible]);

    const checkOptimizationStatus = async () => {
        try {
            const status = await BatteryOptimizationManager.isBatteryOptimizationIgnored();
            setIsOptimizationIgnored(status);
        } catch (error) {
            console.warn('Error checking battery optimization status:', error);
        }
    };

    const handleOptimizationRequest = async () => {
        try {
            const success = await BatteryOptimizationManager.requestBatteryOptimizationExemption();
            if (success) {
                // Recheck status after user returns from settings
                setTimeout(() => {
                    checkOptimizationStatus();
                }, 2000);
            }
        } catch (error) {
            console.warn('Error requesting battery optimization exemption:', error);
        }
    };

    const showManufacturerGuide = () => {
        BatteryOptimizationManager.showManufacturerInstructions();
    };

    if (!visible || Platform.OS !== 'android') {
        return null;
    }

    const instance = useSafeAreaInsets();
    // @ts-ignore
    const androidPaddingTop =  (StatusBar.currentHeight + 10) ?? 50
    const androidPaddingBottom = instance.bottom + 20;
    return (
        <Modal
            transparent={true}
            animationType="slide"
            visible={visible}
            onRequestClose={onClose}
            statusBarTranslucent
        >
            <View style={[styles.overlay, { paddingTop: androidPaddingTop, paddingBottom: instance.bottom }]}>
                <View style={styles.container}>
                    <ScrollView 
                        style={styles.content}
                        contentContainerStyle={{ flexGrow: 1 }}
                        showsVerticalScrollIndicator={false}
                    >
                        <Text style={styles.title}>Battery Optimization Setup</Text>

                        <Text style={styles.description}>
                            To ensure this app works properly in the background for location tracking
                            and notifications, please disable battery optimization.
                        </Text>

                        <View style={styles.statusContainer}>
                            <Text style={styles.statusLabel}>Current Status:</Text>
                            <Text style={[
                                styles.statusText,
                                isOptimizationIgnored === true ? styles.statusGood : styles.statusBad
                            ]}>
                                {isOptimizationIgnored === null
                                    ? 'Checking...'
                                    : isOptimizationIgnored
                                        ? 'Optimization Disabled ✓'
                                        : 'Optimization Enabled ⚠️'
                                }
                            </Text>
                        </View>

                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>Why is this important?</Text>
                            <Text style={styles.bulletPoint}>• Receive notifications for new leads</Text>
                            <Text style={styles.bulletPoint}>• Track location in background</Text>
                            <Text style={styles.bulletPoint}>• Ensure app stays responsive</Text>
                            <Text style={styles.bulletPoint}>• Prevent app from being killed by system</Text>
                        </View>

                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>Steps to disable:</Text>
                            <Text style={styles.stepText}>1. Go to Settings → Battery</Text>
                            <Text style={styles.stepText}>2. Find "Battery optimization" or "App optimization"</Text>
                            <Text style={styles.stepText}>3. Find this app in the list</Text>
                            <Text style={styles.stepText}>4. Select "Don't optimize" or "No restrictions"</Text>
                        </View>

                        <View style={styles.buttonContainer}>
                            <TouchableOpacity
                                style={[styles.button, styles.primaryButton]}
                                onPress={handleOptimizationRequest}
                            >
                                <Text style={styles.primaryButtonText}>Open Battery Settings</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.button, styles.secondaryButton]}
                                onPress={showManufacturerGuide}
                            >
                                <Text style={styles.secondaryButtonText}>Device-Specific Guide</Text>
                            </TouchableOpacity>

                            {onClose && (
                                <TouchableOpacity
                                    style={[styles.button, styles.closeButton]}
                                    onPress={onClose}
                                >
                                    <Text style={styles.closeButtonText}>Done</Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        // position: 'absolute',
        // top: 0,
        // left: 0,
        // right: 0,
        // bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        // zIndex: 1000,
    },
    container: {
        backgroundColor: 'white',
        borderRadius: 12,
        margin: 16,
        // maxHeight: '80%',
        // width: '90%',
    },
    content: {
        flex: 1,
        padding: 20,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 16,
        textAlign: 'center',
    },
    description: {
        fontSize: 16,
        color: '#666',
        lineHeight: 24,
        marginBottom: 20,
        textAlign: 'center',
    },
    statusContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20,
        padding: 12,
        backgroundColor: '#f5f5f5',
        borderRadius: 8,
    },
    statusLabel: {
        fontSize: 16,
        color: '#333',
        marginRight: 8,
    },
    statusText: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    statusGood: {
        color: '#4CAF50',
    },
    statusBad: {
        color: '#F44336',
    },
    section: {
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 12,
    },
    bulletPoint: {
        fontSize: 16,
        color: '#666',
        lineHeight: 24,
        marginBottom: 4,
    },
    stepText: {
        fontSize: 16,
        color: '#666',
        lineHeight: 24,
        marginBottom: 6,
    },
    buttonContainer: {
        gap: 12,
    },
    button: {
        paddingVertical: 14,
        paddingHorizontal: 20,
        borderRadius: 8,
        alignItems: 'center',
    },
    primaryButton: {
        backgroundColor: '#007AFF',
    },
    primaryButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
    },
    secondaryButton: {
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: '#007AFF',
    },
    secondaryButtonText: {
        color: '#007AFF',
        fontSize: 16,
        fontWeight: '600',
    },
    closeButton: {
        backgroundColor: '#f0f0f0',
    },
    closeButtonText: {
        color: '#333',
        fontSize: 16,
        fontWeight: '600',
    },
});

export default BatteryOptimization;
