import { useState, useCallback, useEffect, useRef } from "react";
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
import OrderDeliveryMap from "../../components/customer/OrderDeliveryMap";
import { UserAvatar } from "../../components/UserMenu";
import {
  MotorcycleIcon,
  BellIcon,
  MapPinIcon,
  ClockIcon,
  CheckCircleIcon,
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
  CoinsIcon,
  CreditCardIcon,
  CameraIcon,
} from "@phosphor-icons/react";
import "./style/ShipperDashboard.css";

const TIMER_SECONDS = 30;
const FIXED_SHIPPER_LOCATION = Object.freeze({
  latitude: 10.114214,
  longitude: 106.698590,
});

export default function ShipperDashboard() {
  const navigate = useNavigate();
  const { user: contextUser, dispatch } = useMyUser();

  const [activeTab, setActiveTab] = useState("dispatch");
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  const [isOnline, setIsOnline] = useState(false);
  const [pendingRequest, setPendingRequest] = useState(null);
  const [activeOrder, setActiveOrder] = useState(null);
  const [codCollected, setCodCollected] = useState(false);
  const [chatOrder, setChatOrder] = useState(null);
  const [hasUnreadChat, setHasUnreadChat] = useState(false);

  useEffect(() => {
    setCodCollected(false);
    setHasUnreadChat(false);
  }, [activeOrder?.orderId]);
  const [ratingSummary, setRatingSummary] = useState({
    averageRating: 0,
    totalRatings: 0,
    reviews: [],
  });
  const [timeLeft, setTimeLeft] = useState(TIMER_SECONDS);
  const [stats, setStats] = useState({ deliveries: 0, earned: 0, declined: 0 });
  const [activity, setActivity] = useState([]);
  const [userId, setUserId] = useState(null);
  const [loading, setLoading] = useState(false);
  const notificationSoundRef = useRef(null);
  const avatarInputRef = useRef(null);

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
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [profileMsg, setProfileMsg] = useState({ type: "", text: "" });
  const [showCccd, setShowCccd] = useState(false);

  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [passwordMsg, setPasswordMsg] = useState({ type: "", text: "" });
  const [changingPassword, setChangingPassword] = useState(false);

  const getDeliveryStatusLabel = (status) => {
    switch (status) {
      case "CONFIRMED":
        return "Đã nhận đơn - Đang đến quán";
      case "PREPARING":
        return "Quán đang chuẩn bị món";
      case "PICKED_UP":
        return "Đã lấy món - Chuẩn bị giao";
      case "DELIVERING":
        return "Đang giao hàng đến khách";
      case "COMPLETED":
        return "Đã giao thành công";
      default:
        return status || "Đang thực hiện";
    }
  };

  const loadActiveOrder = useCallback(async (sId) => {
    if (!sId) return;
    try {
      const res = await authApis.get(ORDER_ENDPOINTS.ORDER, {
        params: {
          shipperId: sId,
          notCompleted: "true",
          size: 1,
          sortBy: "id",
          sortDir: "desc",
        },
      });
      const pageData = res?.data || res;
      const orders =
        pageData?.content || (Array.isArray(pageData) ? pageData : []);
      if (orders && orders.length > 0) {
        const ord = orders[0];
        setActiveOrder({
          id: ord.id,
          orderId: ord.id,
          restaurantId: ord.restaurantId,
          restaurantName: ord.restaurantName || "Chưa cập nhật tên quán",
          restaurantAddress: ord.restaurantAddress || "Chưa cập nhật địa chỉ quán",
          restaurantLatitude: ord.restaurantLatitude,
          restaurantLongitude: ord.restaurantLongitude,
          customerName: ord.customerName || "Khách hàng",
          customerPhone: ord.customerPhone || "",
          customerAddress: ord.deliveryAddress || ord.customerAddress || "Chưa cập nhật địa chỉ giao hàng",
          deliveryAddress: ord.deliveryAddress || ord.customerAddress,
          deliveryLatitude: ord.deliveryLatitude,
          deliveryLongitude: ord.deliveryLongitude,
          shipperId: ord.shipperId,
          shipperName: ord.shipperName,
          shipperLatitude: ord.shipperLatitude,
          shipperLongitude: ord.shipperLongitude,
          shipperLocationUpdatedAt: ord.shipperLocationUpdatedAt,
          status: ord.status,
          fee: Number(ord.deliveryFee ?? 0),
          deliveryFee: Number(ord.deliveryFee ?? 0),
          orderFee: ord.orderFee || 0,
          paymentMethod: ord.paymentMethod || "",
          invoiceId: ord.invoiceId,
          orderDetails: ord.orderDetails || [],
        });
      } else {
        setActiveOrder(null);
      }
    } catch (err) {
      console.error("Lỗi khi tải đơn hàng đang giao:", err);
    }
  }, []);

  const loadRatings = useCallback(async (sId) => {
    if (!sId) return;
    try {
      const res = await authApis.get(
        SHIPPER_RATING_ENDPOINTS.GET_SHIPPER_RATINGS(sId),
      );
      const data = res?.data || res;
      if (data) {
        const totalRatings = Number(data.totalRatings || 0);
        setRatingSummary({
          averageRating:
            totalRatings > 0 ? Number(data.averageRating ?? 0) : 0,
          totalRatings,
          reviews: Array.isArray(data.reviews) ? data.reviews : [],
        });
      }
    } catch {}
  }, []);

  const loadIncome = useCallback(async () => {
    try {
      const res = await authApis.get(SHIPPER_ENDPOINTS.INCOME);
      const data = res?.data || res;
      setStats((current) => ({
        ...current,
        deliveries: Number(data?.completedDeliveries || 0),
        earned: Number(data?.totalIncome || 0),
      }));
    } catch (err) {
      console.error("Lỗi khi tải thu nhập shipper:", err);
    }
  }, []);

  const loadProfile = useCallback(async () => {
    try {
      const shipperRes = await authApis.get(SHIPPER_ENDPOINTS.ME);
      const shipperData = shipperRes?.data || shipperRes;
      const userData = shipperData?.user;

      if (!userData?.id) {
        throw new Error("Không tìm thấy thông tin tài xế hiện tại");
      }

      setProfile(userData);
      setShipperDetails(shipperData);
      setUserId(userData.id);
      setProfileForm({
        fullName: userData.fullName || "",
        email: userData.email || "",
        phone: userData.phone || "",
        address: userData.address || "",
      });

      const shipperAverageRating = Number(shipperData.averageRating);
      if (Number.isFinite(shipperAverageRating)) {
        setRatingSummary((current) => ({
          ...current,
          averageRating: shipperAverageRating,
        }));
      }
      setIsOnline(shipperData.status === "ONLINE");

      await Promise.all([
        loadRatings(userData.id),
        loadActiveOrder(userData.id),
        loadIncome(),
      ]);
    } catch (error) {
      console.error("Lỗi khi tải hồ sơ tài xế:", error);
      setProfileMsg({
        type: "error",
        text: "Không thể tải thông tin tài xế. Vui lòng thử lại.",
      });
    }
  }, [loadRatings, loadActiveOrder, loadIncome]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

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
  }, [pendingRequest?.orderId]);

  const stopNotificationSound = useCallback(() => {
    const sound = notificationSoundRef.current;
    notificationSoundRef.current = null;
    if (!sound) return;

    sound.oscillator.onended = null;
    try {
      sound.oscillator.stop();
    } catch {
      // The oscillator may already have stopped naturally.
    }
    sound.oscillator.disconnect();
    sound.gain.disconnect();
    if (sound.context.state !== "closed") {
      void sound.context.close().catch(() => {});
    }
  }, []);

  const playNotificationSound = useCallback(() => {
    stopNotificationSound();
    let ctx;
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;

      ctx = new AudioContextClass();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const stopAt = ctx.currentTime + 0.45;

      osc.type = "sine";
      osc.frequency.setValueAtTime(587.33, ctx.currentTime);
      osc.frequency.setValueAtTime(880, ctx.currentTime + 0.12);
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, stopAt);
      osc.connect(gain);
      gain.connect(ctx.destination);

      notificationSoundRef.current = { context: ctx, oscillator: osc, gain };
      osc.onended = () => {
        if (notificationSoundRef.current?.oscillator === osc) {
          notificationSoundRef.current = null;
        }
        osc.disconnect();
        gain.disconnect();
        if (ctx.state !== "closed") {
          void ctx.close().catch(() => {});
        }
      };
      osc.start();
      osc.stop(stopAt);
    } catch {
      if (ctx?.state !== "closed") {
        void ctx.close().catch(() => {});
      }
      // Audio playback failed or not allowed
    }
  }, [stopNotificationSound]);

  useEffect(() => stopNotificationSound, [stopNotificationSound]);

  const topics = [];
  if (userId) topics.push(`/topic/shipper/${userId}`);
  if (activeOrder?.orderId) topics.push(`/topic/order/${activeOrder.orderId}`);
  if (activeOrder?.orderId) topics.push(`/topic/order/${activeOrder.orderId}/chat`);

  const handleWsMessage = useCallback(
    (topic, body) => {
      if (!body) return;

      if (topic?.endsWith("/chat")) {
        if (!chatOrder && body.senderRole !== "SHIPPER") {
          setHasUnreadChat(true);
        }
        return;
      }

      if (body.type === "NEW_ORDER_REQUEST") {
        playNotificationSound();
        setPendingRequest({
          orderId: body.orderId,
          message: body.message || "Đơn hàng mới trong khu vực của bạn",
        });
        addActivity("Nhận thông báo đơn hàng mới", "info");
      } else if (
        body.type === "ORDER_STATUS_UPDATED" ||
        body.type === "ORDER_UPDATED" ||
        body.type === "SHIPPER_ASSIGNED"
      ) {
        if (userId) loadActiveOrder(userId);
      }
    },
    [userId, loadActiveOrder, playNotificationSound, chatOrder],
  );

  useWebSocket(topics, handleWsMessage, !!userId);

  useEffect(() => {
    if (!isOnline || !userId) return;
    let active = true;
    const controller = new AbortController();
    const updateGps = async () => {
      if (!active) return;
      try {
        await authApis.put(
          SHIPPER_ENDPOINTS.UPDATE_LOCATION,
          FIXED_SHIPPER_LOCATION,
          { signal: controller.signal },
        );
      } catch { /* The next location update retries automatically. */ }
    };
    updateGps();
    const interval = setInterval(updateGps, 15000);
    return () => {
      active = false;
      controller.abort();
      clearInterval(interval);
    };
  }, [isOnline, userId]);

  const handleGoOnline = async () => {
    setLoading(true);

    const submitLocation = async (lat, lng, sourceLabel) => {
      try {
        await handleUpdateStatus("ONLINE");
        await authApis.put(SHIPPER_ENDPOINTS.UPDATE_LOCATION, {
          latitude: lat,
          longitude: lng,
        });
        console.log(`Vị trí đã được cập nhật: ${lat}, ${lng} (${sourceLabel})`);
        setIsOnline(true);

        addActivity(`Đã bật Online (${sourceLabel})`, "online");
      } catch (e) {
        alert(
          "Không thể cập nhật vị trí: " + (e?.customMessage || "Lỗi server"),
        );
      } finally {
        setLoading(false);
      }
    };

    await submitLocation(
      FIXED_SHIPPER_LOCATION.latitude,
      FIXED_SHIPPER_LOCATION.longitude,
      "Vị trí cố định",
    );
  };

  const handleUpdateStatus = async (status) => {
    try {
      await authApis.patch(SHIPPER_ENDPOINTS.STATUS, null, {
        params: {
          status: status,
        },
      });
    } catch (_) {}
    if (status === "OFFLINE") {
      stopNotificationSound();
      setIsOnline(false);
      setPendingRequest(null);
      addActivity("Đã chuyển sang chế độ Offline", "offline");
    } else {
      setIsOnline(true);
      addActivity("Đã chuyển sang chế độ Online", "online");
    }
  };

  const handleAccept = async (orderId) => {
    stopNotificationSound();
    setPendingRequest(null);
    setLoading(true);
    try {
      await authApis.post(ORDER_ENDPOINTS.SHIPPER_ACCEPT(orderId));
      addActivity("Đã nhận giao đơn hàng", "accept");

      await loadActiveOrder(userId || profile?.id);
    } catch (e) {
      addActivity("Lỗi khi nhận đơn hàng", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleStartDelivering = async () => {
    if (!activeOrder?.orderId) return;
    setLoading(true);
    try {
      await authApis.put(
        `${ORDER_ENDPOINTS.UPDATE_STATUS(activeOrder.orderId)}?status=DELIVERING`,
      );
      setActiveOrder((prev) =>
        prev ? { ...prev, status: "DELIVERING" } : null,
      );
      addActivity("Bắt đầu đi giao đơn hàng", "accept");
    } catch (e) {
      alert(
        "Không thể cập nhật trạng thái đơn: " +
          (e?.customMessage || "Lỗi server"),
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteDelivery = async () => {
    if (!activeOrder?.orderId) return;
    const completedId = activeOrder.orderId;
    const earnedFee = Number(activeOrder.fee ?? 0);
    setLoading(true);
    try {
      await authApis.put(
        `${ORDER_ENDPOINTS.UPDATE_STATUS(completedId)}?status=COMPLETED`,
      );
      setActiveOrder(null);
      setCodCollected(false);
      setStats((s) => ({
        ...s,
        deliveries: s.deliveries + 1,
        earned: s.earned + earnedFee,
      }));
      addActivity("Đã hoàn tất giao đơn hàng", "accept");
      if (userId) loadRatings(userId);
    } catch (e) {
      alert(
        "Không thể hoàn tất đơn hàng: " + (e?.customMessage || "Lỗi server"),
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCollectCod = () => {
    setCodCollected(true);
    const codSum = isCod ? computedFoodFee + deliveryFee : 0;
    addActivity(
      `Đã thu ${codSum.toLocaleString("vi-VN")}₫ tiền mặt (COD)`,
      "accept",
    );
    playNotificationSound();
  };

  const handleCollectCodAndComplete = async () => {
    if (!activeOrder?.orderId) return;
    setCodCollected(true);
    await handleCompleteDelivery();
  };

  const handleDecline = async (orderId, timeout = false) => {
    stopNotificationSound();
    setPendingRequest(null);
    try {
      await authApis.post(ORDER_ENDPOINTS.SHIPPER_DECLINE(orderId));
      setStats((s) => ({ ...s, declined: s.declined + 1 }));
      addActivity(
        timeout
          ? "Đơn hàng tự động từ chối (hết 30s)"
          : "Đã từ chối đơn hàng",
        "decline",
      );
    } catch (_) {}
  };

  const handleAvatarChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      setProfileMsg({
        type: "danger",
        text: "Ảnh đại diện phải có định dạng JPG, PNG hoặc WebP.",
      });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setProfileMsg({
        type: "danger",
        text: "Ảnh đại diện không được vượt quá 5 MB.",
      });
      return;
    }

    setAvatarUploading(true);
    setProfileMsg({ type: "", text: "" });
    try {
      const formData = new FormData();
      formData.append("avatar", file);
      const response = await authApis.patch(SHIPPER_ENDPOINTS.AVATAR, formData);
      const updatedShipper = response?.data || response;
      const updatedProfile = updatedShipper?.user;
      if (!updatedProfile?.id) {
        throw new Error("Phản hồi cập nhật avatar không hợp lệ");
      }

      setProfile(updatedProfile);
      setShipperDetails((current) => ({ ...current, ...updatedShipper }));

      const updatedUser = { ...(contextUser || {}), ...updatedProfile };
      Cookies.set("user", JSON.stringify(updatedUser), { path: "/" });
      dispatch({ type: "LOGIN", payload: updatedUser });
      setProfileMsg({
        type: "success",
        text: "Cập nhật ảnh đại diện thành công!",
      });
    } catch (err) {
      setProfileMsg({
        type: "danger",
        text:
          err?.customMessage ||
          err?.response?.data?.message ||
          "Không thể cập nhật ảnh đại diện. Vui lòng thử lại!",
      });
    } finally {
      setAvatarUploading(false);
    }
  };

  const handleSaveProfile = async () => {
    setProfileMsg({ type: "", text: "" });
    setSavingProfile(true);
    try {
      if (profile?.id) {
        const response = await authApis.put(USER_ENDPOINTS.UPDATE(profile.id), {
          fullName: profileForm.fullName,
          email: profileForm.email,
          phone: profileForm.phone,
          address: profileForm.address,
        });
        const savedProfile = response?.data || response;

        const updatedProfile = savedProfile?.id
          ? savedProfile
          : { ...profile, ...profileForm };
        setProfile(updatedProfile);

        if (contextUser) {
          const updatedUser = { ...contextUser, ...updatedProfile };
          Cookies.set("user", JSON.stringify(updatedUser), { path: "/" });
          dispatch({ type: "LOGIN", payload: updatedUser });
        }

        setProfileMsg({
          type: "success",
          text: "Cập nhật thông tin cá nhân thành công!",
        });
        setIsEditingProfile(false);
      }
    } catch (err) {
      setProfileMsg({
        type: "danger",
        text:
          err?.customMessage ||
          err?.response?.data?.message ||
          "Cập nhật thất bại. Vui lòng thử lại!",
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordMsg({ type: "", text: "" });

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordMsg({
        type: "danger",
        text: "Mật khẩu mới xác nhận không trùng khớp!",
      });
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      setPasswordMsg({
        type: "danger",
        text: "Mật khẩu mới phải có ít nhất 6 ký tự!",
      });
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
      setPasswordForm({
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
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

  const displayUser = profile || shipperDetails?.user || contextUser;
  const displayName = displayUser?.fullName || "Chưa cập nhật";
  const displayUsername = displayUser?.username || "";
  const displayPlate = shipperDetails?.plateNumber || "Chưa cập nhật";
  const displayCccd = shipperDetails?.cccd || "";
  const maskedCccd = displayCccd
    ? `${displayCccd.slice(0, 3)}••••••${displayCccd.slice(-3)}`
    : "Chưa cập nhật";

  const isCod = activeOrder?.paymentMethod === "COD";
  const orderFoodFee = Number(activeOrder?.orderFee || 0);
  const deliveryFee = Number(
    activeOrder?.deliveryFee ?? activeOrder?.fee ?? 0,
  );
  const computedFoodFee =
    orderFoodFee > 0
      ? orderFoodFee
      : (activeOrder?.orderDetails || []).reduce((sum, item) => {
          const orderableItem = item.combo || item.dish || {};
          const price = item.unitPrice || orderableItem.price || item.price || 0;
          return sum + Number(price) * (item.quantity || 1);
        }, 0);
  const totalCodAmount = isCod ? computedFoodFee + deliveryFee : 0;

  return (
    <div className="shipper-dashboard">
      <header className="shipper-header">
        <div className="shipper-header-inner">
          <div className="brand-group">
            <div className="brand-logo-badge">
              <MotorcycleIcon size={20} weight="fill" />
            </div>
            <div>
              <div className="brand-title">BF Shippers</div>
              <div className="brand-sub">Bảng điều khiển tài xế</div>
            </div>
          </div>

          <div className="nav-tabs-pill shipper-desktop-nav-tabs">
            <button
              type="button"
              className={`tab-btn ${activeTab === "dispatch" ? "active" : ""}`}
              onClick={() => setActiveTab("dispatch")}
            >
              <div className="tab-icon-wrap">
                <MotorcycleIcon
                  size={18}
                  weight={activeTab === "dispatch" ? "fill" : "regular"}
                />
                {activeOrder && <span className="tab-badge-dot" />}
              </div>
              <span>Nhận đơn</span>
            </button>
            <button
              type="button"
              className={`tab-btn ${activeTab === "reviews" ? "active" : ""}`}
              onClick={() => setActiveTab("reviews")}
            >
              <StarIcon
                size={18}
                weight={activeTab === "reviews" ? "fill" : "regular"}
              />
              <span>Đánh giá ({ratingSummary.totalRatings})</span>
            </button>
            <button
              type="button"
              className={`tab-btn ${activeTab === "profile" ? "active" : ""}`}
              onClick={() => {
                setActiveTab("profile");
                setProfileMsg({ type: "", text: "" });
              }}
            >
              <UserIcon
                size={18}
                weight={activeTab === "profile" ? "fill" : "regular"}
              />
              <span>Hồ sơ</span>
            </button>
          </div>

          <div className="header-actions">
            <button
              type="button"
              className={`status-toggle-pill ${isOnline ? "is-online" : "is-offline"}`}
              onClick={
                isOnline ? () => handleUpdateStatus("OFFLINE") : handleGoOnline
              }
              disabled={loading}
              title={
                isOnline
                  ? "Bấm để tắt nhận đơn (Offline)"
                  : "Bấm để bắt đầu nhận đơn (Online)"
              }
            >
              <span className="status-dot" />
              <span className="status-toggle-text">
                {loading
                  ? "Đang xử lý..."
                  : isOnline
                    ? "Trực tuyến"
                    : "Ngoại tuyến"}
              </span>
            </button>

            <div className="profile-menu-container">
              <button
                type="button"
                className="profile-pill-btn"
                onClick={() => setShowUserDropdown((prev) => !prev)}
                aria-label="Tùy chọn tài khoản"
              >
                <UserAvatar
                  key={displayUser?.avatar || displayName}
                  user={displayUser}
                  fallback={getInitials(displayName)}
                  className="user-avatar-circle"
                />
                <span className="user-pill-name">{displayName}</span>
                <CaretDownIcon
                  size={12}
                  weight="bold"
                  className="user-pill-caret"
                />
              </button>

              {showUserDropdown && (
                <div
                  className="dropdown-card"
                  onClick={() => setShowUserDropdown(false)}
                >
                  <div className="dropdown-user-header">
                    <div className="dropdown-user-name">{displayName}</div>
                    <div className="dropdown-user-handle">
                      {displayUsername ? `@${displayUsername} · ` : ""}Xe {displayPlate}
                    </div>
                  </div>
                  <div style={{ padding: "4px 0" }}>
                    <button
                      type="button"
                      className="dropdown-item-btn"
                      onClick={() => {
                        setActiveTab("profile");
                        setShowUserDropdown(false);
                      }}
                    >
                      <UserIcon size={15} />
                      <span>Hồ sơ tài xế</span>
                    </button>
                    <button
                      type="button"
                      className="dropdown-item-btn"
                      onClick={() => {
                        setShowPasswordModal(true);
                        setShowUserDropdown(false);
                      }}
                    >
                      <LockKeyIcon size={15} />
                      <span>Đổi mật khẩu</span>
                    </button>
                    <Link to="/" className="dropdown-item-btn">
                      <HouseIcon size={15} />
                      <span>Về trang chủ</span>
                    </Link>
                    <div className="dropdown-divider" />
                    <button
                      type="button"
                      className="dropdown-item-btn logout-danger"
                      onClick={handleLogout}
                    >
                      <SignOutIcon size={15} />
                      <span>Đăng xuất</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="shipper-main">
        {activeTab === "dispatch" && (
          <>

            {activeOrder && (
              <div className="active-delivery-card">
                <div className="active-delivery-header">
                  <div className="delivery-order-id-wrap">
                    <div className="delivery-icon-pill">
                      <MotorcycleIcon size={20} weight="fill" />
                    </div>
                    <div>
                      <div className="delivery-order-id">
                        Đơn hàng
                      </div>
                      <div className="delivery-fee-badge">
                        Cước phí:{" "}
                        {Number(activeOrder.fee ?? 0).toLocaleString(
                          "vi-VN",
                        )}
                        ₫
                      </div>
                    </div>
                  </div>
                  <span className="delivery-status-pill">
                    {getDeliveryStatusLabel(activeOrder.status)}
                  </span>
                </div>

                <div className="delivery-route-box">
                  <div className="route-point pickup">
                    <div className="route-point-marker">
                      <MapPinIcon size={12} weight="fill" />
                    </div>
                    <div className="route-info-type">
                      1. Lấy món tại quán ăn
                    </div>
                    <div className="route-info-name">
                      {activeOrder.restaurantName || "Chưa cập nhật tên quán"}
                    </div>
                    <div className="route-info-addr">
                      {activeOrder.restaurantAddress || "Chưa cập nhật địa chỉ quán"}
                    </div>
                  </div>

                  <div className="route-point dropoff">
                    <div className="route-point-marker">
                      <NavigationArrowIcon size={12} weight="fill" />
                    </div>
                    <div className="route-info-type">
                      2. Giao cho khách hàng
                    </div>
                    <div className="route-info-name">
                      {activeOrder.customerName || "Khách hàng"}
                      {activeOrder.customerPhone
                        ? ` · ${activeOrder.customerPhone}`
                        : ""}
                    </div>
                    <div className="route-info-addr">
                      {activeOrder.customerAddress || "Chưa cập nhật địa chỉ giao hàng"}
                    </div>
                  </div>
                </div>

                <div className="shipper-delivery-map">
                  <OrderDeliveryMap key={activeOrder.id} order={activeOrder} />
                </div>

                {activeOrder.orderDetails &&
                  activeOrder.orderDetails.length > 0 && (
                    <div className="delivery-dishes-box">
                      <span className="delivery-dishes-label">
                        Món ăn ({activeOrder.orderDetails.length}):
                      </span>
                      <span className="delivery-dishes-list">
                        {activeOrder.orderDetails.map((item, idx) => (
                          <span key={item.id || idx}>
                            {item.combo?.name || item.dishName || item.dish?.name || "Món ăn"} ×
                            {item.quantity}
                            {idx < activeOrder.orderDetails.length - 1
                              ? ", "
                              : ""}
                          </span>
                        ))}
                      </span>
                    </div>
                  )}

                <div className="delivery-payment-box">
                  <div className="payment-box-header">
                    <div className="payment-box-title">
                      <CreditCardIcon size={18} weight="bold" />
                      <span>Thông tin thanh toán</span>
                    </div>
                    <span
                      className={`payment-method-badge ${isCod ? "is-cod" : "is-prepaid"}`}
                    >
                      {isCod ? (
                        <>
                          <CoinsIcon size={14} weight="fill" />
                          <span>Thu tiền mặt (COD)</span>
                        </>
                      ) : (
                        <>
                          <CheckCircleIcon size={14} weight="fill" />
                          <span>
                            Đã thanh toán trước (
                            {activeOrder.paymentMethod || "Online"})
                          </span>
                        </>
                      )}
                    </span>
                  </div>

                  <div className="payment-breakdown">
                    <div className="payment-row">
                      <span className="payment-label">Tiền món ăn:</span>
                      <span className="payment-val mono-num">
                        {computedFoodFee.toLocaleString("vi-VN")}₫
                      </span>
                    </div>
                    <div className="payment-row">
                      <span className="payment-label">
                        Cước phí giao hàng (thu nhập):
                      </span>
                      <span className="payment-val mono-num">
                        {deliveryFee.toLocaleString("vi-VN")}₫
                      </span>
                    </div>
                    <div className="payment-divider" />
                    <div className="payment-total-row">
                      <div className="payment-total-label-wrap">
                        <span className="payment-total-label">
                          {isCod
                            ? "Số tiền cần thu từ khách:"
                            : "Số tiền thu của khách:"}
                        </span>
                        <span className="payment-total-sub">
                          {isCod
                            ? "Vui lòng thu đúng tiền mặt khi giao món cho khách"
                            : "Khách đã thanh toán trực tuyến - Không thu thêm tiền"}
                        </span>
                      </div>
                      <div
                        className={`payment-total-amount mono-num ${isCod ? "cod-amount" : "prepaid-amount"}`}
                      >
                        {isCod
                          ? `${totalCodAmount.toLocaleString("vi-VN")}₫`
                          : "0₫"}
                      </div>
                    </div>

                    {isCod && activeOrder.status === "DELIVERING" && (
                      <div className="cod-confirm-section">
                        {!codCollected ? (
                          <button
                            type="button"
                            className="btn-cod-collect"
                            onClick={handleCollectCod}
                            disabled={loading}
                          >
                            <CoinsIcon size={18} weight="fill" />
                            <span>
                              Xác nhận đã thu{" "}
                              {totalCodAmount.toLocaleString("vi-VN")}₫ tiền mặt
                            </span>
                          </button>
                        ) : (
                          <div className="cod-collected-confirmed">
                            <CheckCircleIcon size={18} weight="fill" />
                            <span>
                              Đã xác nhận thu đủ{" "}
                              {totalCodAmount.toLocaleString("vi-VN")}₫ tiền mặt
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="delivery-actions-footer">
                  <div className="delivery-actions-secondary">
                    {activeOrder.customerPhone && (
                      <a
                        href={`tel:${activeOrder.customerPhone}`}
                        className="btn-delivery-action btn-call"
                      >
                        <PhoneIcon size={18} weight="fill" />
                        <span>Gọi khách</span>
                      </a>
                    )}
                    <button
                      type="button"
                      className="btn-delivery-action btn-chat position-relative"
                      aria-label={hasUnreadChat ? "Nhắn tin, có tin nhắn mới" : "Nhắn tin"}
                      onClick={() => {
                        setHasUnreadChat(false);
                        setChatOrder({
                          id: activeOrder.orderId,
                          orderId: activeOrder.orderId,
                          customerName:
                            activeOrder.customerName || "Khách hàng",
                          customerPhone: activeOrder.customerPhone,
                          status: activeOrder.status,
                        });
                      }}
                    >
                      <ChatCircleDotsIcon size={18} weight="fill" />
                      <span>Nhắn tin</span>
                      {hasUnreadChat && <span className="chat-unread-dot" aria-hidden="true" />}
                    </button>
                  </div>

                  <div className="delivery-actions-primary">
                    {activeOrder.status !== "DELIVERING" ? (
                      <button
                        type="button"
                        className="btn-delivery-action btn-start"
                        onClick={handleStartDelivering}
                        disabled={loading}
                      >
                        <MotorcycleIcon size={18} weight="fill" />
                        <span>
                          {loading ? "Đang cập nhật..." : "Bắt đầu đi giao"}
                        </span>
                      </button>
                    ) : isCod && !codCollected ? (
                      <button
                        type="button"
                        className="btn-delivery-action btn-cod"
                        onClick={handleCollectCodAndComplete}
                        disabled={loading}
                      >
                        <CoinsIcon size={18} weight="bold" />
                        <span>
                          {loading
                            ? "Đang xử lý..."
                            : `Thu ${totalCodAmount.toLocaleString("vi-VN")}₫ & Giao xong`}
                        </span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="btn-delivery-action btn-complete"
                        onClick={handleCompleteDelivery}
                        disabled={loading}
                      >
                        <CheckCircleIcon size={18} weight="bold" />
                        <span>
                          {loading
                            ? "Đang xác nhận..."
                            : "Giao hàng thành công"}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="stat-grid">
              <div className="stat-card">
                <span className="stat-card-title">Đơn hoàn thành</span>
                <div className="stat-val emerald mono-num">
                  {stats.deliveries}
                </div>
                <div className="stat-desc">Đơn giao thành công</div>
              </div>

              <div className="stat-card">
                <span className="stat-card-title">Tổng thu nhập</span>
                <div className="stat-val blue mono-num">
                  {stats.earned.toLocaleString("vi-VN")}₫
                </div>
                
              </div>

              <div className="stat-card">
                <span className="stat-card-title">Đơn từ chối</span>
                <div className="stat-val mono-num">{stats.declined}</div>
                <div className="stat-desc">
                  Tỷ lệ nhận:{" "}
                  {stats.deliveries + stats.declined === 0
                    ? "100%"
                    : `${Math.round((stats.deliveries / (stats.deliveries + stats.declined)) * 100)}%`}
                </div>
              </div>

              <div className="stat-card">
                <span className="stat-card-title">Đánh giá tài xế</span>
                <div className="stat-val amber mono-num">
                  {ratingSummary.averageRating} <StarIcon weight="fill" />{" "}
                </div>
                <div className="stat-desc">
                  {ratingSummary.totalRatings} lượt đánh giá
                </div>
              </div>
            </div>

            <div className="panel-card">
              <div className="panel-card-title">
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <ClockIcon size={18} />
                  <span>Nhật ký hoạt động gần đây</span>
                </div>
                <span
                  style={{
                    fontSize: 12,
                    color: "var(--sp-text-muted)",
                    fontWeight: 500,
                  }}
                >
                  Phiên làm việc hiện tại
                </span>
              </div>

              {activity.length === 0 ? (
                <div
                  style={{
                    color: "var(--sp-text-muted)",
                    fontSize: 13,
                    textAlign: "center",
                    padding: "20px 0",
                  }}
                >
                  Chưa có hoạt động nào được ghi nhận trong phiên làm việc
                  này...
                </div>
              ) : (
                <div className="activity-list">
                  {activity.map((item, i) => (
                    <div key={i} className="activity-row">
                      <div className="activity-left">
                        <span
                          className="activity-dot"
                          style={{
                            background: dotColor[item.type] || "#94a3b8",
                          }}
                        />
                        <span className="activity-text">{item.text}</span>
                      </div>
                      <span className="activity-time mono-num">
                        {item.time}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {activeTab === "reviews" && (
          <>
            <div className="reviews-hero-card">
              <div className="reviews-score-block">
                <div className="reviews-big-num mono-num">
                  {ratingSummary.averageRating}
                </div>
                <div>
                  <div className="reviews-stars-visual">
                    {"★".repeat(Math.round(ratingSummary.averageRating))}
                    {"☆".repeat(5 - Math.round(ratingSummary.averageRating))}
                  </div>
                  <div className="reviews-total-text">
                    Tổng cộng {ratingSummary.totalRatings} lượt đánh giá từ
                    khách hàng
                  </div>
                </div>
              </div>
              <span
                className="hero-tag verified"
                style={{ padding: "6px 14px", fontSize: 13 }}
              >
                <SparkleIcon size={16} weight="fill" />
                Tài xế đối tác đạt chuẩn
              </span>
            </div>

            <div className="panel-card">
              <div className="panel-card-title">
                <span>Chi tiết phản hồi từ khách hàng</span>
              </div>

              {ratingSummary.reviews.length === 0 ? (
                <div
                  style={{
                    color: "var(--sp-text-muted)",
                    fontSize: 14,
                    textAlign: "center",
                    padding: "36px 0",
                  }}
                >
                  Chưa có phản hồi nào được ghi nhận...
                </div>
              ) : (
                <div className="reviews-list">
                  {ratingSummary.reviews.map((rev) => (
                    <div key={rev.id} className="review-item-card">
                      <div className="review-header">
                        <div>
                          <span className="review-customer-name">
                            {rev.customerName || "Khách hàng"}
                          </span>
                          <span className="review-order-tag">
                            · Đơn
                          </span>
                        </div>
                        <span className="review-stars mono-num">
                          {"★".repeat(rev.rating)}
                          {"☆".repeat(5 - rev.rating)} ({rev.rating}⭐)
                        </span>
                      </div>
                      {rev.comment && (
                        <div className="review-comment">"{rev.comment}"</div>
                      )}
                      <div className="review-date">{rev.createdAt}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {activeTab === "profile" && (
          <>
            <div className="profile-hero-card">
              <div className="profile-identity-group">
                <div className="profile-avatar-edit-wrap">
                  <UserAvatar
                    key={displayUser?.avatar || displayName}
                    user={displayUser}
                    fallback={getInitials(displayName)}
                    className="hero-avatar-box"
                  />
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    hidden
                    onChange={handleAvatarChange}
                  />
                  <button
                    type="button"
                    className="avatar-edit-button"
                    onClick={() => avatarInputRef.current?.click()}
                    disabled={avatarUploading}
                    aria-label={avatarUploading ? "Đang tải ảnh đại diện" : "Đổi ảnh đại diện"}
                    title="Đổi ảnh đại diện"
                  >
                    {avatarUploading ? (
                      <span className="spinner-border spinner-border-sm" aria-hidden="true" />
                    ) : (
                      <CameraIcon size={14} weight="fill" />
                    )}
                  </button>
                </div>
                <div>
                  <div className="hero-name">{displayName}</div>
                  {displayUsername && (
                    <div className="hero-username">@{displayUsername}</div>
                  )}
                  <div className="hero-tags-row">
                    <span className="hero-tag verified">
                      <ShieldCheckIcon size={14} weight="fill" />
                      Đối tác chính thức
                    </span>
                    <span className="hero-tag">
                      <CarProfileIcon size={14} weight="fill" />
                      {displayPlate}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                {!isEditingProfile ? (
                  <button
                    type="button"
                    className="btn-secondary-action"
                    onClick={() => {
                      setIsEditingProfile(true);
                      setProfileMsg({ type: "", text: "" });
                    }}
                  >
                    <PencilSimpleIcon size={15} weight="bold" />
                    <span>Chỉnh sửa thông tin</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn-secondary-action"
                    style={{ color: "var(--sp-rose)" }}
                    onClick={() => {
                      setIsEditingProfile(false);
                      setProfileMsg({ type: "", text: "" });
                    }}
                  >
                    <XIcon size={15} weight="bold" />
                    <span>Hủy</span>
                  </button>
                )}
              </div>
            </div>

            {profileMsg.text && (
              <div className={`alert-box ${profileMsg.type}`}>
                {profileMsg.type === "success" ? (
                  <CheckCircleIcon size={18} weight="fill" />
                ) : (
                  <WarningCircleIcon size={18} weight="fill" />
                )}
                <span>{profileMsg.text}</span>
              </div>
            )}

            <div className="profile-grid">
              <div className="panel-card">
                <div className="panel-card-title">
                  <span>Thông tin liên hệ</span>
                </div>

                <div className="info-field-group">
                  <div className="info-field-row">
                    <span className="field-label">
                      <UserIcon size={14} /> Họ và tên tài xế
                    </span>
                    {isEditingProfile ? (
                      <input
                        className="field-input"
                        value={profileForm.fullName}
                        onChange={(e) =>
                          setProfileForm({
                            ...profileForm,
                            fullName: e.target.value,
                          })
                        }
                        placeholder="Nhập họ và tên"
                      />
                    ) : (
                      <div className="field-value">{displayName}</div>
                    )}
                  </div>

                  <div className="info-field-row">
                    <span className="field-label">
                      <PhoneIcon size={14} /> Số điện thoại
                    </span>
                    {isEditingProfile ? (
                      <input
                        className="field-input mono-num"
                        value={profileForm.phone}
                        onChange={(e) =>
                          setProfileForm({
                            ...profileForm,
                            phone: e.target.value,
                          })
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
                      <EnvelopeSimpleIcon size={14} /> Email
                    </span>
                    {isEditingProfile ? (
                      <input
                        className="field-input"
                        type="email"
                        value={profileForm.email}
                        onChange={(e) =>
                          setProfileForm({
                            ...profileForm,
                            email: e.target.value,
                          })
                        }
                        placeholder="shipper@example.com"
                      />
                    ) : (
                      <div className="field-value">
                        {profile?.email || "Chưa cập nhật"}
                      </div>
                    )}
                  </div>

                  <div className="info-field-row">
                    <span className="field-label">
                      <MapPinIcon size={14} /> Địa chỉ
                    </span>
                    {isEditingProfile ? (
                      <input
                        className="field-input"
                        value={profileForm.address}
                        onChange={(e) =>
                          setProfileForm({
                            ...profileForm,
                            address: e.target.value,
                          })
                        }
                        placeholder="Nhập khu vực hoạt động"
                      />
                    ) : (
                      <div className="field-value">
                        {profile?.address || "Chưa cập nhật"}
                      </div>
                    )}
                  </div>

                  {isEditingProfile && (
                    <div className="edit-actions-bar">
                      <button
                        type="button"
                        className="btn-secondary-action"
                        onClick={() => setIsEditingProfile(false)}
                        disabled={savingProfile}
                      >
                        Hủy
                      </button>
                      <button
                        type="button"
                        className="btn-primary-action"
                        onClick={handleSaveProfile}
                        disabled={savingProfile}
                      >
                        <FloppyDiskIcon size={16} weight="bold" />
                        <span>
                          {savingProfile ? "Đang lưu..." : "Lưu thông tin"}
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div
                style={{ display: "flex", flexDirection: "column", gap: 16 }}
              >
                <div className="panel-card">
                  <div className="panel-card-title">
                    <span>Phương tiện & Giấy tờ</span>
                  </div>

                  <div className="info-field-group">
                    <div className="info-field-row">
                      <span className="field-label">
                        <CarProfileIcon size={14} /> Biển số xe đăng ký
                      </span>
                      <div className="field-value mono-num plate-number-value">
                        {displayPlate}
                      </div>
                    </div>

                    <div className="info-field-row">
                      <span className="field-label">
                        <IdentificationCardIcon size={14} /> Căn cước công dân
                        (CCCD)
                      </span>
                      <div className="cccd-box">
                        <span className="field-value mono-num">
                          {showCccd
                            ? displayCccd || "Chưa cập nhật"
                            : maskedCccd}
                        </span>
                        {displayCccd && (
                          <button
                            type="button"
                            className="btn-icon-toggle"
                            onClick={() => setShowCccd((prev) => !prev)}
                            title={showCccd ? "Ẩn số CCCD" : "Xem đầy đủ"}
                          >
                            {showCccd ? (
                              <EyeSlashIcon size={16} />
                            ) : (
                              <EyeIcon size={16} />
                            )}
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="info-field-row">
                      <span className="field-label">
                        <CalendarBlankIcon size={14} /> Ngày tham gia
                      </span>
                      <div className="field-value mono-num">
                        {profile?.createdAt || "Chưa cập nhật"}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="panel-card">
                  <div className="panel-card-title">
                    <span>Bảo mật tài khoản</span>
                  </div>
                  <div style={{ display: "flex", gap: 10 }}>
                    <button
                      type="button"
                      className="btn-secondary-action"
                      style={{ flex: 1, justifyContent: "center" }}
                      onClick={() => setShowPasswordModal(true)}
                    >
                      <LockKeyIcon size={16} />
                      <span>Đổi mật khẩu</span>
                    </button>
                    <button
                      type="button"
                      className="btn-secondary-action"
                      style={{
                        color: "var(--sp-rose)",
                        borderColor: "#fecdd3",
                      }}
                      onClick={handleLogout}
                    >
                      <SignOutIcon size={16} />
                      <span>Đăng xuất</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </main>

      {pendingRequest && (
        <div className="request-overlay">
          <div className="request-card">
            <div className="request-header">
              <div className="request-badge-icon">
                <BellIcon size={24} weight="fill" />
              </div>
              <div>
                <div className="request-title">Đơn hàng mới!</div>
                <div className="request-sub">Yêu cầu giao hàng mới</div>
              </div>
            </div>

            <div
              style={{
                background: "var(--sp-surface-subtle)",
                borderRadius: "var(--sp-radius-sm)",
                padding: "12px 14px",
                fontSize: 13,
                color: "var(--sp-text)",
                display: "flex",
                alignItems: "flex-start",
                gap: 10,
                marginBottom: 16,
              }}
            >
              <MapPinIcon
                size={18}
                color="var(--sp-blue)"
                style={{ flexShrink: 0, marginTop: 2 }}
              />
              <div>
                <div style={{ fontWeight: 700, marginBottom: 2 }}>
                  {pendingRequest.message}
                </div>
              </div>
            </div>

            <div className="timer-bar-wrap">
              <div className="timer-info-row">
                <span>Thời gian phản hồi</span>
                <span
                  className="mono-num"
                  style={{
                    fontWeight: 800,
                    fontSize: 15,
                    color:
                      timeLeft <= 10 ? "var(--sp-rose)" : "var(--sp-emerald)",
                  }}
                >
                  {timeLeft}s
                </span>
              </div>
              <div className="timer-bar">
                <div
                  className={`timer-fill ${timeLeft <= 10 ? "warning" : ""}`}
                  style={{ width: `${timerPercent}%` }}
                />
              </div>
            </div>

            <div className="request-actions">
              <button
                type="button"
                className="btn-accept-order"
                onClick={() => handleAccept(pendingRequest.orderId)}
                disabled={loading}
              >
                <CheckCircleIcon size={20} weight="fill" />
                <span>
                  {loading ? "Đang nhận đơn..." : "Chấp nhận đơn hàng"}
                </span>
              </button>
              <button
                type="button"
                className="btn-decline-order"
                onClick={() => handleDecline(pendingRequest.orderId)}
              >
                Từ chối đơn này
              </button>
            </div>
          </div>
        </div>
      )}

      {showPasswordModal && (
        <div
          className="modal-overlay"
          onClick={() => setShowPasswordModal(false)}
        >
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">
                <LockKeyIcon size={20} color="var(--sp-amber)" weight="fill" />
                <span>Đổi mật khẩu tài xế</span>
              </div>
              <button
                type="button"
                className="btn-close-modal"
                onClick={() => setShowPasswordModal(false)}
              >
                <XIcon size={18} />
              </button>
            </div>

            {passwordMsg.text && (
              <div className={`alert-box ${passwordMsg.type}`}>
                {passwordMsg.text}
              </div>
            )}

            <form onSubmit={handleChangePassword}>
              <div className="info-field-group">
                <div className="info-field-row">
                  <span className="field-label">Mật khẩu hiện tại</span>
                  <input
                    className="field-input"
                    type="password"
                    required
                    value={passwordForm.oldPassword}
                    onChange={(e) =>
                      setPasswordForm({
                        ...passwordForm,
                        oldPassword: e.target.value,
                      })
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
                      setPasswordForm({
                        ...passwordForm,
                        newPassword: e.target.value,
                      })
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
                      setPasswordForm({
                        ...passwordForm,
                        confirmPassword: e.target.value,
                      })
                    }
                    placeholder="Nhập lại mật khẩu mới"
                  />
                </div>

                <div className="edit-actions-bar" style={{ marginTop: 20 }}>
                  <button
                    type="button"
                    className="btn-secondary-action"
                    onClick={() => setShowPasswordModal(false)}
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    className="btn-primary-action"
                    disabled={changingPassword}
                  >
                    {changingPassword ? "Đang xử lý..." : "Cập nhật mật khẩu"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {chatOrder && (
        <OrderChatModal
          show={!!chatOrder}
          onHide={() => setChatOrder(null)}
          order={chatOrder}
          currentUser={profile || contextUser}
          userRole="SHIPPER"
        />
      )}

      
      <nav className="shipper-mobile-bottom-nav" aria-label="Điều hướng Shipper Mobile">
        <button
          type="button"
          className={`mobile-tab-btn ${activeTab === "dispatch" ? "active" : ""}`}
          onClick={() => setActiveTab("dispatch")}
        >
          <div className="tab-icon-wrap">
            <MotorcycleIcon
              size={22}
              weight={activeTab === "dispatch" ? "fill" : "regular"}
            />
            {activeOrder && <span className="tab-badge-dot" />}
          </div>
          <span>Nhận đơn</span>
        </button>
        <button
          type="button"
          className={`mobile-tab-btn ${activeTab === "reviews" ? "active" : ""}`}
          onClick={() => setActiveTab("reviews")}
        >
          <StarIcon
            size={22}
            weight={activeTab === "reviews" ? "fill" : "regular"}
          />
          <span>Đánh giá ({ratingSummary.totalRatings})</span>
        </button>
        <button
          type="button"
          className={`mobile-tab-btn ${activeTab === "profile" ? "active" : ""}`}
          onClick={() => {
            setActiveTab("profile");
            setProfileMsg({ type: "", text: "" });
          }}
        >
          <UserIcon
            size={22}
            weight={activeTab === "profile" ? "fill" : "regular"}
          />
          <span>Hồ sơ</span>
        </button>
      </nav>
    </div>
  );
}
