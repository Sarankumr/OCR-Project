import React, { useEffect } from "react";
import { View, StyleSheet, Text, Image, Dimensions } from "react-native";
import PageBackground from "../../component/page-baground";
import { useNavigation } from "@react-navigation/native";
import { ROUTE } from "../../navigation/route-nav";
import { NavigationActionProp } from "../../navigation/navigation-prop";
import { Images } from "../../constants/images";
import { useDispatch } from "react-redux";
import { setOnBoardingCompleted } from "../../store/feature/auth-slice";


const { width, height } = Dimensions.get('window');

const OnboardingScreen: React.FC = () => {

    const dispatch = useDispatch();
    const navigation = useNavigation<NavigationActionProp>();

    useEffect(() => {
        const timer = setTimeout(() => {
            navigation.navigate(ROUTE.login);
            dispatch(setOnBoardingCompleted(true));
        }, 3000);
        return () => clearTimeout(timer);
    }, [navigation]);

    return (
        <View style={{ flex: 1 }}>
            <PageBackground isHeader={false}>
                <View style={styles.container}>
                    <Image source={Images.onboarding} style={styles.imageStyle} />
                    <Text style={styles.text}>Welcome to the App</Text>
                    <Text style={styles.description}>Let's get started!</Text>
                </View>
            </PageBackground>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    text: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#000',
    },
    imageStyle: {
        width: height * 0.8,
        height: height * 0.4,
        marginBottom: 20,
        resizeMode: 'contain',
    },
    description: {
        fontSize: 16,
        color: '#000',
        marginTop: 5,
    },
});

export default OnboardingScreen;