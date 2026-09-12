import { Table, Button } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import {
  XIcon,
  ReceiptIcon,
  ClockIcon,
  MotorcycleIcon,
  NotePencilIcon,
  XCircleIcon,
  CheckCircleIcon,
  PackageIcon,
  CookingPotIcon,
  TruckIcon,
  CalendarBlankIcon,
  ChatCircleDotsIcon,
  StarIcon,
  NavigationArrowIcon,
} from "@phosphor-icons/react";

const ORDER_STEPS = [
  { key: "PENDING", label: "Chờ xác nhận", icon: ClockIcon },
  { key: "CONFIRMED", label: "Đã xác nhận", icon: CheckCircleIcon },
  { key: "PREPARING", label: "Đang chuẩn bị", icon: CookingPotIcon },
  { key: "DELIVERING", label: "Đang giao", icon: TruckIcon },
  { key: "COMPLETED", label: "Đã giao", icon: PackageIcon },
];

const getStatusBadge = (status) => {
  switch (status) {
    case "PENDING":
      return { label: "Chờ xác nhận", className: "text-dark bg-warning-subtle border border-warning" };
    case "CONFIRMED":
      return { label: "Đã xác nhận", className: "text-info bg-info-subtle border border-info" };
    case "PREPARING":
      return { label: "Đang chuẩn bị", className: "text-primary bg-primary-subtle border border-primary" };
    case "PICKED_UP":
      return { label: "Đã lấy món", className: "text-secondary bg-secondary-subtle border border-secondary" };
    case "DELIVERING":
      return { label: "Đang giao hàng", className: "text-primary bg-primary-subtle border border-primary" };
    case "COMPLETED":
      return { label: "Đã hoàn thành", className: "text-success bg-success-subtle border border-success" };
    case "CANCELLED":
      return { label: "Đã hủy", className: "text-danger bg-danger-subtle border border-danger" };
    default:
      return { label: status || "Không rõ", className: "text-muted bg-light border" };
  }
};

const getStepIndex = (status) => {
  switch (status) {
    case "PENDING":
      return 0;
    case "CONFIRMED":
      return 1;
    case "PREPARING":
    case "PICKED_UP":
      return 2;
    case "DELIVERING":
      return 3;
    case "COMPLETED":
      return 4;
    default:
      return -1;
  }
};

function OrderDetailPanel({
  order,
  onClose,
  onCancelOrder,
  onOpenChat,
  onOpenRating,
  onOpenDishRating,
  isOffcanvas = false,
}) {
  const navigate = useNavigate();
  if (!order) return null;

  const statusBadge = getStatusBadge(order.status);
  const currentStep = getStepIndex(order.status);
  const isCancelled = order.status === "CANCELLED";
  const isCompleted = order.status === "COMPLETED";
  const orderDetails = order.orderDetails || [];
  const orderFeeNum = Number(order.orderFee || 0);
  const deliveryFeeNum = Number(order.deliveryFee || 0);
  const totalAmount = orderFeeNum + deliveryFeeNum;

  return (
    <div
      className={`order-detail-panel ${
        isOffcanvas
          ? "p-2 border-0 shadow-none"
          : "bg-white rounded-4 border shadow-sm p-4 sticky-top"
      }`}
      style={
        isOffcanvas
          ? {}
          : { top: "90px", maxHeight: "calc(100vh - 110px)", overflowY: "auto" }
      }
    >
      <div className="d-flex justify-content-between align-items-start pb-3 mb-3 border-bottom">
        <div>
          <div className="d-flex align-items-center gap-2 mb-1">
            <ReceiptIcon size={22} weight="bold" className="text-success" />
            <h5 className="fw-bold text-dark mb-0">Chi tiết đơn #{order.id}</h5>
          </div>
          <div className="text-muted small d-flex align-items-center gap-1">
            <CalendarBlankIcon size={14} />
            <span>Đặt lúc: {order.orderedAt || "Gần đây"}</span>
          </div>
        </div>

        <div className="d-flex align-items-center gap-2">
          <span className={`badge px-2.5 py-1.5 rounded-pill fw-semibold ${statusBadge.className}`} style={{ fontSize: "0.78rem" }}>
            {statusBadge.label}
          </span>
          <button
            type="button"
            className="btn btn-sm btn-light rounded-circle p-1 d-flex align-items-center justify-content-center text-muted"
            style={{ width: "32px", height: "32px" }}
            onClick={onClose}
            title="Đóng chi tiết"
          >
            <XIcon size={16} weight="bold" />
          </button>
        </div>
      </div>

     
      {!isCancelled ? (
        <div className="order-stepper-box bg-light rounded-3 p-3 mb-3 border">
          <div className="d-flex justify-content-between position-relative">
            <div
              className="position-absolute top-50 start-0 translate-middle-y bg-secondary-subtle"
              style={{ height: "3px", width: "100%", zIndex: 1 }}
            />
            <div
              className="position-absolute top-50 start-0 translate-middle-y bg-success transition-all"
              style={{
                height: "3px",
                width: `${Math.min(100, (currentStep / (ORDER_STEPS.length - 1)) * 100)}%`,
                zIndex: 2,
                transition: "width 0.3s ease",
              }}
            />

            {ORDER_STEPS.map((step, idx) => {
              const StepIcon = step.icon;
              const isPassed = currentStep >= idx;
              const isCurrent = currentStep === idx;
              return (
                <div
                  key={step.key}
                  className="d-flex flex-column align-items-center position-relative"
                  style={{ zIndex: 3 }}
                >
                  <div
                    className={`rounded-circle d-flex align-items-center justify-content-center ${
                      isCurrent
                        ? "bg-success text-white shadow"
                        : isPassed
                        ? "bg-success text-white"
                        : "bg-white text-muted border"
                    }`}
                    style={{
                      width: "28px",
                      height: "28px",
                      fontSize: "12px",
                      transition: "all 0.2s ease",
                    }}
                  >
                    <StepIcon size={14} weight="bold" />
                  </div>
                  <span
                    className={`text-center mt-1 small ${
                      isCurrent ? "fw-bold text-success" : isPassed ? "text-dark" : "text-muted"
                    }`}
                    style={{ fontSize: "0.68rem", maxWidth: "60px", lineHeight: "1.15" }}
                  >
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="p-3 mb-3 rounded-3 bg-danger-subtle border border-danger-subtle text-danger d-flex align-items-center gap-2 small">
          <XCircleIcon size={20} weight="fill" />
          <span>Đơn hàng đã được hủy bỏ thành công.</span>
        </div>
      )}

      {!isCancelled && !isCompleted && (
        <div className="mb-3 p-3 rounded-3 bg-success-subtle border border-success-subtle">
          <div className="d-flex align-items-center justify-content-between mb-1.5">
            <div className="d-flex align-items-center gap-1.5 fw-bold text-success small">
              <MotorcycleIcon size={18} weight="fill" />
              <span>Bản đồ lộ trình shipper</span>
            </div>
            {["CONFIRMED", "PREPARING", "PICKED_UP", "DELIVERING"].includes(order.status) && (
              <span className="badge bg-success rounded-pill px-2 py-0.5" style={{ fontSize: "0.68rem" }}>
                Thời gian thực
              </span>
            )}
          </div>
          <p className="text-muted small mb-2.5" style={{ fontSize: "0.78rem", lineHeight: "1.35" }}>
            Theo dõi vị trí tài xế, quán ăn và đường đi trực tiếp trên bản đồ vệ tinh.
          </p>
          <Button
            variant="success"
            className="w-100 py-2 fw-bold rounded-pill d-flex align-items-center justify-content-center gap-1.5 shadow-sm"
            onClick={() => navigate(`/orders/${order.id}/track`)}
          >
            <NavigationArrowIcon size={16} weight="fill" />
            <span>Xem lộ trình di chuyển</span>
          </Button>
        </div>
      )}

      <div className="bg-light rounded-3 p-3 mb-3 border small">
        <div className="d-flex align-items-center justify-content-between mb-2">
          <span className="text-muted">Người đặt:</span>
          <strong className="text-dark">{order.customerName || "Khách hàng"}</strong>
        </div>

        {order.shipperName && (
          <div className="d-flex flex-column gap-2 mb-2 pb-2 border-bottom border-light-subtle">
            <div className="d-flex align-items-center justify-content-between">
              <span className="text-muted d-inline-flex align-items-center gap-1">
                <MotorcycleIcon size={16} className="text-primary" weight="fill" />
                <span>Tài xế giao hàng:</span>
              </span>
              <strong className="text-primary">{order.shipperName}</strong>
            </div>

            <div className="d-flex gap-2 mt-1">
              {!isCompleted && (
                <Button
                  variant="success"
                  size="sm"
                  className="flex-grow-1 rounded-pill py-1.5 fw-semibold d-flex align-items-center justify-content-center gap-1.5 shadow-sm"
                  onClick={() => onOpenChat && onOpenChat(order)}
                >
                  <ChatCircleDotsIcon size={16} weight="fill" />
                  <span>Nhắn tin tài xế</span>
                </Button>
              )}

              {isCompleted && (
                <div className="d-flex gap-2 w-100">
                  <Button
                    variant="success"
                    size="sm"
                    className="flex-grow-1 rounded-pill py-1.5 fw-semibold text-white d-flex align-items-center justify-content-center gap-1.5 shadow-sm"
                    onClick={() => onOpenRating && onOpenRating(order)}
                  >
                    <StarIcon size={16} weight="fill" />
                    <span>Đánh giá tài xế</span>
                  </Button>
                  {onOpenDishRating && (
                    <Button
                      variant="outline-success"
                      size="sm"
                      className="flex-grow-1 rounded-pill py-1.5 fw-semibold d-flex align-items-center justify-content-center gap-1.5 shadow-sm"
                      onClick={() => onOpenDishRating(order)}
                    >
                      <StarIcon size={16} weight="fill" className="text-warning" />
                      <span>Đánh giá món</span>
                    </Button>
                  )}
                </div>
              )}
            </div>

            {["CONFIRMED", "PREPARING", "PICKED_UP", "DELIVERING"].includes(order.status) && (
              <Button
                variant="primary"
                size="sm"
                className="w-100 rounded-pill py-2 fw-semibold d-flex align-items-center justify-content-center gap-1.5 shadow-sm mt-2"
                onClick={() => navigate(`/orders/${order.id}/track`)}
              >
                <NavigationArrowIcon size={16} weight="fill" />
                <span>Theo dõi lộ trình trên bản đồ</span>
              </Button>
            )}
          </div>
        )}

        {order.deliveredAt && (
          <div className="d-flex align-items-center justify-content-between">
            <span className="text-muted">Giao lúc:</span>
            <span className="text-dark">{order.deliveredAt}</span>
          </div>
        )}
      </div>

      <div className="mb-3">
        <div className="fw-bold text-dark small mb-2 d-flex align-items-center justify-content-between">
          <span>Danh sách món ({orderDetails.length} món)</span>
          {isCompleted && onOpenDishRating && (
            <Button
              variant="outline-success"
              size="sm"
              className="py-0.5 px-2.5 rounded-pill d-inline-flex align-items-center gap-1"
              style={{ fontSize: "0.75rem" }}
              onClick={() => onOpenDishRating(order)}
            >
              <StarIcon size={14} weight="fill" className="text-warning" />
              <span>Đánh giá món ăn</span>
            </Button>
          )}
        </div>
        <div className="border rounded-3 overflow-hidden">
          <Table responsive hover className="align-middle mb-0 small">
            <thead className="table-light">
              <tr>
                <th style={{ width: "45%" }}>Món</th>
                <th className="text-center" style={{ width: "20%" }}>SL</th>
                <th className="text-end" style={{ width: "35%" }}>Thành tiền</th>
              </tr>
            </thead>
            <tbody>
              {orderDetails.map((detail) => {
                const dish = detail.dish || {};
                const itemPrice = Number(dish.price || 0);
                const itemTotal = Number(detail.price || itemPrice * (detail.quantity || 1));

                return (
                  <tr key={detail.id}>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <img
                          src={dish.imageUrl || "https://placehold.co/40x40?text=Food"}
                          alt={dish.name || "Món ăn"}
                          className="rounded-2 border object-fit-cover flex-shrink-0"
                          style={{ width: "38px", height: "38px" }}
                        />
                        <div className="min-w-0">
                          <div className="fw-semibold text-dark text-truncate" style={{ maxWidth: "140px" }}>
                            {dish.name || "Món ăn"}
                          </div>
                          <div className="text-muted" style={{ fontSize: "0.72rem" }}>
                            {itemPrice.toLocaleString("vi-VN")} đ
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="text-center text-muted">
                      x{detail.quantity || 1}
                    </td>
                    <td className="text-end fw-semibold text-dark">
                      {itemTotal.toLocaleString("vi-VN")} đ
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        </div>
      </div>

      {order.note && (
        <div className="mb-3 p-2.5 bg-light rounded-3 small border">
          <div className="d-flex align-items-center gap-1 text-muted mb-1" style={{ fontSize: "0.75rem" }}>
            <NotePencilIcon size={14} />
            <span>Ghi chú của bạn:</span>
          </div>
          <div className="text-dark fst-italic">{order.note}</div>
        </div>
      )}

      <div className="bg-light rounded-3 p-3 mb-3 border">
        <div className="d-flex justify-content-between align-items-center text-secondary small mb-1.5">
          <span>Tiền món:</span>
          <span className="fw-semibold text-dark">{orderFeeNum.toLocaleString("vi-VN")} đ</span>
        </div>
        <div className="d-flex justify-content-between align-items-center text-secondary small mb-2 pb-2 border-bottom border-light-subtle">
          <span>Phí giao hàng:</span>
          <span className="fw-semibold text-dark">{deliveryFeeNum.toLocaleString("vi-VN")} đ</span>
        </div>
        <div className="d-flex justify-content-between align-items-baseline">
          <span className="fw-bold text-dark fs-6">Tổng cộng:</span>
          <strong className="fs-5 text-danger">{totalAmount.toLocaleString("vi-VN")} đ</strong>
        </div>
      </div>

      {(order.status === "PENDING" || order.status === "CONFIRMED" || order.status === "PREPARING") && (
        <Button
          variant="outline-danger"
          className="w-100 py-2 rounded-3 fw-semibold d-flex align-items-center justify-content-center gap-1.5"
          onClick={() => onCancelOrder && onCancelOrder(order.id)}
        >
          <XCircleIcon size={18} />
          <span>Hủy đơn hàng này</span>
        </Button>
      )}
    </div>
  );
}

export default OrderDetailPanel;
