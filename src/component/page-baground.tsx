import React from "react";
import {
    Image,
    ImageBackground,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    ViewStyle
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";

import { Images } from "../constants/images";
import { NavigationActionProp } from "../navigation/navigation-prop";


interface PageBackgroundProps {
    isHeader?: boolean;
    title?: string;
    childContainer?: ViewStyle;
    hideBackButton?: boolean;
    isEditIconVisible?: boolean;
    children: React.ReactNode;
    onActionBack?: () => void;
    onActionEdit?: () => void;
    pageBackgroundColor?: any;
    rightIcon?: keyof typeof Images;
}


const PageBackground: React.FC<PageBackgroundProps> = ({
    children,
    isHeader = false,
    title,
    childContainer,
    pageBackgroundColor,
    isEditIconVisible = false,
    hideBackButton = false,
    onActionBack = () => { },
    onActionEdit = () => { },
    rightIcon = 'edit',
}) => {

    const navigation = useNavigation<NavigationActionProp>();
    const insets = useSafeAreaInsets();

    return (
        <View style={[styles.container, { backgroundColor: pageBackgroundColor }]}>
            {isHeader && (
                <View style={{ width: '100%' }}>
                    <ImageBackground source={Images.pageHeader} style={styles.headerImage} resizeMode="stretch">
                        {title && (
                            <View style={[styles.headerContent, { marginTop: insets.top + 10 }]}>
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.headerText}>{title}</Text>
                                    {!hideBackButton && (
                                        <TouchableOpacity
                                            onPress={onActionBack}
                                            style={styles.backArrowContainer}
                                        >
                                            <Image source={Images.preview} style={styles.backArrowImage} />
                                        </TouchableOpacity>
                                    )}
                                     {isEditIconVisible && (
                                        <TouchableOpacity
                                            onPress={onActionEdit}
                                            style={styles.editContainer}
                                        >
                                            <Image source={Images[rightIcon]} style={styles.editImage} />
                                        </TouchableOpacity>
                                    )}
                                </View>
                            </View>
                        )}
                    </ImageBackground>
                </View>
            )}
            <SafeAreaProvider>
                <View style={[childContainer ?? styles.childContainer, { paddingBottom: insets.bottom }]}>
                    <View style={{ flex: 1, overflow: 'hidden' }}>
                        {children}
                    </View>
                </View>
            </SafeAreaProvider>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    childContainer: {
        flex: 1,
        bottom: 10,
        paddingHorizontal: 16,
        // padding: 16,
    },
    headerImage: {
        width: '100%',
        height: 150,
        resizeMode: 'stretch'
    },
    footerImage: {
        width: '100%',
        height: 100,
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
    },
    headerText: {
        color: '#fff',
        fontSize: 20,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    backArrowImage: {
        width: 18,
        height: 18,
        tintColor: '#ffb700',
        marginTop: 2,
    },
    headerContent: {
        flexDirection: 'row',
        marginHorizontal: 20,
        marginTop: 10,
    },
    backArrowContainer: {
        position: 'absolute',
        justifyContent: 'center',
        left: 0,
        top: 0,
        bottom: 0,
    },
    editContainer: {
        position: 'absolute',
        justifyContent: 'center',
        right: 0,
        top: 0,
        bottom: 0,
    },
    editImage: {
        width: 27,
        height: 27,
        tintColor: '#ffb700',
        marginTop: -2,
    },
});

export default PageBackground;