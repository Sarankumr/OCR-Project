import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    View,
    Alert,
    TouchableOpacity,
    ActivityIndicator,
    Platform,
    PermissionsAndroid,
} from 'react-native';
import PageBackground from '../../component/page-baground';
import { NavigationProp, ParamListBase, useNavigation } from '@react-navigation/native';
import { Colors } from '../../constants';
import CustomTextInput from '../../component/custom-input';
import { useFormik } from 'formik';
import { LeadDetailsFormData, LocationData } from './typings';
import { leadsValidationSchema } from '../../validation';
import { calculateAgeFromDOB, formatName } from '../../utils/common-utils';
import { getCurrentLocation, reverseGeocode, formatAddress, isValidCoordinate } from '../../utils/location';
import { useDispatch, useSelector } from 'react-redux';
import { addLead, setLeadsError } from '../../store/feature/leads-slice';
import { LeadProps } from '../../store/typings';
import Button from '../../component/button';
import LoaderModal from '../../component/loader-modal';
import PermissionTestScreen from '../permission-test';


export const AddLeadsScreen: React.FC = () => {
    const navigation = useNavigation<NavigationProp<ParamListBase>>();
    const dispatch = useDispatch();

    const [loading, setLoading] = useState(false);
    const [isLocationLoading, setIsLocationLoading] = useState(false);
    const [currentLocation, setCurrentLocation] = useState<LocationData | null>(null);

    const formik = useFormik<LeadDetailsFormData>({
        initialValues: {
            // Personal Information
            firstName: '',
            lastName: '',
            name: '',
            idNumber: '',
            dob: '',
            age: '',
            email: '',
            phone: '',

            // Business Information
            company: '',
            jobTitle: '',
            industry: '',

            // Address Information
            address: '',
            city: '',
            state: '',
            country: '',
            postalCode: '',

            // Location Data
            location: undefined,

            // Lead Information
            leadSource: 'Website',
            status: 'New',
            priority: 'Medium',
            notes: '',

            // System Fields
            url: '',
            id: undefined,
        },
        validationSchema: leadsValidationSchema,
        onSubmit: async (values, { setSubmitting }) => {
            setLoading(true);
            try {
                const timestamp = Date.now();
                const uniqueId = timestamp.toString();

                // Create the lead object
                const newLead: LeadProps = {
                    id: uniqueId,
                    firstName: values.firstName,
                    lastName: values.lastName,
                    name: values.name || `${values.firstName} ${values.lastName}`.trim(),
                    idNumber: values.idNumber,
                    dob: values.dob,
                    age: values.age,
                    email: values.email,
                    phone: values.phone,
                    company: values.company,
                    jobTitle: values.jobTitle,
                    industry: values.industry,
                    address: values.address,
                    city: values.city,
                    state: values.state,
                    country: values.country,
                    postalCode: values.postalCode,
                    latitude: values.location?.latitude || 0,
                    longitude: values.location?.longitude || 0,
                    leadSource: values.leadSource,
                    status: values.status,
                    priority: values.priority,
                    notes: values.notes,
                    url: values.url,
                    createdAt: timestamp,
                    updatedAt: timestamp,
                };

                dispatch(addLead(newLead));

                setTimeout(() => {
                    globalThis.toast.show({
                        data: {
                            message: `Lead "${newLead.name}" created successfully!`,
                            type: 'success'
                        }
                    });
                    navigation.goBack();
                    setLoading(false);
                }, 3000);

            } catch (error) {
                console.error('Error saving lead:', error);
                dispatch(setLeadsError('Failed to save lead. Please try again.'));
                globalThis.toast.show({
                    data: {
                        message: `Failed to save lead. Please try again.`,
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

    // Auto-generate full name from first and last name
    useEffect(() => {
        if (formik.values.firstName || formik.values.lastName) {
            const fullName = `${formik.values.firstName} ${formik.values.lastName}`.trim();
            formik.setFieldValue('name', fullName);
        }
    }, [formik.values.firstName, formik.values.lastName]);

    // Request location permission
    const requestLocationPermission = async (): Promise<boolean> => {
        if (Platform.OS === 'android') {
            try {
                const granted = await PermissionsAndroid.request(
                    PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
                    {
                        title: 'Location Permission',
                        message: 'This app needs access to your location to auto-fill address details.',
                        buttonNeutral: 'Ask Me Later',
                        buttonNegative: 'Cancel',
                        buttonPositive: 'OK',
                    }
                );
                return granted === PermissionsAndroid.RESULTS.GRANTED;
            } catch (err) {
                console.warn(err);
                return false;
            }
        }
        return true; // iOS handles permissions automatically
    };

    // Auto-detect current location
    const handleAutoDetectLocation = async () => {
        setIsLocationLoading(true);

        try {
            const hasPermission = await requestLocationPermission();
            if (!hasPermission) {
                Alert.alert(
                    'Permission Required',
                    'Location permission is required to auto-detect your address.'
                );
                return;
            }

            const position = await getCurrentLocation();
            const locationData = await reverseGeocode(position.latitude, position.longitude);

            setCurrentLocation(locationData);

            // Auto-fill form fields
            formik.setFieldValue('location', locationData);
            formik.setFieldValue('address', locationData.address || '');
            formik.setFieldValue('city', locationData.city || '');
            formik.setFieldValue('state', locationData.state || '');
            formik.setFieldValue('country', locationData.country || '');
            formik.setFieldValue('postalCode', locationData.postalCode || '');

            globalThis.toast.show({
                data: {
                    message: 'Location detected successfully!',
                    type: 'success'
                }
            });
        } catch (error) {
            console.error('Location detection error:', error);
            Alert.alert(
                'Location Error',
                'Unable to detect your current location. Please enter the address manually.'
            );
        } finally {
            setIsLocationLoading(false);
        }
    };

    // Lead source options
    const leadSources = ['Website', 'Social Media', 'Referral', 'Cold Call', 'Email Campaign', 'Event', 'Advertisement', 'Other'];
    const statuses = ['New', 'Contacted', 'Qualified', 'Proposal', 'Negotiation', 'Closed Won', 'Closed Lost'];
    const priorities = ['Low', 'Medium', 'High', 'Urgent'];

    return (
        <View style={{ flex: 1 }}>
            <PageBackground
                title={"Add New Lead"}
                isHeader
                onActionBack={() => { navigation.goBack(); }}
            >
                <View style={styles.container}>
                    <ScrollView
                        contentContainerStyle={{ flexGrow: 1 }}
                        style={{ flex: 1 }}
                        showsVerticalScrollIndicator={false}
                    >
                        {/* Personal Information Section */}
                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>Personal Information</Text>

                            <CustomTextInput
                                label={"First Name"}
                                value={formik.values.firstName}
                                onChangeText={(text) => formik.setFieldValue('firstName', formatName(text))}
                                onBlur={() => formik.setFieldTouched('firstName', true)}
                                placeholder={"Enter first name..."}
                                errorMessage={formik.touched.firstName && formik.errors.firstName ? formik.errors.firstName : undefined}
                            />

                            <CustomTextInput
                                label={"Last Name"}
                                value={formik.values.lastName}
                                onChangeText={(text) => formik.setFieldValue('lastName', formatName(text))}
                                onBlur={() => formik.setFieldTouched('lastName', true)}
                                placeholder={"Enter last name..."}
                                errorMessage={formik.touched.lastName && formik.errors.lastName ? formik.errors.lastName : undefined}
                            />

                            <CustomTextInput
                                label={"Full Name"}
                                value={formik.values.name}
                                onChangeText={(text) => formik.setFieldValue('name', text)}
                                onBlur={() => formik.setFieldTouched('name', true)}
                                placeholder={"Full name (auto-generated)..."}
                                isDisabled={true}
                                errorMessage={formik.touched.name && formik.errors.name ? formik.errors.name : undefined}
                            />

                            <CustomTextInput
                                label={"Email"}
                                value={formik.values.email}
                                onChangeText={(text) => formik.setFieldValue('email', text.toLowerCase())}
                                onBlur={() => formik.setFieldTouched('email', true)}
                                placeholder={"Enter email address..."}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                errorMessage={formik.touched.email && formik.errors.email ? formik.errors.email : undefined}
                            />

                            <CustomTextInput
                                label={"Phone Number"}
                                value={formik.values.phone}
                                onChangeText={(text) => formik.setFieldValue('phone', text.replace(/[^0-9+]/g, ''))}
                                onBlur={() => formik.setFieldTouched('phone', true)}
                                placeholder={"Enter phone number..."}
                                keyboardType="phone-pad"
                                errorMessage={formik.touched.phone && formik.errors.phone ? formik.errors.phone : undefined}
                            />

                            <CustomTextInput
                                label={"ID Number"}
                                value={formik.values.idNumber}
                                onChangeText={(text) => formik.setFieldValue('idNumber', text.toUpperCase())}
                                onBlur={() => formik.setFieldTouched('idNumber', true)}
                                placeholder={"Enter ID number..."}
                                errorMessage={formik.touched.idNumber && formik.errors.idNumber ? formik.errors.idNumber : undefined}
                            />

                            <CustomTextInput
                                label={"Date of Birth"}
                                value={formik.values.dob}
                                onChangeText={(text) => {
                                    formik.setFieldValue('dob', text);
                                    // Calculate age in real-time
                                    const calculatedAge = calculateAgeFromDOB(text);
                                    formik.setFieldValue('age', calculatedAge);
                                }}
                                onBlur={() => formik.setFieldTouched('dob', true)}
                                placeholder={"Enter date of birth (DD/MM/YYYY)..."}
                                errorMessage={formik.touched.dob && formik.errors.dob ? formik.errors.dob : undefined}
                            />

                            <CustomTextInput
                                label={"Age"}
                                value={formik.values.age}
                                onChangeText={(text) => formik.setFieldValue('age', text)}
                                onBlur={() => formik.setFieldTouched('age', true)}
                                placeholder={"Age (auto-calculated)..."}
                                isDisabled={true}
                                errorMessage={formik.touched.age && formik.errors.age ? formik.errors.age : undefined}
                            />
                        </View>

                        <View style={styles.divider} />

                        {/* Business Information Section */}
                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>Business Information (Optional)</Text>

                            <CustomTextInput
                                label={"Company"}
                                value={formik.values.company}
                                onChangeText={(text) => formik.setFieldValue('company', text)}
                                onBlur={() => formik.setFieldTouched('company', true)}
                                placeholder={"Enter company name..."}
                                errorMessage={formik.touched.company && formik.errors.company ? formik.errors.company : undefined}
                            />

                            <CustomTextInput
                                label={"Job Title"}
                                value={formik.values.jobTitle}
                                onChangeText={(text) => formik.setFieldValue('jobTitle', text)}
                                onBlur={() => formik.setFieldTouched('jobTitle', true)}
                                placeholder={"Enter job title..."}
                                errorMessage={formik.touched.jobTitle && formik.errors.jobTitle ? formik.errors.jobTitle : undefined}
                            />

                            <CustomTextInput
                                label={"Industry"}
                                value={formik.values.industry}
                                onChangeText={(text) => formik.setFieldValue('industry', text)}
                                onBlur={() => formik.setFieldTouched('industry', true)}
                                placeholder={"Enter industry..."}
                                errorMessage={formik.touched.industry && formik.errors.industry ? formik.errors.industry : undefined}
                            />
                        </View>

                        <View style={styles.divider} />

                        {/* Location Section */}
                        <View style={styles.section}>
                            <View style={styles.locationHeader}>
                                <Text style={[styles.sectionTitle, { top: 10 }]}>Location & Address</Text>
                                <TouchableOpacity
                                    style={styles.autoDetectButton}
                                    onPress={handleAutoDetectLocation}
                                    disabled={isLocationLoading}
                                >
                                    {isLocationLoading ? (
                                        <ActivityIndicator size="small" color={Colors.white} />
                                    ) : (
                                        <Text style={styles.autoDetectButtonText}>Auto-Detect</Text>
                                    )}
                                </TouchableOpacity>
                            </View>

                            <CustomTextInput
                                label={"Address"}
                                value={formik.values.address}
                                onChangeText={(text) => formik.setFieldValue('address', text)}
                                onBlur={() => formik.setFieldTouched('address', true)}
                                placeholder={"Enter street address..."}
                                multiline={true}
                                isNoteView={true}
                                numberOfLines={2}
                                errorMessage={formik.touched.address && formik.errors.address ? formik.errors.address : undefined}
                            />

                            <CustomTextInput
                                label={"City"}
                                value={formik.values.city}
                                onChangeText={(text) => formik.setFieldValue('city', text)}
                                onBlur={() => formik.setFieldTouched('city', true)}
                                placeholder={"Enter city..."}
                                errorMessage={formik.touched.city && formik.errors.city ? formik.errors.city : undefined}
                            />

                            <CustomTextInput
                                label={"State/Province"}
                                value={formik.values.state}
                                onChangeText={(text) => formik.setFieldValue('state', text)}
                                onBlur={() => formik.setFieldTouched('state', true)}
                                placeholder={"Enter state or province..."}
                                errorMessage={formik.touched.state && formik.errors.state ? formik.errors.state : undefined}
                            />

                            <CustomTextInput
                                label={"Country"}
                                value={formik.values.country}
                                onChangeText={(text) => formik.setFieldValue('country', text)}
                                onBlur={() => formik.setFieldTouched('country', true)}
                                placeholder={"Enter country..."}
                                errorMessage={formik.touched.country && formik.errors.country ? formik.errors.country : undefined}
                            />

                            <CustomTextInput
                                label={"Postal Code"}
                                value={formik.values.postalCode}
                                onChangeText={(text) => formik.setFieldValue('postalCode', text.toUpperCase())}
                                onBlur={() => formik.setFieldTouched('postalCode', true)}
                                placeholder={"Enter postal code..."}
                                errorMessage={formik.touched.postalCode && formik.errors.postalCode ? formik.errors.postalCode : undefined}
                            />

                            {currentLocation && (
                                <View style={styles.locationInfo}>
                                    <Text style={styles.locationInfoText}>
                                        📍 Detected Location: {formatAddress(currentLocation)}
                                    </Text>
                                    <Text style={styles.coordinatesText}>
                                        Coordinates: {currentLocation.latitude.toFixed(6)}, {currentLocation.longitude.toFixed(6)}
                                    </Text>
                                </View>
                            )}
                        </View>

                        <View style={styles.divider} />

                        {/* Lead Information Section */}
                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>Lead Information</Text>

                            {/* Note: In a real app, these would be dropdown/picker components */}
                            <CustomTextInput
                                label={"Lead Source"}
                                value={formik.values.leadSource}
                                onChangeText={(text) => formik.setFieldValue('leadSource', text)}
                                onBlur={() => formik.setFieldTouched('leadSource', true)}
                                placeholder={"Select lead source..."}
                                errorMessage={formik.touched.leadSource && formik.errors.leadSource ? formik.errors.leadSource : undefined}
                            />

                            <CustomTextInput
                                label={"Status"}
                                value={formik.values.status}
                                onChangeText={(text) => formik.setFieldValue('status', text)}
                                onBlur={() => formik.setFieldTouched('status', true)}
                                placeholder={"Select status..."}
                                errorMessage={formik.touched.status && formik.errors.status ? formik.errors.status : undefined}
                            />

                            <CustomTextInput
                                label={"Priority"}
                                value={formik.values.priority}
                                onChangeText={(text) => formik.setFieldValue('priority', text)}
                                onBlur={() => formik.setFieldTouched('priority', true)}
                                placeholder={"Select priority..."}
                                errorMessage={formik.touched.priority && formik.errors.priority ? formik.errors.priority : undefined}
                            />

                            <CustomTextInput
                                label={"Notes (Optional)"}
                                value={formik.values.notes}
                                onChangeText={(text) => formik.setFieldValue('notes', text)}
                                onBlur={() => formik.setFieldTouched('notes', true)}
                                placeholder={"Enter additional notes..."}
                                multiline={true}
                                numberOfLines={3}
                                isNoteView
                                errorMessage={formik.touched.notes && formik.errors.notes ? formik.errors.notes : undefined}
                            />

                            <CustomTextInput
                                label={"Image URL"}
                                value={formik.values.url}
                                onChangeText={(text) => formik.setFieldValue('url', text)}
                                onBlur={() => formik.setFieldTouched('url', true)}
                                placeholder={"Enter image URL or file path..."}
                                errorMessage={formik.touched.url && formik.errors.url ? formik.errors.url : undefined}
                            />
                        </View>

                    </ScrollView>
                    <View>
                        {/* Submit Button */}
                        <Button
                            title={"Create Lead"}
                            onPress={() => formik.handleSubmit()}
                            loading={formik.isSubmitting}
                        />
                    </View>
                </View>
                <LoaderModal visible={loading} />
            </PageBackground>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        marginTop: 20,
    },
    section: {
        marginBottom: 25,
        paddingHorizontal: 5,
        gap: 5
    },
    sectionTitle: {
        fontSize: 18,
        color: Colors.black,
        fontWeight: 'bold',
        marginBottom: 15,
        paddingBottom: 5,
    },
    locationHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    autoDetectButton: {
        backgroundColor: Colors.primary,
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderRadius: 6,
        alignItems: 'center',
    },
    autoDetectButtonText: {
        color: Colors.white,
        fontSize: 12,
        fontWeight: '500',
    },
    locationInfo: {
        backgroundColor: Colors.gray100,
        padding: 12,
        borderRadius: 8,
        marginTop: 10,
        borderLeftWidth: 3,
        borderLeftColor: Colors.success,
    },
    locationInfoText: {
        fontSize: 14,
        color: Colors.black,
        fontWeight: '500',
        marginBottom: 4,
    },
    coordinatesText: {
        fontSize: 12,
        color: Colors.gray600,
        fontStyle: 'italic',
    },
    submitButton: {
        backgroundColor: Colors.primary || '#007AFF',
        paddingVertical: 15,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        // marginTop: 20,
        marginHorizontal: 5,
        minHeight: 50,
    },
    submitButtonDisabled: {
        backgroundColor: Colors.gray400 || '#6c757d',
    },
    submitButtonText: {
        color: Colors.white,
        fontSize: 16,
        fontWeight: '600',
    },
    formText: {
        fontSize: 16,
        color: Colors.black,
        fontWeight: '500',
    },
    divider: {
        height: 1,
        backgroundColor: Colors.gray900,
        marginBottom: 25,
    },
});
