import { useState, useEffect, useMemo } from "react";
import { useOutletContext } from "react-router-dom";
import {
  Badge,
  Button,
  Form,
  Table,
  Row,
  Col,
  Dropdown,
  ButtonGroup,
  Card,
  Spinner,
} from "react-bootstrap";
import {
  ReceiptIcon,
  EyeIcon,
  CheckCircleIcon,
  XCircleIcon,
  CookingPotIcon,
  TruckIcon,
  PackageIcon,
  ClockIcon,
  MotorcycleIcon,
  NotePencilIcon,
  ArrowClockwiseIcon,
  DotsThreeVerticalIcon,
  CalendarBlankIcon,
  UserIcon,
  ShoppingBagIcon,
} from "@phosphor-icons/react";
import { PageHeader, EmptyState } from "../admin/AdminComponents";
import { useToast } from "../../contexts/ToastContext";
import { useConfirm } from "../../contexts/ConfirmContext";
import { authApis, ORDER_ENDPOINTS } from "../../configs/Apis";
import DetailDrawer from "../../components/admin/DetailDrawer";
import Pagination from "../../components/Pagination";
import MySpinner from "../../components/MySpinner";
import SearchInput from "../../components/admin/SearchInput";
import SelectFilter from "../../components/admin/SelectFilter";

const ORDER_STATUS_MAP = {
  PENDING: { label: "Chờ xác nhận", bg: "warning", className: "text-dark bg-warning-subtle border border-warning" },
  CONFIRMED: { label: "Đã xác nhận", bg: "info", className: "text-info bg-info-subtle border border-info" },
  PREPARING: { label: "Đang chuẩn bị", bg: "primary", className: "text-primary bg-primary-subtle border border-primary" },
  PICKED_UP: { label: "Đã lấy món", bg: "secondary", className: "text-secondary bg-secondary-subtle border border-secondary" },
  DELIVERING: { label: "Đang giao", bg: "primary", className: "text-primary bg-primary-subtle border border-primary" },
  COMPLETED: { label: "Đã hoàn thành", bg: "success", className: "text-success bg-success-subtle border border-success" },
  CANCELLED: { label: "Đã hủy", bg: "danger", className: "text-danger bg-danger-subtle border border-danger" },
};

const STATUS_FILTER_OPTIONS = [
  { id: "PENDING", name: "Chờ xác nhận" },
  { id: "CONFIRMED", name: "Đã xác nhận" },
  { id: "PREPARING", name: "Đang chuẩn bị" },
  { id: "PICKED_UP", name: "Đã lấy món" },
  { id: "DELIVERING", name: "Đang giao hàng" },
  { id: "COMPLETED", name: "Đã hoàn thành" },
  { id: "CANCELLED", name: "Đã hủy" },
];

const NEXT_STATUS_MAP = {
  PENDING: { next: "CONFIRMED", label: "Xác nhận", variant: "success", icon: CheckCircleIcon },
  CONFIRMED: { next: "PREPARING", label: "Làm món", variant: "primary", icon: CookingPotIcon },
  PREPARING: { next: "PICKED_UP", label: "Đã xong", variant: "info", icon: PackageIcon },
  PICKED_UP: { next: "DELIVERING", label: "Bắt đầu giao", variant: "primary", icon: TruckIcon },
  DELIVERING: { next: "COMPLETED", label: "Giao thành công", variant: "success", icon: CheckCircleIcon },
};

export default function OrderManagement() {
  const showToast = useToast();
  const confirm = useConfirm();
  const { restaurant } = useOutletContext() || {};

  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  // Filters & Pagination
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);

  // Drawer
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showDrawer, setShowDrawer] = useState(false);

  const loadOrders = async () => {
    if (!restaurant?.id) return;

    try {
      setIsLoading(true);
      const params = {
        restaurantId: restaurant.id,
        page: currentPage - 1,
        size: 10,
        sortBy: "id",
        sortDir: "desc",
      };

      if (statusFilter) {
        params.status = statusFilter;
      }

      const response = await authApis.get(ORDER_ENDPOINTS.ORDER, { params });
      const pageData = response?.data || response;

      setOrders(pageData?.content || []);
      setTotalPages(pageData?.totalPages || 0);

      // Đồng bộ order trong drawer nếu đang mở
      if (selectedOrder) {
        const updated = (pageData?.content || []).find((o) => o.id === selectedOrder.id);
        if (updated) setSelectedOrder(updated);
      }
    } catch (error) {
      console.error("Lỗi khi tải danh sách đơn hàng của quán:", error);
      showToast(
        error?.customMessage || error?.response?.data?.message || "Không thể tải danh sách đơn hàng",
        "danger",
        "Lỗi tải dữ liệu"
      );
      setOrders([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [restaurant?.id, currentPage, statusFilter]);

  // Xử lý cập nhật trạng thái đơn hàng
  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      setUpdatingId(orderId);
      await authApis.put(ORDER_ENDPOINTS.UPDATE_STATUS(orderId), null, {
        params: { status: newStatus },
      });

      showToast(`Đã chuyển đơn hàng #${orderId} sang "${ORDER_STATUS_MAP[newStatus]?.label || newStatus}"`, "success");
      loadOrders();
    } catch (error) {
      console.error("Lỗi cập nhật trạng thái đơn hàng:", error);
      showToast(
        error?.customMessage || error?.response?.data?.message || "Cập nhật trạng thái thất bại",
        "danger",
        "Lỗi thao tác"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Xử lý hủy đơn với popup xác nhận
  const handleCancelOrder = async (orderId) => {
    const isConfirmed = await confirm({
      title: "Hủy đơn hàng",
      message: `Bạn có chắc chắn muốn hủy đơn hàng #${orderId}?`,
      confirmLabel: "Xác nhận hủy",
      variant: "danger",
    });

    if (!isConfirmed) return;

    handleUpdateStatus(orderId, "CANCELLED");
  };

  const handleOpenDrawer = (order) => {
    setSelectedOrder(order);
    setShowDrawer(true);
  };

  const handleCloseDrawer = () => {
    setShowDrawer(false);
    setSelectedOrder(null);
  };

  // Filter client-side cho ô tìm kiếm mã đơn hoặc tên khách hàng
  const filteredOrders = useMemo(() => {
    if (!searchQuery.trim()) return orders;
    const query = searchQuery.toLowerCase().trim();
    return orders.filter(
      (order) =>
        String(order.id).includes(query) ||
        (order.customerName && order.customerName.toLowerCase().includes(query)) ||
        (order.shipperName && order.shipperName.toLowerCase().includes(query)) ||
        (order.note && order.note.toLowerCase().includes(query))
    );
  }, [orders, searchQuery]);

  return (
    <div className="admin-page-container">
      {/* Page Header */}
      <PageHeader
        title="Quản lý đơn hàng"
        description="Theo dõi, tiếp nhận và cập nhật tiến độ chế biến, giao món của quán"
        actions={
          <Button
            variant="light"
            size="sm"
            className="border d-inline-flex align-items-center gap-1.5 fw-semibold"
            onClick={loadOrders}
            disabled={isLoading}
          >
            <ArrowClockwiseIcon size={16} className={isLoading ? "animate-spin" : ""} />
            <span>Làm mới</span>
          </Button>
        }
      />

      {/* Filter Toolbar */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4 p-3 bg-white rounded-3 border shadow-sm">
        <div className="d-flex flex-wrap align-items-center gap-3 flex-grow-1">
          <div style={{ minWidth: "260px" }}>
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Tìm theo mã đơn, khách hàng, shipper..."
            />
          </div>

          <div style={{ minWidth: "180px" }}>
            <SelectFilter
              value={statusFilter}
              onChange={(val) => {
                setStatusFilter(val);
                setCurrentPage(1);
              }}
              placeholder="Tất cả trạng thái"
              options={STATUS_FILTER_OPTIONS}
            />
          </div>
        </div>

        <div className="text-muted small fw-semibold">
          Tổng cộng: <strong className="text-dark">{filteredOrders.length}</strong> đơn hàng
        </div>
      </div>

      {/* Main Content Table */}
      {isLoading ? (
        <div className="text-center py-5 bg-white rounded-4 border shadow-sm">
          <MySpinner />
          <div className="text-muted mt-2 small">Đang tải danh sách đơn hàng...</div>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="bg-white rounded-4 border p-4 shadow-sm">
          <EmptyState
            title="Không tìm thấy đơn hàng nào"
            description="Chưa có đơn hàng nào khớp với điều kiện lọc hiện tại."
          />
        </div>
      ) : (
        <div className="bg-white rounded-4 border shadow-sm overflow-hidden mb-4">
          <Table responsive hover className="admin-table align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th style={{ width: "90px" }}>Mã đơn</th>
                <th style={{ width: "160px" }}>Khách hàng</th>
                <th>Món ăn</th>
                <th style={{ width: "130px" }}>Tổng tiền</th>
                <th style={{ width: "150px" }}>Thời gian</th>
                <th style={{ width: "140px" }} className="text-center">Trạng thái</th>
                <th style={{ width: "200px" }} className="text-end">Cập nhật trạng thái</th>
                <th style={{ width: "60px" }} className="text-center">Chi tiết</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => {
                const statusInfo = ORDER_STATUS_MAP[order.status] || {
                  label: order.status,
                  className: "badge bg-secondary",
                };
                const nextAction = NEXT_STATUS_MAP[order.status];
                const orderDetails = order.orderDetails || [];
                const orderFeeNum = Number(order.orderFee || 0);
                const deliveryFeeNum = Number(order.deliveryFee || 0);
                const totalAmount = orderFeeNum + deliveryFeeNum;
                const isUpdating = updatingId === order.id;

                return (
                  <tr key={order.id}>
                    {/* Mã đơn */}
                    <td>
                      <strong className="text-dark">#{order.id}</strong>
                    </td>

                    {/* Khách hàng */}
                    <td>
                      <div className="fw-semibold text-dark text-truncate" style={{ maxWidth: "150px" }}>
                        {order.customerName || "Khách vãng lai"}
                      </div>
                      {order.shipperName && (
                        <div className="text-muted" style={{ fontSize: "0.75rem" }}>
                          Shipper: {order.shipperName}
                        </div>
                      )}
                    </td>

                    {/* Tóm tắt món */}
                    <td>
                      <div className="d-flex flex-column gap-1">
                        {orderDetails.slice(0, 2).map((item) => (
                          <div key={item.id} className="small text-truncate" style={{ maxWidth: "260px" }}>
                            <span className="fw-bold text-success me-1">{item.quantity}x</span>
                            <span>{item.dish?.name || "Món ăn"}</span>
                          </div>
                        ))}
                        {orderDetails.length > 2 && (
                          <div className="text-muted small fst-italic" style={{ fontSize: "0.75rem" }}>
                            +{orderDetails.length - 2} món khác
                          </div>
                        )}
                      </div>
                    </td>

                    {/* Tổng tiền */}
                    <td>
                      <strong className="text-danger">{totalAmount.toLocaleString("vi-VN")} đ</strong>
                      <div className="text-muted" style={{ fontSize: "0.72rem" }}>
                        Ship: {deliveryFeeNum.toLocaleString("vi-VN")}đ
                      </div>
                    </td>

                    {/* Thời gian */}
                    <td>
                      <div className="small text-dark">{order.orderedAt || "—"}</div>
                    </td>

                    {/* Trạng thái Badge */}
                    <td className="text-center">
                      <span className={`badge px-2.5 py-1.5 rounded-pill fw-semibold ${statusInfo.className}`} style={{ fontSize: "0.78rem" }}>
                        {statusInfo.label}
                      </span>
                    </td>

                    {/* Nút thao tác đổi trạng thái */}
                    <td className="text-end">
                      <div className="d-inline-flex align-items-center gap-1.5">
                        {/* Nút chuyển trạng thái nhanh tiếp theo */}
                        {nextAction && order.status !== "CANCELLED" && (
                          <Button
                            variant={nextAction.variant}
                            size="sm"
                            disabled={isUpdating}
                            className="rounded-pill px-2.5 py-1 fw-semibold d-inline-flex align-items-center gap-1"
                            style={{ fontSize: "0.8rem" }}
                            onClick={() => handleUpdateStatus(order.id, nextAction.next)}
                          >
                            {isUpdating ? (
                              <Spinner animation="border" size="sm" style={{ width: "12px", height: "12px" }} />
                            ) : (
                              <nextAction.icon size={15} weight="bold" />
                            )}
                            <span>{nextAction.label}</span>
                          </Button>
                        )}

                        {/* Dropdown đổi tùy ý sang trạng thái khác */}
                        <Dropdown as={ButtonGroup} size="sm">
                          <Dropdown.Toggle
                            variant="light"
                            className="border rounded-pill px-2 py-1 text-muted"
                            disabled={isUpdating}
                          >
                            <DotsThreeVerticalIcon size={16} weight="bold" />
                          </Dropdown.Toggle>

                          <Dropdown.Menu align="end" className="shadow-sm border-0 rounded-3 small">
                            <Dropdown.Header className="text-uppercase fw-bold" style={{ fontSize: "0.7rem" }}>
                              Đổi trạng thái
                            </Dropdown.Header>

                            {STATUS_FILTER_OPTIONS.map((st) => (
                              <Dropdown.Item
                                key={st.id}
                                disabled={order.status === st.id}
                                onClick={() => handleUpdateStatus(order.id, st.id)}
                                className="d-flex align-items-center justify-content-between py-1.5"
                              >
                                <span>{st.name}</span>
                                {order.status === st.id && <CheckCircleIcon size={14} className="text-success" weight="fill" />}
                              </Dropdown.Item>
                            ))}

                            {order.status !== "CANCELLED" && order.status !== "COMPLETED" && (
                              <>
                                <Dropdown.Divider />
                                <Dropdown.Item
                                  className="text-danger py-1.5"
                                  onClick={() => handleCancelOrder(order.id)}
                                >
                                  <XCircleIcon size={15} className="me-1.5" weight="bold" />
                                  <span>Hủy đơn hàng này</span>
                                </Dropdown.Item>
                              </>
                            )}
                          </Dropdown.Menu>
                        </Dropdown>
                      </div>
                    </td>

                    {/* Nút xem chi tiết Drawer */}
                    <td className="text-center">
                      <Button
                        variant="light"
                        size="sm"
                        className="rounded-circle p-1 d-inline-flex align-items-center justify-content-center text-secondary border"
                        style={{ width: "32px", height: "32px" }}
                        onClick={() => handleOpenDrawer(order)}
                        title="Xem chi tiết đơn hàng"
                      >
                        <EyeIcon size={16} weight="bold" />
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="d-flex justify-content-center mt-3">
          <Pagination
            page={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      )}

      {/* Detail Drawer */}
      <DetailDrawer
        show={showDrawer}
        onHide={handleCloseDrawer}
        title={`Chi tiết đơn hàng #${selectedOrder?.id || ""}`}
      >
        {selectedOrder && (
          <div className="d-flex flex-column gap-3">
            {/* Header info */}
            <div className="p-3 bg-light rounded-3 border">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="text-muted small">Trạng thái hiện tại:</span>
                <span className={`badge px-2.5 py-1.5 rounded-pill fw-semibold ${ORDER_STATUS_MAP[selectedOrder.status]?.className || "bg-secondary"}`}>
                  {ORDER_STATUS_MAP[selectedOrder.status]?.label || selectedOrder.status}
                </span>
              </div>

              <div className="d-flex align-items-center justify-content-between small text-muted mb-1">
                <span>Khách hàng:</span>
                <strong className="text-dark">{selectedOrder.customerName || "Khách hàng"}</strong>
              </div>

              <div className="d-flex align-items-center justify-content-between small text-muted mb-1">
                <span>Thời gian đặt:</span>
                <span className="text-dark">{selectedOrder.orderedAt || "—"}</span>
              </div>

              {selectedOrder.shipperName && (
                <div className="d-flex align-items-center justify-content-between small text-muted mb-1">
                  <span>Tài xế nhận đơn:</span>
                  <strong className="text-primary">{selectedOrder.shipperName}</strong>
                </div>
              )}

              {selectedOrder.deliveredAt && (
                <div className="d-flex align-items-center justify-content-between small text-muted">
                  <span>Giao lúc:</span>
                  <span className="text-dark">{selectedOrder.deliveredAt}</span>
                </div>
              )}
            </div>

            {/* Quick Status Changers in Drawer */}
            <div className="p-3 bg-white rounded-3 border shadow-sm">
              <label className="form-label fw-bold small text-dark mb-2">
                Cập nhật tiến độ đơn hàng:
              </label>
              <div className="d-flex flex-wrap gap-2">
                {STATUS_FILTER_OPTIONS.map((st) => {
                  const isActive = selectedOrder.status === st.id;
                  return (
                    <Button
                      key={st.id}
                      variant={isActive ? "success" : "outline-secondary"}
                      size="sm"
                      className="rounded-pill px-3 py-1 fw-semibold text-nowrap"
                      disabled={updatingId === selectedOrder.id || isActive}
                      onClick={() => handleUpdateStatus(selectedOrder.id, st.id)}
                    >
                      {st.name}
                    </Button>
                  );
                })}
              </div>
            </div>

            {/* Dishes list */}
            <div>
              <div className="fw-bold small text-dark mb-2">
                Danh sách món ăn ({(selectedOrder.orderDetails || []).length} món):
              </div>

              <div className="border rounded-3 overflow-hidden">
                <Table responsive hover className="align-middle mb-0 small">
                  <thead className="table-light">
                    <tr>
                      <th>Món ăn</th>
                      <th className="text-center" style={{ width: "60px" }}>SL</th>
                      <th className="text-end" style={{ width: "100px" }}>Thành tiền</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(selectedOrder.orderDetails || []).map((detail) => {
                      const dish = detail.dish || {};
                      const itemPrice = Number(dish.price || 0);
                      const itemTotal = Number(detail.price || itemPrice * (detail.quantity || 1));

                      return (
                        <tr key={detail.id}>
                          <td>
                            <div className="d-flex align-items-center gap-2">
                              <img
                                src={dish.imageUrl || "https://placehold.co/40x40?text=Food"}
                                alt={dish.name || "Món"}
                                className="rounded-2 border object-fit-cover flex-shrink-0"
                                style={{ width: "36px", height: "36px" }}
                              />
                              <div className="min-w-0">
                                <div className="fw-semibold text-dark text-truncate" style={{ maxWidth: "160px" }}>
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

            {/* Ghi chú */}
            {selectedOrder.note && (
              <div className="p-2.5 bg-light rounded-3 border small">
                <div className="d-flex align-items-center gap-1 text-muted mb-1" style={{ fontSize: "0.75rem" }}>
                  <NotePencilIcon size={14} />
                  <span>Ghi chú của khách hàng:</span>
                </div>
                <div className="text-dark fst-italic">{selectedOrder.note}</div>
              </div>
            )}

            {/* Price breakdown */}
            <div className="p-3 bg-light rounded-3 border">
              <div className="d-flex justify-content-between small text-secondary mb-1">
                <span>Tiền món:</span>
                <span className="fw-semibold text-dark">
                  {Number(selectedOrder.orderFee || 0).toLocaleString("vi-VN")} đ
                </span>
              </div>
              <div className="d-flex justify-content-between small text-secondary mb-2 pb-2 border-bottom">
                <span>Phí giao hàng:</span>
                <span className="fw-semibold text-dark">
                  {Number(selectedOrder.deliveryFee || 0).toLocaleString("vi-VN")} đ
                </span>
              </div>
              <div className="d-flex justify-content-between align-items-baseline">
                <span className="fw-bold text-dark fs-6">Tổng cộng:</span>
                <strong className="fs-5 text-danger">
                  {(Number(selectedOrder.orderFee || 0) + Number(selectedOrder.deliveryFee || 0)).toLocaleString("vi-VN")} đ
                </strong>
              </div>
            </div>
          </div>
        )}
      </DetailDrawer>
    </div>
  );
}