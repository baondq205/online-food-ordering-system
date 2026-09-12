import { useState, useRef, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useMyUser } from "../../contexts/MyUserContext";
import { authApis, RESTAURANT_ENDPOINTS } from "../../configs/Apis";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import AddressSearchInput from "../../components/AddressSearchInput";
import {
  StorefrontIcon,
  UploadSimpleIcon,
  CameraIcon,
  MapPinIcon,
  IdentificationCardIcon,
  CheckCircleIcon,
  WarningCircleIcon,
  ShieldCheckIcon,
  TrashIcon,
  EyeIcon,
  EyeSlashIcon,
  RocketLaunchIcon,
  HouseIcon,
} from "@phosphor-icons/react";
import "./style/RegisterRestaurant.css";

export default function RegisterRestaurant() {
  const navigate = useNavigate();
  const { user } = useMyUser();
  const fileInputRef = useRef(null);

  // Form States - Owner Info
  const [cccd, setCccd] = useState("");
  const [showCccd, setShowCccd] = useState(false);
  const [ownerAddress, setOwnerAddress] = useState("");

  // Form States - Restaurant Info
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [coords, setCoords] = useState({ latitude: null, longitude: null });

  // Image Upload State
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  // Flow & Feedback States
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [alertMsg, setAlertMsg] = useState({ type: "", text: "" });
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [submittedData, setSubmittedData] = useState(null);

  // Pre-fill owner address if user profile already has it
  useEffect(() => {
    if (user?.address && !ownerAddress) {
      setOwnerAddress(user.address);
    }
  }, [user, ownerAddress]);

  // Handle Image Selection & Preview
  const handleImageChange = (file) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setAlertMsg({
        type: "danger",
        text: "Vui lòng chọn tệp hình ảnh hợp lệ (PNG, JPG, WEBP, JPEG).",
      });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setAlertMsg({
        type: "danger",
        text: "Dung lượng ảnh vượt quá 5MB. Vui lòng chọn ảnh nhỏ hơn.",
      });
      return;
    }

    setAlertMsg({ type: "", text: "" });
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleRemoveImage = (e) => {
    e.stopPropagation();
    setImageFile(null);
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
      setImagePreview(null);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

 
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
      handleImageChange(e.dataTransfer.files[0]);
    }
  };

 
  const handleSelectAddress = (detail) => {
    if (detail) {
      setAddress(detail.fullAddress || detail.name || "");
      if (detail.latitude && detail.longitude) {
        setCoords({
          latitude: detail.latitude,
          longitude: detail.longitude,
        });
      }
    }
  };

 
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!user || !user.id) {
      setAlertMsg({
        type: "danger",
        text: "Bạn cần đăng nhập tài khoản trước khi đăng ký kinh doanh.",
      });
      return;
    }

    if (!cccd.trim() || cccd.trim().length < 9) {
      setAlertMsg({
        type: "danger",
        text: "Vui lòng nhập số CMND / CCCD hợp lệ (9 đến 12 chữ số).",
      });
      return;
    }

    if (!ownerAddress.trim()) {
      setAlertMsg({
        type: "danger",
        text: "Vui lòng nhập địa chỉ liên hệ của chủ quán.",
      });
      return;
    }

    if (!name.trim()) {
      setAlertMsg({ type: "danger", text: "Vui lòng nhập tên quán ăn của bạn." });
      return;
    }

    if (!address.trim() || !coords.latitude || !coords.longitude) {
      setAlertMsg({
        type: "danger",
        text: "Vui lòng chọn địa chỉ quán ăn cụ thể từ danh sách gợi ý để có tọa độ giao hàng!",
      });
      return;
    }

    if (!agreedTerms) {
      setAlertMsg({
        type: "danger",
        text: "Vui lòng đồng ý với các điều khoản hợp tác đối tác BUFU Food.",
      });
      return;
    }

    setLoading(true);
    setAlertMsg({ type: "", text: "" });

    try {
      const payload = {
        owner: {
          id: user.id,
          cccd: cccd.trim(),
          address: ownerAddress.trim(),
        },
        name: name.trim(),
        address: address.trim(),
        latitude: coords.latitude,
        longitude: coords.longitude,
      };

      const formData = new FormData();
      formData.append(
        "restaurant",
        new Blob([JSON.stringify(payload)], { type: "application/json" })
      );

      if (imageFile) {
        formData.append("image", imageFile);
      }

      await authApis.post(RESTAURANT_ENDPOINTS.CREATE, formData);

      setSubmittedData({
        name: name.trim(),
        address: address.trim(),
        ownerName: user.fullName || user.username,
        ownerAddress: ownerAddress.trim(),
      });
      setShowSuccessModal(true);
    } catch (error) {
      console.error("Lỗi đăng ký quán ăn:", error);
      setAlertMsg({
        type: "danger",
        text: error?.customMessage || error?.message || "Đã xảy ra lỗi khi đăng ký quán!",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="merchant-register-page">
      <Header />

      <main className="merchant-register-main">
        <div className="merchant-minimal-container">
          
          <div className="reg-minimal-header">
            <div className="reg-minimal-badge">
              <StorefrontIcon size={16} weight="fill" />
              Đăng ký để trở thành đối tác của BF Foods
            </div>
            <h1 className="reg-minimal-title">Đăng ký Mở Quán</h1>
          </div>
          
          <div className="reg-card-minimal">
            
            {alertMsg.text && (
              <div
                className={`alert alert-${alertMsg.type} d-flex align-items-center gap-2 mb-4`}
                role="alert"
              >
                <WarningCircleIcon size={20} weight="fill" />
                <div>{alertMsg.text}</div>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              
              <div className="reg-section-title">
                <div className="reg-section-icon-badge">
                  <IdentificationCardIcon weight="bold" />
                </div>
                1. Thông tin Chủ sở hữu
              </div>

              <div className="reg-form-group">
                <label className="reg-label">
                  Số Căn cước công dân
                  <span className="required-star">*</span>
                </label>
                <div className="reg-input-addon-wrap">
                  <input
                    type={showCccd ? "text" : "password"}
                    className="reg-input mono-num"
                    placeholder="Nhập số CCCD 12 chữ số..."
                    value={cccd}
                    maxLength={12}
                    onChange={(e) => setCccd(e.target.value.replace(/\D/g, ""))}
                    required
                  />
                  <button
                    type="button"
                    className="reg-input-action-btn"
                    onClick={() => setShowCccd(!showCccd)}
                    title={showCccd ? "Ẩn số CCCD" : "Hiện số CCCD"}
                  >
                    {showCccd ? <EyeSlashIcon size={18} /> : <EyeIcon size={18} />}
                  </button>
                </div>
              
              </div>

             
              <div className="reg-form-group">
                <label className="reg-label">
                  Địa chỉ thường trú / Liên hệ của chủ quán
                  <span className="required-star">*</span>
                </label>
                <div className="reg-input-addon-wrap">
                  <input
                    type="text"
                    className="reg-input"
                    placeholder="Nhập địa liên hệ của chủ sỡ hữu..."
                    value={ownerAddress}
                    onChange={(e) => setOwnerAddress(e.target.value)}
                    required
                  />
                </div>
                
              </div>

              <div className="reg-divider" />

              
              <div className="reg-section-title">
                <div className="reg-section-icon-badge">
                  <StorefrontIcon weight="bold" />
                </div>
                2. Thông tin kinh doanh của quán
              </div>

              <div className="reg-form-group">
                <label className="reg-label">
                  Tên quán ăn
                  <span className="required-star">*</span>
                </label>
                <input
                  type="text"
                  className="reg-input"
                  placeholder="Nhập tên quán của bạn..."
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              
              <div className="reg-form-group">
                <label className="reg-label">
                  Địa chỉ kinh doanh của quán ăn
                  <span className="required-star">*</span>
                </label>
                <AddressSearchInput
                  value={address}
                  placeholder="Nhập tên đường, số nhà quán để nhận gợi ý..."
                  onSelectAddress={handleSelectAddress}
                  onChangeText={(text) => {
                    setAddress(text);
                    if (coords.latitude) {
                      setCoords({ latitude: null, longitude: null });
                    }
                  }}
                />
                
                {coords.latitude && coords.longitude && (
                  <div className="coord-badge-box-minimal">
                    <div className="coord-dot" />
                    <div>
                      <div style={{ fontSize: 12.5, fontWeight: 700, color: "#166534" }}>
                        Đã xác thực tọa độ vị trí quán
                      </div>
                      <div className="coord-text">
                        Lat: {Number(coords.latitude).toFixed(6)} | Lng: {Number(coords.longitude).toFixed(6)}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              
              <div className="reg-form-group">
                <label className="reg-label">
                  Ảnh của quán ăn
                </label>

                <input
                  type="file"
                  ref={fileInputRef}
                  style={{ display: "none" }}
                  accept="image/png, image/jpeg, image/webp, image/jpg"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      handleImageChange(e.target.files[0]);
                    }
                  }}
                />

                {imagePreview ? (
                  <div className="image-preview-wrapper">
                    <img
                      src={imagePreview}
                      alt="Ảnh đại diện quán"
                      className="image-preview-img"
                    />
                    <div className="image-preview-overlay">
                      <button
                        type="button"
                        className="btn-remove-img"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <CameraIcon size={15} /> Thay đổi
                      </button>
                      <button
                        type="button"
                        className="btn-remove-img"
                        onClick={handleRemoveImage}
                      >
                        <TrashIcon size={15} /> Xóa ảnh
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    className={`image-upload-zone-minimal ${isDragging ? "dragging" : ""}`}
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                  >
                    <div className="upload-icon-circle-minimal">
                      <UploadSimpleIcon size={22} weight="bold" />
                    </div>
                    <div className="upload-main-text-minimal">
                      Kéo thả ảnh quán hoặc nhấn vào đây để tải lên
                    </div>
                    <div className="upload-sub-text-minimal">
                      Định dạng JPG, PNG, WEBP (Tối đa 5MB)
                    </div>
                  </div>
                )}
              </div>

              {/* Terms Agreement */}
              <div className="terms-agreement-box">
                <input
                  type="checkbox"
                  id="merchant-terms"
                  className="terms-checkbox"
                  checked={agreedTerms}
                  onChange={(e) => setAgreedTerms(e.target.checked)}
                  required
                />
                <label htmlFor="merchant-terms" style={{ cursor: "pointer" }}>
                  Tôi cam kết thông tin khai báo là chính xác và đồng ý với{" "}
                  <span style={{ color: "#16a34a", fontWeight: 700 }}>
                    Điều khoản đối tác BUFU Food
                  </span>.
                </label>
              </div>

              
              <button
                type="submit"
                className="btn-submit-merchant"
                disabled={loading || !user}
              >
                {loading ? (
                  <>Đang gửi hồ sơ...</>
                ) : (
                  <>
                    Gửi hồ sơ đăng ký ngay
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </main>

      
      {showSuccessModal && submittedData && (
        <div className="modal-success-overlay">
          <div className="modal-success-card">
            <div className="success-icon-circle">
              <CheckCircleIcon size={38} weight="fill" />
            </div>
            <h2 className="success-title">Hồ sơ đã được gửi thành công!</h2>
            <p className="success-desc">
              Cảm ơn bạn đã đăng ký trở thành đối tác ẩm thực của <strong>BF Foods</strong>. Đội ngũ kiểm duyệt sẽ liên hệ và phê duyệt hồ sơ trong vòng <strong>24 giờ làm việc</strong>.
            </p>

            <div className="success-summary-box">
              <div className="summary-row">
                <span className="summary-label">Tên quán ăn:</span>
                <span className="summary-val">{submittedData.name}</span>
              </div>
              <div className="summary-row">
                <span className="summary-label">Chủ sở hữu:</span>
                <span className="summary-val">{submittedData.ownerName}</span>
              </div>
              <div className="summary-row">
                <span className="summary-label">Địa chỉ chủ quán:</span>
                <span className="summary-val" style={{ maxWidth: "220px", textAlign: "right" }}>
                  {submittedData.ownerAddress}
                </span>
              </div>
              <div className="summary-row">
                <span className="summary-label">Địa chỉ quán:</span>
                <span className="summary-val" style={{ maxWidth: "220px", textAlign: "right" }}>
                  {submittedData.address}
                </span>
              </div>
              <div className="summary-row">
                <span className="summary-label">Trạng thái:</span>
                <span className="summary-val" style={{ color: "#d97706" }}>
                   Chờ Admin phê duyệt
                </span>
              </div>
            </div>

            <button
              className="btn-success-action"
              onClick={() => {
                setShowSuccessModal(false);
                navigate("/");
              }}
            >
              Về Trang chủ BF Foods
            </button>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
