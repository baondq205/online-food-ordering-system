import { useCallback, useEffect, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { Dropdown, Offcanvas } from "react-bootstrap";
import "../admin/style/admin.css";
import SidebarContent, {
  merchantNavLinks,
} from "../../components/SidebarContent";
import DashboardHeader from "../../components/DashboardHeader";
import { authApis, RESTAURANT_ENDPOINTS } from "../../configs/Apis";
import { useToast } from "../../contexts/ToastContext";
import { useMyUser } from "../../contexts/MyUserContext";
import { useWebSocket } from "../../hooks/useWebSocket";

import NotificationDropdown from "../../components/NotificationDropdown";
import { WalletIcon } from "@phosphor-icons/react";

const playNotificationSound = () => {
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(440, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.2);
  } catch (error) {
    console.error("Lỗi âm thanh thông báo:", error);
  }
}

export default function MerchantLayout() {
  const [collapsed, setCollapsed] = useState(
    () => localStorage.getItem("bufu-merchant-sidebar") === "collapsed",
  );
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const [restaurant, setRestaurant] = useState({});
  const showToast = useToast();
  const { user } = useMyUser();

  const [notifications, setNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem(`bufu_merchant_notifs_${user?.id}`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (user?.id) {
      localStorage.setItem(
        `bufu_merchant_notifs_${user.id}`,
        JSON.stringify(notifications)
      );
    }
  }, [notifications, user?.id]);

  const merchantTopic = user?.id ? `/topic/merchant/${user.id}` : null;

  useEffect(() => {
    if (merchantTopic) {
      console.log("[WebSocket] Merchant topic to subscribe:", merchantTopic, "User:", user);
    }
  }, [merchantTopic, user]);

  const handleWsMessage = useCallback(
    (topic, body) => {
      console.log("[WebSocket] Nhận thông báo tại Merchant:", topic, body);
      if (body.type === "NEW_ORDER") {
        playNotificationSound();
        showToast(body.message || "Bạn có một đơn hàng mới!", "success", "Đơn hàng mới");

        const newNotif = {
          id: Date.now(),
          orderId: body.orderId,
          type: body.type,
          title: `Đơn hàng mới #${body.orderId}`,
          message: body.message || "Bạn có một đơn hàng mới, chuẩn bị món ngay!",
          createdAt: new Date().toISOString(),
          isRead: false,
        };
        setNotifications((prev) => [newNotif, ...prev]);
      }
    },
    [showToast]
  );

  const handleMarkAsRead = useCallback((id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  }, []);

  const handleMarkAllAsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  }, []);

  const handleClearAll = useCallback(() => {
    setNotifications([]);
  }, []);

  useWebSocket(merchantTopic ? [merchantTopic] : [], handleWsMessage, !!user?.id);

  const current =
    merchantNavLinks.find(([, to]) => to === location.pathname)?.[0] ||
    "Kênh Quán Ăn";

  const toggleSidebar = () => {
    if (window.innerWidth < 992) return setMobileOpen(true);
    setCollapsed((currentState) => {
      const nextState = !currentState;
      localStorage.setItem(
        "bufu-merchant-sidebar",
        nextState ? "collapsed" : "expanded",
      );
      return nextState;
    });
  };

  useEffect(() => {
    const loadRestaurant = async () => {
      try {
        const response = await authApis.get(RESTAURANT_ENDPOINTS.INFO);
        setRestaurant(response?.data);
      
      } catch (error) {
        showToast(`Tải thông tin nhà hàng thất bại: ${error?.response?.data?.error}`,
          "danger", "Đã xảy ra lỗi");
      }
    }
    loadRestaurant();
  }, [])

  return (
    <div className={`admin-app ${collapsed ? "sidebar-collapsed" : ""}`}>
      
      <DashboardHeader
        sectionTitle={restaurant.name}
        pageTitle={current}
        roleLabel="Chủ nhà hàng"
        onToggleMobile={() => setMobileOpen(true)}
        onToggleSidebar={toggleSidebar}
        collapsed={collapsed}
        actionsSlot={
          <NotificationDropdown
            notifications={notifications}
            onMarkAsRead={handleMarkAsRead}
            onMarkAllAsRead={handleMarkAllAsRead}
            onClearAll={handleClearAll}
            viewAllUrl="/merchant/orders"
          />
        }
        extraMenuItems={
          <Dropdown.Item as={Link} to="/merchant/wallet" className="dropdown-action-item">
            <WalletIcon size={18} weight="regular" />
            <span>Ví của tôi</span>
          </Dropdown.Item>
        }
      />

      
      <div className="admin-layout">
        <aside id="merchant-navigation" className="admin-sidebar d-none d-lg-flex">
          <SidebarContent
            collapsed={collapsed}
            navLinks={merchantNavLinks}
          />
        </aside>
        <Offcanvas
          show={mobileOpen}
          onHide={() => setMobileOpen(false)}
          placement="start"
          backdrop
          scroll={false}
          className="admin-mobile-nav"
        >
          <Offcanvas.Header closeButton closeLabel="Đóng menu">
            <Offcanvas.Title className="fs-6 fw-bold text-white">Menu Quán Ăn</Offcanvas.Title>
          </Offcanvas.Header>
          <Offcanvas.Body>
            <SidebarContent
              closeMobile={() => setMobileOpen(false)}
              navLinks={merchantNavLinks}
            />
          </Offcanvas.Body>
        </Offcanvas>

       
        <main className="admin-main">
          <Outlet context={{ restaurant, notifications }}/>
        </main>
      </div>
    </div>
  );
}
