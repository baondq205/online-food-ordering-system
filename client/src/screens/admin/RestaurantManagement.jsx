import { useEffect, useMemo, useState } from "react";
import { Check, CheckIcon, Lock, LockIcon, LockKeyIcon, X } from "@phosphor-icons/react";
import {
  AddButton,
  PageHeader,
  ReasonDialog,
  StatusBadge,
} from "./AdminComponents";
import { formatVND } from "./mockData";
import FilterBar from "../../components/admin/FilterBar";
import DataTable from "../../components/admin/DataTable";
import DetailDrawer from "../../components/admin/DetailDrawer";
import { authApis, RESTAURANT_ENDPOINTS } from "../../configs/Apis";
import { useToast } from "../../contexts/ToastContext";
import { useConfirm } from "../../contexts/ConfirmContext";
import SelectFilter from "../../components/admin/SelectFilter";
import FormField from "../../components/admin/FormField";
import CustomButton from "../../components/CustomButton";
import AdminPagination from "./AdminPagination";

const RESTAURANT_STATUSES = {
  PENDING: "Chờ duyệt",
  APPROVED: "Đang hoạt động",
  REJECTED: "Đã từ chối",
  SUSPENDED: "Tạm khóa",
};

const RESTAURANT_STATUS_OPTIONS = Object.entries(RESTAURANT_STATUSES).map(
  ([key, label]) => ({
    id: key,
    name: label,
  }),
);

const IS_OPEN_OPTIONS = [
  { id: "true", name: "Đang mở cửa" },
  { id: "false", name: "Đang đóng cửa" },
];

const REVENUE_SORT_OPTIONS = [
  { id: "revenue_asc", name: "Tăng dần" },
  { id: "revenue_desc", name: "Giảm dần" },
];

const RESTAURANT_COLUMNS = [
  {
    key: "name",
    label: "Nhà hàng",
    render: (value) => (
      <span className="entity-name">
        <i>{value?.slice(0, 2).toUpperCase()}</i>
        <strong>{value}</strong>
      </span>
    ),
  },
  { key: "ownerName", label: "Chủ nhà hàng" },
  { key: "address", label: "Địa chỉ" },
  { key: "orders", label: "Tổng đơn hàng" },
  { key: "revenue", label: "Tổng doanh thu", render: formatVND },
  {
    key: "approvalStatus",
    label: "Trạng thái",
    render: (value) => (
      <StatusBadge>{RESTAURANT_STATUSES[value] || value}</StatusBadge>
    ),
  },
  {
    key: "isOpen",
    label: "Hoạt động",
    render: (value) => (
      <StatusBadge>{value ? "Đang mở cửa" : "Đang đóng cửa"}</StatusBadge>
    ),
  },
];

const RESTAURANT_FIELDS = [
  { name: "id", type: "hidden" },
  {
    name: "name",
    label: "Tên nhà hàng",
    placeholder: "Nhập tên nhà hàng",
    required: true,
  },
  {
    name: "ownerName",
    label: "Chủ nhà hàng",
    disabled: true,
  },
  {
    name: "address",
    label: "Địa chỉ",
    placeholder: "Nhập địa chỉ",
    required: true,
  },
  {
    name: "revenue",
    label: "Tổng doanh thu",
    disabled: true,
  },
  {
    name: "approvalStatus",
    label: "Trạng thái",
    disabled: true,
  },
  {
    name: "isOpen",
    label: "Hoạt động",
    disabled: true,
  },
];

function RestaurantManagement() {
  const [restaurants, setRestaurants] = useState([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [filters, setFilters] = useState({
    name: "",
    status: "",
    isOpen: "",
  });
  const [sortConfig, setSortConfig] = useState({
    sortBy: "id",
    sortDir: "desc",
  });
  const [loading, setLoading] = useState(false);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);
  const showToast = useToast();
  const showConfirm = useConfirm();

  const handleReset = () => {
    setFilters({
      name: "",
      status: "",
      isOpen: "",
    });
    setSortConfig({
      sortBy: "id",
      sortDir: "desc",
    });
  };

  const selectedSort =
    sortConfig.sortBy === "revenue" ? `revenue_${sortConfig.sortDir}` : "";

  const handleSortChange = (val) => {
    if (val === "revenue_asc") {
      setSortConfig({ sortBy: "revenue", sortDir: "asc" });
    } else if (val === "revenue_desc") {
      setSortConfig({ sortBy: "revenue", sortDir: "desc" });
    } else {
      setSortConfig({ sortBy: "id", sortDir: "desc" });
    }
  };

  const apiSortConfig = useMemo(() => {
    if (sortConfig.sortBy === "revenue") {
      return { sortBy: "id", sortDir: "desc" };
    }
    return sortConfig;
  }, [sortConfig]);

  useEffect(() => {
    const loadRestaurants = async () => {
      setLoading(true);
      try {
        const response = await authApis.get(RESTAURANT_ENDPOINTS.GET, {
          params: {
            ...filters,
            ...apiSortConfig,
            page: currentPage - 1,
            size: pageSize,
          },
        });

        const pageData = response.data;
        const items = pageData?.data || pageData?.content || [];
        setRestaurants(items);
        setTotalPages(pageData?.totalPages || 0);
      } catch (error) {
        console.error("Error loading restaurants: ", error);
        showToast("Tải danh sách nhà hàng thất bại!", "danger", "Lỗi");
      } finally {
        setLoading(false);
      }
    };

    loadRestaurants();
  }, [filters, apiSortConfig, currentPage, pageSize, showToast]);

  const rows = useMemo(() => {
    if (sortConfig.sortBy === "revenue") {
      return [...restaurants].sort((a, b) => {
        const revA = Number(a.revenue) || 0;
        const revB = Number(b.revenue) || 0;
        return sortConfig.sortDir === "asc" ? revA - revB : revB - revA;
      });
    }
    return restaurants;
  }, [restaurants, sortConfig]);

  const isPendingRestaurant = selectedRestaurant?.approvalStatus === "PENDING";
  const isApprovedRestaurant = selectedRestaurant?.approvalStatus === "APPROVED" 

  const handleReasonAction = () => {
    setReasonDialogTitle(
      isPendingRestaurant ? "Từ chối nhà hàng" : "Khóa nhà hàng",
    );
  };

  const confirmApprovalStatus = async (approvalStatus) => {
    if (!selectedRestaurant) return;
    setLoading(true);

    try {
      await authApis.patch(
        RESTAURANT_ENDPOINTS.APPROVAL(selectedRestaurant.id),
        null,
        {
          params: {
            status: approvalStatus,
          },
        }
      );
      if (approvalStatus === "APPROVED") {
        showToast("Đã chấp nhận yêu cầu đăng ký quán", "success", "Thông báo");
      } else if (approvalStatus === "REJECTED") {
        showToast("Đã từ chối yêu cầu đăng ký quán", "success", "Thông báo");
      } else {
        showToast("Đã khóa hoạt động của quán", "success", "Thông báo");
      }
      setRestaurants((prev) =>
        prev.map((r) =>
          r.id === selectedRestaurant.id
            ? { ...r, approvalStatus: approvalStatus }
            : r
        )
      );
      setSelectedRestaurant(null);
    } catch (error) {
      showToast(
        `Lỗi ${error.response?.data?.error || error.response?.data?.message || error.message}`,
        "danger",
        "Đã xảy ra lỗi"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-container container-fluid">
      <PageHeader
        title="Quản lý nhà hàng"
        description="Duyệt đối tác và giám sát chất lượng hoạt động."
      />

      <FilterBar
        search={filters.name}
        setSearch={(val) => setFilters((prev) => ({ ...prev, name: val }))}
        onReset={handleReset}
      >
        <SelectFilter
          value={filters.status}
          onChange={(val) => setFilters((prev) => ({ ...prev, status: val }))}
          placeholder="Tất cả trạng thái"
          options={RESTAURANT_STATUS_OPTIONS}
        />

        <SelectFilter
          value={filters.isOpen}
          onChange={(val) => setFilters((prev) => ({ ...prev, isOpen: val }))}
          placeholder="Tất cả hoạt động"
          options={IS_OPEN_OPTIONS}
        />

        <SelectFilter
          value={selectedSort}
          onChange={handleSortChange}
          placeholder="Sắp xếp theo doanh thu"
          options={REVENUE_SORT_OPTIONS}
        />
      </FilterBar>

      <section className="table-panel" aria-label="Danh sách nhà hàng">
        <DataTable
          columns={RESTAURANT_COLUMNS}
          rows={rows}
          onView={setSelectedRestaurant}
        />

         <AdminPagination
          page={currentPage}
          totalPages={totalPages}
          onPageChange={(newPage) => setCurrentPage(newPage)}
        />
      </section>

      <DetailDrawer
        show={Boolean(selectedRestaurant)}
        onHide={() => setSelectedRestaurant(null)}
        title={` Thông tin nhà hàng ${selectedRestaurant?.name}`}
      >
        <FormField
          fields={RESTAURANT_FIELDS}
          initialValues={
            selectedRestaurant
              ? {
                  ...selectedRestaurant,
                  approvalStatus: RESTAURANT_STATUSES[selectedRestaurant.approvalStatus] || selectedRestaurant.approvalStatus,
                  isOpen: selectedRestaurant.isOpen
                    ? "Đang mở cửa"
                    : "Đang đóng cửa",
                }
              : {}
          }
        />
        <div className="d-flex justify-content-end mt-3 gap-2">
          {isPendingRestaurant && (
            <CustomButton
              variant="success"
              loading={loading}
              onClick={() => confirmApprovalStatus("APPROVED")}
            >
              <CheckIcon />
              Xét duyệt
            </CustomButton>
          )}
          {isApprovedRestaurant && (
            <CustomButton
              variant="danger"
              loading={loading}
              onClick={() => confirmApprovalStatus("SUSPENDED")}
            >
              <LockKeyIcon />
              Dừng hoạt động
            </CustomButton>
          )}
        </div>
      </DetailDrawer>
    </div>
  );
}

export default RestaurantManagement;
