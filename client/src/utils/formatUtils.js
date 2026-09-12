/**
 * Tiện ích định dạng tiền tệ và số liệu cho toàn bộ ứng dụng
 */

/**
 * Định dạng số thành tiền tệ VND (ví dụ: 120.000 ₫)
 * @param {number|string} value - Giá trị cần format
 * @returns {string} Chuỗi tiền tệ định dạng vi-VN
 */
export const formatVND = (value) => {
  const num = Number(value);
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(Number.isFinite(num) ? num : 0);
};

/**
 * Định dạng số thông thường có phân cách hàng nghìn (ví dụ: 1.234)
 * @param {number|string} value
 * @returns {string}
 */
export const formatNumber = (value) => {
  const num = Number(value);
  return new Intl.NumberFormat("vi-VN").format(Number.isFinite(num) ? num : 0);
};

export const formatPrice = formatVND;
export const formatCurrency = formatVND;

export default {
  formatVND,
  formatPrice,
  formatCurrency,
  formatNumber,
};
