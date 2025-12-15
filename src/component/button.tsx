import React from "react";
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity } from "react-native";
import { Colors } from "../constants";

interface ButtonProps {
    title: string;
    onPress: () => void;
    isDisabled?: boolean;
    loading?: boolean;
    type?: 'primary' | 'secondary' | 'destroy' | 'outline' | 'outline-destroy' | 'success';
}

const Button: React.FC<ButtonProps> = ({ title, onPress, type = 'primary', isDisabled, loading }) => {


    const getContainerStyle = () => {
        if (isDisabled) {
            return [styles.container, styles.disabledContainer];
        }
        switch (type) {
            case 'secondary':
                return [styles.container, styles.secondaryContainer];
            case 'destroy':
                return [styles.container, styles.destroyContainer];
            case 'outline':
                return [styles.container, styles.outlineContainer];
            case 'outline-destroy':
                return [styles.container, styles.outlineDestroyContainer];
            case 'success':
                return [styles.container, styles.successContainer];
            default:
                return styles.container;
        }
    };

    const getTextStyle = () => {
        if (isDisabled) {
            return [styles.buttonText, styles.disabledText];
        }
        switch (type) {
            case 'outline':
                return [styles.buttonText, styles.outlineText];
            case 'outline-destroy':
                return [styles.buttonText, styles.outlineDestroyText];
            default:
                return styles.buttonText;
        }
    };

    return (
        <TouchableOpacity
            onPress={onPress}
            disabled={isDisabled}
            style={getContainerStyle()}
        >
            {loading ?
                <ActivityIndicator size="small" color="#fff" /> :
                <Text style={getTextStyle()}>{title}</Text>
            }
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        // flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: Colors.primary,
        marginVertical: 10,
        padding: 15,
        borderRadius: 10,
        height: 55,
    },
    buttonText: {
        fontSize: 18,
        fontWeight: '600',
        color: '#fff',
    },
    secondaryContainer: {
        backgroundColor: Colors.secondary,
        borderWidth: 2,
        borderColor: Colors.secondary,
    },
    destroyContainer: {
        backgroundColor: Colors.error,
        borderWidth: 2,
        borderColor: Colors.error,
    },
    outlineContainer: {
        backgroundColor: 'transparent',
        borderWidth: 2,
        borderColor: Colors.primary,
    },
    outlineDestroyContainer: {
        backgroundColor: 'transparent',
        borderWidth: 2,
        borderColor: Colors.error,
    },
    disabledContainer: {
        backgroundColor: Colors.gray300,
    },
    outlineText: {
        color: Colors.primary,
    },
    outlineDestroyText: {
        color: Colors.error,
    },
    disabledText: {
        color: Colors.gray500,
    },
    successContainer: {
        backgroundColor: Colors.success,
        borderWidth: 2,
        borderColor: Colors.success,
    },
});
export default Button;