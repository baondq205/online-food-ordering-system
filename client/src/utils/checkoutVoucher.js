const formatMoney = (value) => `${Number(value).toLocaleString("vi-VN")} đ`;

function parseVoucherDate(value) {
  if (!value) return null;
  const match = value.match(/^(\d{2})-(\d{2})-(\d{4}) (\d{2}):(\d{2}):(\d{2})$/);
  if (match) {
    const [, day, month, year, hour, minute, second] = match;
    return new Date(+year, +month - 1, +day, +hour, +minute, +second);
  }
  return new Date(value);
}

export function getVoucherUnavailableReason(voucher, restaurantId, orderFee, now = new Date()) {
  if (voucher.status !== "ACTIVE") return "Voucher đang tạm ngưng";
  if (voucher.restaurantId != null && String(voucher.restaurantId) !== String(restaurantId)) {
    return "Không áp dụng cho quán này";
  }
  if (parseVoucherDate(voucher.startDate) > now) return "Chưa đến thời gian áp dụng";
  const endDate = parseVoucherDate(voucher.endDate);
  if (endDate && endDate < now) return "Voucher đã hết hạn";
  if (voucher.usageLimit != null && Number(voucher.usedCount || 0) >= Number(voucher.usageLimit)) {
    return "Đã hết lượt sử dụng";
  }
  if (Number(orderFee) < Number(voucher.minOrderAmount || 0)) {
    return `Đơn tối thiểu ${formatMoney(voucher.minOrderAmount)}`;
  }
  return "";
}

export function calculateVoucherDiscount(voucher, orderFee) {
  if (!voucher) return 0;
  const amount = Number(orderFee);
  const value = Number(voucher.discountValue || 0);
  const discount = voucher.discountType === "PERCENTAGE"
    ? Math.min(amount * value / 100, Number(voucher.maxDiscountAmount ?? 0))
    : voucher.discountType === "FIXED" ? value : 0;
  return Math.max(0, Math.min(amount, discount));
}
