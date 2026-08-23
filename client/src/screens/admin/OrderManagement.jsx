import { useMemo, useState } from "react";
import { DownloadSimple } from "@phosphor-icons/react";
import { Button, Form } from "react-bootstrap";
import {
  ErrorState,
  LoadingState,
  PageHeader,
  StatusBadge,
} from "./AdminComponents";
import { OrderSummary } from "./DashBoard";
import { formatVND, orders } from "./mockData";
import FilterBar from "../../components/admin/FilterBar";
import DataTable from "../../components/admin/DataTable";
import DetailDrawer from "../../components/admin/DetailDrawer";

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
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [viewState, setViewState] = useState("ready");

  const filteredOrders = useMemo(() => {
    const normalizedSearch = search.toLowerCase();

    return orders.filter((order) => {
      const matchesStatus = !status || order.status === status;
      const searchableText =
        `${order.id} ${order.customer} ${order.phone}`.toLowerCase();

      return matchesStatus && searchableText.includes(normalizedSearch);
    });
  }, [search, status]);

  const handleReset = () => {
    setSearch("");
    setStatus("");
  };

  const renderTableContent = () => {
    if (viewState === "loading") {
      return <LoadingState />;
    }

    if (viewState === "error") {
      return <ErrorState onRetry={() => setViewState("ready")} />;
    }

    const rows = viewState === "empty" ? [] : filteredOrders;

    return (
      <DataTable
        columns={ORDER_COLUMNS}
        rows={rows}
        onView={setSelectedOrder}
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
            <DownloadSimple size={18} aria-hidden="true" />
            Xuất dữ liệu
          </Button>
        }
      />

      <FilterBar search={search} setSearch={setSearch} onReset={handleReset}>
        <Form.Select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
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
      </section>

      <div
        className="demo-state-switch"
        aria-label="Kiểm tra trạng thái dữ liệu"
      >
        <span>Xem trạng thái:</span>
        {["ready", "loading", "empty", "error"].map((state) => (
          <Button
            key={state}
            size="sm"
            variant={viewState === state ? "dark" : "light"}
            type="button"
            onClick={() => setViewState(state)}
          >
            {
              {
                ready: "Có dữ liệu",
                loading: "Đang tải",
                empty: "Trống",
                error: "Lỗi",
              }[state]
            }
          </Button>
        ))}
      </div>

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
