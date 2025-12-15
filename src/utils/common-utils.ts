// Date formatting and validation utilities
export const formatDateForDisplay = (dateString: string): string => {
  if (!dateString) return '';

  // If already in DD/MM/YYYY format, return as is
  if (dateString.includes('/')) {
    return dateString;
  }

  // If in YYYY-MM-DD format, convert to DD/MM/YYYY
  if (dateString.includes('-')) {
    const [year, month, day] = dateString.split('-');
    return `${day}/${month}/${year}`;
  }

  return dateString;
};

export const formatDateForStorage = (dateString: string): string => {
  if (!dateString) return '';

  // If in DD/MM/YYYY format, convert to YYYY-MM-DD
  if (dateString.includes('/')) {
    const [day, month, year] = dateString.split('/');
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  }

  // If already in YYYY-MM-DD format, return as is
  return dateString;
};

export const isValidDate = (dateString: string): boolean => {
  if (!dateString) return false;

  let date: Date;

  if (dateString.includes('/')) {
    const [day, month, year] = dateString.split('/');
    date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
  } else if (dateString.includes('-')) {
    date = new Date(dateString);
  } else {
    return false;
  }

  // Check if the date is valid
  return !isNaN(date.getTime());
};

// ID Number validation helpers
export const formatIdNumber = (idNumber: string): string => {
  // Remove any non-alphanumeric characters and convert to uppercase
  return idNumber.replace(/[^A-Z0-9]/gi, '').toUpperCase();
};

// Name validation helpers
export const formatName = (name: string): string => {
  // Remove extra spaces and capitalize first letter of each word
  return name
    .trim()
    .replace(/\s+/g, ' ')
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
};



export const calculateAgeFromDOB = (dobString: string): string => {
  if (!dobString || dobString.length !== 10) return '';

  const dobParts = dobString.split('/');
  if (dobParts.length === 3) {
    const day = parseInt(dobParts[0], 10);
    const month = parseInt(dobParts[1], 10) - 1; // Month is 0-indexed
    const year = parseInt(dobParts[2], 10);

    if (!isNaN(day) && !isNaN(month) && !isNaN(year) && year > 1900 && year <= new Date().getFullYear()) {
      const dobDate = new Date(year, month, day);
      const today = new Date();

      // Check if it's a valid date and not in the future
      if (dobDate.getTime() && dobDate <= today) {
        let age = today.getFullYear() - dobDate.getFullYear();
        const monthDiff = today.getMonth() - dobDate.getMonth();

        // Adjust age if birthday hasn't occurred this year
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dobDate.getDate())) {
          age--;
        }

        return age.toString();
      }
    }
  }
  return '';
};
