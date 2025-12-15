import React from "react";
import { Modal, StyleSheet, Text, View } from "react-native";
import LottieView from 'lottie-react-native';
import { Animation } from "../constants";


const LoaderModal: React.FC<{ visible: boolean }> = ({ visible }) => {
    if (!visible) return null;
    return (
        <Modal
            transparent={true}
            visible={true}
            animationType="fade"
        >
            <View style={styles.overlay}>
                <LottieView
                    source={Animation.loading}
                    style={styles.loader}
                    autoPlay
                    loop
                />
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.3)',
        justifyContent: 'center',
        alignItems: 'center',   
    },
    loader: {
        // flex: 1,
        width: 150,
        height: 150,
    },
});

export default LoaderModal; 