import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Badge,
  Button,
  Col,
  Container,
  Form,
  InputGroup,
  Modal,
  Row,
  Spinner,
  Table,
} from "react-bootstrap";
import {
  TicketIcon,
  PlusCircleIcon,
  PencilSimpleIcon,
  TrashIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockCountdownIcon,
  CopyIcon,
  CheckIcon,
  ArrowClockwiseIcon,
  MagnifyingGlassIcon,
  StorefrontIcon,
  GlobeIcon,
  PercentIcon,
  CoinsIcon,
  SparkleIcon,
  TableIcon,
  SquaresFourIcon,
  CalendarBlankIcon,
  ToggleLeftIcon,
  ToggleRightIcon,
  InfoIcon,
} from "@phosphor-icons/react";
import {
  authApis,
  RESTAURANT_ENDPOINTS,
  VOUCHER_ENDPOINTS,
} from "../../configs/Apis";
import { useToast } from "../../contexts/ToastContext";
import { useConfirm } from "../../contexts/ConfirmContext";
import { PageHeader } from "./AdminComponents";
import "./style/VoucherManagement.css";

const DISCOUNT_TYPES = [
  { value: "PERCENTAGE", label: "Phần trăm (%)", icon: PercentIcon },
  { value: "FIXED", label: "Số tiền cố định (VND)", icon: CoinsIcon },
];

const INITIAL_FORM_STATE = {
  title: "",
  code: "",
  discountType: "PERCENTAGE",
  discountValue: "",
  maxDiscountAmount: "",
  minOrderAmount: "",
  usageLimit: 100,
  startDate: "",
  endDate: "",
  restaurantId: "",
  status: "ACTIVE",
};

const generateRandomCode = (type) => {
  const prefixes = [
    "FOODIE",
    "BUFU",
    "YUMMY",
    "TASTY",
    "DEAL",
    "FEAST",
    "SAVE",
  ];
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
  const num =
    type === "PERCENTAGE"
      ? [10, 15, 20, 25, 30, 50][Math.floor(Math.random() * 6)]
      : [20, 30, 50, 100][Math.floor(Math.random() * 4)] + "K";
  return `${prefix}${num}`;
};

const formatCurrency = (amount) => {
  if (amount === undefined || amount === null) return "0 đ";
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(amount);
};

const formatDateTime = (dateStr) => {
  if (!dateStr) return "";
  try {
    if (
      typeof dateStr === "string" &&
      dateStr.includes("-") &&
      dateStr.includes(":")
    ) {
      const parts = dateStr.split(" ");
      if (parts.length === 2 && parts[0].includes("-")) {
        const [day, month, year] = parts[0].split("-");
        return `${day}/${month}/${year} ${parts[1].slice(0, 5)}`;
      }
    }
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return dateStr;
  }
};

const toDateTimeLocalValue = (dateStr) => {
  if (!dateStr) return "";
  try {
    if (
      typeof dateStr === "string" &&
      dateStr.includes("-") &&
      dateStr.includes(":")
    ) {
      const parts = dateStr.split(" ");
      if (parts.length === 2) {
        const [d, m, y] = parts[0].split("-");
        const time = parts[1].slice(0, 5);
        return `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}T${time}`;
      }
    }
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return "";
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  } catch {
    return "";
  }
};

const parseDateToObj = (dateStr) => {
  if (!dateStr) return null;
  try {
    if (
      typeof dateStr === "string" &&
      dateStr.includes("-") &&
      dateStr.includes(":")
    ) {
      const parts = dateStr.split(" ");
      if (parts.length === 2) {
        const [d, m, y] = parts[0].split("-");
        const [h, min, s] = parts[1].split(":");
        return new Date(y, m - 1, d, h, min, s || 0);
      }
    }
    return new Date(dateStr);
  } catch {
    return null;
  }
};

export default function VoucherManagement() {
  const showToast = useToast();
  const confirm = useConfirm();

  const [vouchers, setVouchers] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [copiedCode, setCopiedCode] = useState(null);
  const [viewMode, setViewMode] = useState("cards");

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [scopeFilter, setScopeFilter] = useState("ALL");
  const [discountTypeFilter, setDiscountTypeFilter] = useState("ALL");

  const [showModal, setShowModal] = useState(false);
  const [editingVoucher, setEditingVoucher] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM_STATE);
  const [formErrors, setFormErrors] = useState({});

  const fetchVouchers = useCallback(
    async (showLoading = true) => {
      if (showLoading) setLoading(true);
      try {
        const response = await authApis.get(VOUCHER_ENDPOINTS.BASE);
        const list = response.data || [];
        setVouchers(Array.isArray(list) ? list : []);
      } catch (error) {
        console.error("Lỗi khi tải danh sách voucher:", error);
        showToast(
          error?.customMessage || "Không thể tải danh sách voucher!",
          "error",
        );
      } finally {
        if (showLoading) setLoading(false);
      }
    },
    [showToast],
  );

  const fetchRestaurants = useCallback(async () => {
    try {
      const response = await authApis.get(RESTAURANT_ENDPOINTS.GET, {
        params: { size: 100 },
      });
      const data = response.data;
      const resList = data?.content || (Array.isArray(data) ? data : []);
      setRestaurants(resList);
    } catch (error) {
      console.error("Lỗi khi tải danh sách quán ăn:", error);
    }
  }, []);

  useEffect(() => {
    let ignore = false;

    const loadInitialData = async () => {
      try {
        const [voucherRes, resRes] = await Promise.allSettled([
          authApis.get(VOUCHER_ENDPOINTS.BASE),
          authApis.get(RESTAURANT_ENDPOINTS.GET, { params: { size: 100 } }),
        ]);

        if (!ignore) {
          if (voucherRes.status === "fulfilled") {
            const list = voucherRes.value?.data || [];
            setVouchers(Array.isArray(list) ? list : []);
          } else {
            console.error("Lỗi khi tải danh sách voucher:", voucherRes.reason);
            showToast("Không thể tải danh sách voucher!", "error");
          }

          if (resRes.status === "fulfilled") {
            const data = resRes.value?.data;
            const resList = data?.content || (Array.isArray(data) ? data : []);
            setRestaurants(resList);
          }
        }
      } catch (error) {
        console.error("Lỗi khi tải dữ liệu khởi tạo:", error);
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadInitialData();

    return () => {
      ignore = true;
    };
  }, [showToast]);

  const getVoucherDetailedStatus = useCallback((voucher) => {
    if (voucher.status === "INACTIVE") {
      return {
        key: "INACTIVE",
        label: "Tạm ngưng",
        class: "inactive",
        icon: XCircleIcon,
      };
    }
    const now = new Date();
    const start = parseDateToObj(voucher.startDate);
    const end = parseDateToObj(voucher.endDate);

    if (end && end < now) {
      return {
        key: "EXPIRED",
        label: "Đã hết hạn",
        class: "expired",
        icon: XCircleIcon,
      };
    }
    if (start && start > now) {
      return {
        key: "UPCOMING",
        label: "Sắp diễn ra",
        class: "upcoming",
        icon: ClockCountdownIcon,
      };
    }
    return {
      key: "ACTIVE",
      label: "Đang kích hoạt",
      class: "active",
      icon: CheckCircleIcon,
    };
  }, []);

  const filteredVouchers = useMemo(() => {
    return vouchers.filter((v) => {
      if (searchQuery.trim()) {
        const query = searchQuery.trim().toLowerCase();
        const matchCode = v.code?.toLowerCase().includes(query);
        const matchTitle = v.title?.toLowerCase().includes(query);
        if (!matchCode && !matchTitle) return false;
      }

      const detailedStatus = getVoucherDetailedStatus(v);
      if (statusFilter !== "ALL" && detailedStatus.key !== statusFilter) {
        return false;
      }

      if (scopeFilter === "GLOBAL" && v.restaurantId) {
        return false;
      }
      if (scopeFilter === "RESTAURANT" && !v.restaurantId) {
        return false;
      }

      if (
        discountTypeFilter !== "ALL" &&
        v.discountType !== discountTypeFilter
      ) {
        return false;
      }

      return true;
    });
  }, [
    vouchers,
    searchQuery,
    statusFilter,
    scopeFilter,
    discountTypeFilter,
    getVoucherDetailedStatus,
  ]);

  const metrics = useMemo(() => {
    let total = vouchers.length;
    let active = 0;
    let upcoming = 0;
    let inactiveOrExpired = 0;

    vouchers.forEach((v) => {
      const s = getVoucherDetailedStatus(v);
      if (s.key === "ACTIVE") active++;
      else if (s.key === "UPCOMING") upcoming++;
      else inactiveOrExpired++;
    });

    return { total, active, upcoming, inactiveOrExpired };
  }, [vouchers, getVoucherDetailedStatus]);

  const handleCopyCode = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    showToast(`Đã sao chép mã "${code}" vào bộ nhớ tạm`, "success");
    setTimeout(() => {
      setCopiedCode((prev) => (prev === code ? null : prev));
    }, 2000);
  };

  const handleOpenCreateModal = () => {
    fetchRestaurants();
    setEditingVoucher(null);
    const now = new Date();
    const nextMonth = new Date();
    nextMonth.setDate(now.getDate() + 30);

    const pad = (n) => String(n).padStart(2, "0");
    const formatLocal = (d) =>
      `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;

    setFormData({
      ...INITIAL_FORM_STATE,
      code: generateRandomCode("PERCENTAGE"),
      startDate: formatLocal(now),
      endDate: formatLocal(nextMonth),
    });
    setFormErrors({});
    setShowModal(true);
  };

  const handleOpenEditModal = (voucher) => {
    fetchRestaurants();
    setEditingVoucher(voucher);
    setFormData({
      title: voucher.title || "",
      code: voucher.code || "",
      discountType: voucher.discountType || "PERCENTAGE",
      discountValue: voucher.discountValue || "",
      maxDiscountAmount: voucher.maxDiscountAmount || "",
      minOrderAmount: voucher.minOrderAmount || "",
      usageLimit: voucher.usageLimit || 100,
      startDate: toDateTimeLocalValue(voucher.startDate),
      endDate: toDateTimeLocalValue(voucher.endDate),
      restaurantId: voucher.restaurantId ? String(voucher.restaurantId) : "",
      status: voucher.status || "ACTIVE",
    });
    setFormErrors({});
    setShowModal(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const handleGenerateCode = () => {
    const newCode = generateRandomCode(formData.discountType);
    setFormData((prev) => ({ ...prev, code: newCode }));
    if (formErrors.code) {
      setFormErrors((prev) => ({ ...prev, code: null }));
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.title?.trim()) {
      errors.title = "Vui lòng nhập tiêu đề voucher";
    } else if (formData.title.length > 255) {
      errors.title = "Tiêu đề không được vượt quá 255 ký tự";
    }

    if (!formData.code?.trim()) {
      errors.code = "Vui lòng nhập mã code";
    } else if (!/^\S+$/.test(formData.code.trim())) {
      errors.code = "Mã code không được chứa khoảng trắng";
    } else if (
      formData.code.trim().length < 3 ||
      formData.code.trim().length > 50
    ) {
      errors.code = "Mã code phải từ 3 đến 50 ký tự";
    }

    const dVal = parseFloat(formData.discountValue);
    if (isNaN(dVal) || dVal <= 0) {
      errors.discountValue = "Giá trị giảm giá phải lớn hơn 0";
    } else if (formData.discountType === "PERCENTAGE" && dVal > 100) {
      errors.discountValue = "Giảm theo phần trăm tối đa 100%";
    }

    if (formData.discountType === "PERCENTAGE") {
      const maxD = parseFloat(formData.maxDiscountAmount);
      if (isNaN(maxD) || maxD < 0) {
        errors.maxDiscountAmount = "Số tiền giảm tối đa không được âm";
      }
    }

    const minOrd = parseFloat(formData.minOrderAmount);
    if (isNaN(minOrd) || minOrd < 0) {
      errors.minOrderAmount = "Đơn tối thiểu không được âm";
    }

    const limit = parseInt(formData.usageLimit, 10);
    if (isNaN(limit) || limit < 1) {
      errors.usageLimit = "Số lượt dùng tối thiểu là 1";
    }

    if (!formData.startDate) {
      errors.startDate = "Vui lòng chọn ngày bắt đầu";
    }
    if (!formData.endDate) {
      errors.endDate = "Vui lòng chọn ngày kết thúc";
    } else if (
      formData.startDate &&
      new Date(formData.endDate) <= new Date(formData.startDate)
    ) {
      errors.endDate = "Ngày kết thúc phải sau ngày bắt đầu";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmitVoucher = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setSaving(true);
      const payload = {
        title: formData.title.trim(),
        code: formData.code.trim().toUpperCase(),
        discountType: formData.discountType,
        discountValue: parseFloat(formData.discountValue),
        maxDiscountAmount:
          formData.discountType === "PERCENTAGE" &&
          formData.maxDiscountAmount !== ""
            ? parseFloat(formData.maxDiscountAmount)
            : 0,
        minOrderAmount:
          formData.minOrderAmount !== ""
            ? parseFloat(formData.minOrderAmount)
            : 0,
        usageLimit: parseInt(formData.usageLimit, 10),
        startDate:
          formData.startDate.includes(":") && formData.startDate.length === 16
            ? `${formData.startDate}:00`
            : formData.startDate,
        endDate:
          formData.endDate.includes(":") && formData.endDate.length === 16
            ? `${formData.endDate}:00`
            : formData.endDate,
        restaurantId: formData.restaurantId
          ? parseInt(formData.restaurantId, 10)
          : null,
        status: formData.status || "ACTIVE",
      };

      if (editingVoucher) {
        const res = await authApis.put(
          VOUCHER_ENDPOINTS.UPDATE(editingVoucher.id),
          payload,
        );
        showToast(res?.message || "Cập nhật voucher thành công!", "success");
      } else {
        const res = await authApis.post(VOUCHER_ENDPOINTS.BASE, payload);
        showToast(res?.message || "Tạo voucher mới thành công!", "success");
      }

      setShowModal(false);
      fetchVouchers();
    } catch (error) {
      console.error("Lỗi khi lưu voucher:", error);
      const msg =
        error?.customMessage ||
        error?.response?.data?.message ||
        "Không thể lưu voucher!";
      showToast(msg, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (voucher) => {
    try {
      await authApis.patch(VOUCHER_ENDPOINTS.TOGGLE_STATUS(voucher.id));
      showToast(
        voucher.status === "ACTIVE"
          ? `Đã tạm ngưng voucher "${voucher.code}"`
          : `Đã kích hoạt voucher "${voucher.code}"`,
        "success",
      );
      fetchVouchers();
    } catch (error) {
      console.error("Lỗi khi đổi trạng thái voucher:", error);
      showToast("Không thể đổi trạng thái voucher!", "error");
    }
  };

  const handleDeleteVoucher = (voucher) => {
    confirm({
      title: "Xác nhận xóa voucher",
      message: `Bạn có chắc chắn muốn xóa voucher "${voucher.code}" (${voucher.title})? Hành động này sẽ xóa các thông tin liên quan và không thể hoàn tác.`,
      onConfirm: async () => {
        try {
          await authApis.delete(VOUCHER_ENDPOINTS.DELETE(voucher.id));
          showToast(`Đã xóa voucher "${voucher.code}" thành công!`, "success");
          fetchVouchers();
        } catch (error) {
          console.error("Lỗi khi xóa voucher:", error);
          showToast(
            error?.customMessage || "Không thể xóa voucher này!",
            "error",
          );
        }
      },
    });
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setStatusFilter("ALL");
    setScopeFilter("ALL");
    setDiscountTypeFilter("ALL");
  };

  return (
    <Container fluid className="admin-page voucher-mgmt-container px-4 py-4">
      <PageHeader
        title="Quản lý mã khuyến mãi"
        description="Tạo, theo dõi tiến độ sử dụng và cấu hình các chương trình voucher ưu đãi trên toàn hệ thống."
        actions={
          <div className="d-flex align-items-center gap-2">
            <Button
              variant="outline-secondary"
              className="btn-ghost-secondary"
              onClick={fetchVouchers}
              disabled={loading}
              title="Làm mới danh sách"
            >
              <ArrowClockwiseIcon
                size={18}
                className={loading ? "spin-animation" : ""}
              />
              <span className="d-none d-sm-inline">Làm mới</span>
            </Button>
            <Button
              variant="success"
              className="btn-emerald-primary"
              onClick={handleOpenCreateModal}
            >
              <PlusCircleIcon size={20} weight="bold" />
              <span>Tạo voucher mới</span>
            </Button>
          </div>
        }
      />

      <div className="voucher-metric-grid">
        <div className="voucher-metric-card">
          <div className="voucher-metric-icon-wrap total">
            <TicketIcon size={26} weight="duotone" />
          </div>
          <div className="voucher-metric-info">
            <span className="voucher-metric-value">{metrics.total}</span>
            <span className="voucher-metric-label">Tổng voucher hệ thống</span>
          </div>
        </div>

        <div className="voucher-metric-card">
          <div className="voucher-metric-icon-wrap active">
            <CheckCircleIcon size={26} weight="duotone" />
          </div>
          <div className="voucher-metric-info">
            <span className="voucher-metric-value">{metrics.active}</span>
            <span className="voucher-metric-label">Đang áp dụng</span>
          </div>
        </div>

        <div className="voucher-metric-card">
          <div className="voucher-metric-icon-wrap upcoming">
            <ClockCountdownIcon size={26} weight="duotone" />
          </div>
          <div className="voucher-metric-info">
            <span className="voucher-metric-value">{metrics.upcoming}</span>
            <span className="voucher-metric-label">Sắp diễn ra</span>
          </div>
        </div>

        <div className="voucher-metric-card">
          <div className="voucher-metric-icon-wrap inactive">
            <XCircleIcon size={26} weight="duotone" />
          </div>
          <div className="voucher-metric-info">
            <span className="voucher-metric-value">
              {metrics.inactiveOrExpired}
            </span>
            <span className="voucher-metric-label">Hết hạn hoặc Tạm ngưng</span>
          </div>
        </div>
      </div>

      <div className="voucher-control-bar">
        <div className="voucher-filter-row">
          <div className="voucher-filter-left">
            <div className="voucher-search-box">
              <MagnifyingGlassIcon size={18} />
              <Form.Control
                type="text"
                className="voucher-search-input "
                placeholder="Tìm theo mã code hoặc tên voucher..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="d-flex gap-2">
              <Form.Select
                className="voucher-filter-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="ALL">Tất cả trạng thái</option>
                <option value="ACTIVE">Đang kích hoạt</option>
                <option value="UPCOMING">Sắp diễn ra</option>
                <option value="EXPIRED">Đã hết hạn</option>
                <option value="INACTIVE">Tạm ngưng</option>
              </Form.Select>

              <Form.Select
                className="voucher-filter-select"
                value={scopeFilter}
                onChange={(e) => setScopeFilter(e.target.value)}
              >
                <option value="ALL">Tất cả phạm vi</option>
                <option value="GLOBAL">Toàn hệ thống</option>
                <option value="RESTAURANT">Theo từng quán</option>
              </Form.Select>

              <Form.Select
                className="voucher-filter-select"
                value={discountTypeFilter}
                onChange={(e) => setDiscountTypeFilter(e.target.value)}
              >
                <option value="ALL">Tất cả loại giảm</option>
                <option value="PERCENTAGE">Giảm theo %</option>
                <option value="FIXED">Giảm số tiền cố định</option>
              </Form.Select>
            </div>

            {(searchQuery ||
              statusFilter !== "ALL" ||
              scopeFilter !== "ALL" ||
              discountTypeFilter !== "ALL") && (
              <Button
                variant="link"
                className="text-decoration-none text-muted p-0 ms-1"
                onClick={handleResetFilters}
                style={{ fontSize: "0.8125rem" }}
              >
                Đặt lại
              </Button>
            )}
          </div>

          <div className="voucher-filter-right">
            <span className="text-muted small me-2">
              Hiển thị: <strong>{filteredVouchers.length}</strong> voucher
            </span>
            <div className="view-toggle-btn-group">
              <button
                type="button"
                className={`view-toggle-btn ${viewMode === "cards" ? "active" : ""}`}
                onClick={() => setViewMode("cards")}
                title="Dạng thẻ phiếu"
              >
                <SquaresFourIcon size={16} weight="bold" />
                <span className="d-none d-md-inline">Thẻ phiếu</span>
              </button>
              <button
                type="button"
                className={`view-toggle-btn ${viewMode === "table" ? "active" : ""}`}
                onClick={() => setViewMode("table")}
                title="Dạng bảng dữ liệu"
              >
                <TableIcon size={16} weight="bold" />
                <span className="d-none d-md-inline">Bảng</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="voucher-cards-grid">
          {[1, 2, 3, 4, 5, 6].map((idx) => (
            <div key={idx} className="voucher-skeleton-card">
              <div className="d-flex justify-content-between mb-2">
                <div
                  className="skeleton-shimmer"
                  style={{ width: "80px", height: "24px" }}
                />
                <div
                  className="skeleton-shimmer"
                  style={{ width: "90px", height: "24px" }}
                />
              </div>
              <div
                className="skeleton-shimmer"
                style={{ width: "60%", height: "28px" }}
              />
              <div
                className="skeleton-shimmer"
                style={{ width: "90%", height: "20px" }}
              />
              <div
                className="skeleton-shimmer"
                style={{ width: "40%", height: "16px" }}
              />
              <div
                className="skeleton-shimmer mt-3"
                style={{ width: "100%", height: "36px" }}
              />
            </div>
          ))}
        </div>
      ) : filteredVouchers.length === 0 ? (
        <div className="voucher-empty-state">
          <div className="voucher-empty-icon">
            <TicketIcon size={34} weight="duotone" />
          </div>
          <h5 className="voucher-empty-title">Không tìm thấy voucher nào</h5>
          <p className="voucher-empty-desc">
            {vouchers.length === 0
              ? "Hệ thống hiện chưa có mã giảm giá nào. Hãy khởi tạo voucher khuyến mãi đầu tiên ngay bây giờ."
              : "Không có voucher nào phù hợp với bộ lọc tìm kiếm hiện tại. Hãy thử thay đổi từ khóa hoặc thiết lập lại bộ lọc."}
          </p>
          {vouchers.length === 0 ? (
            <Button
              variant="success"
              className="btn-emerald-primary"
              onClick={handleOpenCreateModal}
            >
              <PlusCircleIcon size={18} weight="bold" />
              <span>Tạo voucher đầu tiên</span>
            </Button>
          ) : (
            <Button
              variant="outline-secondary"
              className="btn-ghost-secondary"
              onClick={handleResetFilters}
            >
              Đặt lại bộ lọc
            </Button>
          )}
        </div>
      ) : viewMode === "cards" ? (
        <div className="voucher-cards-grid">
          {filteredVouchers.map((voucher) => {
            const statusMeta = getVoucherDetailedStatus(voucher);
            const StatusIcon = statusMeta.icon;
            const isPercentage = voucher.discountType === "PERCENTAGE";
            const usagePercent =
              voucher.usageLimit > 0
                ? Math.min(
                    100,
                    Math.round(
                      ((voucher.usedCount || 0) / voucher.usageLimit) * 100,
                    ),
                  )
                : 0;

            return (
              <div
                key={voucher.id}
                className={`voucher-ticket-card ${voucher.status === "INACTIVE" ? "inactive-card" : ""}`}
              >
                <div className="voucher-ticket-header">
                  <div className="voucher-badge-group">
                    {voucher.restaurantId ? (
                      <span
                        className="voucher-scope-badge restaurant"
                        title={`Áp dụng cho ${voucher.restaurantName || "quán ăn"}`}
                      >
                        <StorefrontIcon size={13} weight="fill" />
                        <span>
                          {voucher.restaurantName ||
                            `Quán #${voucher.restaurantId}`}
                        </span>
                      </span>
                    ) : (
                      <span className="voucher-scope-badge global">
                        <GlobeIcon size={13} weight="fill" />
                        <span>Toàn hệ thống</span>
                      </span>
                    )}

                    <span
                      className={`voucher-status-badge ${statusMeta.class}`}
                    >
                      <StatusIcon size={13} weight="fill" />
                      <span>{statusMeta.label}</span>
                    </span>
                  </div>

                  <div
                    className="voucher-code-pill"
                    onClick={() => handleCopyCode(voucher.code)}
                    title="Bấm để sao chép mã voucher"
                  >
                    <span>{voucher.code}</span>
                    {copiedCode === voucher.code ? (
                      <CheckIcon
                        size={14}
                        weight="bold"
                        className="text-success"
                      />
                    ) : (
                      <CopyIcon size={14} />
                    )}
                  </div>
                </div>

                <div className="voucher-ticket-body">
                  <h6 className="voucher-title" title={voucher.title}>
                    {voucher.title}
                  </h6>

                  <div className="voucher-discount-highlight">
                    <span className="discount-main">
                      {isPercentage
                        ? `Giảm ${voucher.discountValue}%`
                        : `Giảm ${formatCurrency(voucher.discountValue)}`}
                    </span>
                    {isPercentage && voucher.maxDiscountAmount > 0 && (
                      <span className="discount-sub">
                        (Tối đa {formatCurrency(voucher.maxDiscountAmount)})
                      </span>
                    )}
                  </div>

                  <div className="voucher-condition-item">
                    <CoinsIcon size={14} />
                    <span>
                      Đơn tối thiểu:{" "}
                      <strong>{formatCurrency(voucher.minOrderAmount)}</strong>
                    </span>
                  </div>

                  <div className="voucher-condition-item">
                    <CalendarBlankIcon size={14} />
                    <span>
                      Áp dụng: {formatDateTime(voucher.startDate)} đến{" "}
                      {formatDateTime(voucher.endDate)}
                    </span>
                  </div>
                </div>

                {/* Ticket Cutout Divider */}
                <div className="voucher-ticket-divider">
                  <div className="voucher-ticket-dashed-line" />
                </div>

                {/* Ticket Footer */}
                <div className="voucher-ticket-footer">
                  <div className="voucher-usage-progress">
                    <div className="usage-text-row">
                      <span>Đã dùng</span>
                      <span>
                        {voucher.usedCount || 0} / {voucher.usageLimit}
                      </span>
                    </div>
                    <div className="usage-bar-track">
                      <div
                        className={`usage-bar-fill ${usagePercent >= 90 ? "full" : usagePercent >= 70 ? "high" : ""}`}
                        style={{ width: `${usagePercent}%` }}
                      />
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="voucher-actions-group">
                    {/* Toggle Status Button */}
                    <button
                      type="button"
                      className={`voucher-action-btn ${voucher.status === "ACTIVE" ? "toggle-active" : "toggle-inactive"}`}
                      onClick={() => handleToggleStatus(voucher)}
                      title={
                        voucher.status === "ACTIVE"
                          ? "Nhấn để tạm dừng"
                          : "Nhấn để kích hoạt"
                      }
                    >
                      {voucher.status === "ACTIVE" ? (
                        <ToggleRightIcon size={20} weight="fill" />
                      ) : (
                        <ToggleLeftIcon size={20} weight="regular" />
                      )}
                    </button>

                    {/* Edit Button */}
                    <button
                      type="button"
                      className="voucher-action-btn edit"
                      onClick={() => handleOpenEditModal(voucher)}
                      title="Chỉnh sửa voucher"
                    >
                      <PencilSimpleIcon size={16} />
                    </button>

                    {/* Delete Button */}
                    <button
                      type="button"
                      className="voucher-action-btn delete"
                      onClick={() => handleDeleteVoucher(voucher)}
                      title="Xóa voucher"
                    >
                      <TrashIcon size={16} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Table View */
        <div className="voucher-table-wrapper">
          <Table responsive hover className="voucher-table align-middle">
            <thead>
              <tr>
                <th>Mã voucher</th>
                <th>Tiêu đề</th>
                <th>Phạm vi</th>
                <th>Mức giảm</th>
                <th>Đơn tối thiểu</th>
                <th>Thời hạn áp dụng</th>
                <th>Tiến độ sử dụng</th>
                <th>Trạng thái</th>
                <th className="text-end">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {filteredVouchers.map((voucher) => {
                const statusMeta = getVoucherDetailedStatus(voucher);
                const isPercentage = voucher.discountType === "PERCENTAGE";
                const usagePercent =
                  voucher.usageLimit > 0
                    ? Math.min(
                        100,
                        Math.round(
                          ((voucher.usedCount || 0) / voucher.usageLimit) * 100,
                        ),
                      )
                    : 0;

                return (
                  <tr key={voucher.id}>
                    <td>
                      <div
                        className="voucher-code-pill"
                        onClick={() => handleCopyCode(voucher.code)}
                        title="Bấm để sao chép"
                      >
                        <span>{voucher.code}</span>
                        {copiedCode === voucher.code ? (
                          <CheckIcon
                            size={13}
                            weight="bold"
                            className="text-success"
                          />
                        ) : (
                          <CopyIcon size={13} />
                        )}
                      </div>
                    </td>
                    <td>
                      <div className="fw-bold text-dark">{voucher.title}</div>
                    </td>
                    <td>
                      {voucher.restaurantId ? (
                        <span className="voucher-scope-badge restaurant">
                          <StorefrontIcon size={12} weight="fill" />
                          <span>
                            {voucher.restaurantName ||
                              `Quán #${voucher.restaurantId}`}
                          </span>
                        </span>
                      ) : (
                        <span className="voucher-scope-badge global">
                          <GlobeIcon size={12} weight="fill" />
                          <span>Toàn hệ thống</span>
                        </span>
                      )}
                    </td>
                    <td>
                      <div className="fw-bold text-success">
                        {isPercentage
                          ? `Giảm ${voucher.discountValue}%`
                          : `Giảm ${formatCurrency(voucher.discountValue)}`}
                      </div>
                      {isPercentage && voucher.maxDiscountAmount > 0 && (
                        <div
                          className="text-muted"
                          style={{ fontSize: "0.75rem" }}
                        >
                          Tối đa {formatCurrency(voucher.maxDiscountAmount)}
                        </div>
                      )}
                    </td>
                    <td>
                      <span>{formatCurrency(voucher.minOrderAmount)}</span>
                    </td>
                    <td>
                      <div
                        style={{ fontSize: "0.8125rem", whiteSpace: "nowrap" }}
                      >
                        <div>{formatDateTime(voucher.startDate)}</div>
                        <div className="text-muted">
                          đến {formatDateTime(voucher.endDate)}
                        </div>
                      </div>
                    </td>
                    <td style={{ minWidth: "130px" }}>
                      <div className="d-flex justify-content-between small text-muted mb-1">
                        <span>
                          {voucher.usedCount || 0}/{voucher.usageLimit}
                        </span>
                        <span>{usagePercent}%</span>
                      </div>
                      <div className="usage-bar-track">
                        <div
                          className={`usage-bar-fill ${usagePercent >= 90 ? "full" : usagePercent >= 70 ? "high" : ""}`}
                          style={{ width: `${usagePercent}%` }}
                        />
                      </div>
                    </td>
                    <td>
                      <span
                        className={`voucher-status-badge ${statusMeta.class}`}
                      >
                        {statusMeta.label}
                      </span>
                    </td>
                    <td className="text-end">
                      <div className="d-flex justify-content-end gap-1">
                        <button
                          type="button"
                          className={`voucher-action-btn ${voucher.status === "ACTIVE" ? "toggle-active" : "toggle-inactive"}`}
                          onClick={() => handleToggleStatus(voucher)}
                          title={
                            voucher.status === "ACTIVE"
                              ? "Tạm ngưng"
                              : "Kích hoạt"
                          }
                        >
                          {voucher.status === "ACTIVE" ? (
                            <ToggleRightIcon size={18} weight="fill" />
                          ) : (
                            <ToggleLeftIcon size={18} />
                          )}
                        </button>
                        <button
                          type="button"
                          className="voucher-action-btn edit"
                          onClick={() => handleOpenEditModal(voucher)}
                          title="Chỉnh sửa"
                        >
                          <PencilSimpleIcon size={15} />
                        </button>
                        <button
                          type="button"
                          className="voucher-action-btn delete"
                          onClick={() => handleDeleteVoucher(voucher)}
                          title="Xóa"
                        >
                          <TrashIcon size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        </div>
      )}

      {/* Create / Edit Voucher Modal */}
      <Modal
        show={showModal}
        onHide={() => !saving && setShowModal(false)}
        centered
        dialogClassName="voucher-modal-dialog"
        contentClassName="voucher-modal-content"
      >
        <Modal.Header closeButton={!saving} className="voucher-modal-header">
          <Modal.Title className="d-flex align-items-center gap-2">
            <TicketIcon size={24} weight="duotone" className="text-success" />
            <span>
              {editingVoucher
                ? "Cập nhật voucher khuyến mãi"
                : "Tạo voucher khuyến mãi mới"}
            </span>
          </Modal.Title>
        </Modal.Header>

        <Form onSubmit={handleSubmitVoucher}>
          <Modal.Body className="voucher-modal-body">
            <Row className="g-4">
              {/* Form Input Controls (Left Column) */}
              <Col lg={7}>
                {/* 1. Thông tin định danh */}
                <div className="mb-4">
                  <div className="modal-section-title">
                    <TicketIcon size={16} />
                    <span>Thông tin cơ bản</span>
                  </div>

                  {/* Mã code */}
                  <Form.Group className="mb-3">
                    <Form.Label className="small fw-semibold text-secondary">
                      Mã voucher (Code) <span className="text-danger">*</span>
                    </Form.Label>
                    <InputGroup>
                      <Form.Control
                        type="text"
                        name="code"
                        placeholder="Ví dụ: BUFU30, FREESHIP"
                        value={formData.code}
                        onChange={(e) => {
                          const val = e.target.value
                            .toUpperCase()
                            .replace(/\s+/g, "");
                          setFormData((prev) => ({ ...prev, code: val }));
                          if (formErrors.code)
                            setFormErrors((prev) => ({ ...prev, code: null }));
                        }}
                        isInvalid={!!formErrors.code}
                        style={{
                          fontFamily: "monospace",
                          fontWeight: "700",
                          letterSpacing: "0.05em",
                        }}
                      />
                      <Button
                        variant="outline-secondary"
                        onClick={handleGenerateCode}
                        title="Tạo mã ngẫu nhiên"
                        type="button"
                        className="d-flex align-items-center gap-1"
                      >
                        <SparkleIcon size={16} weight="bold" />
                        <span className="small">Mã tự động</span>
                      </Button>
                      <Form.Control.Feedback type="invalid">
                        {formErrors.code}
                      </Form.Control.Feedback>
                    </InputGroup>
                    <Form.Text className="text-muted small">
                      Mã viết hoa, không khoảng trắng, độ dài từ 3 đến 50 ký tự.
                    </Form.Text>
                  </Form.Group>

                  {/* Tiêu đề */}
                  <Form.Group className="mb-3">
                    <Form.Label className="small fw-semibold text-secondary">
                      Tiêu đề chương trình{" "}
                      <span className="text-danger">*</span>
                    </Form.Label>
                    <Form.Control
                      type="text"
                      name="title"
                      placeholder="Ví dụ: Giảm 20% cho đơn hàng đầu tiên"
                      value={formData.title}
                      onChange={handleInputChange}
                      isInvalid={!!formErrors.title}
                    />
                    <Form.Control.Feedback type="invalid">
                      {formErrors.title}
                    </Form.Control.Feedback>
                  </Form.Group>

                  {/* Phạm vi áp dụng */}
                  <Form.Group className="mb-3">
                    <Form.Label className="small fw-semibold text-secondary">
                      Phạm vi áp dụng
                    </Form.Label>
                    <Form.Select
                      name="restaurantId"
                      value={formData.restaurantId}
                      onChange={handleInputChange}
                    >
                      <option value="">
                        Toàn hệ thống (Áp dụng cho tất cả quán)
                      </option>
                      {restaurants.map((res) => (
                        <option key={res.id} value={res.id}>
                          Quán: {res.name}{" "}
                          {res.address ? `(${res.address})` : ""}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </div>

                {/* 2. Cấu hình giảm giá */}
                <div className="mb-4">
                  <div className="modal-section-title">
                    <CoinsIcon size={16} />
                    <span>Mức giảm & Điều kiện</span>
                  </div>

                  {/* Loại giảm giá */}
                  <Row className="g-3 mb-3">
                    <Col sm={6}>
                      <Form.Group>
                        <Form.Label className="small fw-semibold text-secondary">
                          Hình thức giảm
                        </Form.Label>
                        <Form.Select
                          name="discountType"
                          value={formData.discountType}
                          onChange={handleInputChange}
                        >
                          {DISCOUNT_TYPES.map((t) => (
                            <option key={t.value} value={t.value}>
                              {t.label}
                            </option>
                          ))}
                        </Form.Select>
                      </Form.Group>
                    </Col>

                    {/* Giá trị giảm */}
                    <Col sm={6}>
                      <Form.Group>
                        <Form.Label className="small fw-semibold text-secondary">
                          {formData.discountType === "PERCENTAGE"
                            ? "Phần trăm giảm (%)"
                            : "Số tiền giảm (VND)"}{" "}
                          <span className="text-danger">*</span>
                        </Form.Label>
                        <Form.Control
                          type="number"
                          name="discountValue"
                          placeholder={
                            formData.discountType === "PERCENTAGE"
                              ? "Ví dụ: 20"
                              : "Ví dụ: 30000"
                          }
                          value={formData.discountValue}
                          onChange={handleInputChange}
                          isInvalid={!!formErrors.discountValue}
                          min="0.01"
                          step="any"
                        />
                        <Form.Control.Feedback type="invalid">
                          {formErrors.discountValue}
                        </Form.Control.Feedback>
                      </Form.Group>
                    </Col>
                  </Row>

                  <Row className="g-3">
                    {/* Giảm tối đa (nếu là PERCENTAGE) */}
                    {formData.discountType === "PERCENTAGE" && (
                      <Col sm={6}>
                        <Form.Group className="mb-3">
                          <Form.Label className="small fw-semibold text-secondary">
                            Giảm tối đa (VND)
                          </Form.Label>
                          <Form.Control
                            type="number"
                            name="maxDiscountAmount"
                            placeholder="Ví dụ: 50000 (0 = không giới hạn)"
                            value={formData.maxDiscountAmount}
                            onChange={handleInputChange}
                            isInvalid={!!formErrors.maxDiscountAmount}
                            min="0"
                          />
                          <Form.Control.Feedback type="invalid">
                            {formErrors.maxDiscountAmount}
                          </Form.Control.Feedback>
                        </Form.Group>
                      </Col>
                    )}

                    {/* Đơn tối thiểu */}
                    <Col sm={formData.discountType === "PERCENTAGE" ? 6 : 12}>
                      <Form.Group className="mb-3">
                        <Form.Label className="small fw-semibold text-secondary">
                          Đơn hàng tối thiểu (VND)
                        </Form.Label>
                        <Form.Control
                          type="number"
                          name="minOrderAmount"
                          placeholder="Ví dụ: 100000"
                          value={formData.minOrderAmount}
                          onChange={handleInputChange}
                          isInvalid={!!formErrors.minOrderAmount}
                          min="0"
                        />
                        <Form.Control.Feedback type="invalid">
                          {formErrors.minOrderAmount}
                        </Form.Control.Feedback>
                      </Form.Group>
                    </Col>
                  </Row>
                </div>

                {/* 3. Thời hạn & Lượt dùng */}
                <div className="mb-3">
                  <div className="modal-section-title">
                    <CalendarBlankIcon size={16} />
                    <span>Thời hạn & Giới hạn sử dụng</span>
                  </div>

                  <Row className="g-3 mb-3">
                    <Col sm={6}>
                      <Form.Group>
                        <Form.Label className="small fw-semibold text-secondary">
                          Ngày bắt đầu <span className="text-danger">*</span>
                        </Form.Label>
                        <Form.Control
                          type="datetime-local"
                          name="startDate"
                          value={formData.startDate}
                          onChange={handleInputChange}
                          isInvalid={!!formErrors.startDate}
                        />
                        <Form.Control.Feedback type="invalid">
                          {formErrors.startDate}
                        </Form.Control.Feedback>
                      </Form.Group>
                    </Col>

                    <Col sm={6}>
                      <Form.Group>
                        <Form.Label className="small fw-semibold text-secondary">
                          Ngày kết thúc <span className="text-danger">*</span>
                        </Form.Label>
                        <Form.Control
                          type="datetime-local"
                          name="endDate"
                          value={formData.endDate}
                          onChange={handleInputChange}
                          isInvalid={!!formErrors.endDate}
                        />
                        <Form.Control.Feedback type="invalid">
                          {formErrors.endDate}
                        </Form.Control.Feedback>
                      </Form.Group>
                    </Col>
                  </Row>

                  <Row className="g-3">
                    <Col sm={6}>
                      <Form.Group>
                        <Form.Label className="small fw-semibold text-secondary">
                          Số lượt sử dụng tối đa{" "}
                          <span className="text-danger">*</span>
                        </Form.Label>
                        <Form.Control
                          type="number"
                          name="usageLimit"
                          placeholder="Ví dụ: 100"
                          value={formData.usageLimit}
                          onChange={handleInputChange}
                          isInvalid={!!formErrors.usageLimit}
                          min="1"
                        />
                        <Form.Control.Feedback type="invalid">
                          {formErrors.usageLimit}
                        </Form.Control.Feedback>
                      </Form.Group>
                    </Col>

                    <Col sm={6}>
                      <Form.Group>
                        <Form.Label className="small fw-semibold text-secondary">
                          Trạng thái ban đầu
                        </Form.Label>
                        <Form.Select
                          name="status"
                          value={formData.status}
                          onChange={handleInputChange}
                        >
                          <option value="ACTIVE">Kích hoạt ngay</option>
                          <option value="INACTIVE">
                            Tạm ngưng / Chưa áp dụng
                          </option>
                        </Form.Select>
                      </Form.Group>
                    </Col>
                  </Row>
                </div>
              </Col>

              {/* Live Preview Panel (Right Column) */}
              <Col lg={5}>
                <div className="live-preview-box">
                  <div className="live-preview-heading">
                    <SparkleIcon size={16} />
                    <span>Xem trước voucher</span>
                  </div>

                  <div className="live-coupon-card">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span className="live-coupon-code">
                        {formData.code || "VOUCHERCODE"}
                      </span>
                      <Badge
                        bg={
                          formData.status === "ACTIVE" ? "success" : "secondary"
                        }
                      >
                        {formData.status === "ACTIVE"
                          ? "Hoạt động"
                          : "Tạm ngưng"}
                      </Badge>
                    </div>

                    <div className="live-coupon-title">
                      {formData.title || "Tiêu đề chương trình voucher"}
                    </div>

                    <div className="live-coupon-discount">
                      {formData.discountType === "PERCENTAGE"
                        ? `Giảm ${formData.discountValue || "0"}%`
                        : `Giảm ${formatCurrency(formData.discountValue || 0)}`}
                    </div>

                    {formData.discountType === "PERCENTAGE" &&
                      formData.maxDiscountAmount > 0 && (
                        <div className="text-muted small mb-2">
                          Giảm tối đa:{" "}
                          {formatCurrency(formData.maxDiscountAmount)}
                        </div>
                      )}

                    <hr
                      className="my-2"
                      style={{ borderStyle: "dashed", borderColor: "#cbd5e1" }}
                    />

                    <div className="live-coupon-meta">
                      <div>
                        • Đơn tối thiểu:{" "}
                        <strong>
                          {formatCurrency(formData.minOrderAmount || 0)}
                        </strong>
                      </div>
                      <div>
                        • Áp dụng:{" "}
                        {formData.restaurantId
                          ? `Quán: ${restaurants.find((r) => String(r.id) === String(formData.restaurantId))?.name || "Đã chọn"}`
                          : "Toàn bộ món ăn trên hệ thống"}
                      </div>
                      <div>
                        • Số lượng: <strong>{formData.usageLimit || 0}</strong>{" "}
                        lượt sử dụng
                      </div>
                      {formData.startDate && formData.endDate && (
                        <div
                          className="mt-1 text-secondary"
                          style={{ fontSize: "0.75rem" }}
                        >
                          Hạn dùng: {formData.startDate.replace("T", " ")} đến{" "}
                          {formData.endDate.replace("T", " ")}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-auto pt-3">
                    <Alert
                      variant="info"
                      className="p-2 mb-0"
                      style={{ fontSize: "0.8rem" }}
                    >
                      <div className="d-flex gap-2 align-items-start">
                        <InfoIcon
                          size={18}
                          className="flex-shrink-0 text-info"
                        />
                        <div>
                          Voucher sẽ tự động có trong danh sách của mọi khách hàng
                          và có thể sử dụng trong suốt thời gian hiệu lực.
                        </div>
                      </div>
                    </Alert>
                  </div>
                </div>
              </Col>
            </Row>
          </Modal.Body>

          <Modal.Footer className="bg-light border-top">
            <Button
              variant="outline-secondary"
              className="btn-ghost-secondary"
              onClick={() => setShowModal(false)}
              disabled={saving}
            >
              Hủy bỏ
            </Button>
            <Button
              type="submit"
              variant="success"
              className="btn-emerald-primary"
              disabled={saving}
            >
              {saving ? (
                <>
                  <Spinner
                    as="span"
                    animation="border"
                    size="sm"
                    role="status"
                    aria-hidden="true"
                  />
                  <span>Đang lưu...</span>
                </>
              ) : (
                <span>
                  {editingVoucher ? "Lưu thay đổi" : "Khởi tạo voucher"}
                </span>
              )}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
}
