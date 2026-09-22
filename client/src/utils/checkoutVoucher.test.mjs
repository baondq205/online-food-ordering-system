import assert from "node:assert/strict";
import { test } from "node:test";
import { calculateVoucherDiscount, getVoucherUnavailableReason } from "./checkoutVoucher.js";

const now = new Date(2026, 8, 19, 12);
const voucher = {
  id: 7,
  status: "ACTIVE",
  restaurantId: 10,
  discountType: "PERCENTAGE",
  discountValue: 20,
  maxDiscountAmount: 30000,
  minOrderAmount: 100000,
  usageLimit: 100,
  usedCount: 1,
  startDate: "01-09-2026 00:00:00",
  endDate: "30-09-2026 23:59:59",
};
const reason = (changes = {}, restaurantId = 10, amount = 100000) =>
  getVoucherUnavailableReason({ ...voucher, ...changes }, restaurantId, amount, now);

test("accepts the minimum spend and global vouchers, including string IDs", () => {
  assert.equal(reason({}, "10"), "");
  assert.equal(reason({ restaurantId: null }, 20), "");
});

test("rechecks eligibility when the restaurant or cart amount changes", () => {
  assert.equal(reason({}, 20), "Không áp dụng cho quán này");
  assert.match(reason({}, 10, 99999), /Đơn tối thiểu/);
});

test("rejects inactive, upcoming, expired, and exhausted vouchers", () => {
  assert.equal(reason({ status: "INACTIVE" }), "Voucher đang tạm ngưng");
  assert.equal(reason({ startDate: "20-09-2026 00:00:00" }), "Chưa đến thời gian áp dụng");
  assert.equal(reason({ endDate: "18-09-2026 23:59:59" }), "Voucher đã hết hạn");
  assert.equal(reason({ usedCount: 100 }), "Đã hết lượt sử dụng");
  assert.equal(reason({ usedCount: 101 }), "Đã hết lượt sử dụng");
});

test("calculates percentage discounts with the backend maximum, including zero", () => {
  assert.equal(calculateVoucherDiscount(voucher, "100000"), 20000);
  assert.equal(calculateVoucherDiscount(voucher, 200000), 30000);
  assert.equal(calculateVoucherDiscount({ ...voucher, maxDiscountAmount: 0 }, 100000), 0);
});

test("handles fixed discounts, no voucher, and avoids a negative preview total", () => {
  assert.equal(calculateVoucherDiscount(null, 100000), 0);
  assert.equal(calculateVoucherDiscount({ discountType: "FIXED", discountValue: "25000" }, 100000), 25000);
  assert.equal(calculateVoucherDiscount({ discountType: "FIXED", discountValue: 150000 }, 100000), 100000);
});
