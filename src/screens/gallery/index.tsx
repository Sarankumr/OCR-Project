import React from "react";
import { Dimensions, ScrollView, StyleSheet, View } from "react-native";
import PageBackground from "../../component/page-baground";
import { NavigationActionProp } from "../../navigation/navigation-prop";
import { useNavigation, useRoute } from "@react-navigation/native";
import GalleryDetailCard, { GalleryDetailCardItem } from "../../component/details-card";
import Button from "../../component/button";
import { useDispatch, useSelector } from "react-redux";
import { addImageDetails, incrementIdCounter, selectNextId, selectImageDetails } from "../../store/feature/auth-slice";
import { ROUTE } from "../../navigation/route-nav";


const { width, height } = Dimensions.get('window');



const GalleryDetailScreen: React.FC = () => {

    const dispatch = useDispatch();

    const route: any = useRoute();
    const details = route.params?.details;
    const navigation = useNavigation<NavigationActionProp>();

    // Selectors
    const nextId = useSelector(selectNextId);
    const imageDetails = useSelector(selectImageDetails);

    console.log('Navigated details:', details, 'imageDetails array:', imageDetails, 'nextId:', nextId);

    const DETAILS: GalleryDetailCardItem[] = [
        { id: 1, key: "Name", value: details.name, },
        { id: 2, key: "ID Number", value: details.idNumber },
        { id: 3, key: "Date of Birth", value: details.dob },
        { id: 4, key: "Local URL", value: details.url, seeMore: true },
    ];


    const handleSaveDetails = () => {
        const uniqueId = nextId;
        const detailsWithId = {
            ...details,
            id: details.id || uniqueId
        };
        
        console.log('Adding new image details:', detailsWithId);
        console.log('Current imageDetails array has', imageDetails.length, 'items');
        
        dispatch(addImageDetails(detailsWithId));
        dispatch(incrementIdCounter());
        globalThis.toast.show({ data: { message: `Details saved successfully!`, type: 'success' } });
    };

    return (
        <View style={styles.container}>
            <PageBackground
                isHeader={true}
                title={'Image Details'}
                isEditIconVisible={true}
                onActionBack={() => { navigation.goBack(); }}
                onActionEdit={() => { navigation.navigate(ROUTE.editGalleryDetail, { details }); }}
            >
                <View style={{ flex: 1 }}>
                    {/* Content for Gallery Detail Screen */}
                    <ScrollView
                        contentContainerStyle={{ flexGrow: 1 }}
                        style={{ flex: 1 }}
                    >
                        <View style={{ flex: 1, paddingTop: 30 }}>
                            <GalleryDetailCard imageUrl={details.url} topData={DETAILS} />
                        </View>
                    </ScrollView>
                    {/* <View style={{ height: 25 }} /> */}
                    <View style={{}}>
                        <Button
                            type={"primary"}
                            title={"Save Details"}
                            onPress={() => { handleSaveDetails(); }}
                        />
                    </View>
                </View>
            </PageBackground>
        </View>
    );
};

export default GalleryDetailScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
});