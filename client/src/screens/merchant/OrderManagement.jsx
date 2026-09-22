import { useState, useEffect, useMemo, useCallback } from "react";
import { useOutletContext } from "react-router-dom";
import {
  Button,
  Table,
  Spinner,
} from "react-bootstrap";
import {
  CookingPotIcon,
  NotePencilIcon,
  ArrowClockwiseIcon,
  TruckIcon,
  CheckCircleIcon,
  XCircleIcon,
} from "@phosphor-icons/react";
import { PageHeader } from "../admin/AdminComponents";
import { useToast } from "../../contexts/ToastContext";
import { authApis, ORDER_ENDPOINTS, STAT_ENDPOINTS } from "../../configs/Apis";
import DetailDrawer from "../../components/admin/DetailDrawer";
import Pagination from "../../components/Pagination";
import SearchInput from "../../components/admin/SearchInput";
import SelectFilter from "../../components/admin/SelectFilter";
import DataTable from "../../components/admin/DataTable";
import "./style/OrderManagement.css";

const ORDER_SUMMARY_ITEMS = [
  {
    status: "PREPARING",
    label: "Đang chuẩn bị",
    icon: CookingPotIcon,
    tone: "preparing",
  },
  {
    status: "DELIVERING",
    label: "Đang giao",
    icon: TruckIcon,
    tone: "delivering",
  },
  {
    status: "COMPLETED",
    label: "Thành công",
    icon: CheckCircleIcon,
    tone: "completed",
  },
  {
    status: "CANCELLED",
    label: "Đã hủy",
    icon: XCircleIcon,
    tone: "cancelled",
  },
];

const EMPTY_ORDER_SUMMARY = ORDER_SUMMARY_ITEMS.reduce(
  (summary, item) => ({ ...summary, [item.status]: 0 }),
  {},
);

const ORDER_STATUS_MAP = {
  PENDING: { label: "Chờ xác nhận", bg: "warning", className: "text-dark bg-warning-subtle border border-warning" },
  CONFIRMED: { label: "Đã xác nhận", bg: "info", className: "text-info bg-info-subtle border border-info" },
  PREPARING: { label: "Đang chuẩn bị", bg: "primary", className: "text-primary bg-primary-subtle border border-primary" },
  DELIVERING: { label: "Đang giao", bg: "primary", className: "text-primary bg-primary-subtle border border-primary" },
  COMPLETED: { label: "Đã hoàn thành", bg: "success", className: "text-success bg-success-subtle border border-success" },
  CANCELLED: { label: "Đã hủy", bg: "danger", className: "text-danger bg-danger-subtle border border-danger" },
};

const STATUS_FILTER_OPTIONS = [
  { id: "PENDING", name: "Chờ xác nhận" },
  { id: "CONFIRMED", name: "Đã xác nhận" },
  { id: "PREPARING", name: "Đang chuẩn bị" },
  { id: "DELIVERING", name: "Đang giao hàng" },
  { id: "COMPLETED", name: "Đã hoàn thành" },
  { id: "CANCELLED", name: "Đã hủy" },
];

function DishThumb({ imageUrl, alt = "Món ăn" }) {
  const [hasError, setHasError] = useState(false);

  if (!imageUrl || hasError) {
    return (
      <div className="dish-thumb-box" aria-hidden="true">
        <div className="dish-thumb-fallback">
          <CookingPotIcon size={18} weight="bold" />
        </div>
      </div>
    );
  }

  return (
    <div className="dish-thumb-box">
      <img
        src={imageUrl}
        alt={alt}
        className="dish-thumb-img"
        onError={() => setHasError(true)}
      />
    </div>
  );
}

export default function OrderManagement() {
  const showToast = useToast();
  const { restaurant } = useOutletContext() || {};
  const restaurantId = restaurant?.id;

  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSummaryLoading, setIsSummaryLoading] = useState(false);
  const [orderSummary, setOrderSummary] = useState(EMPTY_ORDER_SUMMARY);
  const [updatingId, setUpdatingId] = useState(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showDrawer, setShowDrawer] = useState(false);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
      setCurrentPage(1);
    }, 350);

    return () => clearTimeout(handler);
  }, [searchQuery]);

  const loadOrders = useCallback(async () => {
    if (!restaurantId) return;

    try {
      setIsLoading(true);
      const params = {
        restaurantId,
        page: currentPage - 1,
        size: 10,
        sortBy: "id",
        sortDir: "desc",
      };

      if (statusFilter) {
        params.status = statusFilter;
      }

      if (debouncedSearchQuery.trim()) {
        params.kw = debouncedSearchQuery.trim();
      }

      const response = await authApis.get(ORDER_ENDPOINTS.ORDER, { params });
      const pageData = response?.data || response;

      setOrders(pageData?.content || []);
      setTotalPages(pageData?.totalPages || 0);

      setSelectedOrder((currentOrder) => {
        if (!currentOrder) return currentOrder;
        return (
          (pageData?.content || []).find((order) => order.id === currentOrder.id) ||
          currentOrder
        );
      });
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
  }, [
    currentPage,
    debouncedSearchQuery,
    restaurantId,
    showToast,
    statusFilter,
  ]);

  const loadOrderSummary = useCallback(async () => {
    if (!restaurantId) return;

    try {
      setIsSummaryLoading(true);
      const responses = await Promise.all(
        ORDER_SUMMARY_ITEMS.map(({ status }) =>
          authApis.get(STAT_ENDPOINTS.ORDER_COUNT, {
            params: { restaurantId, status },
          }),
        ),
      );

      const nextSummary = ORDER_SUMMARY_ITEMS.reduce((summary, item, index) => {
        const response = responses[index];
        const count = Number(response?.data ?? response ?? 0);
        summary[item.status] = Number.isFinite(count) ? count : 0;
        return summary;
      }, {});

      setOrderSummary(nextSummary);
    } catch (error) {
      console.error("Lỗi khi tải thống kê trạng thái đơn hàng:", error);
      setOrderSummary(EMPTY_ORDER_SUMMARY);
    } finally {
      setIsSummaryLoading(false);
    }
  }, [restaurantId]);

  useEffect(() => {
    const timeoutId = window.setTimeout(loadOrders, 0);
    return () => window.clearTimeout(timeoutId);
  }, [loadOrders]);

  useEffect(() => {
    const timeoutId = window.setTimeout(loadOrderSummary, 0);
    return () => window.clearTimeout(timeoutId);
  }, [loadOrderSummary]);

  const handleRefresh = () => {
    loadOrders();
    loadOrderSummary();
  };

 
  const handleUpdateStatus = useCallback(async (orderId, newStatus = "PREPARING") => {
    try {
      setUpdatingId(orderId);
      await authApis.put(ORDER_ENDPOINTS.UPDATE_STATUS(orderId), null, {
        params: { status: newStatus },
      });

      showToast(`Đã chuyển đơn hàng #${orderId} sang "Đang chuẩn bị"`, "success");
      await Promise.all([loadOrders(), loadOrderSummary()]);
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
  }, [loadOrderSummary, loadOrders, showToast]);

  const handleOpenDrawer = (order) => {
    setSelectedOrder(order);
    setShowDrawer(true);
  };

  const handleCloseDrawer = () => {
    setShowDrawer(false);
    setSelectedOrder(null);
  };

  const columns = useMemo(
    () => [
      {
        key: "id",
        label: "Mã đơn",
        render: (value) => <strong className="order-code-badge">#{value}</strong>,
      },
      {
        key: "customerName",
        label: "Khách hàng",
        render: (value, order) => (
          <div>
            <div className="order-customer-name text-truncate">
              {value || "Khách vãng lai"}
            </div>
            {order.shipperName && (
              <div className="order-meta-sub">
                Shipper: {order.shipperName}
              </div>
            )}
          </div>
        ),
      },
      {
        key: "orderDetails",
        label: "Món ăn",
        render: (orderDetails) => {
          const items = orderDetails || [];
          return (
            <div className="d-flex flex-column gap-1">
              {items.slice(0, 2).map((item) => (
                <div key={item.id} className="small text-truncate" style={{ maxWidth: "260px" }}>
                  <span className="fw-bold text-success me-1">{item.quantity}x</span>
                  <span className="text-dark">
                    {item.combo?.name || item.dish?.name || "Món ăn"}
                  </span>
                </div>
              ))}
              {items.length > 2 && (
                <div className="order-meta-sub fst-italic">
                  +{items.length - 2} món khác
                </div>
              )}
            </div>
          );
        },
      },
      {
        key: "orderFee",
        label: "Tổng tiền",
        render: (_, order) => {
          const orderFeeNum = Number(order.orderFee || 0);
          const deliveryFeeNum = Number(order.deliveryFee || 0);
          const totalAmount = orderFeeNum + deliveryFeeNum;
          return (
            <div>
              <div className="order-price-total">{totalAmount.toLocaleString("vi-VN")} đ</div>
              <div className="order-meta-sub">
                Ship: {deliveryFeeNum.toLocaleString("vi-VN")} đ
              </div>
            </div>
          );
        },
      },
      {
        key: "orderedAt",
        label: "Thời gian",
        render: (value) => <div className="small text-dark">{value || "-"}</div>,
      },
      {
        key: "status",
        label: "Trạng thái",
        render: (value) => {
          const statusInfo = ORDER_STATUS_MAP[value] || {
            label: value,
            className: "badge bg-secondary",
          };
          return (
            <span className={`badge order-badge-status ${statusInfo.className}`}>
              {statusInfo.label}
            </span>
          );
        },
      },
      {
        key: "actions",
        label: "Thao tác",
        render: (_, order) => {
          const canPrepare = order.status === "PENDING" || order.status === "CONFIRMED";
          const isUpdating = updatingId === order.id;

          if (canPrepare) {
            return (
              <Button
                variant="primary"
                size="sm"
                disabled={isUpdating}
                className="rounded-pill px-3 py-1 fw-semibold d-inline-flex align-items-center gap-1.5"
                style={{ fontSize: "0.8rem" }}
                onClick={(e) => {
                  e.stopPropagation();
                  handleUpdateStatus(order.id, "PREPARING");
                }}
              >
                {isUpdating ? (
                  <Spinner animation="border" size="sm" style={{ width: "12px", height: "12px" }} />
                ) : (
                  <CookingPotIcon size={15} weight="bold" />
                )}
                <span>Chuẩn bị món</span>
              </Button>
            );
          }

          if (order.status === "PREPARING") {
            return (
              <span className="text-primary small fw-semibold d-inline-flex align-items-center gap-1">
                <CookingPotIcon size={16} weight="fill" />
                <span>Đang chuẩn bị</span>
              </span>
            );
          }

          return <span className="text-muted small">-</span>;
        },
      },
    ],
    [handleUpdateStatus, updatingId]
  );

  return (
    <div className="admin-page-container">
      <PageHeader
        title="Quản lý đơn hàng"
        description="Theo dõi, tiếp nhận và cập nhật tiến độ chế biến của quán"
        actions={
          <Button
            variant="light"
            size="sm"
            className="border d-inline-flex align-items-center gap-1.5 fw-semibold"
            onClick={handleRefresh}
            disabled={isLoading || isSummaryLoading}
          >
            <ArrowClockwiseIcon size={16} className={isLoading ? "animate-spin" : ""} />
            <span>Làm mới</span>
          </Button>
        }
      />

      <section className="order-summary-grid" aria-label="Tóm tắt đơn hàng theo trạng thái">
        {ORDER_SUMMARY_ITEMS.map(({ status, label, icon: Icon, tone }) => (
          <article key={status} className={`order-summary-card ${tone}`}>
            <div className="order-summary-icon" aria-hidden="true">
              <Icon size={25} weight="bold" />
            </div>
            <div className="order-summary-content">
              <span>{label}</span>
              {isSummaryLoading ? (
                <Spinner
                  animation="border"
                  size="sm"
                  className="order-summary-spinner"
                  role="status"
                />
              ) : (
                <strong>{orderSummary[status] ?? 0}</strong>
              )}
            </div>
          </article>
        ))}
      </section>

      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4 p-3 bg-white rounded-3 border shadow-sm">
        <div className="d-flex flex-wrap align-items-center gap-3 flex-grow-1">
          <div className="d-flex gap-3 ">
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Tìm theo mã đơn...."
            />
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
      </div>

      <section className="table-panel" aria-label="Danh sách đơn hàng">
        <DataTable
          columns={columns}
          rows={orders}
          loading={isLoading}
          onView={handleOpenDrawer}
          emptyText="Chưa có đơn hàng nào khớp với điều kiện lọc hiện tại."
        />

        {totalPages > 1 && (
          <div className="d-flex justify-content-center mt-3">
            <Pagination
              page={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </div>
        )}
      </section>

      <DetailDrawer
        show={showDrawer}
        onHide={handleCloseDrawer}
        title={`Chi tiết đơn hàng #${selectedOrder?.id || ""}`}
      >
        {selectedOrder && (
          <div className="d-flex flex-column gap-3">
            <div className="p-3 bg-light rounded-3 border">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="text-muted small">Trạng thái hiện tại:</span>
                <span className={`badge order-badge-status ${ORDER_STATUS_MAP[selectedOrder.status]?.className || "bg-secondary"}`}>
                  {ORDER_STATUS_MAP[selectedOrder.status]?.label || selectedOrder.status}
                </span>
              </div>
              <div className="d-flex align-items-center justify-content-between small text-muted mb-1">
                <span>Khách hàng:</span>
                <strong className="text-dark">{selectedOrder.customerName || "Khách hàng"}</strong>
              </div>
              <div className="d-flex align-items-center justify-content-between small text-muted mb-1">
                <span>Thời gian đặt:</span>
                <span className="text-dark">{selectedOrder.orderedAt || "-"}</span>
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

            {(selectedOrder.status === "PENDING" || selectedOrder.status === "CONFIRMED") && (
              <div className="p-3 bg-white rounded-3 border shadow-sm">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <div className="fw-bold small text-dark">Tiến độ đơn hàng:</div>
                    <div className="text-muted small">Xác nhận quán bắt đầu chế biến món</div>
                  </div>
                  <Button
                    variant="primary"
                    size="sm"
                    className="rounded-pill px-3 py-1.5 fw-semibold d-inline-flex align-items-center gap-1.5"
                    disabled={updatingId === selectedOrder.id}
                    onClick={() => handleUpdateStatus(selectedOrder.id, "PREPARING")}
                  >
                    {updatingId === selectedOrder.id ? (
                      <Spinner animation="border" size="sm" style={{ width: "14px", height: "14px" }} />
                    ) : (
                      <CookingPotIcon size={16} weight="bold" />
                    )}
                    <span>Chuẩn bị món</span>
                  </Button>
                </div>
              </div>
            )}

            {selectedOrder.status === "PREPARING" && (
              <div className="p-3 bg-primary-subtle border border-primary rounded-3">
                <div className="d-flex align-items-center gap-2 text-primary fw-semibold small">
                  <CookingPotIcon size={18} weight="bold" />
                  <span>Quán đang chuẩn bị món ăn</span>
                </div>
              </div>
            )}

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
                      const orderableItem = detail.combo || detail.dish || {};
                      const itemPrice = Number(
                        detail.unitPrice || orderableItem.price || 0,
                      );
                      const itemTotal = Number(detail.price || itemPrice * (detail.quantity || 1));

                      return (
                        <tr key={detail.id}>
                          <td>
                            <div className="d-flex align-items-center gap-2">
                              <DishThumb
                                imageUrl={orderableItem.imageUrl}
                                alt={orderableItem.name}
                              />
                              <div className="min-w-0">
                                <div className="fw-semibold text-dark text-truncate" style={{ maxWidth: "160px" }}>
                                  {orderableItem.name || "Món ăn"}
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

            {selectedOrder.note && (
              <div className="p-2.5 bg-light rounded-3 border small">
                <div className="d-flex align-items-center gap-1 text-muted mb-1" style={{ fontSize: "0.75rem" }}>
                  <NotePencilIcon size={14} />
                  <span>Ghi chú của khách hàng:</span>
                </div>
                <div className="text-dark fst-italic">{selectedOrder.note}</div>
              </div>
            )}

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
