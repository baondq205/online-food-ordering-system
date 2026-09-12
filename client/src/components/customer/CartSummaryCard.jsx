import { useState, useEffect } from "react";
import { Alert, Badge, Spinner, Form } from "react-bootstrap";
import {
  ReceiptIcon,
  StorefrontIcon,
  MapPinIcon,
  MotorcycleIcon,
  NotePencilIcon,
  InfoIcon,
} from "@phosphor-icons/react";
import { authApis, MAPBOX_ENDPOINTS } from "../../configs/Apis";
import CustomButton from "../CustomButton";
import AddressSearchInput from "../AddressSearchInput";
import PaymentMethodSelector from "./PaymentMethodSelector";

const MAX_DELIVERY_DISTANCE_KM = 5;

function CartSummaryCard({
  selectedCart,
  onOrder,
  isOrdering = false,
}) {
  const [note, setNote] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryCoords, setDeliveryCoords] = useState(null);
  const [deliveryDistance, setDeliveryDistance] = useState(0);
  const [deliveryFee, setDeliveryFee] = useState(0);
  const [distanceError, setDistanceError] = useState("");
  const [distanceLoading, setDistanceLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [showDishesList, setShowDishesList] = useState(false);

  const cartItems = selectedCart?.cartItems || [];

  const orderFee =
    selectedCart?.totalPrice ??
    cartItems.reduce((sum, item) => {
      const price = Number(item.dish?.price || item.price || 0);
      const qty = Number(item.quantity || 1);
      return sum + price * qty;
    }, 0);

  const totalFee = orderFee + deliveryFee;

  useEffect(() => {
    const calcDistance = async () => {
      if (!deliveryCoords) {
        setDeliveryDistance(0);
        setDeliveryFee(0);
        setDistanceError("");
        return;
      }

      const restLat = selectedCart?.restaurantLatitude;
      const restLng = selectedCart?.restaurantLongitude;

      if (!restLat || !restLng) {
        console.warn("Quán ăn chưa có tọa độ vị trí!");
        return;
      }

      try {
        setDistanceLoading(true);
        const res = await authApis.get(MAPBOX_ENDPOINTS.DIRECTION, {
          params: {
            startLongitude: restLng,
            startLatitude: restLat,
            endLongitude: deliveryCoords.lng,
            endLatitude: deliveryCoords.lat,
          },
        });

        const distKm = res?.distanceKm ?? res?.data?.distanceKm ?? 0;
        const roundedDist = Math.round(distKm * 10) / 10;
        setDeliveryDistance(roundedDist);

        if (distKm > MAX_DELIVERY_DISTANCE_KM) {
          setDeliveryFee(0);
          setDistanceError(
            `Địa chỉ giao hàng vượt quá ${MAX_DELIVERY_DISTANCE_KM} km.`,
          );
          return;
        }

        setDistanceError("");
        const fee = Math.max(10000, Math.round((distKm * 5000) / 1000) * 1000);
        setDeliveryFee(fee);
      } catch (err) {
        console.error("Lỗi khi tính khoảng cách giao hàng:", err);
      } finally {
        setDistanceLoading(false);
      }
    };

    calcDistance();
  }, [deliveryCoords, selectedCart?.id, selectedCart?.restaurantLatitude, selectedCart?.restaurantLongitude]);

  const handleAddressSelect = (detail) => {
    const address = detail.fullAddress || detail.name || "";
    setDeliveryAddress(address);

    if (detail.longitude && detail.latitude) {
      setDeliveryCoords({
        lng: detail.longitude,
        lat: detail.latitude,
      });
    } else {
      setDeliveryCoords(null);
    }
  };

  const handleCheckout = () => {
    if (!selectedCart || distanceLoading || distanceError) return;
    if (onOrder) {
      onOrder({
        cartId: selectedCart.id,
        note,
        deliveryDistance,
        paymentMethod,
        cart: selectedCart,
        grandTotal: totalFee,
        deliveryLatitude: deliveryCoords?.lat,
        deliveryLongitude: deliveryCoords?.lng,
        deliveryAddress: deliveryAddress,
      });
    }
  };

  if (!selectedCart) {
    return (
      <div className="order-summary-sticky-card">
        <div className="summary-empty-state">
          <div className="summary-empty-icon">
            <ReceiptIcon size={32} weight="duotone" />
          </div>
          <h5 className="fw-bold text-dark mb-1">Chưa chọn giỏ hàng</h5>
          <p className="small text-muted mb-0">
            Hãy chọn một giỏ hàng bên trái để xem chi tiết tiền món và tiến hành đặt món.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="order-summary-sticky-card shadow-sm border">
      <div className="summary-header pb-3 mb-3 border-bottom">
        <div className="d-flex justify-content-between align-items-center mb-2">
          <div className="summary-title d-flex align-items-center gap-2 fw-bold fs-5 text-dark">
            <ReceiptIcon size={22} weight="bold" className="text-success" />
            <span>Tóm tắt đơn hàng</span>
          </div>
          <Badge bg="success" className="px-2.5 py-1.5 fw-semibold rounded-pill">
            {cartItems.length} món
          </Badge>
        </div>

        <div className="summary-restaurant-pill d-inline-flex align-items-center gap-1.5 px-2.5 py-1 rounded-pill bg-success-subtle text-success fw-semibold small">
          <StorefrontIcon size={16} weight="fill" />
          <span className="text-truncate" style={{ maxWidth: "230px" }}>
            {selectedCart.restaurantName || "Quán ăn"}
          </span>
        </div>
      </div>

      {cartItems.length > 0 && (
        <div className="summary-dishes-collapse mb-3 border rounded-3 overflow-hidden bg-white shadow-2xs">
          <button
            type="button"
            className="w-100 d-flex justify-content-between align-items-center summary-dishes-btn border-0"
            onClick={() => setShowDishesList(!showDishesList)}
          >
            <span className="d-flex align-items-center">
              <ReceiptIcon size={16} weight="bold" className="text-success me-2 flex-shrink-0" />
              <span className="fw-semibold text-dark">Món trong đơn ({cartItems.length})</span>
            </span>
            <span className="summary-dishes-toggle text-muted small">
              {showDishesList ? "Thu gọn ▲" : "Xem chi tiết ▼"}
            </span>
          </button>
          {showDishesList && (
            <div className="summary-dishes-list border-top bg-white d-flex flex-column gap-2">
              {cartItems.map((item, idx) => {
                const dish = item.dish || item;
                const price = Number(dish.price || item.price || 0);
                const qty = item.quantity || 1;
                return (
                  <div
                    key={idx}
                    className="summary-dish-row d-flex justify-content-between align-items-center"
                  >
                    <div className="d-flex align-items-center text-truncate me-2 min-w-0">
                      {dish.imageUrl && (
                        <img
                          src={dish.imageUrl}
                          alt={dish.name}
                          className="summary-dish-thumb rounded-2 object-fit-cover me-2 flex-shrink-0"
                        />
                      )}
                      <span className="summary-dish-name fw-semibold text-dark text-truncate" title={dish.name}>
                        {dish.name}
                      </span>
                      <span className="badge bg-secondary-subtle text-secondary-emphasis rounded-pill ms-1.5 px-2 py-0.5 fw-semibold flex-shrink-0" style={{ fontSize: "0.72rem" }}>
                        x{qty}
                      </span>
                    </div>
                    <span className="fw-bold text-dark font-monospace flex-shrink-0 ps-2" style={{ fontSize: "0.85rem" }}>
                      {(price * qty).toLocaleString("vi-VN")} đ
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      <div className="summary-delivery-box bg-light rounded-3 p-3 mb-3 border">
        <div className="d-flex align-items-start gap-2 mb-2 pb-2 border-bottom border-light-subtle">
          <StorefrontIcon size={18} weight="fill" className="text-secondary mt-1 flex-shrink-0" />
          <div className="small flex-grow-1 min-w-0">
            <div className="text-muted" style={{ fontSize: "0.75rem" }}>Từ quán ăn:</div>
            <div className="fw-semibold text-dark text-truncate">
              {selectedCart.restaurantName || "Quán ăn"}
            </div>
          </div>
        </div>

        <div className="d-flex align-items-start gap-2 mb-2">
          <MapPinIcon size={18} weight="fill" className="text-danger mt-1 flex-shrink-0" />
          <div className="flex-grow-1">
            <div className="d-flex align-items-center justify-content-between mb-1">
              <span className="fw-semibold text-dark small">Giao đến:</span>
              {deliveryCoords && (
                <span className="badge bg-success-subtle text-success border border-success-subtle" style={{ fontSize: "0.7rem" }}>
                  Đã định vị
                </span>
              )}
            </div>
            <AddressSearchInput
              value={deliveryAddress}
              placeholder="Nhập địa chỉ nhận hàng..."
              onSelectAddress={handleAddressSelect}
            />
          </div>
        </div>

        <div className="d-flex align-items-center justify-content-between pt-2 border-top border-light-subtle small text-muted">
          <div className="d-flex align-items-center gap-1.5">
            <MotorcycleIcon size={16} weight="bold" className="text-primary" />
            <span>Khoảng cách:</span>
          </div>
          <div>
            {distanceLoading ? (
              <span className="d-inline-flex align-items-center gap-1 text-primary">
                <Spinner animation="border" size="sm" style={{ width: "12px", height: "12px" }} />
                <span>Đang tính...</span>
              </span>
            ) : deliveryDistance > 0 ? (
              <strong className="text-dark">{deliveryDistance} km</strong>
            ) : (
              <span className="fst-italic text-muted">Chưa xác định</span>
            )}
          </div>
        </div>
        {distanceError && (
          <Alert variant="danger" className="mt-2 mb-0 py-2 small" role="alert">
            {distanceError}
          </Alert>
        )}
      </div>

      <div className="mb-3">
        <label className="form-label small fw-semibold text-dark d-flex align-items-center gap-1 mb-1">
          <NotePencilIcon size={15} weight="bold" className="text-muted" />
          <span>Ghi chú cho quán (Tùy chọn)</span>
        </label>
        <Form.Control
          as="textarea"
          rows={2}
          placeholder="Ghi chú...."
          className="rounded-3"
          style={{ fontSize: "0.85rem", resize: "none" }}
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </div>

      <PaymentMethodSelector
        selectedMethod={paymentMethod}
        onSelectMethod={setPaymentMethod}
        totalAmount={totalFee}
        disabled={isOrdering}
      />

      <div className="summary-lines d-flex flex-column gap-2 mb-3 pb-3 border-bottom border-dashed">
        <div className="d-flex justify-content-between align-items-center text-secondary small">
          <span>Tiền món ({cartItems.length} món)</span>
          <span className="fw-semibold text-dark">
            {Number(orderFee).toLocaleString("vi-VN")} đ
          </span>
        </div>

        <div className="d-flex justify-content-between align-items-center text-secondary small">
          <span className="d-inline-flex align-items-center gap-1">
            <span>Phí giao hàng</span>
            {deliveryDistance > 0 && (
              <span className="text-muted" style={{ fontSize: "0.78rem" }}>
                ({deliveryDistance} km)
              </span>
            )}
          </span>
          <span className="fw-semibold text-dark">
            {deliveryFee > 0 ? `${Number(deliveryFee).toLocaleString("vi-VN")} đ` : "0 đ"}
          </span>
        </div>
      </div>

      <div className="d-flex justify-content-between align-items-baseline mb-3">
        <div>
          <div className="fw-bold text-dark fs-6">Tổng thanh toán</div>
          <div className="text-muted" style={{ fontSize: "0.75rem" }}>Đã bao gồm VAT & phí</div>
        </div>
        <div className="fw-bold fs-4 text-danger">
          {Number(totalFee).toLocaleString("vi-VN")} đ
        </div>
      </div>

      <CustomButton
        onClick={handleCheckout}
        loading={isOrdering}
        disabled={
          cartItems.length === 0 ||
          isOrdering ||
          distanceLoading ||
          Boolean(distanceError) ||
          !deliveryCoords
        }
        style={{ width: "100%", padding: "12px 20px" }}
      >
        <div className="d-flex align-items-center justify-content-center gap-2">
          <span>Đặt hàng</span>
        </div>
      </CustomButton>

      {!deliveryCoords && (
        <div className="text-center text-muted small mt-2 d-flex align-items-center justify-content-center gap-1" style={{ fontSize: "0.78rem" }}>
          <InfoIcon size={14} className="text-warning" weight="fill" />
          <span>Vui lòng chọn địa chỉ giao để tiếp tục đặt hàng</span>
        </div>
      )}
    </div>
  );
}

export default CartSummaryCard;
