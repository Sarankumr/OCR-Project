import { Asset, CameraOptions, ImageLibraryOptions, launchCamera, launchImageLibrary } from "react-native-image-picker";
import { requestCameraPermission } from "../../../utils/permissions";
import { Alert } from "react-native";
import TextRecognition from 'react-native-text-recognition';


interface FindImageResult {
    uri?: string;
    error?: string;
    status: "success" | "error";
}


interface OcrResult {
    name: string;
    idNumber: string;
    dob: string;
    status: "success" | "error";
}


export const onFindImage = async (source: 'camera' | 'gallery', onLoading?: (loading: boolean) => void): Promise<FindImageResult> => {

    // onLoading?.(true);
    if (source === 'camera') {
        const status = await requestCameraPermission();
        console.log('Camera permission status:', status);
        if (!status) {
            Alert.alert('Permission required', 'Camera permission is required to capture images.');
            return { error: 'Camera permission denied', status: "error" };
        } 
    }

    const commonOptions: CameraOptions | ImageLibraryOptions = {
        mediaType: 'photo',
        quality: 0.8,
        includeBase64: false,
    };

    try {
        if (source === 'camera') {
            const resp = await launchCamera(commonOptions);
            if (resp.didCancel) return { status: "error", error: 'User cancelled image selection' };
            if (resp.errorCode) {
                const errorMsg = resp.errorMessage ?? (resp.errorCode === 'camera_unavailable' ? 'Camera is not available on device' : resp.errorMessage);
                console.log('Camera error', errorMsg);
                return { error: errorMsg, status: "error" };
            }
            const asset: Asset | undefined = resp.assets?.[0];
            const imageUri = asset?.uri;
            if (!imageUri) {
                return { error: 'Image URI is required', status: "error" };
            } else {
                return { uri: imageUri, status: "success" };
            }
        } else {
            const resp = await launchImageLibrary(commonOptions);
            if (resp.didCancel) return { status: "error", error: 'User cancelled image selection' };
            if (resp.errorCode) {
                console.log('Gallery error', resp.errorMessage);
                return { error: resp.errorMessage, status: "error" };
            }
            const asset: Asset | undefined = resp.assets?.[0];
            const imageUri = asset?.uri;
            if (!imageUri) {
                return { error: 'Image URI is required', status: "error" };
            } else {
                return { uri: imageUri, status: "success" };
            }
        }
    } catch (err) {
        console.warn('pickImage error', err);
        return { error: 'An unexpected error occurred', status: "error" };
    }
};


export const runOcrScanner = async (imageUri: string): Promise<OcrResult> => {
    try {
        const result = await TextRecognition.recognize(imageUri);
        console.log('@@@@ OCR result =====>>>>>>', result);
        const text = result.join(' ');
        const nameMatch: any = text.match(/Name[:\s]+([A-Z ]{2,})/i) ?? [];
        const idMatch: any = text.match(/(ID|ID No|ID#)[:\s]*([A-Z0-9-]+)/i) ?? [];
        const dobMatch: any = text.match(/(DOB|Date of Birth)[:\s]*(\d{2}[\/\-]\d{2}[\/\-]\d{2,4})/i) ?? [];
        return {
            name: nameMatch?.[1] || '',
            idNumber: idMatch?.[2] || '',
            dob: dobMatch?.[2] || '',
            status: nameMatch?.[0].length > 0 || idMatch?.[0].length > 0 || dobMatch?.[0].length > 0 ? "success" : "error",
        };
    } catch (err) {
        console.warn('@@@@ OCR failed =====>>>>>>', err);
        return { name: '', idNumber: '', dob: '', status: "error" };
    }
};