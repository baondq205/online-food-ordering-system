import { useState } from "react";
import {
  Outlet,
  NavLink,
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { Button, Dropdown, Image, Nav, Offcanvas } from "react-bootstrap";
import {
  SquaresFourIcon,
  ReceiptIcon,
  StorefrontIcon,
  BowlFoodIcon,
  UsersFourIcon,
  MotorcycleIcon,
  TicketIcon,
  WalletIcon,
  StarAndCrescentIcon,
  ShieldCheckIcon,
  ChartBarHorizontalIcon,
  SidebarSimpleIcon,
  UserCircleCheckIcon,
  KeyIcon,
  SignOutIcon,
  CaretDownIcon,
} from "@phosphor-icons/react";
import brandLogo from "../../assets/bufu-food-logo.png";
import "./admin.css";
import { useMyUser } from "../../contexts/MyUserContext";

const links = [
  ["Tổng quan", "/admin", SquaresFourIcon],
  ["Người dùng", "/admin/users", UsersFourIcon],
  ["Đơn hàng", "/admin/orders", ReceiptIcon],
  ["Nhà hàng", "/admin/restaurants", StorefrontIcon],
  ["Món ăn", "/admin/foods", BowlFoodIcon],
  ["Shipper", "/admin/shippers", MotorcycleIcon],
  ["Khuyến mãi", "/admin/promotions", TicketIcon],
  ["Ví và giao dịch", "/admin/transactions", WalletIcon],
  ["Đánh giá", "/admin/reviews", StarAndCrescentIcon],
  ["Vai trò và quyền hạn", "/admin/permissions", ShieldCheckIcon],
  ["Báo cáo thống kê", "/admin/reports", ChartBarHorizontalIcon],
];

function SidebarContent({ collapsed, closeMobile, toggleSidebar }) {
  return (
    <div className="sidebar-content">
      <div className="admin-brand d-flex align-items-center justify-content-between flex-nowrap">
        {toggleSidebar && (
          <Button
            variant="link"
            className="sidebar-toggle d-none d-lg-inline-flex"
            onClick={toggleSidebar}
            aria-label={
              collapsed
                ? "Mở rộng thanh điều hướng"
                : "Thu gọn thanh điều hướng"
            }
          >
            <SidebarSimpleIcon size={20} />
          </Button>
        )}
        {!collapsed && (
          <div className="admin-brand__mark">
            <Image
              className="admin-brand__logo"
              src={brandLogo}
              alt="BUFU FOOD"
            />
          </div>
        )}
      </div>
      <Nav className="admin-nav flex-column">
        {links.map(([label, to, Icon]) => (
          <Nav.Link
            as={NavLink}
            end={to === "/admin"}
            to={to}
            key={to}
            onClick={closeMobile}
            title={collapsed ? label : undefined}
          >
            <Icon size={20} weight="regular" aria-hidden="true" />
            {!collapsed && <span>{label}</span>}
          </Nav.Link>
        ))}
      </Nav>
    </div>
  );
}

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(
    () => localStorage.getItem("bufu-admin-sidebar") === "collapsed",
  );
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, dispatch } = useMyUser();

  const current =
    links.find(([, to]) => to === location.pathname)?.[0] ||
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

  const handleLogout = () => {
    dispatch({ type: "LOGOUT" });
    navigate("/login");
  };

  const getInitial = (name) => {
    if (!name) return "A";
    const parts = name.trim().split(" ");
    return parts[parts.length - 1].charAt(0).toUpperCase();
  };

  return (
    <div className={`admin-shell ${collapsed ? "sidebar-collapsed" : ""}`}>
      <aside id="admin-navigation" className="admin-sidebar d-none d-lg-flex">
        <SidebarContent collapsed={collapsed} toggleSidebar={toggleSidebar} />
      </aside>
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
          <SidebarContent closeMobile={() => setMobileOpen(false)} />
        </Offcanvas.Body>
      </Offcanvas>
      <div className="admin-workspace">
        <header className="admin-topbar">
          <div className="topbar-left">
            <div className="breadcrumb-title">
              <span>Quản trị</span>
              <strong>{current}</strong>
            </div>
          </div>
          <div className="topbar-actions">
            <Dropdown align="end" className="admin-user-dropdown">
              <Dropdown.Toggle
                variant="light"
                className="admin-account user-menu-toggle"
              >
                <div className="user-avatar-badge">
                  {getInitial(user?.fullName || user?.username || "Quản trị")}
                </div>
                <div className="admin-account-info">
                  <strong>
                    {user?.fullName || user?.username || "Quản trị viên"}
                  </strong>
                  <small>
                    {user?.role === "ADMIN" ? "Quản trị viên" : "Quản trị viên"}
                  </small>
                </div>
                <CaretDownIcon size={14} weight="bold" className="caret-icon" />
              </Dropdown.Toggle>
              <Dropdown.Menu className="admin-user-dropdown-menu">
                <div className="user-dropdown-header">
                  <strong>
                    {user?.fullName || user?.username || "Quản trị viên"}
                  </strong>
                  {user?.email ? (
                    <small>{user.email}</small>
                  ) : (
                    <small>admin@bufufood.vn</small>
                  )}
                </div>
                <Dropdown.Divider />
                <Dropdown.Item
                  as={Link}
                  to="/profile"
                  className="dropdown-action-item"
                >
                  <UserCircleCheckIcon size={18} weight="regular" />
                  <span>Hồ sơ cá nhân</span>
                </Dropdown.Item>
                <Dropdown.Item
                  as={Link}
                  to="/change-password"
                  className="dropdown-action-item"
                >
                  <KeyIcon size={18} weight="regular" />
                  <span>Đổi mật khẩu</span>
                </Dropdown.Item>
                <Dropdown.Divider />
                <Dropdown.Item
                  onClick={handleLogout}
                  className="dropdown-action-item logout-item"
                >
                  <SignOutIcon size={18} weight="regular" />
                  <span>Đăng xuất</span>
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          </div>
        </header>
        <main className="admin-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
