import { useCallback, useEffect, useMemo, useState } from "react";
import { Button, Form, Spinner } from "react-bootstrap";
import { CheckIcon, LockKeyIcon } from "@phosphor-icons/react";
import { authApis, SHIPPER_ENDPOINTS } from "../../configs/Apis";
import { useToast } from "../../contexts/ToastContext";
import FilterBar from "../../components/admin/FilterBar";
import DataTable from "../../components/admin/DataTable";
import DetailDrawer from "../../components/admin/DetailDrawer";
import {
  ErrorState,
  LoadingState,
  PageHeader,
  StatusBadge,
} from "./AdminComponents";

const approvalLabel = (isActive) => (isActive ? "Đã duyệt" : "Chờ duyệt");

const getInitials = (name) => {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  return parts.length > 0
    ? parts
        .slice(-2)
        .map((part) => part[0])
        .join("")
        .toUpperCase()
    : "S";
};

function ShipperAvatar({ src, name, large = false }) {
  const [imageError, setImageError] = useState(false);

  return (
    <span
      className={`shipper-avatar${large ? " shipper-avatar--large" : ""}`}
      aria-hidden="true"
    >
      {src && !imageError ? (
        <img src={src} alt="" onError={() => setImageError(true)} />
      ) : (
        getInitials(name)
      )}
    </span>
  );
}

const SHIPPER_COLUMNS = [
  {
    key: "name",
    label: "Shipper",
    render: (value, shipper) => (
      <span className="shipper-identity-cell">
        <ShipperAvatar
          key={shipper.avatar || shipper.id}
          src={shipper.avatar}
          name={value}
        />
        <span className="stacked-cell">
          <strong>{value || "Chưa cập nhật"}</strong>
          <small>{shipper.phone || "Chưa có số điện thoại"}</small>
        </span>
      </span>
    ),
  },
  { key: "address", label: "Địa chỉ" },
  { key: "plateNumber", label: "Biển số xe" },
  {
    key: "approval",
    label: "Xét duyệt",
    render: (value) => <StatusBadge>{value}</StatusBadge>,
  },
  {
    key: "status",
    label: "Trạng thái",
    render: (value) => <StatusBadge>{value || "Chưa hoạt động"}</StatusBadge>,
  },
];

const unwrapData = (response) => response?.data?.data ?? response?.data ?? response;

const normalizeShipper = (shipper) => ({
  ...shipper,
  name: shipper.user?.fullName || shipper.fullName,
  phone: shipper.user?.phone || shipper.phone,
  avatar: shipper.user?.avatar || shipper.avatar || "",
  address: shipper.user?.address || shipper.address || "Chưa cập nhật",
  approval: approvalLabel(shipper.isActive),
  status: shipper.status
    ? {
        ONLINE: "Đang online",
        OFFLINE: "Đang offline",
        BUSY: "Đang giao",
      }[shipper.status] || shipper.status
    : "Chưa hoạt động",
});

function ShipperManagement() {
  const [shippers, setShippers] = useState([]);
  const [search, setSearch] = useState("");
  const [approvalStatus, setApprovalStatus] = useState("");
  const [selectedShipper, setSelectedShipper] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState(false);
  const showToast = useToast();

  const loadShippers = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const response = await authApis.get(SHIPPER_ENDPOINTS.BASE);
      const data = unwrapData(response);
      setShippers(Array.isArray(data) ? data.map(normalizeShipper) : []);
    } catch (requestError) {
      console.error("Error loading shippers:", requestError);
      setError(true);
      showToast("Tải danh sách shipper thất bại!", "danger", "Lỗi");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadShippers();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadShippers]);

  const rows = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    return shippers.filter((shipper) => {
      const matchesApproval =
        !approvalStatus || shipper.approval === approvalStatus;
      const searchableText = [
        shipper.name,
        shipper.phone,
        shipper.address,
        shipper.plateNumber,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return matchesApproval && searchableText.includes(normalizedSearch);
    });
  }, [shippers, search, approvalStatus]);

  const handleReset = () => {
    setSearch("");
    setApprovalStatus("");
  };

  const handleApproval = async () => {
    if (!selectedShipper) return;
    setActionLoading(true);
    try {
      const response = await authApis.patch(
        SHIPPER_ENDPOINTS.APPROVAL(selectedShipper.id),
      );
      const updated = normalizeShipper(unwrapData(response));
      setShippers((current) =>
        current.map((shipper) =>
          shipper.id === updated.id ? { ...shipper, ...updated } : shipper,
        ),
      );
      setSelectedShipper(null);
      showToast(
        updated.isActive ? "Đã duyệt shipper." : "Đã cấm shipper.",
        "success",
        "Thành công",
      );
    } catch (requestError) {
      console.error("Error updating shipper approval:", requestError);
      showToast(
        requestError.response?.data?.message || "Cập nhật shipper thất bại!",
        "danger",
        "Lỗi",
      );
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="admin-container container-fluid">
      <PageHeader
        title="Đội ngũ shipper"
        description="Duyệt hồ sơ và kiểm soát quyền hoạt động của shipper."
      />

      <FilterBar search={search} setSearch={setSearch} onReset={handleReset}>
        <Form.Select
          value={approvalStatus}
          onChange={(event) => setApprovalStatus(event.target.value)}
          aria-label="Trạng thái xét duyệt"
        >
          <option value="">Mọi trạng thái</option>
          <option value="Đã duyệt">Đã duyệt</option>
          <option value="Chờ duyệt">Chờ duyệt</option>
        </Form.Select>
      </FilterBar>

      <section className="table-panel" aria-label="Danh sách shipper">
        {loading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState onRetry={loadShippers} />
        ) : (
          <DataTable
            columns={SHIPPER_COLUMNS}
            rows={rows}
            onView={setSelectedShipper}
            emptyText="Chưa có hồ sơ shipper phù hợp."
          />
        )}
      </section>

      <DetailDrawer
        show={Boolean(selectedShipper)}
        onHide={() => setSelectedShipper(null)}
        title={`Thông tin shipper ${selectedShipper?.name || ""}`}
      >
        {selectedShipper && (
          <div className="d-grid gap-3">
            <div className="shipper-profile-summary">
              <ShipperAvatar
                key={selectedShipper.avatar || selectedShipper.id}
                src={selectedShipper.avatar}
                name={selectedShipper.name}
                large
              />
              <div className="stacked-cell">
                <strong>{selectedShipper.name || "Chưa cập nhật"}</strong>
                <small>
                  {selectedShipper.phone || "Chưa có số điện thoại"}
                </small>
              </div>
            </div>
            <div>
              <strong>Địa chỉ</strong>
              <p className="mb-0">{selectedShipper.address}</p>
            </div>
            <div>
              <strong>CCCD</strong>
              <p className="mb-0">{selectedShipper.cccd || "Chưa cập nhật"}</p>
            </div>
            <div>
              <strong>Biển số xe</strong>
              <p className="mb-0">{selectedShipper.plateNumber}</p>
            </div>
            <div className="d-flex justify-content-end gap-2">
              <Button
                variant={selectedShipper.isActive ? "danger" : "success"}
                disabled={actionLoading}
                onClick={handleApproval}
              >
                {actionLoading ? (
                  <Spinner size="sm" className="me-2" />
                ) : selectedShipper.isActive ? (
                  <LockKeyIcon className="me-2" />
                ) : (
                  <CheckIcon className="me-2" />
                )}
                {selectedShipper.isActive ? "Cấm shipper" : "Xét duyệt"}
              </Button>
            </div>
          </div>
        )}
      </DetailDrawer>
    </div>
  );
}

export default ShipperManagement;
