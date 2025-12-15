import React, { use, useEffect } from "react";
import { Dimensions, Image, PermissionsAndroid, Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Colors, Images } from "../../../constants";
import { onFindImage, runOcrScanner } from "../utils/camera-utils";
import LoaderModal from "../../../component/loader-modal";

const { width, height } = Dimensions.get('window');


interface GalleryTabProps {
    isImageSelected?: string | undefined;
    onLoading?: (loading: boolean) => void;
    onImageSelected?: (imageUri: string) => void;
}


const GalleryTab: React.FC<GalleryTabProps> = ({ onLoading, onImageSelected, isImageSelected }) => {

    const [selectedImage, setSelectedImage] = React.useState<string | undefined>(undefined);


    useEffect(() => {
        if (isImageSelected) {
            setSelectedImage(isImageSelected);
        }
    }, [isImageSelected]);

    const onHandleSelectImage = async () => {
        // onLoading?.(true);
        const { uri, status, error } = await onFindImage('gallery');
        if (status === "success") {
            setSelectedImage(uri);
            onImageSelected?.(uri!);
        } else {
            onLoading?.(false);
            globalThis.toast.show({ data: { message: error || 'Image selection failed. Please try again.', type: 'error' } });
        }
    };

    return (
        <View style={style.container}>
            <View>
                {selectedImage ? (
                    <View style={{ marginTop: 30 }}>
                        <View>
                            <Image source={{ uri: selectedImage }} style={style.previewImageWrapper} />
                            {/* <TouchableOpacity
                                style={style.closeIconContainer}
                                onPress={() => setSelectedImage(undefined)}
                            >
                                <Image source={Images.close} style={style.closeIconStyle} />
                            </TouchableOpacity> */}
                        </View>
                        <View style={{ flex: 1 }}>
                            <View style={{ height: 15 }} />
                            <Text style={style.imageInfoText}>Image Info:</Text>
                            <Text style={style.imageUriText}>{selectedImage}</Text>
                        </View>
                    </View>
                ) : (
                    <TouchableOpacity style={style.galleryContainer} onPress={onHandleSelectImage}>
                        <View>
                            <Image source={Images.gallery} style={style.imageIconeStyle} />
                            <Text style={style.selectImgText}>Select Image</Text>
                        </View>
                    </TouchableOpacity>
                )
                }
            </View>

        </View>
    );
};


const style = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    imageIconeStyle: {
        width: 50,
        height: 50,
        resizeMode: 'contain',
        alignSelf: 'center',
        marginTop: 15,
    },
    selectImgText: {
        marginTop: 10,
        fontSize: 15,
        color: '#000',
        fontWeight: '500',
    },
    previewImageWrapper: {
        width: width * 0.9,
        height: 180,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#ddd',
        resizeMode: 'stretch',
    },
    closeIconStyle: {
        width: 25,
        height: 25,
        resizeMode: 'contain',
        tintColor: '#fff',
    },
    closeIconContainer: {
        position: 'absolute',
        top: -10,
        right: -0,
        backgroundColor: Colors.error,
        borderRadius: 100,
        padding: 5,
    },
    imageInfoText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#000',
        marginBottom: 6,
    },
    imageUriText: {
        fontSize: 14,
        color: '#333',
    },
    galleryContainer: {
        justifyContent: 'center',
        alignItems: 'center',
        width: width * 0.9,
        height: 180,
        borderWidth: 2,
        borderColor: '#ddd',
        borderRadius: 8,
        borderStyle: 'dashed',
        marginTop: 30
    },
});
export default GalleryTab;