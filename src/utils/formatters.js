/**
 * Format amount in Indian Rupees (INR)
 * @param {number} amount
 * @returns {string} Formatted string e.g. ₹1,50,000
 */
export const formatCurrency = (amount = 0) => {
  const num = Number(amount) || 0;
  const formattedNumber = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 2,
    minimumFractionDigits: num % 1 === 0 ? 0 : 2
  }).format(num);
  return `₹${formattedNumber}`;
};

/**
 * Format percentage
 * @param {number} value 
 * @param {number} decimals 
 * @returns {string} Formatted percentage
 */
export const formatPercentage = (value = 0, decimals = 1) => {
  const num = Number(value) || 0;
  return `${num.toFixed(decimals)}%`;
};

/**
 * Capitalize first letter of string
 * @param {string} str 
 * @returns {string}
 */
export const capitalize = (str) => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
};
