import * as Yup from 'yup';

// Gallery details validation schema using Yup (React Native friendly)
export const galleryDetailsSchema = Yup.object().shape({
    name: Yup.string()
        .required('Name is required')
        .min(2, 'Name must be at least 2 characters')
        .max(100, 'Name must not exceed 100 characters')
        .matches(
            /^[a-zA-Z\s'-]+$/,
            'Name can only contain letters, spaces, hyphens, and apostrophes'
        ),

    idNumber: Yup.string()
        .required('ID Number is required')
        .matches(/^[A-Z0-9]+$/, 'ID Number must contain only uppercase letters and numbers')
        .min(3, 'ID Number must be at least 3 characters')
        .max(20, 'ID Number must not exceed 20 characters'),

    dob: Yup.string()
        .required('Date of Birth is required')
        .matches(
            /^(\d{2})\/(\d{2})\/(\d{4})$|^(\d{4})-(\d{2})-(\d{2})$/,
            'Date of Birth must be in DD/MM/YYYY or YYYY-MM-DD format'
        )
        .test('is-valid-date', 'Please enter a valid date', function (value) {
            if (!value) return false;

            let parsedDate: Date;
            if (value.includes('/')) {
                const [day, month, year] = value.split('/');
                parsedDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
            } else {
                parsedDate = new Date(value);
            }

            // Check if the date is valid
            return !isNaN(parsedDate.getTime());
        })
        .test('is-adult', 'Must be at least 18 years old', function (value) {
            if (!value) return false;

            let parsedDate: Date;
            if (value.includes('/')) {
                const [day, month, year] = value.split('/');
                parsedDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
            } else {
                parsedDate = new Date(value);
            }

            const today = new Date();
            const minAge = new Date(today.getFullYear() - 18, today.getMonth(), today.getDate());

            return parsedDate <= minAge;
        })
        .test('not-future', 'Date of Birth cannot be in the future', function (value) {
            if (!value) return false;

            let parsedDate: Date;
            if (value.includes('/')) {
                const [day, month, year] = value.split('/');
                parsedDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
            } else {
                parsedDate = new Date(value);
            }

            const today = new Date();
            return parsedDate <= today;
        }),

    url: Yup.string()
        .required('URL is required')
        .test('is-valid-url-or-path', 'Must be a valid image URL or file path', function (value) {
            if (!value) return false;

            // Check if it's a valid file path or URL
            const urlPattern = /^(https?:\/\/)|(file:\/\/)|(\.\/)|(\/)|(~\/)/;
            const fileExtensionPattern = /\.(jpg|jpeg|png|gif|bmp|webp)$/i;

            return urlPattern.test(value) || fileExtensionPattern.test(value) || value.startsWith('/');
        }),

    id: Yup.number().optional(), // Optional as it might be generated
});

export interface GalleryDetailsFormData {
    name: string;
    idNumber: string;
    dob: string;
    url: string;
    id?: number;
    age?: string;
}

// Initial values for the form
export const getInitialValues = (details?: any): GalleryDetailsFormData => ({
    name: details?.name || '',
    idNumber: details?.idNumber || '',
    dob: details?.dob || '',
    url: details?.url || '',
    id: details?.id,
});
