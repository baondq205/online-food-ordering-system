import { useEffect, useState } from "react";
import {
  Container,
  Row,
  Col,
  Spinner,
  Button,
  Modal,
  Pagination,
  Alert,
  Offcanvas,
} from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import {
  ReceiptIcon,
  ShoppingBagIcon,
  ArrowLeftIcon,
  ClockIcon,
  MotorcycleIcon,
  XCircleIcon,
  EyeIcon,
  FunnelSimpleIcon,
  ChatCircleDotsIcon,
  StarIcon,
  NavigationArrowIcon,
} from "@phosphor-icons/react";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import SelectFilter from "../../components/admin/SelectFilter";
import OrderDetailPanel from "../../components/customer/OrderDetailPanel";
import OrderChatModal from "../../components/chat/OrderChatModal";
import ShipperRatingModal from "../../components/customer/ShipperRatingModal";
import OrderDishRatingModal from "../../components/customer/OrderDishRatingModal";
import { useMyUser } from "../../contexts/MyUserContext";
import { useToast } from "../../contexts/ToastContext";
import { authApis, ORDER_ENDPOINTS } from "../../configs/Apis";
import "./style/OrderHistory.css";

const STATUS_FILTER_OPTIONS = [
  { id: "PENDING", name: "Chờ xác nhận" },
  { id: "CONFIRMED", name: "Đã xác nhận" },
  { id: "PREPARING", name: "Đang chuẩn bị" },
  { id: "PICKED_UP", name: "Đã lấy món" },
  { id: "DELIVERING", name: "Đang giao hàng" },
  { id: "COMPLETED", name: "Đã hoàn thành" },
  { id: "CANCELLED", name: "Đã hủy" },
];

const getStatusBadge = (status) => {
  switch (status) {
    case "PENDING":
      return {
        label: "Chờ xác nhận",
        className: "text-dark bg-warning-subtle border border-warning",
      };
    case "CONFIRMED":
      return {
        label: "Đã xác nhận",
        className: "text-info bg-info-subtle border border-info",
      };
    case "PREPARING":
      return {
        label: "Đang chuẩn bị",
        className: "text-primary bg-primary-subtle border border-primary",
      };
    case "PICKED_UP":
      return {
        label: "Đã lấy món",
        className: "text-secondary bg-secondary-subtle border border-secondary",
      };
    case "DELIVERING":
      return {
        label: "Đang giao hàng",
        className: "text-primary bg-primary-subtle border border-primary",
      };
    case "COMPLETED":
      return {
        label: "Đã hoàn thành",
        className: "text-success bg-success-subtle border border-success",
      };
    case "CANCELLED":
      return {
        label: "Đã hủy",
        className: "text-danger bg-danger-subtle border border-danger",
      };
    default:
      return {
        label: status || "Không rõ",
        className: "text-muted bg-light border",
      };
  }
};

function OrderHistory() {
  const navigate = useNavigate();
  const showToast = useToast();
  const { user: currentUser } = useMyUser();
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [chatOrder, setChatOrder] = useState(null);
  const [ratingOrder, setRatingOrder] = useState(null);
  const [dishRatingOrder, setDishRatingOrder] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [cancelModal, setCancelModal] = useState({
    show: false,
    orderId: null,
  });
  const [isCancelling, setIsCancelling] = useState(false);
  const [actionMessage, setActionMessage] = useState(null);
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth < 992 : false
  );

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 992);
    };
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const loadOrders = async () => {
    try {
      setIsLoading(true);
      const params = {
        page: currentPage - 1,
        size: 8,
        sortBy: "id",
        sortDir: "desc",
      };

      if (selectedStatus) {
        params.status = selectedStatus;
      }
      
      const response = await authApis.get(ORDER_ENDPOINTS.ORDER, { params });
      const pageData = response?.data || response;
      const content = pageData?.content || [];

      setOrders(content);
      setTotalPages(pageData?.totalPages || 1);

      setSelectedOrder((currentSelected) => {
        if (!currentSelected) return null;
        return content.find((order) => order.id === currentSelected.id) || null;
      });
    } catch (error) {
      console.error("Lỗi tải danh sách đơn hàng:", error);
      setOrders([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [selectedStatus, currentPage]);

  const handleStatusChange = (statusKey) => {
    setSelectedStatus(statusKey);
    setCurrentPage(1);
    setSelectedOrder(null);
  };

  const handleConfirmCancel = async () => {
    if (!cancelModal.orderId) return;
    const cancelledOrderId = cancelModal.orderId;

    try {
      setIsCancelling(true);
      await authApis.put(ORDER_ENDPOINTS.CANCEL(cancelledOrderId));
      setCancelModal({ show: false, orderId: null });
      setSelectedOrder((currentSelected) =>
        currentSelected?.id === cancelledOrderId ? null : currentSelected,
      );
      setActionMessage(null);
      showToast("Bạn đã hủy đơn hàng thành công!", "success", "Thông báo");
      await loadOrders();
    } catch (error) {
      console.error("Lỗi khi hủy đơn hàng:", error);
      setActionMessage({
        type: "danger",
        text:
          error?.customMessage ||
          error?.response?.data?.message ||
          "Hủy đơn hàng thất bại. Vui lòng thử lại sau!",
      });
    } finally {
      setIsCancelling(false);
    }
  };

  const handleToggleSelectOrder = (order) => {
    if (selectedOrder?.id === order.id && !isMobile) {
      setSelectedOrder(null);
    } else {
      setSelectedOrder(order);
    }
  };

  return (
    <div className="order-history-page d-flex flex-column min-vh-100 bg-light">
      <Header />

      <Container className="py-3 py-lg-5 flex-grow-1">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4 pb-2 border-bottom">
          <div>
            <h1 className="fw-bold fs-3 text-dark mb-1 d-flex align-items-center gap-2 order-history-header-title">
              <ReceiptIcon size={28} weight="bold" className="text-success flex-shrink-0" />
              <span>Đơn hàng của tôi</span>
            </h1>
            <div className="text-muted small">
              Theo dõi và kiểm tra trạng thái các đơn hàng đã đặt
            </div>
          </div>

          <Button
            variant="light"
            className="border rounded-pill px-3 py-1.5 fw-semibold d-inline-flex align-items-center gap-1.5 order-history-header-btn shadow-xs"
            onClick={() => navigate("/")}
          >
            <ArrowLeftIcon size={16} weight="bold" />
            <span>Tiếp tục đặt món</span>
          </Button>
        </div>

        {actionMessage && (
          <Alert
            variant={actionMessage.type}
            dismissible
            onClose={() => setActionMessage(null)}
            className="rounded-3 shadow-sm mb-4"
          >
            {actionMessage.text}
          </Alert>
        )}

        <div className="order-filter-card mb-4 d-flex flex-wrap align-items-center justify-content-between gap-3">
          <div className="d-flex align-items-center gap-2.5 flex-grow-1 order-filter-select-wrap">
            <div className="d-flex align-items-center gap-1.5 text-muted small fw-semibold text-nowrap">
              <FunnelSimpleIcon size={18} weight="bold" className="text-success flex-shrink-0" />
              <span className="d-none d-sm-inline pe-1">Lọc trạng thái:</span>
            </div>
            <div className="flex-grow-1">
              <SelectFilter
                value={selectedStatus}
                onChange={handleStatusChange}
                placeholder="Tất cả trạng thái đơn"
                options={STATUS_FILTER_OPTIONS}
              />
            </div>
          </div>

          <div className="text-muted small fw-semibold order-filter-count">
            Tổng cộng: <strong className="text-dark">{orders.length}</strong> đơn hàng
          </div>
        </div>

        {isLoading && (
          <div className="text-center py-5">
            <Spinner animation="border" variant="success" />
            <div className="text-muted mt-2 small">
              Đang tải danh sách đơn hàng...
            </div>
          </div>
        )}

        {!isLoading && orders.length === 0 && (
          <div className="text-center py-5 bg-white rounded-4 border p-5 shadow-sm my-3">
            <div
              className="mx-auto rounded-circle d-flex align-items-center justify-content-center bg-light mb-3"
              style={{ width: "72px", height: "72px" }}
            >
              <ShoppingBagIcon
                size={36}
                weight="duotone"
                className="text-muted"
              />
            </div>
            <h5 className="fw-bold text-dark mb-1">Chưa có đơn hàng nào</h5>
            <p className="text-muted small mb-3">
              {selectedStatus
                ? "Không tìm thấy đơn hàng nào ở trạng thái này."
                : "Bạn chưa có đơn hàng nào. Hãy khám phá và đặt món ngon ngay nhé!"}
            </p>
            <Button
              variant="success"
              className="px-4 py-2 fw-semibold rounded-pill shadow-sm"
              onClick={() => navigate("/")}
            >
              Khám phá món ngon
            </Button>
          </div>
        )}

        {!isLoading && orders.length > 0 && (
          <Row className="g-4 align-items-start">
            <Col lg={selectedOrder && !isMobile ? 7 : 12} xl={selectedOrder && !isMobile ? 7 : 12} className="transition-all">
              <div className="d-flex flex-column gap-3">
                {orders.map((order) => {
                  const statusBadge = getStatusBadge(order.status);
                  const orderDetails = order.orderDetails || [];
                  const orderFeeNum = Number(order.orderFee || 0);
                  const deliveryFeeNum = Number(order.deliveryFee || 0);
                  const totalAmount = Number(order.totalAmount ?? (orderFeeNum + deliveryFeeNum));
                  const isSelected = selectedOrder?.id === order.id;

                  return (
                    <div
                      key={order.id}
                      className={`order-history-card ${
                        isSelected && !isMobile ? "selected" : ""
                      }`}
                    >
                      <div className="order-card-header d-flex flex-wrap justify-content-between align-items-center gap-2">
                        <div className="d-flex align-items-center gap-2">
                          <strong className="text-dark fs-6">
                            Đơn hàng
                          </strong>
                          <span className="text-muted small">·</span>
                          <span className="text-muted small d-inline-flex align-items-center gap-1">
                            <ClockIcon size={14} />
                            {order.orderedAt || "Gần đây"}
                          </span>
                        </div>

                        <div className="order-card-header-right">
                          <span
                            className={`badge px-2.5 py-1.5 rounded-pill fw-semibold ${statusBadge.className}`}
                            style={{ fontSize: "0.78rem" }}
                          >
                            {statusBadge.label}
                          </span>
                        </div>
                      </div>

                      <div className="order-dishes-list">
                        {orderDetails.slice(0, selectedOrder && !isMobile ? 2 : 4).map((detail) => {
                          const orderableItem = detail.combo || detail.dish || {};
                          const itemPrice = Number(
                            detail.unitPrice || orderableItem.price || 0,
                          );
                          const itemTotal = Number(
                            detail.price || itemPrice * (detail.quantity || 1),
                          );

                          return (
                            <div key={detail.id} className="order-dish-item">
                              <img
                                src={
                                  orderableItem.imageUrl ||
                                  "https://placehold.co/60x60?text=Food"
                                }
                                alt={orderableItem.name || "Món ăn"}
                                className="order-dish-thumb"
                              />
                              <div className="order-dish-info">
                                <div className="order-dish-name">
                                  {orderableItem.name || "Món ăn"}
                                </div>
                                {!selectedOrder && orderableItem.description && (
                                  <div className="order-dish-desc">
                                    {orderableItem.description}
                                  </div>
                                )}
                                <div className="order-dish-meta">
                                  x{detail.quantity || 1} · {itemPrice.toLocaleString("vi-VN")} đ
                                </div>
                              </div>
                              <div className="order-dish-total">
                                {itemTotal.toLocaleString("vi-VN")} đ
                              </div>
                            </div>
                          );
                        })}

                        {((selectedOrder && !isMobile && orderDetails.length > 2) || (!selectedOrder && orderDetails.length > 4)) && (
                          <div className="text-muted small text-center pt-2">
                            +{orderDetails.length - (selectedOrder && !isMobile ? 2 : 4)} món khác (xem chi tiết)
                          </div>
                        )}

                        {!selectedOrder && order.note && (
                          <div className="mt-2.5 p-2 bg-light rounded-3 small text-muted">
                            <strong className="text-dark">Ghi chú:</strong>{" "}
                            {order.note}
                          </div>
                        )}
                      </div>

                      <div className="order-card-footer">
                        <div className="order-footer-summary">
                          <div className="order-footer-meta">
                            {order.voucher && (
                              <div className="text-success">
                                Voucher: <strong>{order.voucher.code}</strong>
                                {order.discountAmount != null && (
                                  <> · Giảm <strong>{Number(order.discountAmount).toLocaleString("vi-VN")} đ</strong></>
                                )}
                              </div>
                            )}
                            {order.shipperName && (
                              <div className="d-inline-flex align-items-center gap-1 text-dark">
                                <MotorcycleIcon
                                  size={16}
                                  className="text-primary"
                                  weight="fill"
                                />
                                <span>
                                  Tài xế: <strong>{order.shipperName}</strong>
                                </span>
                              </div>
                            )}
                            <div>
                              Phí giao:{" "}
                              <strong>
                                {deliveryFeeNum.toLocaleString("vi-VN")} đ
                              </strong>
                            </div>
                          </div>

                          <div className="order-footer-price-wrap">
                            <span className="text-muted small me-1">Tổng cộng:</span>
                            <span className="order-footer-price">
                              {totalAmount.toLocaleString("vi-VN")} đ
                            </span>
                          </div>
                        </div>

                        <div className="order-footer-actions">
                          <Button
                            variant={isSelected && !isMobile ? "success" : "outline-success"}
                            size="sm"
                            className="order-action-btn"
                            onClick={() => handleToggleSelectOrder(order)}
                          >
                            <EyeIcon size={16} weight="bold" />
                            <span>{isSelected && !isMobile ? "Đang xem" : "Xem chi tiết"}</span>
                          </Button>

                          {order.status !== "COMPLETED" && order.status !== "CANCELLED" && (
                            <Button
                              variant={["DELIVERING", "PICKED_UP", "PREPARING", "CONFIRMED"].includes(order.status) ? "success" : "outline-success"}
                              size="sm"
                              className="order-action-btn shadow-xs"
                              onClick={() => navigate(`/orders/${order.id}/track`)}
                              title="Theo dõi vị trí tài xế trên bản đồ"
                            >
                              <NavigationArrowIcon size={16} weight="fill" />
                              <span>Theo dõi lộ trình</span>
                            </Button>
                          )}

                          {order.shipperName && order.status !== "COMPLETED" && order.status !== "CANCELLED" && (
                            <Button
                              variant="outline-primary"
                              size="sm"
                              className="order-action-btn"
                              onClick={() => setChatOrder(order)}
                              title="Nhắn tin với tài xế"
                            >
                              <ChatCircleDotsIcon size={16} weight="fill" />
                              <span>Nhắn tin</span>
                            </Button>
                          )}

                          {order.status === "COMPLETED" && (
                            <>
                              {order.shipperName && (
                                <Button
                                  variant="outline-success"
                                  size="sm"
                                  className="order-action-btn"
                                  onClick={() => setRatingOrder(order)}
                                  title="Đánh giá tài xế"
                                >
                                  <StarIcon size={16} weight="fill" className="text-warning" />
                                  <span>Đánh giá tài xế</span>
                                </Button>
                              )}
                              <Button
                                variant="outline-success"
                                size="sm"
                                className="order-action-btn"
                                onClick={() => setDishRatingOrder(order)}
                                title="Đánh giá món ăn"
                              >
                                <StarIcon size={16} weight="fill" className="text-warning" />
                                <span>Đánh giá món ăn</span>
                              </Button>
                            </>
                          )}

                          {(order.status === "PENDING" || order.status === "CONFIRMED" || order.status === "PREPARING") && (
                            <Button
                              variant="outline-danger"
                              size="sm"
                              className="order-action-btn"
                              onClick={() =>
                                setCancelModal({ show: true, orderId: order.id })
                              }
                            >
                              <XCircleIcon size={16} />
                              <span>Hủy đơn</span>
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}

                {totalPages > 1 && (
                  <div className="d-flex justify-content-center mt-3">
                    <Pagination className="mb-0">
                      <Pagination.Prev
                        disabled={currentPage === 1}
                        onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      />
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                        (pageNum) => (
                          <Pagination.Item
                            key={pageNum}
                            active={pageNum === currentPage}
                            onClick={() => setCurrentPage(pageNum)}
                          >
                            {pageNum}
                          </Pagination.Item>
                        ),
                      )}
                      <Pagination.Next
                        disabled={currentPage === totalPages}
                        onClick={() =>
                          setCurrentPage((p) => Math.min(totalPages, p + 1))
                        }
                      />
                    </Pagination>
                  </div>
                )}
              </div>
            </Col>

            {selectedOrder && !isMobile && (
              <Col lg={5} xl={5} className="d-none d-lg-block">
                <OrderDetailPanel
                  order={selectedOrder}
                  onClose={() => setSelectedOrder(null)}
                  onCancelOrder={(id) =>
                    setCancelModal({ show: true, orderId: id })
                  }
                  onOpenChat={(order) => setChatOrder(order)}
                  onOpenRating={(order) => setRatingOrder(order)}
                  onOpenDishRating={(order) => setDishRatingOrder(order)}
                />
              </Col>
            )}
          </Row>
        )}

        {isMobile && (
          <Offcanvas
            show={Boolean(selectedOrder)}
            onHide={() => setSelectedOrder(null)}
            placement="bottom"
            className="order-detail-offcanvas"
            aria-labelledby="order-detail-title"
          >
            <Offcanvas.Header closeButton closeLabel="Đóng chi tiết đơn hàng">
              <Offcanvas.Title id="order-detail-title" className="fs-6 fw-bold text-dark d-flex align-items-center gap-2">
                <ReceiptIcon size={20} weight="bold" className="text-success" />
                <span>Chi tiết đơn hàng</span>
              </Offcanvas.Title>
            </Offcanvas.Header>
            <Offcanvas.Body>
              {selectedOrder && (
                <OrderDetailPanel
                  order={selectedOrder}
                  onClose={() => setSelectedOrder(null)}
                  onCancelOrder={(id) =>
                    setCancelModal({ show: true, orderId: id })
                  }
                  onOpenChat={(order) => setChatOrder(order)}
                  onOpenRating={(order) => setRatingOrder(order)}
                  onOpenDishRating={(order) => setDishRatingOrder(order)}
                  isOffcanvas={true}
                />
              )}
            </Offcanvas.Body>
          </Offcanvas>
        )}
      </Container>

      <Modal
        show={cancelModal.show}
        onHide={() =>
          !isCancelling && setCancelModal({ show: false, orderId: null })
        }
        centered
      >
        <Modal.Header closeButton={!isCancelling}>
          <Modal.Title className="fs-5 fw-bold text-danger d-flex align-items-center gap-2">
            <XCircleIcon size={22} weight="bold" />
            <span>Xác nhận hủy đơn hàng</span>
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Bạn có chắc chắn muốn hủy đơn hàng này không?
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="light"
            disabled={isCancelling}
            onClick={() => setCancelModal({ show: false, orderId: null })}
          >
            Đóng
          </Button>
          <Button
            variant="danger"
            disabled={isCancelling}
            onClick={handleConfirmCancel}
          >
            {isCancelling ? (
              <span className="d-inline-flex align-items-center gap-1.5">
                <Spinner animation="border" size="sm" />
                <span>Đang hủy...</span>
              </span>
            ) : (
              "Xác nhận hủy đơn"
            )}
          </Button>
        </Modal.Footer>
      </Modal>

      {chatOrder && (
        <OrderChatModal
          show={!!chatOrder}
          onHide={() => setChatOrder(null)}
          order={chatOrder}
          currentUser={currentUser}
          userRole="CUSTOMER"
        />
      )}

      {ratingOrder && (
        <ShipperRatingModal
          show={!!ratingOrder}
          onHide={() => setRatingOrder(null)}
          order={ratingOrder}
          onRatingSuccess={() => {
            loadOrders();
          }}
        />
      )}

      {dishRatingOrder && (
        <OrderDishRatingModal
          show={!!dishRatingOrder}
          onHide={() => setDishRatingOrder(null)}
          order={dishRatingOrder}
          onRatingSuccess={() => {
            loadOrders();
          }}
        />
      )}

      <Footer />
    </div>
  );
}

export default OrderHistory;
