import React, { useCallback, useEffect } from "react";
import {
    Dimensions,
    ScrollView,
    StyleSheet,
    View,
    Text,
    Alert
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useFormik } from 'formik';

import PageBackground from "../../component/page-baground";
import { NavigationActionProp } from "../../navigation/navigation-prop";
import Button from "../../component/button";
import { addImageDetails, incrementIdCounter, selectNextId, selectImageDetails } from "../../store/feature/auth-slice";
import CustomInput from "../../component/custom-input";
import { GalleryDetailsFormData, galleryDetailsSchema } from "../../validation/edit-image-details-yup";
import { calculateAgeFromDOB } from "../../utils/common-utils";


const { width, height } = Dimensions.get('window');



const EditGalleryDetailScreen: React.FC = () => {
    const dispatch = useDispatch();
    const route: any = useRoute();
    const initialDetails = route.params?.details;
    const navigation = useNavigation<NavigationActionProp>();

    // Selectors
    const nextId = useSelector(selectNextId);
    const imageDetails = useSelector(selectImageDetails);

    console.log('Navigated details:', initialDetails, 'imageDetails array:', imageDetails, 'nextId:', nextId);

    const formik = useFormik<GalleryDetailsFormData>({
        initialValues: {
            name: initialDetails?.name || '',
            idNumber: initialDetails?.idNumber || '',
            dob: initialDetails?.dob || '',
            url: initialDetails?.url || '',
            id: initialDetails?.id || undefined,
            age: initialDetails?.age || '',
        },
        validationSchema: galleryDetailsSchema,
        onSubmit: async (values, { setSubmitting }) => {
            try {
                const uniqueId = nextId;
                const detailsWithId = {
                    ...values,
                    id: (values.id || uniqueId).toString()
                };

                dispatch(addImageDetails(detailsWithId));
                dispatch(incrementIdCounter());

                globalThis.toast.show({
                    data: {
                        message: `Details saved successfully!`,
                        type: 'success'
                    }
                });
                navigation.goBack();
            } catch (error) {
                console.error('Error saving details:', error);
                globalThis.toast.show({
                    data: {
                        message: `Failed to save details. Please try again.`,
                        type: 'error'
                    }
                });
            } finally {
                setSubmitting(false);
            }
        },
        validateOnChange: true,
        validateOnBlur: true,
    });

    useEffect(() => {
        const initialDOB = initialDetails?.dob;
        if (initialDOB && !initialDetails?.age) {
            const calculatedAge = calculateAgeFromDOB(initialDOB);
            if (calculatedAge) {
                formik.setFieldValue('age', calculatedAge);
            }
        }
    }, [initialDetails?.dob]); 

  
    const handleSubmit = () => {
        formik.validateForm().then((errors) => {
            if (Object.keys(errors).length > 0) {
                formik.setTouched({
                    name: true,
                    idNumber: true,
                    dob: true,
                    url: true,
                });

                Alert.alert(
                    'Validation Error',
                    'Please fix the errors below before saving.',
                    [{ text: 'OK' }]
                );
            } else {
                formik.handleSubmit();
            }
        });
    };

    return (
        <View style={styles.container}>
            <PageBackground
                isHeader={true}
                title={'Image Details'}
                onActionBack={() => { navigation.goBack(); }}
            >
                <View style={{ flex: 1 }}>
                    <ScrollView
                        contentContainerStyle={{ flexGrow: 1 }}
                        style={{ flex: 1 }}
                    >
                        <View style={{ flex: 1, paddingTop: 30 }}>
                            <CustomInput
                                label={"Name"}
                                value={formik.values.name}
                                onChangeText={(text) => formik.setFieldValue('name', text)}
                                onBlur={() => formik.setFieldTouched('name', true)}
                                placeholder={"Enter Name..."}
                                errorMessage={formik.touched.name && formik.errors.name ? formik.errors.name : undefined}
                            />

                            <CustomInput
                                label={"ID Number"}
                                value={formik.values.idNumber}
                                onChangeText={(text) => formik.setFieldValue('idNumber', text.toUpperCase())}
                                onBlur={() => formik.setFieldTouched('idNumber', true)}
                                placeholder={"Enter ID Number..."}
                                errorMessage={formik.touched.idNumber && formik.errors.idNumber ? formik.errors.idNumber : undefined}
                            />

                            <CustomInput
                                label={"Date of Birth"}
                                value={formik.values.dob}
                                onChangeText={(text) => {
                                    formik.setFieldValue('dob', text);
                                    
                                    // Calculate age in real-time using helper function
                                    const calculatedAge = calculateAgeFromDOB(text);
                                    formik.setFieldValue('age', calculatedAge);
                                }}
                                onBlur={() => formik.setFieldTouched('dob', true)}
                                placeholder={"Enter Date of Birth (DD/MM/YYYY)..."}
                                errorMessage={formik.touched.dob && formik.errors.dob ? formik.errors.dob : undefined}
                            />


                            <CustomInput
                                label={"Age"}
                                value={formik.values.age}
                                onChangeText={(text) => formik.setFieldValue('age', text)}
                                onBlur={() => formik.setFieldTouched('age', true)}
                                placeholder={"Enter Age..."}
                                isDisabled={true}
                                errorMessage={formik.touched.age && formik.errors.age ? formik.errors.age : undefined}
                            />

                            <CustomInput
                                label={"Local URL"}
                                value={formik.values.url}
                                onChangeText={(text) => formik.setFieldValue('url', text)}
                                onBlur={() => formik.setFieldTouched('url', true)}
                                placeholder={"Enter Local URL..."}
                                errorMessage={formik.touched.url && formik.errors.url ? formik.errors.url : undefined}
                            />
                        </View>
                    </ScrollView>
                    {/* <View style={{ height: 25 }} /> */}
                    <View style={{}}>
                        <Button
                            type={"primary"}
                            title={formik.isSubmitting ? "Updating..." : "Update Details"}
                            onPress={handleSubmit}
                            isDisabled={formik.isSubmitting}
                        />
                    </View>
                </View>
            </PageBackground>
        </View>
    );
};


const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    errorContainer: {
        // marginTop: 5,
        marginBottom: 10,
        paddingHorizontal: 15,
    },
    errorText: {
        color: '#FF3B30',
        fontSize: 12,
        fontWeight: '500',
        marginBottom: 2,
    },
});


export default EditGalleryDetailScreen;
