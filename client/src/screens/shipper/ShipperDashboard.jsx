import { useState, useCallback, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import Cookies from "js-cookie";
import {
  authApis,
  ORDER_ENDPOINTS,
  SHIPPER_ENDPOINTS,
  USER_ENDPOINTS,
  SHIPPER_RATING_ENDPOINTS,
} from "../../configs/Apis";
import { useWebSocket } from "../../hooks/useWebSocket";
import { useMyUser } from "../../contexts/MyUserContext";
import OrderChatModal from "../../components/chat/OrderChatModal";
import {
  MotorcycleIcon,
  BellIcon,
  MapPinIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  WifiHighIcon,
  WifiSlashIcon,
  CurrencyDollarIcon,
  NavigationArrowIcon,
  UserIcon,
  EnvelopeSimpleIcon,
  PhoneIcon,
  IdentificationCardIcon,
  ShieldCheckIcon,
  PencilSimpleIcon,
  FloppyDiskIcon,
  XIcon,
  SignOutIcon,
  HouseIcon,
  CaretDownIcon,
  EyeIcon,
  EyeSlashIcon,
  SparkleIcon,
  ReceiptIcon,
  CalendarBlankIcon,
  LockKeyIcon,
  PackageIcon,
  CarProfileIcon,
  WarningCircleIcon,
  ChatCircleDotsIcon,
  StarIcon,
} from "@phosphor-icons/react";
import "./ShipperDashboard.css";

const TIMER_SECONDS = 30;

export default function ShipperDashboard() {
  const navigate = useNavigate();
  const { user: contextUser, dispatch } = useMyUser();

  // Navigation tab: 'dispatch' | 'profile'
  const [activeTab, setActiveTab] = useState("dispatch");
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  // Live state
  const [isOnline, setIsOnline] = useState(false);
  const [pendingRequest, setPendingRequest] = useState(null); // { orderId, message }
  const [activeOrder, setActiveOrder] = useState(null); // { id, orderId, status, fee, customerName, customerPhone }
  const [chatOrder, setChatOrder] = useState(null);
  const [ratingSummary, setRatingSummary] = useState({ averageRating: 5.0, totalRatings: 0, reviews: [] });
  const [timeLeft, setTimeLeft] = useState(TIMER_SECONDS);
  const [stats, setStats] = useState({ deliveries: 0, earned: 0, declined: 0 });
  const [activity, setActivity] = useState([]);
  const [userId, setUserId] = useState(null);
  const [loading, setLoading] = useState(false);

  // Profile data
  const [profile, setProfile] = useState(null);
  const [shipperDetails, setShipperDetails] = useState(null);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState({ type: "", text: "" });
  const [showCccd, setShowCccd] = useState(false);

  // Password Modal
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordForm, setPasswordForm] = useState({ oldPassword: "", newPassword: "", confirmPassword: "" });
  const [passwordMsg, setPasswordMsg] = useState({ type: "", text: "" });
  const [changingPassword, setChangingPassword] = useState(false);

  // Fetch Shipper Ratings & Reviews
  const loadRatings = useCallback(async (sId) => {
    if (!sId) return;
    try {
      const res = await authApis.get(SHIPPER_RATING_ENDPOINTS.GET_SHIPPER_RATINGS(sId));
      const data = res?.data || res;
      if (data) {
        setRatingSummary({
          averageRating: data.averageRating || 5.0,
          totalRatings: data.totalRatings || 0,
          reviews: Array.isArray(data.reviews) ? data.reviews : [],
        });
      }
    } catch {
      // ignore
    }
  }, []);

  // Fetch Shipper Profile & User Info
  const loadProfile = useCallback(async () => {
    try {
      // 1. Fetch user profile
      const userRes = await authApis.get(USER_ENDPOINTS.PROFILE);
      const userData = userRes?.data || userRes;
      setProfile(userData);
      setUserId(userData.id);
      loadRatings(userData.id);
      setProfileForm({
        fullName: userData.fullName || "",
        email: userData.email || "",
        phone: userData.phone || "",
        address: userData.address || "TP. Hồ Chí Minh",
      });

      // 2. Fetch shipper credentials
      try {
        const shipperRes = await authApis.get(SHIPPER_ENDPOINTS.ME);
        const sData = shipperRes?.data || shipperRes;
        if (sData) {
          setShipperDetails(sData);
        }
      } catch {
        // Fallback if shipper endpoint not populated
      }
    } catch {
      // ignore
    }
  }, [loadRatings]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  // Timer countdown when receiving order
  useEffect(() => {
    if (!pendingRequest) return;
    setTimeLeft(TIMER_SECONDS);

    const interval = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(interval);
          handleDecline(pendingRequest.orderId, true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingRequest?.orderId]);

  // WebSocket Subscription
  const topic = userId ? `/topic/shipper/${userId}` : null;

  const handleWsMessage = useCallback((_topic, body) => {
    if (body.type === "NEW_ORDER_REQUEST") {
      setPendingRequest({
        orderId: body.orderId,
        message: body.message || "Đơn hàng mới trong khu vực của bạn",
      });
      addActivity(`Nhận thông báo đơn #${body.orderId}`, "info");
    }
  }, []);

  useWebSocket(topic ? [topic] : [], handleWsMessage, !!userId && isOnline);

  // Online / Offline GPS Controls
  const handleGoOnline = async () => {
    if (!navigator.geolocation) {
      alert("Trình duyệt không hỗ trợ định vị GPS");
      return;
    }
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          await authApis.put(SHIPPER_ENDPOINTS.UPDATE_LOCATION, {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          });
          setIsOnline(true);
          addActivity("Đã bật chế độ Online — Sẵn sàng nhận đơn", "online");
        } catch (e) {
          alert("Không thể cập nhật vị trí: " + (e?.customMessage || "Lỗi server"));
        } finally {
          setLoading(false);
        }
      },
      () => {
        alert("Không thể lấy vị trí GPS. Vui lòng cấp quyền truy cập vị trí trên trình duyệt.");
        setLoading(false);
      }
    );
  };

  const handleGoOffline = async () => {
    try {
      await authApis.post(SHIPPER_ENDPOINTS.OFFLINE);
    } catch (_) {
      /* ignore */
    }
    setIsOnline(false);
    setPendingRequest(null);
    addActivity("Đã chuyển sang chế độ Offline", "offline");
  };

  // Order Handlers
  const handleAccept = async (orderId) => {
    setPendingRequest(null);
    setLoading(true);
    try {
      await authApis.post(ORDER_ENDPOINTS.SHIPPER_ACCEPT(orderId));

      // Lấy thông tin khách hàng từ đơn hàng để phục vụ chat
      let customerName = "Khách hàng";
      let customerPhone = "";
      try {
        const orderRes = await authApis.get(`${ORDER_ENDPOINTS.ORDER}?id=${orderId}`);
        const pageData = orderRes?.data || orderRes;
        const orderList = pageData?.content || (Array.isArray(pageData) ? pageData : []);
        const targetOrder = orderList.find((o) => o.id === orderId) || orderList[0];
        if (targetOrder) {
          customerName = targetOrder.customerName || customerName;
          customerPhone = targetOrder.customerPhone || customerPhone;
        }
      } catch (_) {
        /* ignore */
      }

      setStats((s) => ({
        ...s,
        deliveries: s.deliveries + 1,
        earned: s.earned + 25000,
      }));
      setActiveOrder({
        id: orderId,
        orderId,
        customerName,
        customerPhone,
        status: "Đang đến quán lấy món",
        fee: 25000,
      });
      addActivity(`Đã nhận giao đơn #${orderId}`, "accept");
    } catch (e) {
      addActivity(`Lỗi khi nhận đơn #${orderId}`, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleDecline = async (orderId, timeout = false) => {
    setPendingRequest(null);
    try {
      await authApis.post(ORDER_ENDPOINTS.SHIPPER_DECLINE(orderId));
      setStats((s) => ({ ...s, declined: s.declined + 1 }));
      addActivity(
        timeout
          ? `Đơn #${orderId} tự động từ chối (hết 30s)`
          : `Đã từ chối đơn #${orderId}`,
        "decline"
      );
    } catch (_) {
      /* ignore */
    }
  };

  // Profile Save
  const handleSaveProfile = async () => {
    setProfileMsg({ type: "", text: "" });
    setSavingProfile(true);
    try {
      if (profile?.id) {
        await authApis.put(USER_ENDPOINTS.UPDATE(profile.id), {
          fullName: profileForm.fullName,
          email: profileForm.email,
          phone: profileForm.phone,
        });

        const updatedProfile = { ...profile, ...profileForm };
        setProfile(updatedProfile);

        if (contextUser) {
          const updatedUser = { ...contextUser, ...profileForm };
          Cookies.set("user", JSON.stringify(updatedUser), { path: "/" });
          dispatch({ type: "LOGIN", payload: updatedUser });
        }

        setProfileMsg({ type: "success", text: "Cập nhật thông tin cá nhân thành công!" });
        setIsEditingProfile(false);
      }
    } catch (err) {
      setProfileMsg({
        type: "danger",
        text: err?.response?.data?.message || "Cập nhật thất bại. Vui lòng thử lại!",
      });
    } finally {
      setSavingProfile(false);
    }
  };

  // Change Password
  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordMsg({ type: "", text: "" });

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordMsg({ type: "danger", text: "Mật khẩu mới xác nhận không trùng khớp!" });
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      setPasswordMsg({ type: "danger", text: "Mật khẩu mới phải có ít nhất 6 ký tự!" });
      return;
    }

    setChangingPassword(true);
    try {
      await authApis.patch("/users/change-password", null, {
        params: {
          oldPassword: passwordForm.oldPassword,
          newPassword: passwordForm.newPassword,
        },
      });
      setPasswordMsg({ type: "success", text: "Đổi mật khẩu thành công!" });
      setPasswordForm({ oldPassword: "", newPassword: "", confirmPassword: "" });
      setTimeout(() => setShowPasswordModal(false), 1200);
    } catch (err) {
      setPasswordMsg({
        type: "danger",
        text: err?.response?.data?.message || "Mật khẩu cũ không chính xác!",
      });
    } finally {
      setChangingPassword(false);
    }
  };

  // Logout
  const handleLogout = () => {
    Cookies.remove("accessToken", { path: "/" });
    Cookies.remove("refreshToken", { path: "/" });
    Cookies.remove("user", { path: "/" });
    dispatch({ type: "LOGOUT" });
    navigate("/login", { replace: true });
  };

  const addActivity = (text, type) => {
    setActivity((prev) => [
      {
        text,
        type,
        time: new Date().toLocaleTimeString("vi-VN", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }),
      },
      ...prev.slice(0, 9),
    ]);
  };

  const timerPercent = ((timeLeft / TIMER_SECONDS) * 100).toFixed(0);

  const dotColor = {
    online: "#16a34a",
    offline: "#94a3b8",
    accept: "#2563eb",
    decline: "#dc2626",
    error: "#ea580c",
    info: "#7c3aed",
  };

  const getInitials = (name) => {
    if (!name) return "S";
    return name
      .trim()
      .split(" ")
      .map((w) => w[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  };

  const displayName = profile?.fullName || contextUser?.fullName || "Tài xế BUFU";
  const displayUsername = profile?.username || contextUser?.username || "shipper";
  const displayPlate = shipperDetails?.plateNumber || "59-X1 888.88";
  const displayCccd = shipperDetails?.cccd || "079201008899";

  return (
    <div className="shipper-dashboard">
      {/* ─── Header ────────────────────────────────────────────────────────── */}
      <header className="shipper-header">
        <div className="shipper-header-inner">
          {/* Left: Brand */}
          <div className="brand-group">
            <div className="brand-logo-badge">
              <MotorcycleIcon size={24} color="#fff" weight="fill" />
            </div>
            <div>
              <div className="brand-title">
                BUFU SHIPPER <span className="tag">DRIVER HUB</span>
              </div>
              <div className="brand-sub">Trung tâm điều phối & quản lý giao nhận</div>
            </div>
          </div>

          {/* Center: Navigation Tabs */}
          <div className="nav-tabs-pill">
            <button
              className={`tab-btn ${activeTab === "dispatch" ? "active" : ""}`}
              onClick={() => setActiveTab("dispatch")}
            >
              <MotorcycleIcon size={18} weight={activeTab === "dispatch" ? "fill" : "regular"} />
              Nhận đơn & Điều hành
            </button>
            <button
              className={`tab-btn ${activeTab === "profile" ? "active" : ""}`}
              onClick={() => {
                setActiveTab("profile");
                setProfileMsg({ type: "", text: "" });
              }}
            >
              <UserIcon size={18} weight={activeTab === "profile" ? "fill" : "regular"} />
              Thông tin cá nhân
            </button>
          </div>

          {/* Right: Actions & Profile Pill */}
          <div className="header-actions">
            <span className={`status-badge ${isOnline ? "online" : "offline"}`}>
              {isOnline ? <span className="pulse-dot" /> : <WifiSlashIcon size={14} />}
              {isOnline ? "Đang Online" : "Ngoại tuyến"}
            </span>

            {isOnline ? (
              <button className="toggle-status-btn btn-go-offline" onClick={handleGoOffline}>
                <WifiSlashIcon size={16} weight="bold" />
                Tắt nhận đơn
              </button>
            ) : (
              <button
                className="toggle-status-btn btn-go-online"
                onClick={handleGoOnline}
                disabled={loading}
              >
                <WifiHighIcon size={16} weight="bold" />
                {loading ? "Đang kết nối GPS..." : "Bắt đầu nhận đơn"}
              </button>
            )}

            {/* User Dropdown */}
            <div className="profile-menu-container">
              <button
                className="profile-pill-btn"
                onClick={() => setShowUserDropdown((prev) => !prev)}
              >
                <div className="user-avatar-circle">{getInitials(displayName)}</div>
                <span className="user-pill-name">{displayName}</span>
                <CaretDownIcon size={12} weight="bold" />
              </button>

              {showUserDropdown && (
                <div className="dropdown-card" onClick={() => setShowUserDropdown(false)}>
                  <div style={{ padding: "8px 12px 10px", borderBottom: "1px solid var(--sp-border)" }}>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{displayName}</div>
                    <div style={{ fontSize: 12, color: "var(--sp-text-secondary)" }}>@{displayUsername}</div>
                  </div>
                  <div style={{ padding: "6px 0" }}>
                    <button
                      className="dropdown-item-btn"
                      onClick={() => {
                        setActiveTab("profile");
                        setShowUserDropdown(false);
                      }}
                    >
                      <UserIcon size={16} />
                      Hồ sơ cá nhân
                    </button>
                    <button
                      className="dropdown-item-btn"
                      onClick={() => {
                        setShowPasswordModal(true);
                        setShowUserDropdown(false);
                      }}
                    >
                      <LockKeyIcon size={16} />
                      Đổi mật khẩu
                    </button>
                    <Link to="/" className="dropdown-item-btn">
                      <HouseIcon size={16} />
                      Về trang chủ
                    </Link>
                    <div style={{ height: 1, background: "var(--sp-border)", margin: "6px 0" }} />
                    <button className="dropdown-item-btn logout-danger" onClick={handleLogout}>
                      <SignOutIcon size={16} />
                      Đăng xuất
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* ─── Main Body ──────────────────────────────────────────────────────── */}
      <main className="shipper-main">
        {/* TAB 1: DISPATCH / NHẬN ĐƠN & ĐIỀU HÀNH */}
        {activeTab === "dispatch" && (
          <>
            {/* Stats KPIs */}
            <div className="stat-grid">
              <div className="stat-card">
                <div className="stat-card-header">
                  <span className="stat-card-title">
                    <CheckCircleIcon size={16} /> Đơn đã hoàn thành
                  </span>
                  <div className="stat-card-icon" style={{ background: "var(--sp-brand-soft)", color: "var(--sp-brand-dark)" }}>
                    <PackageIcon size={18} weight="fill" />
                  </div>
                </div>
                <div className="stat-val green mono-num">{stats.deliveries}</div>
                <div className="stat-desc">Hôm nay ({stats.deliveries} chuyến)</div>
              </div>

              <div className="stat-card">
                <div className="stat-card-header">
                  <span className="stat-card-title">
                    <CurrencyDollarIcon size={16} /> Thu nhập ước tính
                  </span>
                  <div className="stat-card-icon" style={{ background: "var(--sp-blue-soft)", color: "var(--sp-blue)" }}>
                    <ReceiptIcon size={18} weight="fill" />
                  </div>
                </div>
                <div className="stat-val blue mono-num">{stats.earned.toLocaleString("vi-VN")}₫</div>
                <div className="stat-desc">Đơn giá 25.000₫ / đơn tiêu chuẩn</div>
              </div>

              <div className="stat-card">
                <div className="stat-card-header">
                  <span className="stat-card-title">
                    <XCircleIcon size={16} /> Đơn từ chối / Bỏ qua
                  </span>
                  <div className="stat-card-icon" style={{ background: "var(--sp-rose-soft)", color: "var(--sp-rose)" }}>
                    <XCircleIcon size={18} weight="fill" />
                  </div>
                </div>
                <div className="stat-val rose mono-num">{stats.declined}</div>
                <div className="stat-desc">Tỷ lệ nhận đơn: {stats.deliveries + stats.declined === 0 ? "100%" : `${Math.round((stats.deliveries / (stats.deliveries + stats.declined)) * 100)}%`}</div>
              </div>

              <div className="stat-card">
                <div className="stat-card-header">
                  <span className="stat-card-title">
                    <SparkleIcon size={16} /> Đánh giá tài xế
                  </span>
                  <div className="stat-card-icon" style={{ background: "var(--sp-amber-soft)", color: "var(--sp-amber)" }}>
                    <SparkleIcon size={18} weight="fill" />
                  </div>
                </div>
                <div className="stat-val amber mono-num">{ratingSummary.averageRating} ⭐</div>
                <div className="stat-desc">
                  {ratingSummary.totalRatings > 0
                    ? `${ratingSummary.totalRatings} lượt đánh giá từ khách`
                    : "Tài xế tiêu chuẩn xuất sắc"}
                </div>
              </div>
            </div>

            {/* Active Delivery Card (if accepted an order) */}
            {activeOrder && (
              <div className="active-delivery-card">
                <div className="active-delivery-header">
                  <div className="delivery-order-id">
                    <MotorcycleIcon size={24} color="var(--sp-brand-dark)" weight="fill" />
                    Đơn đang giao #{activeOrder.orderId}
                  </div>
                  <span className="delivery-status-pill">{activeOrder.status}</span>
                </div>

                <div className="delivery-route-box">
                  <div className="route-point">
                    <div className="route-icon-box" style={{ background: "var(--sp-blue-soft)", color: "var(--sp-blue)" }}>
                      <MapPinIcon size={18} weight="fill" />
                    </div>
                    <div>
                      <div className="route-info-title">Điểm lấy hàng (Nhà hàng)</div>
                      <div className="route-info-name">Quán ăn đối tác BUFU</div>
                      <div className="route-info-addr">Đang kiểm tra tọa độ GPS nhà hàng...</div>
                    </div>
                  </div>

                  <div className="route-point">
                    <div className="route-icon-box" style={{ background: "var(--sp-brand-soft)", color: "var(--sp-brand-dark)" }}>
                      <NavigationArrowIcon size={18} weight="fill" />
                    </div>
                    <div>
                      <div className="route-info-title">Điểm giao hàng (Khách hàng)</div>
                      <div className="route-info-name">{activeOrder.customerName || "Khách hàng BUFU"}</div>
                      <div className="route-info-addr">Giao tận nơi theo đơn đặt hàng</div>
                    </div>
                  </div>
                </div>

                <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, flexWrap: "wrap" }}>
                  <button
                    type="button"
                    className="btn-ghost-edit"
                    style={{
                      background: "var(--sp-brand-soft)",
                      color: "var(--sp-brand-dark)",
                      border: "none",
                      padding: "10px 18px",
                      borderRadius: 12,
                      fontWeight: 700,
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      cursor: "pointer",
                    }}
                    onClick={() =>
                      setChatOrder({
                        id: activeOrder.orderId,
                        orderId: activeOrder.orderId,
                        customerName: activeOrder.customerName || "Khách hàng",
                        customerPhone: activeOrder.customerPhone,
                        status: activeOrder.status,
                      })
                    }
                  >
                    <ChatCircleDotsIcon size={18} weight="fill" />
                    Nhắn tin với khách hàng
                  </button>

                  <button
                    className="btn-save-profile"
                    style={{ maxWidth: 220 }}
                    onClick={() => {
                      const completedId = activeOrder.orderId;
                      setActiveOrder(null);
                      addActivity(`Đã hoàn tất giao đơn #${completedId}`, "accept");
                      if (userId) loadRatings(userId);
                    }}
                  >
                    <CheckCircleIcon size={18} weight="bold" />
                    Xác nhận đã giao xong
                  </button>
                </div>
              </div>
            )}

            {/* Customer Reviews & Feedback Panel */}
            <div className="panel-card mb-4">
              <div className="panel-card-title" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <SparkleIcon size={20} color="var(--sp-amber)" weight="fill" />
                  <span>Đánh giá & Phản hồi từ khách hàng ({ratingSummary.totalRatings})</span>
                </div>
                <div style={{ fontWeight: 800, color: "var(--sp-amber)", fontSize: 16 }}>
                  {ratingSummary.averageRating} ⭐ / 5.0
                </div>
              </div>

              {ratingSummary.reviews.length === 0 ? (
                <div style={{ color: "var(--sp-text-muted)", fontSize: 14, textAlign: "center", padding: "28px 0" }}>
                  Chưa có đánh giá nào từ khách hàng...
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 12 }}>
                  {ratingSummary.reviews.slice(0, 5).map((rev) => (
                    <div
                      key={rev.id}
                      style={{
                        background: "var(--sp-bg-subtle)",
                        border: "1px solid var(--sp-border)",
                        borderRadius: 14,
                        padding: "14px 16px",
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <span style={{ fontWeight: 700, fontSize: 14 }}>{rev.customerName || "Khách hàng"}</span>
                          <span style={{ fontSize: 12, color: "var(--sp-text-muted)" }}>· Đơn #{rev.orderId}</span>
                        </div>
                        <div style={{ color: "var(--sp-amber)", fontWeight: 700, fontSize: 14 }}>
                          {"★".repeat(rev.rating)}{"☆".repeat(5 - rev.rating)} ({rev.rating} sao)
                        </div>
                      </div>
                      {rev.comment && (
                        <div style={{ fontSize: 13.5, color: "var(--sp-text-secondary)", lineHeight: 1.4 }}>
                          "{rev.comment}"
                        </div>
                      )}
                      <div style={{ fontSize: 11.5, color: "var(--sp-text-muted)", marginTop: 6 }}>
                        {rev.createdAt}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Online / Offline Status Visual Panel */}
            {!isOnline && (
              <div className="status-panel panel-offline">
                <div className="status-panel-info">
                  <div className="status-icon-circle">
                    <WifiSlashIcon size={24} />
                  </div>
                  <div>
                    <div className="status-title">Bạn đang ở chế độ Ngoại tuyến (Offline)</div>
                    <div className="status-sub">
                      Bật trạng thái Online để nhận tín hiệu điều phối đơn hàng trong bán kính 2km từ hệ thống BUFU.
                    </div>
                  </div>
                </div>
                <button
                  className="toggle-status-btn btn-go-online"
                  onClick={handleGoOnline}
                  disabled={loading}
                >
                  <WifiHighIcon size={18} weight="bold" />
                  {loading ? "Đang kết nối GPS..." : "Bắt đầu nhận đơn"}
                </button>
              </div>
            )}

            {isOnline && !activeOrder && (
              <div className="status-panel panel-online">
                <div className="status-panel-info">
                  <div className="status-icon-circle">
                    <WifiHighIcon size={24} />
                  </div>
                  <div>
                    <div className="status-title" style={{ color: "var(--sp-brand-dark)" }}>
                      Đang trực tuyến — Hệ thống tự động quét đơn hàng
                    </div>
                    <div className="status-sub">
                      Tọa độ GPS đang phát tín hiệu định kỳ. Khi có đơn mới trong khu vực, thông báo nhận đơn sẽ xuất hiện ngay lập tức.
                    </div>
                  </div>
                </div>
                <span className="hero-tag verified">
                  <span className="pulse-dot" /> Radar GPS hoạt động
                </span>
              </div>
            )}

            {/* Activity Timeline */}
            <div className="panel-card">
              <div className="panel-card-title">
                <ClockIcon size={20} color="var(--sp-text-secondary)" />
                Nhật ký hoạt động gần đây
              </div>
              {activity.length === 0 ? (
                <div style={{ color: "var(--sp-text-muted)", fontSize: 14, textAlign: "center", padding: "28px 0" }}>
                  Chưa có hoạt động nào được ghi nhận trong phiên làm việc này...
                </div>
              ) : (
                <div className="activity-list">
                  {activity.map((item, i) => (
                    <div key={i} className="activity-row">
                      <span
                        className="activity-dot-circle"
                        style={{ background: dotColor[item.type] || "#94a3b8" }}
                      />
                      <span className="activity-text">{item.text}</span>
                      <span className="activity-time mono-num">{item.time}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {/* TAB 2: PERSONAL PROFILE / THÔNG TIN CÁ NHÂN */}
        {activeTab === "profile" && (
          <>
            {/* Hero Shipper Profile Header */}
            <div className="profile-hero-card">
              <div className="profile-hero-content">
                <div className="profile-identity-group">
                  <div className="hero-avatar-box">
                    {getInitials(displayName)}
                  </div>
                  <div>
                    <div className="hero-name">{displayName}</div>
                    <div className="hero-username">@{displayUsername}</div>
                    <div className="hero-tags-row">
                      <span className="hero-tag verified">
                        <ShieldCheckIcon size={14} weight="fill" />
                        Đối tác chính thức
                      </span>
                      <span className="hero-tag vehicle">
                        <CarProfileIcon size={14} weight="fill" />
                        Xe máy · {displayPlate}
                      </span>
                      <span className="hero-tag role">
                        Tài xế giao hàng (SHIPPER)
                      </span>
                    </div>
                  </div>
                </div>

                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  {!isEditingProfile ? (
                    <button
                      className="btn-ghost-edit"
                      onClick={() => {
                        setIsEditingProfile(true);
                        setProfileMsg({ type: "", text: "" });
                      }}
                    >
                      <PencilSimpleIcon size={16} weight="bold" />
                      Chỉnh sửa thông tin
                    </button>
                  ) : (
                    <button
                      className="btn-ghost-edit"
                      style={{ color: "var(--sp-rose)" }}
                      onClick={() => {
                        setIsEditingProfile(false);
                        setProfileMsg({ type: "", text: "" });
                      }}
                    >
                      <XIcon size={16} weight="bold" />
                      Hủy chỉnh sửa
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Alert Feedback Messages */}
            {profileMsg.text && (
              <div className={`alert-box ${profileMsg.type}`}>
                {profileMsg.type === "success" ? (
                  <CheckCircleIcon size={18} weight="fill" />
                ) : (
                  <WarningCircleIcon size={18} weight="fill" />
                )}
                {profileMsg.text}
              </div>
            )}

            {/* Bento Grid: Personal Details & Vehicle Credentials */}
            <div className="profile-bento-grid">
              {/* Column 1: Personal Contact Info */}
              <div className="bento-card">
                <div className="bento-card-header">
                  <div className="bento-card-title">
                    <UserIcon size={20} color="var(--sp-brand)" />
                    Thông tin liên hệ & Hồ sơ
                  </div>
                </div>

                <div className="info-field-row">
                  <span className="field-label">
                    <UserIcon size={14} /> Họ và tên tài xế
                  </span>
                  {isEditingProfile ? (
                    <input
                      className="field-input"
                      value={profileForm.fullName}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, fullName: e.target.value })
                      }
                      placeholder="Nhập họ và tên đầy đủ"
                    />
                  ) : (
                    <div className="field-value">{displayName}</div>
                  )}
                </div>

                <div className="info-field-row">
                  <span className="field-label">
                    <PhoneIcon size={14} /> Số điện thoại liên hệ
                  </span>
                  {isEditingProfile ? (
                    <input
                      className="field-input mono-num"
                      value={profileForm.phone}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, phone: e.target.value })
                      }
                      placeholder="0912345678"
                    />
                  ) : (
                    <div className="field-value mono-num">
                      {profile?.phone || "Chưa cập nhật"}
                    </div>
                  )}
                </div>

                <div className="info-field-row">
                  <span className="field-label">
                    <EnvelopeSimpleIcon size={14} /> Email tài khoản
                  </span>
                  {isEditingProfile ? (
                    <input
                      className="field-input"
                      type="email"
                      value={profileForm.email}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, email: e.target.value })
                      }
                      placeholder="shipper@example.com"
                    />
                  ) : (
                    <div className="field-value">{profile?.email || "Chưa cập nhật"}</div>
                  )}
                </div>

                <div className="info-field-row">
                  <span className="field-label">
                    <MapPinIcon size={14} /> Khu vực giao hàng chính
                  </span>
                  <div className="field-value">{profileForm.address || "TP. Hồ Chí Minh"}</div>
                </div>

                {isEditingProfile && (
                  <div className="edit-actions-bar">
                    <button
                      className="btn-cancel-profile"
                      onClick={() => setIsEditingProfile(false)}
                      disabled={savingProfile}
                    >
                      <XIcon size={16} weight="bold" /> Hủy
                    </button>
                    <button
                      className="btn-save-profile"
                      onClick={handleSaveProfile}
                      disabled={savingProfile}
                    >
                      <FloppyDiskIcon size={16} weight="bold" />
                      {savingProfile ? "Đang lưu thay đổi..." : "Lưu thông tin"}
                    </button>
                  </div>
                )}
              </div>

              {/* Column 2: Vehicle & Identity Credentials */}
              <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                <div className="bento-card">
                  <div className="bento-card-header">
                    <div className="bento-card-title">
                      <IdentificationCardIcon size={20} color="var(--sp-brand)" />
                      Hồ sơ phương tiện & Giấy tờ
                    </div>
                  </div>

                  <div className="info-field-row">
                    <span className="field-label">
                      <CarProfileIcon size={14} /> Biển số xe đăng ký
                    </span>
                    <div>
                      <div className="plate-card-box">
                        <span className="plate-city">VIỆT NAM</span>
                        <span className="plate-num">{displayPlate}</span>
                      </div>
                    </div>
                  </div>

                  <div className="info-field-row">
                    <span className="field-label">
                      <IdentificationCardIcon size={14} /> Căn cước công dân (CCCD)
                    </span>
                    <div className="cccd-box">
                      <span className="cccd-masked">
                        {showCccd
                          ? displayCccd
                          : `${displayCccd.slice(0, 3)}••••••${displayCccd.slice(-3)}`}
                      </span>
                      <button
                        className="btn-unmask"
                        onClick={() => setShowCccd((prev) => !prev)}
                        title={showCccd ? "Ẩn số CCCD" : "Xem đầy đủ"}
                      >
                        {showCccd ? <EyeSlashIcon size={18} /> : <EyeIcon size={18} />}
                      </button>
                    </div>
                  </div>

                  <div className="info-field-row">
                    <span className="field-label">
                      <CalendarBlankIcon size={14} /> Ngày tham gia hệ thống
                    </span>
                    <div className="field-value mono-num">
                      {profile?.createdAt || "01/01/2026"}
                    </div>
                  </div>
                </div>

                {/* Account Security Quick Card */}
                <div className="bento-card">
                  <div className="bento-card-header">
                    <div className="bento-card-title">
                      <LockKeyIcon size={20} color="var(--sp-amber)" />
                      Bảo mật & Tài khoản
                    </div>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    <button
                      className="btn-ghost-edit"
                      style={{ width: "100%", justifyContent: "center", padding: 12 }}
                      onClick={() => setShowPasswordModal(true)}
                    >
                      <LockKeyIcon size={16} weight="bold" />
                      Đổi mật khẩu tài khoản
                    </button>
                    <button
                      className="btn-decline"
                      style={{ margin: 0, width: "100%" }}
                      onClick={handleLogout}
                    >
                      <SignOutIcon size={16} weight="bold" />
                      Đăng xuất tài khoản
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </main>

      {/* ─── Order Request Popup Overlay ───────────────────────────────────── */}
      {pendingRequest && (
        <div className="request-overlay">
          <div className="request-card">
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 20 }}>
              <div className="request-badge-icon">
                <BellIcon size={26} color="var(--sp-blue)" weight="fill" />
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: 19, color: "var(--sp-text-primary)" }}>
                  Đơn hàng mới!
                </div>
                <div style={{ fontSize: 13, color: "var(--sp-text-secondary)" }}>
                  Mã đơn #{pendingRequest.orderId} · Thu nhập: 25.000₫
                </div>
              </div>
            </div>

            <div
              style={{
                background: "var(--sp-bg-subtle)",
                borderRadius: 14,
                padding: "16px",
                marginBottom: 20,
                fontSize: 14,
                color: "var(--sp-text-secondary)",
                display: "flex",
                alignItems: "flex-start",
                gap: 12,
                border: "1px solid var(--sp-border)",
              }}
            >
              <MapPinIcon size={20} color="var(--sp-blue)" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <div style={{ fontWeight: 700, color: "var(--sp-text-primary)", marginBottom: 2 }}>
                  {pendingRequest.message}
                </div>
                <div style={{ fontSize: 12.5, color: "var(--sp-text-muted)" }}>
                  Khoảng cách: ~1.2 km · Thời gian lấy hàng dự kiến: 5 phút
                </div>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
              <span style={{ fontSize: 13, color: "var(--sp-text-secondary)", fontWeight: 500 }}>Thời gian phản hồi</span>
              <span
                className="mono-num"
                style={{
                  fontSize: 18,
                  fontWeight: 800,
                  color: timeLeft <= 10 ? "var(--sp-rose)" : "var(--sp-amber)",
                }}
              >
                {timeLeft}s
              </span>
            </div>

            <div className="timer-bar">
              <div className="timer-fill" style={{ width: `${timerPercent}%` }} />
            </div>

            <div style={{ marginTop: 24 }}>
              <button
                className="btn-accept"
                onClick={() => handleAccept(pendingRequest.orderId)}
                disabled={loading}
              >
                <CheckCircleIcon size={20} weight="fill" />
                {loading ? "Đang nhận đơn..." : "Chấp nhận đơn hàng"}
              </button>
              <button
                className="btn-decline"
                onClick={() => handleDecline(pendingRequest.orderId)}
              >
                <XCircleIcon size={20} weight="fill" />
                Từ chối đơn
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── Change Password Modal ────────────────────────────────────────── */}
      {showPasswordModal && (
        <div className="modal-overlay" onClick={() => setShowPasswordModal(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
              <div style={{ fontWeight: 800, fontSize: 18, display: "flex", alignItems: "center", gap: 8 }}>
                <LockKeyIcon size={22} color="var(--sp-amber)" weight="fill" />
                Đổi mật khẩu tài xế
              </div>
              <button
                className="btn-unmask"
                onClick={() => setShowPasswordModal(false)}
              >
                <XIcon size={20} />
              </button>
            </div>

            {passwordMsg.text && (
              <div className={`alert-box ${passwordMsg.type}`}>
                {passwordMsg.text}
              </div>
            )}

            <form onSubmit={handleChangePassword}>
              <div className="info-field-row">
                <span className="field-label">Mật khẩu hiện tại</span>
                <input
                  className="field-input"
                  type="password"
                  required
                  value={passwordForm.oldPassword}
                  onChange={(e) =>
                    setPasswordForm({ ...passwordForm, oldPassword: e.target.value })
                  }
                  placeholder="Nhập mật khẩu hiện tại"
                />
              </div>

              <div className="info-field-row">
                <span className="field-label">Mật khẩu mới</span>
                <input
                  className="field-input"
                  type="password"
                  required
                  value={passwordForm.newPassword}
                  onChange={(e) =>
                    setPasswordForm({ ...passwordForm, newPassword: e.target.value })
                  }
                  placeholder="Tối thiểu 6 ký tự"
                />
              </div>

              <div className="info-field-row">
                <span className="field-label">Xác nhận mật khẩu mới</span>
                <input
                  className="field-input"
                  type="password"
                  required
                  value={passwordForm.confirmPassword}
                  onChange={(e) =>
                    setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })
                  }
                  placeholder="Nhập lại mật khẩu mới"
                />
              </div>

              <div className="edit-actions-bar" style={{ marginTop: 24 }}>
                <button
                  type="button"
                  className="btn-cancel-profile"
                  onClick={() => setShowPasswordModal(false)}
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="btn-save-profile"
                  disabled={changingPassword}
                >
                  {changingPassword ? "Đang xử lý..." : "Cập nhật mật khẩu"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Chat with Customer Modal */}
      {chatOrder && (
        <OrderChatModal
          show={!!chatOrder}
          onHide={() => setChatOrder(null)}
          order={chatOrder}
          currentUser={profile || contextUser}
          userRole="SHIPPER"
        />
      )}
    </div>
  );
}
