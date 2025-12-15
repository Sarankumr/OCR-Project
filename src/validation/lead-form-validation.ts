import * as Yup from 'yup';

// Comprehensive leads validation schema using Yup (React Native friendly)
export const leadsValidationSchema = Yup.object().shape({
  // Personal Information
  firstName: Yup.string()
    .required('First name is required')
    .min(2, 'First name must be at least 2 characters')
    .max(50, 'First name must not exceed 50 characters')
    .matches(
      /^[a-zA-Z\s'-]+$/,
      'First name can only contain letters, spaces, hyphens, and apostrophes'
    ),

  lastName: Yup.string()
    .required('Last name is required')
    .min(2, 'Last name must be at least 2 characters')
    .max(50, 'Last name must not exceed 50 characters')
    .matches(
      /^[a-zA-Z\s'-]+$/,
      'Last name can only contain letters, spaces, hyphens, and apostrophes'
    ),

  name: Yup.string()
    .required('Name is required')
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must not exceed 100 characters')
    .matches(
      /^[a-zA-Z\s'-]+$/,
      'Name can only contain letters, spaces, hyphens, and apostrophes'
    ),

  email: Yup.string()
    .required('Email is required')
    .email('Please enter a valid email address')
    .max(100, 'Email must not exceed 100 characters'),

  phone: Yup.string()
    .required('Phone number is required')
    .matches(
      /^[\+]?[1-9][\d]{0,15}$/,
      'Please enter a valid phone number'
    )
    .min(10, 'Phone number must be at least 10 digits')
    .max(15, 'Phone number must not exceed 15 digits'),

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
    .test('is-valid-date', 'Please enter a valid date', function(value) {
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
    .test('is-adult', 'Must be at least 18 years old', function(value) {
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
    .test('not-future', 'Date of Birth cannot be in the future', function(value) {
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

  age: Yup.string()
    .required('Age is required')
    .matches(/^\d+$/, 'Age must be a number')
    .test('min-age', 'Must be at least 18 years old', function(value) {
      return value ? parseInt(value) >= 18 : false;
    })
    .test('max-age', 'Age cannot exceed 120 years', function(value) {
      return value ? parseInt(value) <= 120 : false;
    }),

  // Business Information
  company: Yup.string()
    .max(100, 'Company name must not exceed 100 characters'),

  jobTitle: Yup.string()
    .max(100, 'Job title must not exceed 100 characters'),

  industry: Yup.string()
    .max(50, 'Industry must not exceed 50 characters'),

  // Address Information
  address: Yup.string()
    .required('Address is required')
    .min(5, 'Address must be at least 5 characters')
    .max(200, 'Address must not exceed 200 characters'),

  city: Yup.string()
    .required('City is required')
    .min(2, 'City must be at least 2 characters')
    .max(50, 'City must not exceed 50 characters'),

  state: Yup.string()
    .required('State is required')
    .min(2, 'State must be at least 2 characters')
    .max(50, 'State must not exceed 50 characters'),

  country: Yup.string()
    .required('Country is required')
    .min(2, 'Country must be at least 2 characters')
    .max(50, 'Country must not exceed 50 characters'),

  postalCode: Yup.string()
    .required('Postal code is required')
    .matches(/^[A-Za-z0-9\s-]{3,10}$/, 'Please enter a valid postal code'),

  // Lead Information
  leadSource: Yup.string()
    .required('Lead source is required')
    .oneOf(
      ['Website', 'Social Media', 'Referral', 'Cold Call', 'Email Campaign', 'Event', 'Advertisement', 'Other'],
      'Please select a valid lead source'
    ),

  status: Yup.string()
    .required('Status is required')
    .oneOf(
      ['New', 'Contacted', 'Qualified', 'Proposal', 'Negotiation', 'Closed Won', 'Closed Lost'],
      'Please select a valid status'
    ),

  priority: Yup.string()
    .required('Priority is required')
    .oneOf(['Low', 'Medium', 'High', 'Urgent'], 'Please select a valid priority'),

  notes: Yup.string()
    .max(500, 'Notes must not exceed 500 characters'),

  url: Yup.string()
    .required('URL is required')
    .test('is-valid-url-or-path', 'Must be a valid image URL or file path', function(value) {
      if (!value) return false;
      
      // Check if it's a valid file path or URL
      const urlPattern = /^(https?:\/\/)|(file:\/\/)|(\.\/)|(\/)|(~\/)/;
      const fileExtensionPattern = /\.(jpg|jpeg|png|gif|bmp|webp)$/i;
      
      return urlPattern.test(value) || fileExtensionPattern.test(value) || value.startsWith('/');
    }),

  id: Yup.number().optional(), // Optional as it might be generated
});

// Export the type of the validation schema
export type LeadsFormValidationSchema = Yup.InferType<typeof leadsValidationSchema>;

// Alternative: Export the inferred type directly for form data
export type LeadFormData = Yup.InferType<typeof leadsValidationSchema>;