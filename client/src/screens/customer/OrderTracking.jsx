import { useState, useEffect, useCallback, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Container,
  Row,
  Col,
  Card,
  Button,
  Badge,
  Spinner,
  Modal,
  Table,
} from "react-bootstrap";
import {
  ArrowLeftIcon,
  MotorcycleIcon,
  PhoneIcon,
  ChatCircleDotsIcon,
  MapPinIcon,
  ReceiptIcon,
  ClockIcon,
  CheckCircleIcon,
  CookingPotIcon,
  PackageIcon,
  ShieldCheckIcon,
  StarIcon,
  ArrowClockwiseIcon,
} from "@phosphor-icons/react";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import DeliveryRouteMap from "../../components/customer/DeliveryRouteMap";
import OrderChatModal from "../../components/chat/OrderChatModal";
import { useMyUser } from "../../contexts/MyUserContext";
import { useWebSocket } from "../../hooks/useWebSocket";
import { authApis, ORDER_ENDPOINTS } from "../../configs/Apis";
import "./OrderTracking.css";

// 5 Step Milestones for Food Delivery
const DELIVERY_STEPS = [
  { key: "PENDING", label: "Chờ xác nhận", icon: ClockIcon },
  { key: "CONFIRMED", label: "Đã tiếp nhận", icon: CheckCircleIcon },
  { key: "PREPARING", label: "Đang nấu món", icon: CookingPotIcon },
  { key: "DELIVERING", label: "Đang giao hàng", icon: MotorcycleIcon },
  { key: "COMPLETED", label: "Đã giao tận nơi", icon: PackageIcon },
];

function getStepIndex(status) {
  switch (status) {
    case "PENDING":
      return 0;
    case "CONFIRMED":
      return 1;
    case "PREPARING":
      return 2;
    case "PICKED_UP":
    case "DELIVERING":
      return 3;
    case "COMPLETED":
      return 4;
    default:
      return 1;
  }
}

export default function OrderTracking() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useMyUser();

  const [order, setOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState(null);
  const [chatOrder, setChatOrder] = useState(null);
  const [completionNotice, setCompletionNotice] = useState(false);
  const [phoneCallModal, setPhoneCallModal] = useState(false);

  
  const [liveMetrics, setLiveMetrics] = useState({
    remainingKm: 2.6,
    remainingMin: 9,
    progressPercent: 35,
  });

  const [refreshKey, setRefreshKey] = useState(0);

  
  const handleWebSocketMessage = useCallback((topic, message) => {
    if (!message) return;
    const completed = message.order?.status === "COMPLETED" ||
      (message.type === "ORDER_STATUS_UPDATED" && message.status === "COMPLETED");

    if (completed) {
      setCompletionNotice(true);
    }

    if (
      message.type === "SHIPPER_ASSIGNED" ||
      message.type === "ORDER_STATUS_UPDATED" ||
      message.type === "ORDER_UPDATED"
    ) {
      if (message.order) {
        setOrder(message.order);
      } else {
        setRefreshKey((k) => k + 1);
      }
    }
  }, []);

  const orderId = order?.id || (id && id !== "demo" ? id : null);
  const wsTopic = orderId ? `/topic/order/${orderId}` : null;
  useWebSocket(wsTopic ? [wsTopic] : [], handleWebSocketMessage, Boolean(wsTopic));

  
  useEffect(() => {
    let ignore = false;

    async function loadOrderData() {
      try {
        setErrorMessage(null);
        if (id && id !== "demo") {
          try {
            const detailRes = await authApis.get(ORDER_ENDPOINTS.DETAIL(id));
            const detailData = detailRes?.data || detailRes;
            if (!ignore && detailData && detailData.id) {
              setOrder(detailData);
              setIsLoading(false);
              return;
            }
          } catch {
            const response = await authApis.get(ORDER_ENDPOINTS.ORDER, {
              params: { id },
            });
            const pageData = response?.data || response;
            const list = pageData?.content || (Array.isArray(pageData) ? pageData : []);
            const found = list.find((o) => String(o.id) === String(id)) || list[0];

            if (!ignore && found) {
              setOrder(found);
              setIsLoading(false);
              return;
            }
          }
        }

        const res = await authApis.get(ORDER_ENDPOINTS.ORDER, {
          params: { size: 10, sortBy: "id", sortDir: "desc" },
        });
        const data = res?.data || res;
        const ordersList = data?.content || [];
        const active = ordersList.find(
          (o) =>
            o.status === "DELIVERING" ||
            o.status === "PICKED_UP" ||
            o.status === "PREPARING" ||
            o.status === "CONFIRMED"
        ) || ordersList[0];

        if (!ignore) {
          if (active) {
            setOrder(active);
          } else {
            setErrorMessage("Bạn chưa có đơn hàng nào cần theo dõi.");
          }
          setIsLoading(false);
        }
      } catch (err) {
        if (!ignore) {
          setErrorMessage(err?.customMessage || "Không thể tải thông tin đơn hàng.");
          setIsLoading(false);
        }
      }
    }

    loadOrderData();

    return () => {
      ignore = true;
    };
  }, [id, refreshKey]);

  const handleRefresh = () => {
    setIsLoading(true);
    setRefreshKey((k) => k + 1);
  };

  const handleProgressUpdate = useCallback((metrics) => {
    setLiveMetrics(metrics);
  }, []);

  const restaurantCoord = useMemo(() => {
    if (order?.restaurantLatitude && order?.restaurantLongitude) {
      const lat = Number(order.restaurantLatitude);
      const lng = Number(order.restaurantLongitude);
      if (Number.isFinite(lat) && Number.isFinite(lng) && lat !== 0 && lng !== 0) {
        return [lat, lng];
      }
    }
    return [10.7715, 106.6946];
  }, [order?.restaurantLatitude, order?.restaurantLongitude]);

  const customerCoord = useMemo(() => {
    if (order?.customerLatitude && order?.customerLongitude) {
      const lat = Number(order.customerLatitude);
      const lng = Number(order.customerLongitude);
      if (Number.isFinite(lat) && Number.isFinite(lng) && lat !== 0 && lng !== 0) {
        return [lat, lng];
      }
    }
    return [10.7788, 106.6908];
  }, [order?.customerLatitude, order?.customerLongitude]);

  if (isLoading) {
    return (
      <div className="d-flex flex-column min-vh-100 bg-light">
        <Header />
        <Container className="py-5 text-center flex-grow-1 d-flex flex-column justify-content-center align-items-center">
          <Spinner animation="border" variant="primary" style={{ width: "3rem", height: "3rem" }} />
          <h5 className="fw-bold text-dark mt-3">Đang kết nối vệ tinh bản đồ...</h5>
          <p className="text-muted small">Đang xác định vị trí shipper và lộ trình di chuyển</p>
        </Container>
        <Footer />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="order-tracking-page d-flex flex-column min-vh-100 bg-light">
        <Header />
        <Container className="py-5 text-center flex-grow-1 d-flex flex-column justify-content-center align-items-center">
          <div
            className="rounded-circle bg-light d-flex align-items-center justify-content-center mx-auto mb-3 shadow-xs"
            style={{ width: "80px", height: "80px" }}
          >
            <ReceiptIcon size={40} className="text-muted" />
          </div>
          <h4 className="fw-bold text-dark mb-2">Không tìm thấy đơn hàng</h4>
          <p className="text-muted mb-4 small" style={{ maxWidth: "420px" }}>
            {errorMessage || "Đơn hàng này không tồn tại hoặc bạn không có quyền truy cập."}
          </p>
          <div className="d-flex gap-2">
            <Button
              variant="primary"
              className="rounded-pill px-4 py-2 fw-semibold"
              onClick={() => navigate("/orders-history")}
            >
              Xem danh sách đơn hàng
            </Button>
            <Button
              variant="outline-secondary"
              className="rounded-pill px-4 py-2 fw-semibold"
              onClick={handleRefresh}
            >
              <ArrowClockwiseIcon size={16} className="me-1" />
              Thử lại
            </Button>
          </div>
        </Container>
        <Footer />
      </div>
    );
  }

  const currentOrder = order;
  const currentStepIdx = getStepIndex(currentOrder.status);
  const orderDetails = currentOrder.orderDetails || [];
  const orderFeeNum = Number(currentOrder.orderFee || 0);
  const deliveryFeeNum = Number(currentOrder.deliveryFee || 0);
  const totalAmount = orderFeeNum + deliveryFeeNum;

  const hasShipper = Boolean(currentOrder.shipperId);
  const shipperName = currentOrder.shipperName;
  const shipperPhone = currentOrder.shipperPhone;
  const shipperPlate = currentOrder.shipperPlate || "Tài xế giao hàng";
  const shipperAvatar =
    currentOrder.shipperAvatar ||
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80";

  return (
    <div className="order-tracking-page d-flex flex-column min-vh-100">
      <Header />

      <div className="tracking-header-wrap py-3 border-bottom shadow-xs">
        <Container>
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
            <div className="d-flex align-items-center gap-3">
              <Button
                variant="light"
                className="border rounded-pill px-3 py-1.5 fw-semibold d-inline-flex align-items-center gap-2 text-dark shadow-xs"
                onClick={() => navigate("/orders-history")}
              >
                <ArrowLeftIcon size={16} weight="bold" />
                <span>Quay lại đơn hàng</span>
              </Button>

              <div>
                <h1 className="h5 fw-bold text-dark mb-0">
                  Theo dõi đơn
                </h1>
                <div className="text-muted small d-flex align-items-center gap-1.5 mt-0.5">
                  <ClockIcon size={14} />
                  <span>Đặt lúc: {currentOrder.orderedAt || "Gần đây"}</span>
                </div>
              </div>
            </div>

            <div className="d-flex align-items-center gap-2">
              <Button
                variant="light"
                size="sm"
                className="border rounded-pill px-3 py-1.5 text-muted fw-semibold d-inline-flex align-items-center gap-1.5 shadow-xs"
                onClick={handleRefresh}
                title="Làm mới dữ liệu"
              >
                <ArrowClockwiseIcon size={16} weight="bold" />
                <span>Làm mới</span>
              </Button>
            </div>
          </div>
        </Container>
      </div>

      <Container className="py-4 py-lg-4 flex-grow-1">
        {completionNotice && (
          <Alert
            variant="success"
            dismissible
            onClose={() => setCompletionNotice(false)}
            className="d-flex align-items-center gap-2 border-0 shadow-sm mb-4"
          >
            <CheckCircleIcon size={22} weight="fill" />
            <div>
              <strong>Đơn hàng đã được giao thành công.</strong>
              <div className="small">Hãy dành ít phút đánh giá tài xế của bạn.</div>
            </div>
          </Alert>
        )}

        <Row className="g-4 align-items-start">
          
          <Col lg={7} xl={8} className="d-flex flex-column gap-3">
            <div style={{ height: "480px", width: "100%" }}>
              <DeliveryRouteMap
                restaurantCoord={restaurantCoord}
                restaurantName={currentOrder.restaurantName || "Quán ăn đối tác"}
                restaurantAddress={currentOrder.restaurantAddress || "Địa chỉ quán ăn"}
                customerCoord={customerCoord}
                customerName={currentOrder.customerName || currentUser?.fullName || "Khách hàng"}
                customerAddress={currentOrder.customerAddress || currentUser?.address || "Địa chỉ nhận hàng"}
                shipperName={shipperName}
                shipperPlate={shipperPlate}
                shipperPhone={shipperPhone}
                hasShipper={hasShipper}
                deliveryStatus={currentOrder.status}
                initialDistanceKm={Number(currentOrder.deliveryDistance || 2.6)}
                onProgressUpdate={handleProgressUpdate}
              />
            </div>

            
            <Card className="tracking-stepper-card p-3 p-sm-4 border-0">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <div className="fw-bold text-dark fs-6 d-flex align-items-center gap-2">
                  <MotorcycleIcon size={20} weight="fill" className="text-primary" />
                  <span>Tiến độ giao hàng</span>
                </div>
                <Badge bg="primary-subtle" text="primary" className="border border-primary-subtle rounded-pill px-2.5 py-1 fw-semibold">
                  {currentOrder.status === "COMPLETED"
                    ? "Đơn hàng đã hoàn thành"
                    : currentOrder.status === "DELIVERING"
                    ? "Đang trên đường giao"
                    : currentOrder.status === "PICKED_UP"
                    ? "Tài xế đã lấy món"
                    : currentOrder.status === "PREPARING"
                    ? "Quán đang nấu món"
                    : "Đã tiếp nhận đơn"}
                </Badge>
              </div>

              <div className="stepper-track-wrap">
                <div className="stepper-track-bg" />
                <div
                  className="stepper-track-fill"
                  style={{
                    width: `${Math.min(
                      100,
                      (currentStepIdx / (DELIVERY_STEPS.length - 1)) * 100
                    )}%`,
                  }}
                />

                {DELIVERY_STEPS.map((step, idx) => {
                  const StepIcon = step.icon;
                  const isPassed = currentStepIdx > idx;
                  const isActive = currentStepIdx === idx;

                  return (
                    <div key={step.key} className="stepper-node">
                      <div
                        className={`stepper-circle ${
                          isActive ? "active" : isPassed ? "passed" : ""
                        }`}
                      >
                        <StepIcon size={16} weight="bold" />
                      </div>
                      <span
                        className={`stepper-label ${
                          isActive ? "active" : isPassed ? "passed" : ""
                        }`}
                      >
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </Card>

            
           
          </Col>

          
          <Col lg={5} xl={4} className="d-flex flex-column gap-3">
            
            {hasShipper ? (
              <Card className="shipper-profile-card p-3 border-0 shadow-xs">
                <div className="d-flex align-items-center justify-content-between mb-3 pb-2 border-bottom">
                  <span className="text-muted small fw-semibold text-uppercase">
                    Tài xế phụ trách
                  </span>
                  <span className="badge bg-success-subtle text-success border border-success-subtle rounded-pill px-2 py-0.5 small fw-semibold">
                    Đã nhận đơn
                  </span>
                </div>

                <div className="d-flex align-items-center gap-3 mb-3">
                  <div className="shipper-avatar-box shadow-xs">
                    <img
                      src={shipperAvatar}
                      alt={shipperName}
                      className="w-100 h-100 object-fit-cover"
                    />
                  </div>

                  <div className="flex-grow-1 min-w-0">
                    <h6 className="fw-bold text-dark mb-0.5 text-truncate">
                      {shipperName}
                    </h6>
                    <div className="d-flex align-items-center gap-1.5 small text-muted">
                      <span className="fw-semibold text-dark">{shipperPlate}</span>
                      <span>·</span>
                      <span className="d-inline-flex align-items-center text-warning fw-semibold">
                        <StarIcon size={14} weight="fill" />{" "}
                        {currentOrder.shipperRating ?? "Chưa có đánh giá"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="d-flex gap-2">
                  <Button
                    variant="primary"
                    className="flex-grow-1 rounded-pill py-2 fw-semibold d-inline-flex align-items-center justify-content-center gap-1.5 shadow-xs"
                    onClick={() => setChatOrder(currentOrder)}
                  >
                    <ChatCircleDotsIcon size={18} weight="fill" />
                    <span>Nhắn tin</span>
                  </Button>
                </div>
              </Card>
            ) : (
              
              <Card className="shipper-profile-card p-3 border-0 shadow-xs text-center">
                <div className="d-flex align-items-center justify-content-between mb-3 pb-2 border-bottom">
                  <span className="text-muted small fw-semibold text-uppercase">
                    Tài xế phụ trách
                  </span>
                  <Badge bg="warning-subtle" text="warning" className="border border-warning-subtle rounded-pill px-2.5 py-1 small fw-semibold d-inline-flex align-items-center gap-1">
                    <span className="map-live-dot pulse-amber" style={{ width: "6px", height: "6px" }} />
                    Đang tìm tài xế
                  </Badge>
                </div>

                <div className="radar-search-container py-3">
                  <div className="radar-pulse-wrap mx-auto mb-3">
                    <div className="radar-ring ring-1" />
                    <div className="radar-ring ring-2" />
                    <div className="radar-ring ring-3" />
                    <div className="radar-center-icon shadow-sm">
                      <MotorcycleIcon size={28} weight="duotone" className="text-primary" />
                    </div>
                  </div>

                  <h6 className="fw-bold text-dark mb-1">Đang điều phối tài xế gần quán...</h6>
                  <p className="text-muted small mb-0 px-2" style={{ fontSize: "0.82rem", lineHeight: "1.45" }}>
                    Hệ thống đang quét tìm shipper trong bán kính 2km quanh quán ăn để nhận đơn và đến lấy món.
                  </p>
                </div>

                <div className="mt-3 pt-2.5 border-top">
                  <Button
                    variant="light"
                    size="sm"
                    className="w-100 rounded-pill py-1.5 fw-semibold d-inline-flex align-items-center justify-content-center gap-1.5 border text-dark shadow-xs"
                    onClick={handleRefresh}
                  >
                    <ArrowClockwiseIcon size={15} weight="bold" />
                    <span>Làm mới trạng thái</span>
                  </Button>
                </div>
              </Card>
            )}

          
            <Card className="rounded-4 border p-3 shadow-xs bg-white">
              <div className="fw-bold text-dark small mb-3 pb-2 border-bottom d-flex align-items-center gap-1.5">
                <MapPinIcon size={18} weight="bold" className="text-danger" />
                <span>Lộ trình</span>
              </div>

              <div className="route-endpoint-timeline">

                <div className="route-timeline-item">
                  <div className="route-timeline-marker">
                    <span className="route-dot origin" />
                    <div className="route-connector-line" />
                  </div>
                  <div className="route-timeline-content small">
                    <div className="text-muted" style={{ fontSize: "0.75rem" }}>
                      Lấy món tại quán ăn:
                    </div>
                    <div className="fw-semibold text-dark">
                      {currentOrder.restaurantName || "Quán ăn đối tác"}
                    </div>
                    <div className="text-muted" style={{ fontSize: "0.78rem" }}>
                      {currentOrder.restaurantAddress || "Địa chỉ quán ăn"}
                    </div>
                  </div>
                </div>

                <div className="route-timeline-item">
                  <div className="route-timeline-marker">
                    <span className="route-dot destination" />
                  </div>
                  <div className="route-timeline-content small">
                    <div className="text-muted" style={{ fontSize: "0.75rem" }}>
                      Giao đến người nhận:
                    </div>
                    <div className="fw-semibold text-dark">
                      {currentOrder.customerName || currentUser?.fullName || "Bạn"} ({currentOrder.customerPhone || currentUser?.phone || ""})
                    </div>
                    <div className="text-muted" style={{ fontSize: "0.78rem" }}>
                      {currentOrder.customerAddress || currentUser?.address || "Địa chỉ nhận hàng"}
                    </div>
                  </div>
                </div>
              </div>

              {currentOrder.note && (
                <div className="mt-3 p-3 rounded-3 small border" style={{ background: "#f8fafc" }}>
                  <div className="text-muted fw-semibold mb-1" style={{ fontSize: "0.75rem" }}>
                    Ghi chú đơn hàng:
                  </div>
                  <div className="text-dark fst-italic">{currentOrder.note}</div>
                </div>
              )}
            </Card>

           
            <Card className="rounded-4 border p-3 shadow-xs bg-white">
              <div className="d-flex align-items-center justify-content-between mb-3 pb-2 border-bottom">
                <div className="fw-bold text-dark small d-flex align-items-center gap-1.5">
                  <ReceiptIcon size={18} weight="bold" className="text-success" />
                  <span>Món ăn trong đơn</span>
                </div>
                <Badge bg="light" text="dark" className="border rounded-pill px-2 py-0.5 small">
                  {orderDetails.length} món
                </Badge>
              </div>

              <div className="order-items-list mb-3 d-flex flex-column">
                {orderDetails.map((item) => {
                  const dish = item.dish || {};
                  const lineTotal = item.price ? Number(item.price) : ((dish.price || 0) * (item.quantity || 1));
                  return (
                    <div
                      key={item.id}
                      className="d-flex align-items-center justify-content-between py-2 border-bottom border-light"
                    >
                      <div className="d-flex align-items-center gap-2.5" style={{ minWidth: 0 }}>
                        <img
                          src={
                            dish.imageUrl ||
                            "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=100&auto=format&fit=crop&q=80"
                          }
                          alt={dish.name || "Món ăn"}
                          className="rounded-2 border object-fit-cover flex-shrink-0"
                          style={{ width: "38px", height: "38px" }}
                        />
                        <div className="text-truncate">
                          <div className="fw-semibold text-dark text-truncate" style={{ fontSize: "0.85rem" }}>
                            {dish.name || "Món ăn"}
                          </div>
                          <div className="text-muted" style={{ fontSize: "0.75rem" }}>
                            x{item.quantity || 1}
                          </div>
                        </div>
                      </div>
                      <div className="text-end fw-semibold text-dark flex-shrink-0 ps-2" style={{ fontSize: "0.88rem" }}>
                        {lineTotal.toLocaleString("vi-VN")} đ
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Pricing Breakdown */}
              <div
                className="rounded-3 border small"
                style={{ background: "#f8fafc", padding: "14px 16px" }}
              >
                <div className="d-flex justify-content-between text-muted mb-2">
                  <span>Tiền món:</span>
                  <span className="fw-semibold text-dark">
                    {orderFeeNum.toLocaleString("vi-VN")} đ
                  </span>
                </div>
                <div className="d-flex justify-content-between text-muted mb-2 pb-2 border-bottom">
                  <span>Phí giao hàng:</span>
                  <span className="fw-semibold text-dark">
                    {deliveryFeeNum.toLocaleString("vi-VN")} đ
                  </span>
                </div>
                <div className="d-flex justify-content-between align-items-baseline pt-0.5">
                  <span className="fw-bold text-dark" style={{ fontSize: "0.88rem" }}>Tổng thanh toán:</span>
                  <strong className="fs-6 text-danger">
                    {totalAmount.toLocaleString("vi-VN")} đ
                  </strong>
                </div>
              </div>
            </Card>

          </Col>
        </Row>
      </Container>

      {/* Phone Call Simulation Modal */}
      {hasShipper && (
        <Modal show={phoneCallModal} onHide={() => setPhoneCallModal(false)} centered size="sm">
          <Modal.Header closeButton>
            <Modal.Title className="fs-6 fw-bold text-dark d-flex align-items-center gap-2">
              <PhoneIcon size={18} weight="bold" className="text-primary" />
              <span>Liên hệ tài xế</span>
            </Modal.Title>
          </Modal.Header>
          <Modal.Body className="text-center py-4">
            <div
              className="rounded-circle bg-primary-subtle text-primary mx-auto mb-3 d-flex align-items-center justify-content-center"
              style={{ width: "64px", height: "64px" }}
            >
              <PhoneIcon size={32} weight="fill" />
            </div>
            <h6 className="fw-bold text-dark mb-1">{shipperName}</h6>
            <p className="text-muted small mb-3">Số điện thoại: {shipperPhone || "N/A"}</p>
            {shipperPhone && (
              <a
                href={`tel:${shipperPhone}`}
                className="btn btn-primary rounded-pill px-4 py-2 fw-semibold w-100"
              >
                Gọi số {shipperPhone}
              </a>
            )}
          </Modal.Body>
        </Modal>
      )}

      {/* Realtime Order Chat Modal */}
      {chatOrder && hasShipper && (
        <OrderChatModal
          show={!!chatOrder}
          onHide={() => setChatOrder(null)}
          order={chatOrder}
          currentUser={currentUser}
          userRole="CUSTOMER"
        />
      )}

      <Footer />
    </div>
  );
}
