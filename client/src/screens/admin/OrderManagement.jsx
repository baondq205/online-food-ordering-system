import { useCallback, useEffect, useState } from "react";
import { DownloadSimple, DownloadSimpleIcon } from "@phosphor-icons/react";
import { Button, Form } from "react-bootstrap";
import {
  ErrorState,
  LoadingState,
  PageHeader,
  StatusBadge,
} from "./AdminComponents";
import { OrderSummary } from "./DashBoard";
import FilterBar from "../../components/admin/FilterBar";
import DataTable from "../../components/admin/DataTable";
import DetailDrawer from "../../components/admin/DetailDrawer";
import Pagination from "../../components/Pagination";
import { authApis, ORDER_ENDPOINTS } from "../../configs/Apis";
import { useToast } from "../../contexts/ToastContext";
import { formatVND } from "../../utils/formatUtils";

const ORDER_STATUSES = [
  "Chờ xác nhận",
  "Đã xác nhận",
  "Đang chuẩn bị",
  "Chờ giao hàng",
  "Đang giao",
  "Hoàn thành",
  "Đã hủy",
  "Hoàn tiền",
];

const ORDER_STATUS_LABELS = {
  PENDING: "Chờ xác nhận",
  CONFIRMED: "Đã xác nhận",
  PREPARING: "Đang chuẩn bị",
  PICKED_UP: "Chờ giao hàng",
  DELIVERING: "Đang giao",
  COMPLETED: "Hoàn thành",
  CANCELLED: "Đã hủy",
};

const ORDER_STATUS_VALUES = Object.fromEntries(
  Object.entries(ORDER_STATUS_LABELS).map(([value, label]) => [label, value]),
);

const PAYMENT_LABELS = {
  COD: "Tiền mặt",
  VNPAY: "VNPay",
  WALLET: "Ví BUFU",
};

const normalizeOrder = (order) => ({
  ...order,
  customer: order.customerName || "Chưa cập nhật",
  phone: order.customerPhone || "Chưa cập nhật",
  restaurant: order.restaurantName || "Chưa cập nhật",
  payment: PAYMENT_LABELS[order.paymentMethod] || order.paymentMethod || "Chưa cập nhật",
  status: ORDER_STATUS_LABELS[order.status] || order.status,
  created: order.orderedAt || "Chưa cập nhật",
  total: Number(order.orderFee || 0) + Number(order.deliveryFee || 0),
});

const ORDER_COLUMNS = [
  {
    key: "id",
    label: "Mã đơn",
    render: (value) => <strong className="mono">{value}</strong>,
  },
  {
    key: "customer",
    label: "Khách hàng",
    render: (value, order) => (
      <span className="stacked-cell">
        <strong>{value}</strong>
        <small>{order.phone}</small>
      </span>
    ),
  },
  { key: "restaurant", label: "Nhà hàng" },
  { key: "total", label: "Tổng tiền", render: formatVND },
  { key: "payment", label: "Thanh toán" },
  {
    key: "status",
    label: "Trạng thái",
    render: (value) => <StatusBadge>{value}</StatusBadge>,
  },
  { key: "created", label: "Thời gian tạo" },
];

function OrderManagement() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [orders, setOrders] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const pageSize = 10;
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const showToast = useToast();

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const response = await authApis.get(ORDER_ENDPOINTS.ORDER, {
        params: {
          page: currentPage - 1,
          size: pageSize,
          sortBy: "id",
          sortDir: "desc",
          ...(status ? { status: ORDER_STATUS_VALUES[status] } : {}),
          ...(search.trim() ? { search: search.trim() } : {}),
        },
      });
      const pageData = response?.data || {};
      const items = pageData.content || (Array.isArray(pageData) ? pageData : []);
      setOrders(items.map(normalizeOrder));
      setTotalPages(pageData.totalPages || 0);
    } catch (requestError) {
      console.error("Error loading orders:", requestError);
      setError(true);
      showToast("Tải danh sách đơn hàng thất bại!", "danger", "Lỗi");
    } finally {
      setLoading(false);
    }
  }, [currentPage, pageSize, search, showToast, status]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadOrders();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadOrders]);

  const handleReset = () => {
    setSearch("");
    setStatus("");
    setCurrentPage(1);
  };

  const renderTableContent = () => {
    if (loading) {
      return <LoadingState />;
    }

    if (error) {
      return <ErrorState onRetry={loadOrders} />;
    }

    return (
      <DataTable
        columns={ORDER_COLUMNS}
        rows={orders}
        onView={setSelectedOrder}
        emptyText="Không tìm thấy đơn hàng phù hợp."
      />
    );
  };

  return (
    <div className="admin-container container-fluid">
      <PageHeader
        title="Quản lý đơn hàng"
        description="Theo dõi và xử lý toàn bộ vòng đời đơn hàng."
        actions={
          <Button variant="outline-dark" type="button">
            <DownloadSimpleIcon size={18} aria-hidden="true" />
            Xuất dữ liệu
          </Button>
        }
      />

      <FilterBar
        search={search}
        setSearch={(value) => {
          setSearch(value);
          setCurrentPage(1);
        }}
        onReset={handleReset}
      >
        <Form.Select
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setCurrentPage(1);
          }}
          aria-label="Trạng thái đơn hàng"
        >
          <option value="">Mọi trạng thái</option>
          {ORDER_STATUSES.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </Form.Select>
        <Form.Select aria-label="Nhà hàng">
          <option>Mọi nhà hàng</option>
          <option>Bếp Nhà Mộc</option>
          <option>Phở Bốn Mùa</option>
        </Form.Select>
        <Form.Select aria-label="Shipper">
          <option>Mọi shipper</option>
          <option>Trần Đức Mạnh</option>
        </Form.Select>
        <Form.Select aria-label="Phương thức thanh toán">
          <option>Mọi thanh toán</option>
          <option>Tiền mặt</option>
          <option>VNPay</option>
        </Form.Select>
        <Form.Control type="date" aria-label="Ngày bắt đầu" />
      </FilterBar>

      <section className="table-panel" aria-label="Danh sách đơn hàng">
        {renderTableContent()}
        {!loading && !error && (
          <Pagination
            page={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        )}
      </section>

      <DetailDrawer
        show={Boolean(selectedOrder)}
        onHide={() => setSelectedOrder(null)}
        title={`Đơn ${selectedOrder?.id ?? ""}`}
      >
        <OrderSummary order={selectedOrder} />
      </DetailDrawer>
    </div>
  );
}

export default OrderManagement;
