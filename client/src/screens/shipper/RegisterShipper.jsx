import { useState, useRef, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import Cookies from "js-cookie";
import { useMyUser } from "../../contexts/MyUserContext";
import { authApis, SHIPPER_ENDPOINTS } from "../../configs/Apis";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import AddressSearchInput from "../../components/AddressSearchInput";
import { Modal, Button, Spinner } from "react-bootstrap";
import {
  MotorcycleIcon,
  IdentificationCardIcon,
  UserIcon,
  PhoneIcon,
  EnvelopeSimpleIcon,
  CheckCircleIcon,
  WarningCircleIcon,
  ShieldCheckIcon,
  TrashIcon,
  EyeIcon,
  EyeSlashIcon,
  CameraIcon,
  ArrowRightIcon,
  LightningIcon,
  GiftIcon,
  SparkleIcon,
  HouseIcon,
} from "@phosphor-icons/react";
import "./RegisterShipper.css";

export default function RegisterShipper() {
  const navigate = useNavigate();
  const { user, dispatch } = useMyUser();
  const fileInputRef = useRef(null);

  // Form Fields
  const [cccd, setCccd] = useState("");
  const [showCccd, setShowCccd] = useState(false);
  const [plateNumber, setPlateNumber] = useState("");
  const [address, setAddress] = useState(user?.address || "");

  // Avatar Upload
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  // States & Feedback
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checkingExisting, setCheckingExisting] = useState(true);
  const [existingShipper, setExistingShipper] = useState(null);
  const [alertMsg, setAlertMsg] = useState({ type: "", text: "" });
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [submittedData, setSubmittedData] = useState(null);

  // Check if current user is already registered as a shipper
  useEffect(() => {
    let isMounted = true;
    const checkShipperStatus = async () => {
      if (!user) {
        setCheckingExisting(false);
        return;
      }

      // Pre-fill address from user profile if available
      if (user.address) {
        setAddress((prev) => prev || user.address);
      }

      // Check if user has SHIPPER role
      const hasShipperRole = Boolean(
        user.role === "SHIPPER" ||
          user.role === "ROLE_SHIPPER" ||
          (Array.isArray(user.roles) &&
            user.roles.some((r) => {
              const name =
                typeof r === "string" ? r : r?.name || r?.roleName || "";
              const upper = name.toUpperCase();
              return upper === "SHIPPER" || upper === "ROLE_SHIPPER";
            }))
      );

      if (hasShipperRole) {
        setExistingShipper({ plateNumber: "Đã liên kết", status: "Sẵn sàng nhận đơn" });
        try {
          const res = await authApis.get(SHIPPER_ENDPOINTS.ME);
          const data = res?.data || res;
          if (isMounted && data && data.id) {
            setExistingShipper(data);
          }
        } catch {
          // Keep default existing state
        } finally {
          if (isMounted) {
            setCheckingExisting(false);
          }
        }
      } else {
        if (isMounted) {
          setExistingShipper(null);
          setCheckingExisting(false);
        }
      }
    };

    checkShipperStatus();
    return () => {
      isMounted = false;
    };
  }, [user]);

  // Clean up preview object URL on unmount
  useEffect(() => {
    return () => {
      if (avatarPreview) {
        URL.revokeObjectURL(avatarPreview);
      }
    };
  }, [avatarPreview]);

  // Handle avatar file selection
  const handleFileSelect = (file) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setAlertMsg({
        type: "danger",
        text: "Vui lòng chọn tệp hình ảnh hợp lệ (PNG, JPG, JPEG, WEBP).",
      });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setAlertMsg({
        type: "danger",
        text: "Dung lượng ảnh vượt quá 5MB. Vui lòng chọn ảnh chụp dung lượng nhẹ hơn.",
      });
      return;
    }

    setAlertMsg({ type: "", text: "" });
    setAvatarFile(file);
    if (avatarPreview) {
      URL.revokeObjectURL(avatarPreview);
    }
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleRemoveAvatar = (e) => {
    e.stopPropagation();
    setAvatarFile(null);
    if (avatarPreview) {
      URL.revokeObjectURL(avatarPreview);
      setAvatarPreview(null);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Drag & drop handlers
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  // Address search select
  const handleSelectAddress = (detail) => {
    if (detail) {
      setAddress(detail.fullAddress || detail.name || "");
    }
  };

  // Form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!user) {
      setAlertMsg({
        type: "danger",
        text: "Bạn cần đăng nhập tài khoản trước khi gửi hồ sơ đăng ký tài xế.",
      });
      return;
    }

    // Validation
    const cleanPlate = plateNumber.trim();
    if (!cleanPlate || cleanPlate.length < 5) {
      setAlertMsg({
        type: "danger",
        text: "Vui lòng nhập biển số xe hợp lệ (ví dụ: 59-X1 888.88 hoặc 29-A1 12345).",
      });
      return;
    }

    const cleanCccd = cccd.trim();
    if (!cleanCccd || cleanCccd.length < 9 || cleanCccd.length > 12) {
      setAlertMsg({
        type: "danger",
        text: "Vui lòng nhập số CMND / CCCD hợp lệ (9 đến 12 chữ số).",
      });
      return;
    }

    const cleanAddress = address.trim();
    if (!cleanAddress || cleanAddress.length < 5) {
      setAlertMsg({
        type: "danger",
        text: "Vui lòng nhập địa chỉ khu vực hoạt động giao hàng của bạn.",
      });
      return;
    }

    if (!avatarFile) {
      setAlertMsg({
        type: "danger",
        text: "Vui lòng tải lên ảnh chân dung rõ mặt để xác thực hồ sơ tài xế.",
      });
      return;
    }

    if (!agreedTerms) {
      setAlertMsg({
        type: "danger",
        text: "Vui lòng đồng ý với các cam kết và tiêu chuẩn giao hàng của BF Foods.",
      });
      return;
    }

    setLoading(true);
    setAlertMsg({ type: "", text: "" });

    try {
      const formData = new FormData();
      formData.append("plateNumber", cleanPlate);
      formData.append("cccd", cleanCccd);
      formData.append("address", cleanAddress);
      formData.append("avatar", avatarFile);

      const res = await authApis.post(SHIPPER_ENDPOINTS.BASE, formData);
      const resData = res?.data || res;

      // Update user in context/cookies if roles changed
      if (resData?.user) {
        const updatedUser = {
          ...user,
          ...resData.user,
          roles: resData.user.roles || [...(user.roles || []), "SHIPPER"],
        };
        Cookies.set("user", JSON.stringify(updatedUser));
        if (dispatch) {
          dispatch({ type: "LOGIN", payload: updatedUser });
        }
      }

      setSubmittedData({
        fullName: user.fullName || user.username,
        plateNumber: cleanPlate,
        cccd: cleanCccd,
        address: cleanAddress,
        avatarPreview: avatarPreview,
      });

      setShowSuccessModal(true);
    } catch (error) {
      console.error("Lỗi đăng ký shipper:", error);
      setAlertMsg({
        type: "danger",
        text:
          error?.customMessage ||
          error?.message ||
          "Không thể gửi hồ sơ đăng ký tài xế. Vui lòng kiểm tra lại thông tin!",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="shipper-register-page">
      <Header />

      <main className="shipper-register-main">
        <div className="shipper-register-container">
          {/* Header Banner */}
          <div className="shipper-reg-header">
            <div className="shipper-reg-badge">
              <MotorcycleIcon size={18} weight="fill" />
              ĐỐI TÁC GIAO HÀNG BF FOODS
            </div>
            <h1 className="shipper-reg-title">
              Đăng Ký Trở Thành Đối Tác Tài Xế
            </h1>
          </div>

          {/* Value Proposition Strip */}
          <div className="shipper-perks-grid">
            <div className="shipper-perk-card">
              <div className="shipper-perk-icon-wrap green">
                <LightningIcon size={22} weight="fill" />
              </div>
              <div className="shipper-perk-content">
                <h4>Nhận Đơn Tức Thì</h4>
                <p>Thu nhập linh hoạt, tiền về ví ngay sau mỗi chuyến giao</p>
              </div>
            </div>

            <div className="shipper-perk-card">
              <div className="shipper-perk-icon-wrap amber">
                <GiftIcon size={22} weight="fill" />
              </div>
              <div className="shipper-perk-content">
                <h4>Thưởng & Phụ Cấp</h4>
                <p>Thưởng mốc chuyến tuần, phụ cấp thời tiết và khoảng cách</p>
              </div>
            </div>

            <div className="shipper-perk-card">
              <div className="shipper-perk-icon-wrap blue">
                <ShieldCheckIcon size={22} weight="fill" />
              </div>
              <div className="shipper-perk-content">
                <h4>An Tâm Đồng Hành</h4>
                <p>Bảo hiểm hành trình và đội ngũ hỗ trợ kỹ thuật 24/7</p>
              </div>
            </div>
          </div>

          {/* Loading status */}
          {checkingExisting ? (
            <div className="text-center py-5">
              <Spinner animation="border" variant="success" />
              <p className="text-muted mt-2">Đang kiểm tra hồ sơ tài xế...</p>
            </div>
          ) : existingShipper ? (
            /* Already a Shipper State Card */
            <div className="shipper-already-card">
              <div className="shipper-already-badge">
                <CheckCircleIcon size={38} weight="fill" />
              </div>
              <h2 className="shipper-already-title">
                Bạn Đã Là Đối Tác Tài Xế Của BF Foods!
              </h2>
              <p className="shipper-already-desc">
                Hồ sơ tài xế của bạn đã được liên kết với tài khoản này. Bạn có
                thể truy cập ngay Kênh tài xế để bật trực tuyến và bắt đầu nhận
                đơn giao hàng.
              </p>

              <div className="shipper-info-pill-row">
                <div className="shipper-info-pill">
                  <span>Biển số xe:</span>
                  <strong>{existingShipper.plateNumber || "Đã lưu"}</strong>
                </div>
                <div className="shipper-info-pill">
                  <span>Trạng thái:</span>
                  <strong>
                    {existingShipper.status === "ONLINE"
                      ? "Đang trực tuyến"
                      : "Sẵn sàng nhận đơn"}
                  </strong>
                </div>
              </div>

              <div className="d-flex justify-content-center gap-3">
                <Button
                  variant="success"
                  className="px-4 py-2.5 fw-bold d-inline-flex align-items-center gap-2 rounded-3 shadow-sm"
                  onClick={() => navigate("/shipper")}
                >
                  <MotorcycleIcon size={20} weight="fill" />
                  <span>Vào Trang Shipper</span>
                  <ArrowRightIcon size={16} weight="bold" />
                </Button>
                <Button
                  variant="outline-secondary"
                  className="px-4 py-2.5 fw-semibold rounded-3"
                  onClick={() => navigate("/")}
                >
                  <HouseIcon size={18} />
                  <span>Về Trang Chủ</span>
                </Button>
              </div>
            </div>
          ) : (
            /* Main Form Card */
            <div className="shipper-card-shell">
              {alertMsg.text && (
                <div
                  className={`alert alert-${alertMsg.type} d-flex align-items-center gap-2 mb-4`}
                  role="alert"
                >
                  <WarningCircleIcon size={20} weight="fill" />
                  <div>{alertMsg.text}</div>
                </div>
              )}

              {!user && (
                <div className="alert alert-warning d-flex align-items-center justify-content-between flex-wrap gap-2 mb-4">
                  <div className="d-flex align-items-center gap-2">
                    <WarningCircleIcon size={22} weight="fill" />
                    <span>
                      Bạn cần đăng nhập tài khoản khách hàng trước khi đăng ký làm
                      tài xế.
                    </span>
                  </div>
                  <Link
                    to="/login"
                    className="btn btn-sm btn-dark fw-bold rounded-2 px-3"
                  >
                    Đăng nhập ngay
                  </Link>
                </div>
              )}

              <form onSubmit={handleSubmit}>
                {/* SECTION 1: Personal info */}
                <div className="shipper-section-title">
                  <div className="shipper-section-icon">
                    <UserIcon size={18} weight="bold" />
                  </div>
                  <span>1. Thông tin cá nhân & Địa bàn hoạt động</span>
                </div>

                <div className="row g-3">
                  <div className="col-md-6 shipper-form-group">
                    <label className="shipper-form-label">
                      Họ và tên
                      <span className="required">*</span>
                    </label>
                    <div className="shipper-input-wrapper">
                      <div className="shipper-input-icon">
                        <UserIcon size={18} />
                      </div>
                      <input
                        type="text"
                        className="shipper-form-control readonly"
                        value={user?.fullName || user?.username || ""}
                        readOnly
                        disabled
                        placeholder="Họ và tên tài xế"
                      />
                    </div>
                    <small className="shipper-form-hint">
                      Lấy từ thông tin tài khoản BF Foods của bạn.
                    </small>
                  </div>

                  <div className="col-md-6 shipper-form-group">
                    <label className="shipper-form-label">
                      Số điện thoại liên hệ
                      <span className="required">*</span>
                    </label>
                    <div className="shipper-input-wrapper">
                      <div className="shipper-input-icon">
                        <PhoneIcon size={18} />
                      </div>
                      <input
                        type="text"
                        className="shipper-form-control"
                        value={user?.phone || ""}
                        readOnly
                        disabled
                        placeholder="Số điện thoại tài xế"
                      />
                    </div>
                    <small className="shipper-form-hint">
                      Dùng để liên hệ với khách hàng và hỗ trợ khẩn cấp.
                    </small>
                  </div>

                  <div className="col-12 shipper-form-group">
                    <label className="shipper-form-label">
                      Email thông báo
                    </label>
                    <div className="shipper-input-wrapper">
                      <div className="shipper-input-icon">
                        <EnvelopeSimpleIcon size={18} />
                      </div>
                      <input
                        type="email"
                        className="shipper-form-control readonly"
                        value={user?.email || ""}
                        readOnly
                        disabled
                        placeholder="Email nhận thông báo thu nhập & báo cáo"
                      />
                    </div>
                  </div>

                  <div className="col-12 shipper-form-group">
                    <label className="shipper-form-label">
                      Địa chỉ cư trú
                      <span className="required">*</span>
                    </label>
                    <AddressSearchInput
                      value={address}
                      placeholder="Nhập tên đường, phường, quận nơi bạn thường xuyên hoạt động..."
                      onSelectAddress={handleSelectAddress}
                      onChangeText={(val) => setAddress(val)}
                    />
                    
                  </div>
                </div>

                <div className="shipper-divider" />

                {/* SECTION 2: Vehicle & ID info */}
                <div className="shipper-section-title">
                  <div className="shipper-section-icon">
                    <MotorcycleIcon size={18} weight="bold" />
                  </div>
                  <span>2. Phương tiện & Giấy tờ định danh</span>
                </div>

                <div className="row g-3">
                  <div className="col-md-6 shipper-form-group">
                    <label className="shipper-form-label">
                      Biển số xe máy
                      <span className="required">*</span>
                    </label>
                    <div className="shipper-input-wrapper">
                      <div className="shipper-input-icon">
                        <MotorcycleIcon size={18} />
                      </div>
                      <input
                        type="text"
                        className="shipper-form-control text-uppercase"
                        value={plateNumber}
                        onChange={(e) => setPlateNumber(e.target.value)}
                        placeholder="Ví dụ: 59-X1 888.88"
                        maxLength={15}
                        required
                      />
                    </div>
                    <small className="shipper-form-hint">
                      Biển số của phương tiện xe máy bạn sử dụng để đi giao đồ ăn.
                    </small>
                  </div>

                  <div className="col-md-6 shipper-form-group">
                    <label className="shipper-form-label">
                      Số CMND / Căn cước công dân (CCCD)
                      <span className="required">*</span>
                    </label>
                    <div className="shipper-input-wrapper">
                      <div className="shipper-input-icon">
                        <IdentificationCardIcon size={18} />
                      </div>
                      <input
                        type={showCccd ? "text" : "password"}
                        className="shipper-form-control"
                        value={cccd}
                        onChange={(e) =>
                          setCccd(e.target.value.replace(/\D/g, ""))
                        }
                        placeholder="Gồm 9 hoặc 12 chữ số"
                        maxLength={12}
                        required
                      />
                      <button
                        type="button"
                        className="shipper-toggle-btn"
                        onClick={() => setShowCccd(!showCccd)}
                        title={showCccd ? "Ẩn số CCCD" : "Hiển thị số CCCD"}
                      >
                        {showCccd ? (
                          <EyeSlashIcon size={18} />
                        ) : (
                          <EyeIcon size={18} />
                        )}
                      </button>
                    </div>
                    <small className="shipper-form-hint">
                      Dùng để đối soát danh tính và mở ví thu nhập tài xế.
                    </small>
                  </div>

                  {/* Avatar upload */}
                  <div className="col-12 shipper-form-group">
                    <label className="shipper-form-label">
                      Ảnh chân dung diện mạo tài xế
                      <span className="required">*</span>
                    </label>

                    <input
                      type="file"
                      ref={fileInputRef}
                      className="d-none"
                      accept="image/*"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          handleFileSelect(e.target.files[0]);
                        }
                      }}
                    />

                    <div
                      className={`shipper-avatar-dropzone ${
                        isDragging ? "dragging" : ""
                      }`}
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      onClick={() =>
                        fileInputRef.current && fileInputRef.current.click()
                      }
                    >
                      {avatarPreview ? (
                        <div className="shipper-upload-preview-wrap">
                          <div className="shipper-preview-img-box">
                            <img
                              src={avatarPreview}
                              alt="Ảnh chân dung shipper"
                            />
                            <button
                              type="button"
                              className="shipper-remove-img-btn"
                              onClick={handleRemoveAvatar}
                              title="Xóa ảnh và chọn lại"
                            >
                              <TrashIcon size={15} weight="bold" />
                            </button>
                          </div>
                          <div className="shipper-preview-meta">
                            <CheckCircleIcon size={16} weight="fill" />
                            <span>Ảnh chân dung hợp lệ - Nhấn để đổi ảnh khác</span>
                          </div>
                        </div>
                      ) : (
                        <div className="shipper-upload-empty">
                          <div className="shipper-upload-icon-circle">
                            <CameraIcon size={26} weight="regular" />
                          </div>
                          <div className="shipper-upload-title">
                            Kéo thả ảnh chân dung hoặc click để tải lên
                          </div>
                          <div className="shipper-upload-desc">
                            Chụp rõ mặt, không đeo khẩu trang hay kính râm. Định dạng
                            PNG, JPG, WEBP (tối đa 5MB).
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Terms agreement */}
                <div className="shipper-terms-box">
                  <label className="shipper-checkbox-label">
                    <input
                      type="checkbox"
                      checked={agreedTerms}
                      onChange={(e) => setAgreedTerms(e.target.checked)}
                      required
                    />
                    <span>
                      Tôi cam kết các thông tin cung cấp ở trên là hoàn toàn chính
                      xác. Tôi đồng ý tuân thủ quy chuẩn an toàn giao thông, thái độ
                      phục vụ chuyên nghiệp và các{" "}
                      <strong>Quy định & Chính sách đối tác</strong> của hệ thống BF
                      Foods.
                    </span>
                  </label>
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  className="shipper-submit-btn"
                  disabled={loading || !user}
                >
                  {loading ? (
                    <>
                      <Spinner animation="border" size="sm" />
                      <span>Đang xử lý hồ sơ đăng ký...</span>
                    </>
                  ) : (
                    <>
                      <MotorcycleIcon size={20} weight="fill" />
                      <span>Gửi Hồ Sơ Đăng Ký Tài Xế</span>
                      <ArrowRightIcon size={18} weight="bold" />
                    </>
                  )}
                </button>
              </form>
            </div>
          )}
        </div>
      </main>

      {/* Success Modal */}
      <Modal
        show={showSuccessModal}
        onHide={() => setShowSuccessModal(false)}
        centered
        backdrop="static"
        keyboard={false}
        className="shipper-modal-shell"
      >
        <Modal.Body className="shipper-modal-body">
          <div className="shipper-modal-icon-success">
            <SparkleIcon size={34} weight="fill" />
          </div>

          <h3 className="shipper-modal-title">Gửi Hồ Sơ Thành Công!</h3>
          <p className="shipper-modal-desc">
            Chúc mừng bạn đã hoàn tất đăng ký trở thành đối tác tài xế của BF
            Foods. Thông tin của bạn đã được lưu trữ an toàn trong hệ thống.
          </p>

          {submittedData && (
            <div className="shipper-modal-summary">
              <div className="shipper-summary-row">
                <span className="shipper-summary-label">Tài xế đối tác:</span>
                <span className="shipper-summary-val">
                  {submittedData.fullName}
                </span>
              </div>
              <div className="shipper-summary-row">
                <span className="shipper-summary-label">Số điện thoại:</span>
                <span className="shipper-summary-val">
                  {submittedData.phone || user?.phone || "Chưa có"}
                </span>
              </div>
              <div className="shipper-summary-row">
                <span className="shipper-summary-label">CCCD:</span>
                <span className="shipper-summary-val">
                  {submittedData.cccd}
                </span>
              </div>
              <div className="shipper-summary-row">
                <span className="shipper-summary-label">Biển số phương tiện:</span>
                <span className="shipper-summary-val text-uppercase">
                  {submittedData.plateNumber}
                </span>
              </div>
              <div className="shipper-summary-row">
                <span className="shipper-summary-label">Địa chỉ:</span>
                <span className="shipper-summary-val text-truncate" style={{ maxWidth: "240px" }}>
                  {submittedData.address}
                </span>
              </div>
            </div>
          )}

          <div className="shipper-modal-steps">
            <h5>
              <ShieldCheckIcon size={16} weight="fill" />
              Lộ trình kích hoạt & nhận đơn tiếp theo:
            </h5>
            <ol className="shipper-steps-list">
              <li>Đội ngũ quản trị viên sẽ đối soát thông tin hồ sơ của bạn.</li>
              <li>Tài khoản sẽ được tự động kích hoạt quyền tài xế.</li>
              <li>Bạn có thể vào Kênh tài xế, bật trạng thái Online để nhận đơn.</li>
            </ol>
          </div>

          <div className="shipper-modal-actions">
            <Button
              variant="outline-secondary"
              onClick={() => {
                setShowSuccessModal(false);
                navigate("/");
              }}
            >
              Về trang chủ
            </Button>
            <Button
              variant="success"
              onClick={() => {
                setShowSuccessModal(false);
                navigate("/shipper");
              }}
            >
              <MotorcycleIcon size={18} weight="fill" />
              <span>Vào Kênh Tài Xế</span>
            </Button>
          </div>
        </Modal.Body>
      </Modal>

      <Footer />
    </div>
  );
}
