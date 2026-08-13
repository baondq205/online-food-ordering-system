import { useMemo, useState } from "react";
import { Check, Lock, X } from "@phosphor-icons/react";
import { Button, Form } from "react-bootstrap";
import { PageHeader, ReasonDialog, StatusBadge } from "./AdminComponents";
import { formatVND, restaurants } from "./mockData";
import FilterBar from "../../components/admin/FilterBar";
import DataTable from "../../components/admin/DataTable";
import DetailDrawer from "../../components/admin/DetailDrawer";

const RESTAURANT_STATUSES = {
  PENDING: "Chờ duyệt",
  APPROVED: "Đang hoạt động",
  REJECTED: "Đã từ chối",
  SUSPENDED: "Tạm khóa",
};

const RESTAURANT_COLUMNS = [
  {
    key: "name",
    label: "Nhà hàng",
    render: (value) => (
      <span className="entity-name">
        <i>{value.slice(0, 2).toUpperCase()}</i>
        <strong>{value}</strong>
      </span>
    ),
  },
  { key: "owner", label: "Chủ nhà hàng" },
  { key: "address", label: "Địa chỉ" },
  { key: "dishes", label: "Số món" },
  { key: "orders", label: "Đơn hàng" },
  { key: "revenue", label: "Doanh thu", render: formatVND },
  {
    key: "status",
    label: "Trạng thái",
    render: (value) => <StatusBadge>{value}</StatusBadge>,
  },
];

function RestaurantManagement() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [reasonDialogTitle, setReasonDialogTitle] = useState(null);

  //===============================================================
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
  

  //===============================================================
  const rows = useMemo(() => {
    const normalizedSearch = search.toLowerCase();

    return restaurants.filter((restaurant) => {
      const matchesStatus = !status || restaurant.status === status;
      const searchableText =
        `${restaurant.name} ${restaurant.owner} ${restaurant.address}`.toLowerCase();

      return matchesStatus && searchableText.includes(normalizedSearch);
    });
  }, [search, status]);

  const handleReset = () => {
    setSearch("");
    setStatus("");
  };

  const isPendingRestaurant = selectedRestaurant?.status === "Chờ duyệt";

  const handleReasonAction = () => {
    setReasonDialogTitle(
      isPendingRestaurant ? "Từ chối nhà hàng" : "Khóa nhà hàng",
    );
  };

  return (
    <div className="admin-container container-fluid">
      <PageHeader
        title="Quản lý nhà hàng"
        description="Duyệt đối tác và giám sát chất lượng hoạt động."
      />

      <FilterBar search={search} setSearch={setSearch} onReset={handleReset}>
        <Form.Select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          aria-label="Trạng thái nhà hàng"
        >
          <option value="">Mọi trạng thái</option>
          {RESTAURANT_STATUSES.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </Form.Select>
      </FilterBar>

      <section className="table-panel" aria-label="Danh sách nhà hàng">
        <DataTable
          columns={RESTAURANT_COLUMNS}
          rows={rows}
          onView={setSelectedRestaurant}
        />
      </section>

      <DetailDrawer
        show={Boolean(selectedRestaurant)}
        onHide={() => setSelectedRestaurant(null)}
        title={selectedRestaurant?.name}
      >
        <div className="entity-detail">
          <StatusBadge>{selectedRestaurant?.status}</StatusBadge>

          <h3>Thông tin đăng ký</h3>
          <dl>
            <div>
              <dt>Chủ nhà hàng</dt>
              <dd>{selectedRestaurant?.owner}</dd>
            </div>
            <div>
              <dt>Địa chỉ</dt>
              <dd>{selectedRestaurant?.address}</dd>
            </div>
            <div>
              <dt>Hồ sơ pháp lý</dt>
              <dd>Đã cung cấp 4/4 giấy tờ</dd>
            </div>
          </dl>

          <div className="drawer-actions">
            {isPendingRestaurant && (
              <Button variant="dark" type="button">
                <Check size={17} aria-hidden="true" />
                Duyệt đăng ký
              </Button>
            )}
            <Button
              variant="outline-danger"
              type="button"
              onClick={handleReasonAction}
            >
              {isPendingRestaurant ? (
                <X size={17} aria-hidden="true" />
              ) : (
                <Lock size={17} aria-hidden="true" />
              )}
              {isPendingRestaurant ? "Từ chối" : "Tạm khóa"}
            </Button>
          </div>
        </div>
      </DetailDrawer>

      <ReasonDialog
        show={Boolean(reasonDialogTitle)}
        onHide={() => setReasonDialogTitle(null)}
        title={reasonDialogTitle}
      />
    </div>
  );
}

export default RestaurantManagement;
