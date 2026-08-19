import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Offcanvas } from "react-bootstrap";
import "../admin/admin.css";
import SidebarContent, {
  merchantNavLinks,
} from "../../components/SidebarContent";
import DashboardHeader from "../../components/DashboardHeader";
import { authApis, RESTAURANT_ENDPOINTS } from "../../configs/Apis";
import { useToast } from "../../contexts/ToastContext";

export default function MerchantLayout() {
  const [collapsed, setCollapsed] = useState(
    () => localStorage.getItem("bufu-merchant-sidebar") === "collapsed",
  );
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const [restaurant, setRestaurant] = useState({});
  const showToast = useToast();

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
      {/* Full-width Top Header */}
      <DashboardHeader
        sectionTitle={restaurant.name}
        pageTitle={current}
        roleLabel="Chủ nhà hàng"
        onToggleMobile={() => setMobileOpen(true)}
        onToggleSidebar={toggleSidebar}
        collapsed={collapsed}
      />

      {/* Main Layout below Header */}
      <div className="admin-layout">
        {/* Desktop Sidebar */}
        <aside id="merchant-navigation" className="admin-sidebar d-none d-lg-flex">
          <SidebarContent
            collapsed={collapsed}
            navLinks={merchantNavLinks}
          />
        </aside>

        {/* Mobile Sidebar Offcanvas */}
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

        {/* Content Area */}
        <main className="admin-main">
          <Outlet context={{ restaurant }}/>
        </main>
      </div>
    </div>
  );
}
