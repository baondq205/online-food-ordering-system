import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Offcanvas } from "react-bootstrap";
import "./style/admin.css";
import SidebarContent, {
  adminNavLinks,
} from "../../components/SidebarContent";
import DashboardHeader from "../../components/DashboardHeader";

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(
    () => localStorage.getItem("bufu-admin-sidebar") === "collapsed",
  );
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const current =
    adminNavLinks.find(([, to]) => to === location.pathname)?.[0] ||
    "Quản trị hệ thống";

  const toggleSidebar = () => {
    if (window.innerWidth < 992) return setMobileOpen(true);
    setCollapsed((currentState) => {
      const nextState = !currentState;
      localStorage.setItem(
        "bufu-admin-sidebar",
        nextState ? "collapsed" : "expanded",
      );
      return nextState;
    });
  };

  return (
    <div className={`admin-app ${collapsed ? "sidebar-collapsed" : ""}`}>
      {/* Full-width Top Header */}
      <DashboardHeader
        sectionTitle="Quản trị"
        pageTitle={current}
        onToggleMobile={() => setMobileOpen(true)}
        onToggleSidebar={toggleSidebar}
        collapsed={collapsed}
      />

      {/* Main Layout below Header */}
      <div className="admin-layout">
        {/* Desktop Sidebar */}
        <aside id="admin-navigation" className="admin-sidebar d-none d-lg-flex">
          <SidebarContent collapsed={collapsed} navLinks={adminNavLinks} />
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
            <Offcanvas.Title className="fs-6 fw-bold text-white">Menu Quản Trị</Offcanvas.Title>
          </Offcanvas.Header>
          <Offcanvas.Body>
            <SidebarContent
              closeMobile={() => setMobileOpen(false)}
              navLinks={adminNavLinks}
            />
          </Offcanvas.Body>
        </Offcanvas>

        {/* Content Area */}
        <main className="admin-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
