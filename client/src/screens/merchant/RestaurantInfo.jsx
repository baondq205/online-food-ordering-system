import { useEffect, useRef, useState } from "react";
import {
  Badge,
  Button,
  Card,
  Col,
  Form,
  Image,
  Row,
  Spinner,
} from "react-bootstrap";
import {
  CalendarBlankIcon,
  CameraIcon,
  CheckCircleIcon,
  ClockIcon,
  FloppyDiskIcon,
  MapPinIcon,
  MapTrifoldIcon,
  PencilSimpleIcon,
  StorefrontIcon,
  UserCircleIcon,
  XCircleIcon,
  XIcon,
} from "@phosphor-icons/react";
import { PageHeader } from "../admin/AdminComponents";
import { authApis, RESTAURANT_ENDPOINTS } from "../../configs/Apis";
import { useToast } from "../../contexts/ToastContext";
import foodDefault from "../../assets/food_default.png";
import "./style/RestaurantInfo.css";

function RestaurantInfo() {
  const showToast = useToast();
  const fileInputRef = useRef(null);

  const [restaurant, setRestaurant] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isTogglingStatus, setIsTogglingStatus] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  // Form states
  const [formData, setFormData] = useState({
    name: "",
    address: "",
    latitude: "",
    longitude: "",
    isOpen: true,
  });
  const [selectedImageFile, setSelectedImageFile] = useState(null);
  const [previewImageUrl, setPreviewImageUrl] = useState("");

  const loadRestaurant = async () => {
    try {
      setIsLoading(true);
      const response = await authApis.get(RESTAURANT_ENDPOINTS.INFO);
      if (response?.data) {
        const res = response.data;
        setRestaurant(res);
        setFormData({
          name: res.name || "",
          address: res.address || "",
          latitude: res.latitude ?? "",
          longitude: res.longitude ?? "",
          isOpen: res.isOpen ?? true,
        });
      }
    } catch (error) {
      console.error("Tải thông tin quán ăn thất bại", error);
      showToast(
        error?.response?.data?.message || "Không thể tải thông tin quán ăn",
        "danger",
        "Lỗi tải dữ liệu",
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadRestaurant();
  }, []);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showToast("Vui lòng chọn đúng định dạng hình ảnh (PNG, JPG, WEBP)!", "warning", "Tệp không hợp lệ");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showToast("Dung lượng ảnh tối đa là 5MB!", "warning", "Ảnh quá lớn");
      return;
    }

    setSelectedImageFile(file);
    const objectUrl = URL.createObjectURL(file);
    setPreviewImageUrl(objectUrl);
  };

  const handleCancelImage = (e) => {
    e.stopPropagation();
    setSelectedImageFile(null);
    if (previewImageUrl) {
      URL.revokeObjectURL(previewImageUrl);
      setPreviewImageUrl("");
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleToggleOpenStatus = async () => {
    if (!restaurant) return;
    const nextStatus = !restaurant.isOpen;

    try {
      setIsTogglingStatus(true);
      const response = await authApis.patch(
        RESTAURANT_ENDPOINTS.UPDATE_STATUS,
        null,
        {
          params: { isOpen: nextStatus },
        },
      );

      const updated = response?.data || { ...restaurant, isOpen: nextStatus };
      setRestaurant(updated);
      setFormData((prev) => ({ ...prev, isOpen: nextStatus }));

      showToast(
        nextStatus ? "Quán đã sẵn sàng nhận đơn đặt món!" : "Đã tạm dừng nhận đơn quán ăn.",
        "success",
        nextStatus ? "Mở cửa quán ăn" : "Đóng cửa quán ăn",
      );
    } catch (error) {
      console.error("Cập nhật trạng thái mở quán thất bại", error);
      showToast(
        error?.response?.data?.message || "Không thể đổi trạng thái hoạt động của quán",
        "danger",
        "Thao tác thất bại",
      );
    } finally {
      setIsTogglingStatus(false);
    }
  };

  const handleStartEdit = () => {
    setFormData({
      name: restaurant.name || "",
      address: restaurant.address || "",
      latitude: restaurant.latitude ?? "",
      longitude: restaurant.longitude ?? "",
      isOpen: restaurant.isOpen ?? true,
    });
    setSelectedImageFile(null);
    setPreviewImageUrl("");
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    handleCancelImage({ stopPropagation: () => {} });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      showToast("Tên quán ăn không được để trống!", "warning", "Thiếu thông tin");
      return;
    }
    if (!formData.address.trim()) {
      showToast("Địa chỉ quán ăn không được để trống!", "warning", "Thiếu thông tin");
      return;
    }

    try {
      setIsSaving(true);
      const submitData = new FormData();
      submitData.append("name", formData.name.trim());
      submitData.append("address", formData.address.trim());
      if (formData.latitude !== "") {
        submitData.append("latitude", formData.latitude);
      }
      if (formData.longitude !== "") {
        submitData.append("longitude", formData.longitude);
      }
      submitData.append("isOpen", formData.isOpen);

      if (selectedImageFile) {
        submitData.append("image", selectedImageFile);
      }

      const response = await authApis.put(
        RESTAURANT_ENDPOINTS.UPDATE_INFO,
        submitData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        },
      );

      if (response?.data) {
        setRestaurant(response.data);
      } else {
        await loadRestaurant();
      }

      setIsEditing(false);
      handleCancelImage({ stopPropagation: () => {} });
      showToast("Cập nhật thông tin quán ăn thành công!", "success", "Thành công");
    } catch (error) {
      console.error("Cập nhật thông tin thất bại", error);
      showToast(
        error?.response?.data?.message || "Cập nhật thông tin quán ăn thất bại!",
        "danger",
        "Lỗi cập nhật",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const getApprovalBadge = (status) => {
    switch (status) {
      case "APPROVED":
        return <span className="res-status-badge approved"><CheckCircleIcon size={14} weight="bold" /> Đã duyệt kinh doanh</span>;
      case "PENDING":
        return <span className="res-status-badge pending"><ClockIcon size={14} weight="bold" /> Chờ ban quản trị duyệt</span>;
      case "REJECTED":
        return <span className="res-status-badge rejected"><XCircleIcon size={14} weight="bold" /> Đã bị từ chối</span>;
      default:
        return <span className="res-status-badge pending">Chờ duyệt</span>;
    }
  };

  if (isLoading) {
    return (
      <div className="admin-page-container d-flex flex-column align-items-center justify-content-center py-5">
        <Spinner animation="border" variant="success" />
        <p className="mt-3 text-muted fw-semibold">Đang tải thông tin quán ăn...</p>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="admin-page-container">
        <PageHeader title="Thông tin quán ăn" subtitle="Hồ sơ và cấu hình quán" />
        <div className="res-card text-center py-5">
          <StorefrontIcon size={56} className="text-muted mb-3" />
          <h5 className="fw-bold">Chưa tìm thấy thông tin quán ăn</h5>
          <p className="text-muted mb-4">Bạn chưa đăng ký quán ăn hoặc hồ sơ quán chưa được khởi tạo.</p>
          <Button variant="success" onClick={loadRestaurant}>Tải lại dữ liệu</Button>
        </div>
      </div>
    );
  }

  const currentDisplayImage = previewImageUrl || restaurant.imageUrl || foodDefault;

  return (
    <div className="admin-page-container restaurant-info-page">
      <PageHeader
        title="Thông tin quán ăn"
        subtitle="Quản lý thông tin hiển thị, địa chỉ và trạng thái mở cửa của quán"
      />

      {/* ─── HERO COVER BANNER ─── */}
      <div className="res-hero-banner">
        <div className="res-banner-cover" />
        <div className="res-banner-body">
          {/* Avatar / Logo with quick upload */}
          <div
            className="res-avatar-wrapper"
            onClick={() => fileInputRef.current?.click()}
            title="Nhấn để đổi ảnh đại diện quán"
          >
            <Image
              src={currentDisplayImage}
              alt={restaurant.name}
              className="res-avatar-img"
            />
            <div className="res-avatar-overlay">
              <CameraIcon size={22} weight="bold" />
              <span>Đổi ảnh</span>
            </div>
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              className="d-none"
              onChange={handleImageSelect}
            />
          </div>

          {/* Quick Info & Titles */}
          <div className="res-hero-meta">
            <div className="res-hero-name">
              <span>{restaurant.name}</span>
              {getApprovalBadge(restaurant.approvalStatus)}
            </div>
            <p className="res-hero-address">
              <MapPinIcon size={16} weight="bold" className="text-danger flex-shrink-0" />
              <span>{restaurant.address || "Chưa cập nhật địa chỉ"}</span>
            </p>
          </div>

          {/* Quick Header Actions */}
          <div className="res-hero-actions">
            {selectedImageFile && (
              <Button
                variant="light"
                size="sm"
                className="d-inline-flex align-items-center gap-1 text-danger fw-semibold"
                onClick={handleCancelImage}
              >
                <XIcon size={14} /> Hủy ảnh mới
              </Button>
            )}

            {!isEditing ? (
              <Button
                className="res-btn-edit"
                onClick={handleStartEdit}
              >
                <PencilSimpleIcon size={16} weight="bold" />
                <span>Chỉnh sửa thông tin</span>
              </Button>
            ) : (
              <Button
                className="res-btn-cancel"
                onClick={handleCancelEdit}
                disabled={isSaving}
              >
                <XIcon size={16} weight="bold" />
                <span>Hủy</span>
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* ─── TWO COLUMN GRID ─── */}
      <div className="res-grid-container">
        {/* LEFT COLUMN: STATUS & QUICK METRICS */}
        <div className="d-flex flex-column gap-4">
          {/* Status Card */}
          <div className="res-card">
            <div className="res-card-header">
              <h5 className="res-card-title">
                <StorefrontIcon size={20} weight="bold" className="text-success" />
                <span>Trạng thái hoạt động</span>
              </h5>
              <span className={`res-status-badge ${restaurant.isOpen ? "open" : "closed"}`}>
                {restaurant.isOpen ? "Đang mở cửa" : "Đang đóng cửa"}
              </span>
            </div>

            <div className="res-switch-block">
              <div className="res-switch-info">
                <h6>Mở cửa nhận đơn</h6>
                <p>
                  {restaurant.isOpen
                    ? "Quán đang mở, khách hàng có thể đặt món trực tuyến."
                    : "Quán đang đóng cửa, khách hàng sẽ thấy quán tạm ngưng phục vụ."}
                </p>
              </div>
              <Form.Check
                type="switch"
                id="restaurant-live-toggle"
                className="res-custom-switch"
                checked={Boolean(restaurant.isOpen)}
                onChange={handleToggleOpenStatus}
                disabled={isTogglingStatus}
              />
            </div>
            {isTogglingStatus && (
              <div className="text-center py-1">
                <Spinner animation="border" size="sm" variant="success" />
                <span className="ms-2 text-muted fs-7">Đang cập nhật trạng thái...</span>
              </div>
            )}
          </div>

          {/* Quick Profile Summary */}
          <div className="res-card">
            <div className="res-card-header">
              <h5 className="res-card-title">
                <UserCircleIcon size={20} weight="bold" className="text-primary" />
                <span>Thông tin hồ sơ</span>
              </h5>
            </div>

            <div className="res-info-list">
              <div className="res-info-item">
                <div className="res-info-icon">
                  <UserCircleIcon size={18} weight="bold" />
                </div>
                <div className="res-info-text">
                  <div className="res-info-label">Chủ sở hữu / Người đại diện</div>
                  <div className="res-info-value">{restaurant.ownerName || "Chưa xác định"}</div>
                </div>
              </div>

              <div className="res-info-item">
                <div className="res-info-icon">
                  <CalendarBlankIcon size={18} weight="bold" />
                </div>
                <div className="res-info-text">
                  <div className="res-info-label">Ngày tham gia hệ thống</div>
                  <div className="res-info-value">{restaurant.createdAt || "Mới đăng ký"}</div>
                </div>
              </div>

              <div className="res-info-item">
                <div className="res-info-icon">
                  <MapTrifoldIcon size={18} weight="bold" />
                </div>
                <div className="res-info-text">
                  <div className="res-info-label">Tọa độ GPS (Vĩ độ / Kinh độ)</div>
                  <div className="res-info-value">
                    {restaurant.latitude && restaurant.longitude
                      ? `${restaurant.latitude}, ${restaurant.longitude}`
                      : "Chưa thiết lập"}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: DETAILED INFO / EDIT FORM */}
        <div className="res-card">
          <div className="res-card-header">
            <h5 className="res-card-title">
              <PencilSimpleIcon size={20} weight="bold" className="text-warning" />
              <span>{isEditing ? "Chỉnh sửa thông tin quán" : "Chi tiết thông tin quán"}</span>
            </h5>
            {isEditing && (
              <Badge bg="primary" className="fw-normal px-2.5 py-1">
                Chế độ chỉnh sửa
              </Badge>
            )}
          </div>

          <Form onSubmit={handleSubmit}>
            {/* Tên quán ăn */}
            <div className="res-form-group">
              <label className="res-form-label" htmlFor="res-name-input">
                Tên quán ăn <span className="required-star">*</span>
              </label>
              <div className="res-input-wrap">
                <StorefrontIcon size={18} className="res-input-icon" />
                <input
                  id="res-name-input"
                  type="text"
                  name="name"
                  className="res-input"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Nhập tên quán ăn của bạn..."
                  disabled={!isEditing || isSaving}
                  required
                />
              </div>
              <p className="res-form-helper">Tên quán sẽ hiển thị trên trang chủ và kết quả tìm kiếm của khách hàng.</p>
            </div>

            {/* Địa chỉ quán ăn */}
            <div className="res-form-group">
              <label className="res-form-label" htmlFor="res-address-input">
                Địa chỉ quán ăn <span className="required-star">*</span>
              </label>
              <div className="res-input-wrap">
                <MapPinIcon size={18} className="res-input-icon" />
                <input
                  id="res-address-input"
                  type="text"
                  name="address"
                  className="res-input"
                  value={formData.address}
                  onChange={handleInputChange}
                  placeholder="Ví dụ: 123 Nguyễn Văn Cừ, Quận 5, TP. Hồ Chí Minh"
                  disabled={!isEditing || isSaving}
                  required
                />
              </div>
              <p className="res-form-helper">Địa chỉ chính xác giúp Shipper và khách hàng dễ dàng tìm đến quán.</p>
            </div>

            {/* Tọa độ GPS */}
            <Row className="g-3 res-form-group mb-4">
              <Col md={6}>
                <label className="res-form-label" htmlFor="res-lat-input">
                  Vĩ độ (Latitude)
                </label>
                <div className="res-input-wrap">
                  <MapTrifoldIcon size={18} className="res-input-icon" />
                  <input
                    id="res-lat-input"
                    type="number"
                    step="any"
                    name="latitude"
                    className="res-input"
                    value={formData.latitude}
                    onChange={handleInputChange}
                    placeholder="VD: 10.762622"
                    disabled={!isEditing || isSaving}
                  />
                </div>
              </Col>

              <Col md={6}>
                <label className="res-form-label" htmlFor="res-lng-input">
                  Kinh độ (Longitude)
                </label>
                <div className="res-input-wrap">
                  <MapTrifoldIcon size={18} className="res-input-icon" />
                  <input
                    id="res-lng-input"
                    type="number"
                    step="any"
                    name="longitude"
                    className="res-input"
                    value={formData.longitude}
                    onChange={handleInputChange}
                    placeholder="VD: 106.682312"
                    disabled={!isEditing || isSaving}
                  />
                </div>
              </Col>
              <Col xs={12}>
                <p className="res-form-helper">Tọa độ GPS hỗ trợ tính toán khoảng cách và phí giao hàng chuẩn xác.</p>
              </Col>
            </Row>

            {/* Image upload in edit mode */}
            {isEditing && (
              <div className="res-form-group p-3 bg-light rounded-3 border">
                <label className="res-form-label">
                  <CameraIcon size={18} className="text-success" />
                  <span>Ảnh đại diện quán ăn</span>
                </label>
                <div className="d-flex align-items-center gap-3 mt-2 flex-wrap">
                  <Image
                    src={currentDisplayImage}
                    alt="Preview"
                    style={{ width: 80, height: 80, objectFit: "cover", borderRadius: 12 }}
                    className="border"
                  />
                  <div className="d-flex flex-column gap-1">
                    <Button
                      variant="outline-secondary"
                      size="sm"
                      onClick={() => fileInputRef.current?.click()}
                      className="d-inline-flex align-items-center gap-2"
                    >
                      <CameraIcon size={16} /> Chọn ảnh từ máy tính
                    </Button>
                    <span className="text-muted fs-7">Hỗ trợ JPG, PNG, WEBP (Tối đa 5MB)</span>
                  </div>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            {isEditing && (
              <div className="d-flex align-items-center justify-content-end gap-3 pt-3 border-top mt-4">
                <Button
                  type="button"
                  className="res-btn-cancel"
                  onClick={handleCancelEdit}
                  disabled={isSaving}
                >
                  <XIcon size={16} weight="bold" />
                  <span>Hủy bỏ</span>
                </Button>

                <Button
                  type="submit"
                  className="res-btn-save"
                  disabled={isSaving}
                >
                  {isSaving ? (
                    <>
                      <Spinner animation="border" size="sm" />
                      <span>Đang lưu thông tin...</span>
                    </>
                  ) : (
                    <>
                      <FloppyDiskIcon size={18} weight="bold" />
                      <span>Lưu thay đổi</span>
                    </>
                  )}
                </Button>
              </div>
            )}
          </Form>
        </div>
      </div>
    </div>
  );
}

export default RestaurantInfo;
