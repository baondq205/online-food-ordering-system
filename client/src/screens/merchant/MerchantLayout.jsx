import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Offcanvas } from "react-bootstrap";
import "../admin/admin.css";
import SidebarContent, {
  merchantNavLinks,
} from "../../components/SidebarContent";
import DashboardHeader from "../../components/DashboardHeader";

export default function MerchantLayout() {
  const [collapsed, setCollapsed] = useState(
    () => localStorage.getItem("bufu-merchant-sidebar") === "collapsed",
  );
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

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

  return (
    <div className={`admin-shell ${collapsed ? "sidebar-collapsed" : ""}`}>
      {/* Desktop Sidebar */}
      <aside id="merchant-navigation" className="admin-sidebar d-none d-lg-flex">
        <SidebarContent
          collapsed={collapsed}
          toggleSidebar={toggleSidebar}
          navLinks={merchantNavLinks}
          brandLink="/merchant"
          brandBadge="Merchant"
        />
      </aside>

      {/* Mobile Sidebar */}
      <Offcanvas
        show={mobileOpen}
        onHide={() => setMobileOpen(false)}
        placement="start"
        backdrop
        scroll={false}
        className="admin-mobile-nav"
      >
        <Offcanvas.Header closeButton closeLabel="Đóng menu" />
        <Offcanvas.Body>
          <SidebarContent
            closeMobile={() => setMobileOpen(false)}
            navLinks={merchantNavLinks}
            brandLink="/merchant"
            brandBadge="Merchant"
          />
        </Offcanvas.Body>
      </Offcanvas>

      {/* Workspace */}
      <div className="admin-workspace">
        <DashboardHeader
          sectionTitle="Kênh Quán Ăn"
          pageTitle={current}
          roleLabel="Chủ nhà hàng"
          onToggleMobile={() => setMobileOpen(true)}
        />
        <main className="admin-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
