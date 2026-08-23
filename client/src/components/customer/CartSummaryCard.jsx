import { useState } from "react";
import { Form, Button, Badge } from "react-bootstrap";
import {
  Receipt,
  Storefront,
  MapPin,
  Motorcycle,
  Tag,
  NotePencil,
  ArrowRight,
  Sparkle,
  Info,
  CheckCircle,
} from "@phosphor-icons/react";

function CartSummaryCard({
  selectedCart,
  deliveryDistance = 2.5,
  deliveryFee = 15000,
  onOrder,
  isOrdering = false,
}) {
  const [promoCode, setPromoCode] = useState("");
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoError, setPromoError] = useState("");
  const [note, setNote] = useState("");

  const cartItems = selectedCart?.cartItems || selectedCart?.cartItem || [];

  // Tính tạm tính
  const subtotal =
    selectedCart?.totalPrice ??
    cartItems.reduce((sum, item) => {
      const price = Number(item.dish?.price || item.price || 0);
      const qty = Number(item.quantity || 1);
      return sum + price * qty;
    }, 0);

  // Tính giảm giá nếu có áp dụng mã voucher
  const discount = appliedPromo ? appliedPromo.discountAmount : 0;

  // Tổng cộng cuối cùng
  const grandTotal = Math.max(
    0,
    subtotal + (selectedCart ? deliveryFee : 0) - discount,
  );

  // Xử lý áp dụng mã khuyến mãi
  const handleApplyPromo = (e) => {
    e.preventDefault();
    setPromoError("");

    if (!promoCode.trim()) {
      setPromoError("Vui lòng nhập mã giảm giá");
      return;
    }

    const code = promoCode.trim().toUpperCase();
    if (code === "BUFU10" || code === "GIAM10K") {
      setAppliedPromo({
        code,
        discountAmount: 10000,
        description: "Giảm 10.000đ cho đơn hàng",
      });
      setPromoError("");
    } else if (code === "FREESHIP") {
      setAppliedPromo({
        code,
        discountAmount: deliveryFee,
        description: "Miễn phí vận chuyển",
      });
      setPromoError("");
    } else {
      setPromoError("Mã giảm giá không hợp lệ hoặc đã hết hạn");
    }
  };

  const handleRemovePromo = () => {
    setAppliedPromo(null);
    setPromoCode("");
    setPromoError("");
  };

  const handleCheckout = () => {
    if (!selectedCart) return;
    if (onOrder) {
      onOrder(selectedCart.id, {
        cart: selectedCart,
        note,
        deliveryDistance,
        deliveryFee,
        discount,
        grandTotal,
        promoCode: appliedPromo?.code || null,
      });
    }
  };

  // Trạng thái chưa chọn giỏ hàng nào
  if (!selectedCart) {
    return (
      <div className="order-summary-sticky-card">
        <div className="summary-empty-state">
          <div className="summary-empty-icon">
            <Receipt size={32} weight="duotone" />
          </div>
          <h5 className="fw-bold text-dark mb-2">Chưa chọn giỏ hàng</h5>
          <p className="small text-muted mb-0">
            Hãy tích chọn một giỏ hàng bên trái để xem chi tiết tiền món, phí
            giao hàng và tiến hành đặt món.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="order-summary-sticky-card">
      {/* Tiêu đề tóm tắt */}
      <div className="summary-header">
        <div className="d-flex justify-content-between align-items-center">
          <div className="summary-title">
            <Receipt size={22} weight="bold" className="text-success" />
            <span>Tóm tắt đơn hàng</span>
          </div>
          <Badge bg="success" className="px-2.5 py-1.5 fw-semibold">
            {cartItems.length} món
          </Badge>
        </div>

        {/* Quán đang chọn */}
        <div className="summary-restaurant-pill">
          <Storefront size={16} weight="fill" />
          <span className="text-truncate" style={{ maxWidth: "230px" }}>
            {selectedCart.restaurantName ||
              selectedCart.restaurant?.name ||
              `Giỏ hàng #${selectedCart.id}`}
          </span>
        </div>
      </div>

      {/* Thông tin vận chuyển & khoảng cách */}
      <div className="summary-delivery-box">
        <div className="summary-delivery-item">
          <Motorcycle
            size={18}
            weight="fill"
            className="text-primary mt-0.5 flex-shrink-0"
          />
          <div>
            <div className="fw-semibold text-dark">
              Giao hàng nhanh (Khoảng {deliveryDistance} km)
            </div>
            <div className="text-muted small">
              Thời gian dự kiến: 20 - 30 phút
            </div>
          </div>
        </div>

        <div className="summary-delivery-item">
          <MapPin
            size={18}
            weight="fill"
            className="text-danger mt-0.5 flex-shrink-0"
          />
          <div className="text-truncate">
            <div className="fw-semibold text-dark">Giao đến:</div>
            <div
              className="text-muted small text-truncate"
              title={selectedCart.deliveryAddress || "Địa chỉ mặc định của bạn"}
            >
              {selectedCart.deliveryAddress || "Địa chỉ hiện tại của bạn"}
            </div>
          </div>
        </div>
      </div>

      {/* Mã khuyến mãi / Voucher */}
      <div className="summary-promo-group">
        <label className="form-label small fw-bold text-dark d-flex align-items-center gap-1 mb-1.5">
          <Tag size={16} weight="bold" className="text-warning" />
          <span>Mã khuyến mãi / Voucher</span>
        </label>

        {appliedPromo ? (
          <div className="d-flex align-items-center justify-content-between p-2 rounded-3 bg-success-subtle border border-success-subtle">
            <div className="d-flex align-items-center gap-2">
              <Sparkle size={18} weight="fill" className="text-success" />
              <div>
                <strong className="text-success">{appliedPromo.code}</strong>
                <div className="small text-muted">
                  {appliedPromo.description}
                </div>
              </div>
            </div>
            <Button
              variant="link"
              size="sm"
              className="text-danger text-decoration-none p-0 fw-bold"
              onClick={handleRemovePromo}
            >
              Gỡ
            </Button>
          </div>
        ) : (
          <form onSubmit={handleApplyPromo}>
            <div className="summary-promo-input-wrap">
              <Form.Control
                type="text"
                className="summary-promo-input"
                placeholder="Nhập mã (vd: BUFU10)"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
              />
              <Button type="submit" className="summary-promo-btn">
                Áp dụng
              </Button>
            </div>
            {promoError && (
              <div className="text-danger small mt-1">{promoError}</div>
            )}
          </form>
        )}
      </div>

      {/* Ghi chú giao hàng */}
      <div className="mb-3">
        <label className="form-label small fw-bold text-dark d-flex align-items-center gap-1 mb-1.5">
          <NotePencil size={16} weight="bold" />
          <span>Ghi chú đơn hàng (Tùy chọn)</span>
        </label>
        <Form.Control
          as="textarea"
          rows={2}
          placeholder="Ví dụ: Ít cay, giao lên lầu 2..."
          className="rounded-3"
          style={{ fontSize: "0.85rem", resize: "none" }}
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </div>

      {/* Chi tiết tính tiền */}
      <div className="summary-lines">
        <div className="summary-line-row">
          <span>Tạm tính tiền món</span>
          <span className="fw-semibold text-dark">
            {subtotal.toLocaleString("vi-VN")} đ
          </span>
        </div>

        <div className="summary-line-row">
          <span>Phí giao hàng ({deliveryDistance} km)</span>
          <span className="fw-semibold text-dark">
            {deliveryFee.toLocaleString("vi-VN")} đ
          </span>
        </div>

        {discount > 0 && (
          <div className="summary-line-row is-discount">
            <span>Giảm giá khuyến mãi</span>
            <span>-{discount.toLocaleString("vi-VN")} đ</span>
          </div>
        )}
      </div>

      {/* Tổng cộng thanh toán */}
      <div className="summary-total-row">
        <div>
          <div className="summary-total-label">Tổng thanh toán</div>
          <div className="text-muted small">Đã bao gồm VAT & phí</div>
        </div>
        <div className="summary-total-price">
          {grandTotal.toLocaleString("vi-VN")} đ
        </div>
      </div>

      {/* Nút Đặt Hàng */}
      <button
        type="button"
        className="summary-checkout-btn"
        disabled={cartItems.length === 0 || isOrdering}
        onClick={handleCheckout}
      >
        {isOrdering ? (
          <span>Đang xử lý đơn hàng...</span>
        ) : (
          <>
            <span>Đặt hàng ({cartItems.length} món)</span>
            <ArrowRight size={20} weight="bold" />
          </>
        )}
      </button>
    </div>
  );
}

export default CartSummaryCard;
