import { useState, useEffect, useCallback } from "react";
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
  SparkleIcon,
} from "@phosphor-icons/react";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import DeliveryRouteMap from "../../components/customer/DeliveryRouteMap";
import OrderChatModal from "../../components/chat/OrderChatModal";
import ShipperRatingModal from "../../components/customer/ShipperRatingModal";
import { useMyUser } from "../../contexts/MyUserContext";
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
      return 3; // Default in-delivery
  }
}

// Fallback Demo Order when user has no active in-transit order
const MOCK_DEMO_ORDER = {
  id: 88205,
  status: "DELIVERING",
  orderedAt: "Hôm nay, 11:35",
  deliveryFee: 15000,
  orderFee: 125000,
  note: "Cho xin thêm ớt và tương cà, gọi điện trước khi đến 5 phút.",
  shipperId: 99,
  shipperName: "Trần Minh Quân",
  shipperPhone: "0908123456",
  shipperPlate: "59-X3 789.68",
  shipperAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
  shipperRating: 4.9,
  shipperTotalRatings: 182,
  customerName: "Nguyễn Hoàng Nam",
  customerPhone: "0912345678",
  customerAddress: "180 Nguyễn Thị Minh Khai, Phường 6, Quận 3, TP. Hồ Chí Minh",
  customerCoord: [10.7788, 106.6908],
  restaurantName: "Cơm Tấm Phúc Lộc Thọ - Chi Nhánh Bến Thành",
  restaurantAddress: "32 Lê Lai, Phường Bến Thành, Quận 1, TP. Hồ Chí Minh",
  restaurantCoord: [10.7715, 106.6946],
  deliveryDistance: 2.6,
  orderDetails: [
    {
      id: 1,
      quantity: 2,
      price: 90000,
      dish: {
        id: 101,
        name: "Cơm Tấm Sườn Bì Chả Đặc Biệt",
        price: 45000,
        imageUrl:
          "https://images.unsplash.com/photo-1544025162-d76694265947?w=160&auto=format&fit=crop&q=80",
      },
    },
    {
      id: 2,
      quantity: 1,
      price: 20000,
      dish: {
        id: 102,
        name: "Canh Khổ Qua Nhồi Thịt",
        price: 20000,
        imageUrl:
          "https://images.unsplash.com/photo-1547592180-85f173990554?w=160&auto=format&fit=crop&q=80",
      },
    },
    {
      id: 3,
      quantity: 1,
      price: 15000,
      dish: {
        id: 103,
        name: "Trà Tắc Hạt É Mát Lạnh",
        price: 15000,
        imageUrl:
          "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=160&auto=format&fit=crop&q=80",
      },
    },
  ],
};

export default function OrderTracking() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useMyUser();

  const [order, setOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [chatOrder, setChatOrder] = useState(null);
  const [ratingOrder, setRatingOrder] = useState(null);
  const [phoneCallModal, setPhoneCallModal] = useState(false);

  // Live progress metrics from map
  const [liveMetrics, setLiveMetrics] = useState({
    remainingKm: 2.6,
    remainingMin: 9,
    progressPercent: 35,
  });

  const [refreshKey, setRefreshKey] = useState(0);

  // Load Order Data
  useEffect(() => {
    let ignore = false;

    async function loadOrderData() {
      try {
        if (id && id !== "demo") {
          const response = await authApis.get(ORDER_ENDPOINTS.ORDER, {
            params: { id },
          });
          const pageData = response?.data || response;
          const list = pageData?.content || (Array.isArray(pageData) ? pageData : []);
          const found = list.find((o) => String(o.id) === String(id)) || list[0];

          if (!ignore && found) {
            setOrder(found);
            setIsDemoMode(false);
            setIsLoading(false);
            return;
          }
        }

        const res = await authApis.get(ORDER_ENDPOINTS.ORDER, {
          params: { size: 5, sortBy: "id", sortDir: "desc" },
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
            setIsDemoMode(false);
          } else {
            setOrder(MOCK_DEMO_ORDER);
            setIsDemoMode(true);
          }
          setIsLoading(false);
        }
      } catch {
        if (!ignore) {
          setOrder(MOCK_DEMO_ORDER);
          setIsDemoMode(true);
          setIsLoading(false);
        }
      }
    }

    loadOrderData();

    return () => {
      ignore = true;
    };
  }, [id, refreshKey]);

  const handleToggleDemo = () => {
    if (isDemoMode) {
      setIsLoading(true);
      setRefreshKey((k) => k + 1);
    } else {
      setOrder(MOCK_DEMO_ORDER);
      setIsDemoMode(true);
    }
  };

  const handleRefresh = () => {
    setIsLoading(true);
    setRefreshKey((k) => k + 1);
  };

  const handleProgressUpdate = useCallback((metrics) => {
    setLiveMetrics(metrics);
  }, []);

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

  const currentOrder = order || MOCK_DEMO_ORDER;
  const currentStepIdx = getStepIndex(currentOrder.status);
  const orderDetails = currentOrder.orderDetails || [];
  const orderFeeNum = Number(currentOrder.orderFee || 0);
  const deliveryFeeNum = Number(currentOrder.deliveryFee || 0);
  const totalAmount = orderFeeNum + deliveryFeeNum;

  const shipperName = currentOrder.shipperName || "Tài xế BUFU Express";
  const shipperPhone = currentOrder.shipperPhone || "0908123456";
  const shipperPlate = currentOrder.shipperPlate || "59-X1 888.88";
  const shipperAvatar =
    currentOrder.shipperAvatar ||
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80";

  return (
    <div className="order-tracking-page d-flex flex-column min-vh-100">
      <Header />

      {/* Top Header Breadcrumb & Actions Bar */}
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
                <div className="d-flex align-items-center gap-2">
                  <h1 className="h5 fw-bold text-dark mb-0">
                    Theo dõi đơn #{currentOrder.id}
                  </h1>
                  {isDemoMode && (
                    <Badge bg="warning" text="dark" className="rounded-pill px-2 py-1 small">
                      Chế độ mô phỏng trực tiếp
                    </Badge>
                  )}
                </div>
                <div className="text-muted small d-flex align-items-center gap-1.5 mt-0.5">
                  <ClockIcon size={14} />
                  <span>Đặt lúc: {currentOrder.orderedAt || "Gần đây"}</span>
                </div>
              </div>
            </div>

            <div className="d-flex align-items-center gap-2">
              <Button
                variant="outline-secondary"
                size="sm"
                className="rounded-pill px-3 py-1.5 fw-semibold d-inline-flex align-items-center gap-1.5"
                onClick={handleToggleDemo}
                title="Chuyển đổi giữa đơn thực tế và kịch bản mô phỏng"
              >
                <SparkleIcon size={15} weight="fill" className="text-warning" />
                <span>{isDemoMode ? "Tải lại đơn thật" : "Xem bản mô phỏng"}</span>
              </Button>

              <Button
                variant="light"
                size="sm"
                className="border rounded-pill px-2.5 py-1.5 text-muted"
                onClick={handleRefresh}
                title="Làm mới dữ liệu"
              >
                <ArrowClockwiseIcon size={16} weight="bold" />
              </Button>
            </div>
          </div>
        </Container>
      </div>

      {/* Main Body */}
      <Container className="py-4 py-lg-4 flex-grow-1">
        <Row className="g-4 align-items-start">
          {/* Left Column: Interactive Leaflet Map & Live ETA Banner */}
          <Col lg={7} xl={8} className="d-flex flex-column gap-3">
            {/* Live Map Box */}
            <div style={{ height: "480px", width: "100%" }}>
              <DeliveryRouteMap
                restaurantCoord={currentOrder.restaurantCoord || [10.7715, 106.6946]}
                restaurantName={currentOrder.restaurantName || "Quán ăn đối tác BUFU"}
                restaurantAddress={currentOrder.restaurantAddress || "Bến Thành, Quận 1, TP. Hồ Chí Minh"}
                customerCoord={currentOrder.customerCoord || [10.7788, 106.6908]}
                customerName={currentOrder.customerName || "Khách hàng"}
                customerAddress={currentOrder.customerAddress || "Địa chỉ nhận hàng"}
                shipperName={shipperName}
                shipperPlate={shipperPlate}
                shipperPhone={shipperPhone}
                deliveryStatus={currentOrder.status}
                initialDistanceKm={Number(currentOrder.deliveryDistance || 2.6)}
                onProgressUpdate={handleProgressUpdate}
              />
            </div>

            {/* Stepper Card */}
            <Card className="tracking-stepper-card p-3 p-sm-4 border-0">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <div className="fw-bold text-dark fs-6 d-flex align-items-center gap-2">
                  <MotorcycleIcon size={20} weight="fill" className="text-primary" />
                  <span>Tiến độ giao hàng</span>
                </div>
                <Badge bg="primary-subtle" text="primary" className="border border-primary-subtle rounded-pill px-2.5 py-1 fw-semibold">
                  {currentOrder.status === "COMPLETED"
                    ? "Đơn hàng đã hoàn thành"
                    : "Đang trên đường giao"}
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

            {/* Live ETA Banner */}
            <div className="eta-highlight-card d-flex flex-wrap align-items-center justify-content-between gap-3">
              <div className="d-flex align-items-center gap-3">
                <div
                  className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center"
                  style={{ width: "44px", height: "44px" }}
                >
                  <ClockIcon size={24} weight="bold" />
                </div>
                <div>
                  <div className="fw-bold text-dark fs-6">
                    {currentOrder.status === "COMPLETED"
                      ? "Đơn hàng đã được giao tận tay bạn"
                      : "Dự kiến giao hàng trong"}
                  </div>
                  <div className="text-muted small">
                    {currentOrder.status === "COMPLETED"
                      ? "Chúc bạn có bữa ăn ngon miệng cùng BUFU"
                      : `Tài xế đang cách bạn khoảng ${liveMetrics.remainingKm} km`}
                  </div>
                </div>
              </div>

              {currentOrder.status !== "COMPLETED" && (
                <div className="eta-countdown-badge shadow-sm">
                  ~{liveMetrics.remainingMin} phút
                </div>
              )}
            </div>
          </Col>

          {/* Right Column: Shipper Profile, Location Details, Order Breakdown */}
          <Col lg={5} xl={4} className="d-flex flex-column gap-3">
            {/* Shipper Card */}
            <Card className="shipper-profile-card p-3 border-0">
              <div className="d-flex align-items-center justify-content-between mb-3 pb-2 border-bottom">
                <span className="text-muted small fw-semibold text-uppercase">
                  Tài xế phụ trách
                </span>
                <span className="badge bg-success-subtle text-success border border-success-subtle rounded-pill px-2 py-0.5 small fw-semibold">
                  Đang hoạt động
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
                      <StarIcon size={14} weight="fill" /> 4.9
                    </span>
                  </div>
                </div>
              </div>

              <div className="d-flex gap-2">
                <Button
                  variant="outline-primary"
                  className="flex-grow-1 rounded-pill py-2 fw-semibold d-inline-flex align-items-center justify-content-center gap-1.5 shadow-xs"
                  onClick={() => setPhoneCallModal(true)}
                >
                  <PhoneIcon size={16} weight="bold" />
                  <span>Gọi điện</span>
                </Button>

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

            {/* Delivery Locations Card */}
            <Card className="rounded-4 border p-3 shadow-xs bg-white">
              <div className="fw-bold text-dark small mb-3 pb-2 border-bottom d-flex align-items-center gap-1.5">
                <MapPinIcon size={18} weight="bold" className="text-danger" />
                <span>Lộ trình giao nhận</span>
              </div>

              <div className="route-endpoint-box d-flex flex-column gap-3">
                <div className="route-endpoint-line" />

                {/* Point A: Restaurant */}
                <div className="position-relative">
                  <div className="route-endpoint-dot" style={{ top: "3px" }} />
                  <div className="small">
                    <div className="text-muted" style={{ fontSize: "0.75rem" }}>
                      Lấy món tại quán ăn:
                    </div>
                    <div className="fw-semibold text-dark">
                      {currentOrder.restaurantName || "Quán ăn đối tác BUFU"}
                    </div>
                    <div className="text-muted" style={{ fontSize: "0.78rem" }}>
                      {currentOrder.restaurantAddress || "Bến Thành, Quận 1, TP. Hồ Chí Minh"}
                    </div>
                  </div>
                </div>

                {/* Point B: Customer */}
                <div className="position-relative">
                  <div className="route-endpoint-dot destination" style={{ top: "3px" }} />
                  <div className="small">
                    <div className="text-muted" style={{ fontSize: "0.75rem" }}>
                      Giao đến người nhận:
                    </div>
                    <div className="fw-semibold text-dark">
                      {currentOrder.customerName || "Bạn"} ({currentOrder.customerPhone || "0912345678"})
                    </div>
                    <div className="text-muted" style={{ fontSize: "0.78rem" }}>
                      {currentOrder.customerAddress || "Võ Thị Sáu, Quận 3, TP. Hồ Chí Minh"}
                    </div>
                  </div>
                </div>
              </div>

              {currentOrder.note && (
                <div className="mt-3 p-2.5 bg-light rounded-3 small border">
                  <div className="text-muted fw-semibold mb-1" style={{ fontSize: "0.75rem" }}>
                    Ghi chú đơn hàng:
                  </div>
                  <div className="text-dark fst-italic">{currentOrder.note}</div>
                </div>
              )}
            </Card>

            {/* Dishes Summary Accordion/Card */}
            <Card className="rounded-4 border p-3 shadow-xs bg-white">
              <div className="fw-bold text-dark small mb-2 pb-2 border-bottom d-flex justify-content-between align-items-center">
                <span className="d-flex align-items-center gap-1.5">
                  <ReceiptIcon size={18} weight="bold" className="text-success" />
                  <span>Món ăn trong đơn</span>
                </span>
                <Badge bg="light" text="dark" className="border rounded-pill">
                  {orderDetails.length} món
                </Badge>
              </div>

              <div className="dishes-summary-scroll mb-3">
                <Table responsive hover className="align-middle mb-0 small">
                  <tbody>
                    {orderDetails.map((item) => {
                      const dish = item.dish || {};
                      const itemPrice = Number(dish.price || 0);
                      const itemTotal = Number(
                        item.price || itemPrice * (item.quantity || 1)
                      );

                      return (
                        <tr key={item.id} className="border-bottom border-light">
                          <td style={{ width: "42px", paddingLeft: 0 }}>
                            <img
                              src={
                                dish.imageUrl ||
                                "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=100&auto=format&fit=crop&q=80"
                              }
                              alt={dish.name || "Món ăn"}
                              className="rounded-2 border object-fit-cover"
                              style={{ width: "36px", height: "36px" }}
                            />
                          </td>
                          <td>
                            <div className="fw-semibold text-dark text-truncate" style={{ maxWidth: "150px" }}>
                              {dish.name || "Món ăn"}
                            </div>
                            <div className="text-muted" style={{ fontSize: "0.75rem" }}>
                              x{item.quantity || 1}
                            </div>
                          </td>
                          <td className="text-end fw-semibold text-dark" style={{ paddingRight: 0 }}>
                            {itemTotal.toLocaleString("vi-VN")} đ
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </Table>
              </div>

              {/* Pricing Breakdown */}
              <div className="bg-light p-2.5 rounded-3 border small">
                <div className="d-flex justify-content-between text-muted mb-1">
                  <span>Tiền món:</span>
                  <span className="fw-semibold text-dark">
                    {orderFeeNum.toLocaleString("vi-VN")} đ
                  </span>
                </div>
                <div className="d-flex justify-content-between text-muted mb-2 pb-1.5 border-bottom">
                  <span>Phí giao hàng:</span>
                  <span className="fw-semibold text-dark">
                    {deliveryFeeNum.toLocaleString("vi-VN")} đ
                  </span>
                </div>
                <div className="d-flex justify-content-between align-items-baseline">
                  <span className="fw-bold text-dark">Tổng thanh toán:</span>
                  <strong className="fs-6 text-danger">
                    {totalAmount.toLocaleString("vi-VN")} đ
                  </strong>
                </div>
              </div>
            </Card>

            {/* Assistance Card */}
            <div className="p-3 rounded-4 bg-light border text-center small text-muted d-flex align-items-center justify-content-center gap-2">
              <ShieldCheckIcon size={18} className="text-success" weight="fill" />
              <span>Cần trợ giúp? Hotline BUFU 1900 6868 luôn sẵn sàng</span>
            </div>
          </Col>
        </Row>
      </Container>

      {/* Phone Call Simulation Modal */}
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
          <p className="text-muted small mb-3">Số điện thoại: {shipperPhone}</p>
          <a
            href={`tel:${shipperPhone}`}
            className="btn btn-primary rounded-pill px-4 py-2 fw-semibold w-100"
          >
            Gọi số {shipperPhone}
          </a>
        </Modal.Body>
      </Modal>

      {/* Realtime Order Chat Modal */}
      {chatOrder && (
        <OrderChatModal
          show={!!chatOrder}
          onHide={() => setChatOrder(null)}
          order={chatOrder}
          currentUser={currentUser}
          userRole="CUSTOMER"
        />
      )}

      {/* Shipper Rating Modal */}
      {ratingOrder && (
        <ShipperRatingModal
          show={!!ratingOrder}
          onHide={() => setRatingOrder(null)}
          order={ratingOrder}
          onRatingSuccess={() => {
            handleRefresh();
          }}
        />
      )}

      <Footer />
    </div>
  );
}
