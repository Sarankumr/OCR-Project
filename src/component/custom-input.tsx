import {
    Image,
    StyleSheet,
    Text,
    TextInput,
    TextInputProps,
    TouchableOpacity,
    View,
} from 'react-native';
import React, { useState } from 'react';
import { Colors } from '../constants';
import { ImagesProps } from '../constants/images';

interface CustomTextInputProps extends TextInputProps {
    label?: string;
    style?: object;
    viewEye?: boolean;
    rightIcon?: ImagesProps;
    isDisabled?: boolean;
    buttonSubmit?: () => void;
    inputRef?: React.RefObject<TextInput>;
    errorMessage?: string;
    isNoteView?: boolean;
}

const CustomTextInput: React.FC<CustomTextInputProps> = ({
    label,
    inputRef,
    placeholderTextColor = Colors.gray600,
    isDisabled = false,
    style,
    isNoteView = false,
    errorMessage,
    ...props
}) => {

    const { viewEye = false, rightIcon, buttonSubmit } = props;

    const [passwordVisible, setPasswordVisible] = useState(false);
    const [isFocused, setIsFocused] = useState(false);

    const togglePasswordVisibility = () => {
        setPasswordVisible(!passwordVisible);
    };

    return (
        <View style={{ marginBottom: 10 }}>
            <Text style={styles.label}>{label}</Text>
            <View
                style={[
                    styles.container,
                    style,
                    isDisabled && { backgroundColor: Colors.gray200 },
                    isNoteView && { height: 100, alignItems: 'flex-start', paddingTop: 10, paddingBottom: 10 },
                    isFocused && { borderColor: Colors.primary, borderWidth: 2 },
                ]}
            >
                <TextInput
                    ref={inputRef}
                    editable={!isDisabled}
                    style={[styles.defaultStyle, isNoteView && { height: 80, textAlignVertical: 'top' }]}
                    placeholderTextColor={placeholderTextColor}
                    {...props}
                    secureTextEntry={viewEye ? !passwordVisible : false}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                />
                {viewEye ? (
                    <TouchableOpacity
                        // style={styles.passwordToggle}
                        onPress={togglePasswordVisibility}>
                        {/* <Icon
                        name={passwordVisible ? 'eye-off' : 'eye'}
                        size={22}
                        color={Colors.gray600}
                    /> */}
                    </TouchableOpacity>
                ) : null}
                {rightIcon ? (
                    <TouchableOpacity
                        style={styles.passwordToggle}
                        onPress={buttonSubmit}>
                        <Image source={rightIcon} style={styles.rightIcon} />
                    </TouchableOpacity>
                ) : null}
            </View>
            {errorMessage ? (
                <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>{errorMessage}</Text>
                </View>
            ) : null}
        </View>
    );
};

export default CustomTextInput;

const styles = StyleSheet.create({
    defaultStyle: {
        flex: 1,
        height: 50,
        fontSize: 16,
        fontWeight: '500',
        color: Colors.black,
    },
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: Colors.borderPrimary,
        backgroundColor: Colors.white,
        borderRadius: 10,
        paddingHorizontal: 15,
        // marginTop: 10,
    },
    label: {
        fontSize: 14,
        fontWeight: '400',
        color: Colors.gray700,
        marginBottom: 1,
        marginHorizontal: 7
    },
    errorContainer: {
        marginTop: 5,
    },
    errorText: {
        color: Colors.error,
        fontSize: 12,
        fontWeight: '400',
        marginHorizontal: 7
    },
    passwordToggle: {
        padding: 8,
    },
    rightIcon: {
        width: 20,
        height: 20,
        resizeMode: 'contain',
    },
});
