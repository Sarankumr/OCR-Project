// CameraScreen.tsx (fixed)
import React, { useState } from 'react';
import {
    View,
    Text,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    Image,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';

import PageBackground from '../../component/page-baground';
import { NavigationActionProp } from '../../navigation/navigation-prop';
import { Colors, Images } from '../../constants';

import GalleryTab from './component/gallery-tab';
import LoaderModal from '../../component/loader-modal';
import Button from '../../component/button';
import { onFindImage, runOcrScanner } from './utils/camera-utils';
import { ROUTE } from '../../navigation/route-nav';
import CameraTab from './component/camera-tab';

const CameraScreen: React.FC = () => {


    const navigation = useNavigation<NavigationActionProp>();

    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [onSelectedRadio, setOnSelectedRadio] = useState<'camera' | 'gallery' | string>('gallery');
    const [selectedImage, setSelectedImage] = React.useState<string | undefined>(undefined);

    const RADIO_ARRAY = [
        { label: 'Open Camera', value: 'camera' },
        { label: 'Upload from Gallery', value: 'gallery' },
    ];


    const onHandleImageDescript = async () => {
        setIsLoading(true);
        if (!selectedImage) {
            globalThis.toast.show({ data: { message: 'No image selected.', type: 'error' } });
            setIsLoading(false);
            return;
        }
        try {
            if (selectedImage) {
                const { name, idNumber, dob, status } = await runOcrScanner(selectedImage);
                console.log('OCR Results:', { name, idNumber, dob, status });
                if (status === "success") {
                    // alert(`Name: ${name}\nID Number: ${idNumber}\nDOB: ${dob}`);
                    navigation.navigate(ROUTE.galleryDetail, { details: { name, idNumber, dob, url: selectedImage } });
                    globalThis.toast.show({ data: { message: 'Image processed successfully!', type: 'success' } });
                } else {
                    globalThis.toast.show({ data: { message: 'No text recognized in the image.', type: 'error' } });
                }
            }
        } catch (error) {
            globalThis.toast.show({ data: { message: 'Error occurred while running OCR. Please try again later.', type: 'error' } });
            console.error('Error occurred while running OCR:', error);
        }
        setIsLoading(false);
    };


    const onHandleSelectImage = async () => {
        // onLoading?.(true);
        const { uri, status, error } = await onFindImage('gallery', setIsLoading);
        if (status === "success") {
            setSelectedImage(uri);
        } else {
            setIsLoading(false);
            globalThis.toast.show({ data: { message: error ?? 'Image selection failed. Please try again.', type: 'error' } });
        }
    };


    return (
        <View style={{ flex: 1 }}>
            <LoaderModal visible={isLoading} />
            <PageBackground
                isHeader={true}
                title={'Camera OCR'}
                onActionBack={() => { navigation.goBack(); }}
            >
                <View style={{ flex: 1 }}>
                    <ScrollView
                        style={{ flex: 1 }}
                        contentContainerStyle={styles.container}
                        keyboardShouldPersistTaps={"handled"}
                        showsVerticalScrollIndicator={false}
                    >
                        <View style={styles.radioMainContainer}>
                            {RADIO_ARRAY.map((option, index) => (
                                <TouchableOpacity
                                    key={index}
                                    onPress={() => { setOnSelectedRadio(option?.value); }}
                                >
                                    <View style={styles.radiobtnContainer}>
                                        <Image
                                            source={option.value === onSelectedRadio ? Images.radioButtonChecked : Images.radioButtonOff}
                                            style={{ width: 24, height: 24, tintColor: option.value === onSelectedRadio ? Colors.primary : Colors.gray500 }}
                                        />
                                        <Text style={styles.radioLabel}>{option.label}</Text>
                                    </View>
                                </TouchableOpacity>
                            ))}
                        </View>
                        <View style={{}}>
                            {onSelectedRadio === 'gallery' && <GalleryTab onLoading={setIsLoading} onImageSelected={setSelectedImage} isImageSelected={selectedImage} />}
                            {onSelectedRadio === 'camera' && <CameraTab onLoading={setIsLoading} onImageSelected={setSelectedImage} isImageSelected={selectedImage} />}
                        </View>
                    </ScrollView>
                    <View style={styles.buttonContainer}>
                        <View style={{ flex: 1 }}>
                            <Button title={"Retake"} isDisabled={!selectedImage} onPress={() => onHandleSelectImage()} type={"outline"} />
                        </View>
                        <View style={{ flex: 1 }}>
                            <Button title={"Use Image"} isDisabled={!selectedImage} onPress={() => { onHandleImageDescript() }} type={"primary"} />
                        </View>
                    </View>
                </View>
            </PageBackground>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        marginVertical: 10,
    },
    fieldRow: {
        marginVertical: 10,
    },
    input: {
        borderWidth: 1,
        padding: 8,
        marginTop: 6,
    },
    radiobtnContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 10,
    },
    radioLabel: {
        marginLeft: 10,
        fontSize: 16,
        color: '#000',
        fontWeight: '500',
    },
    radioMainContainer: {
        flexDirection: 'row',
        gap: 20,
        marginVertical: 10,
        justifyContent: 'center',
    },
    imagePreviewContainer: {
        marginVertical: 15,
        alignItems: 'center',
    },
    previewLabel: {
        fontSize: 16,
        fontWeight: '600',
        color: '#000',
        marginBottom: 10,
    },
    imagePreview: {
        width: 200,
        height: 150,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#ddd',
    },
    imageIconeStyle: {
        width: 50,
        height: 50,
        resizeMode: 'contain',
        alignSelf: 'center',
        marginVertical: 15,
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 20,
        // marginVertical: 15,
    },
});

export default CameraScreen;
