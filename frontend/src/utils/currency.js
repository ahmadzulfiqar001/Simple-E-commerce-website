// 1 USD = 278 PKR (fixed rate)
export const USD_TO_PKR = 278;

/**
 * Convert USD amount to PKR and format with ₨ symbol.
 * @param {number} usdAmount
 * @returns {string}  e.g. "₨ 27,800"
 */
export function formatPKR(usdAmount) {
  if (usdAmount === undefined || usdAmount === null || isNaN(usdAmount)) return '₨ 0';
  const pkr = usdAmount * USD_TO_PKR;
  return `₨ ${pkr.toLocaleString('en-PK', { maximumFractionDigits: 0 })}`;
}
