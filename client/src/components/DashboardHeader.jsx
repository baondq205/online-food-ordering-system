import { Dropdown } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import {
  UserCircleCheckIcon,
  KeyIcon,
  SignOutIcon,
  CaretDownIcon,
  HouseIcon,
  BellIcon,
  ListIcon,
  MagnifyingGlassIcon,
  SidebarSimpleIcon,
} from "@phosphor-icons/react";
import { useMyUser } from "../contexts/MyUserContext";

const DEFAULT_ROLE_LABELS = {
  ADMIN: "Quản trị viên",
  MERCHANT: "Chủ nhà hàng",
  SHIPPER: "Nhân viên giao hàng",
  USER: "Khách hàng",
};

export default function DashboardHeader({
  sectionTitle = "Quản trị",
  pageTitle = "Tổng quan",
  breadcrumbs,
  onToggleMobile,
  onToggleSidebar,
  collapsed = false,
  roleLabel,
  user: propUser,
  onLogout,
  showHomeLink = true,
  quickSearch,
  centerSlot,
  actionsSlot,
  notifications,
  extraMenuItems,
  className = "",
}) {
  const navigate = useNavigate();
  const { user: contextUser, dispatch } = useMyUser();
  const user = propUser || contextUser;

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
      return;
    }
    dispatch?.({ type: "LOGOUT" });
    navigate("/login");
  };

  const getInitial = (name) => {
    if (!name) return "U";
    const parts = name.trim().split(" ");
    return parts[parts.length - 1].charAt(0).toUpperCase();
  };

  const displayRole =
    roleLabel ||
    (user?.role ? DEFAULT_ROLE_LABELS[user.role] || user.role : "Thành viên");

  const displayName = user?.fullName || user?.username || "Người dùng";
  const displayEmail = user?.email || "";

  return (
    <header className={`admin-topbar ${className}`.trim()}>
      <div className="topbar-left">
        {onToggleSidebar && (
          <button
            type="button"
            className="sidebar-toggle-btn desktop-toggle me-2"
            onClick={onToggleSidebar}
            title={
              collapsed
                ? "Mở rộng thanh điều hướng"
                : "Thu gọn thanh điều hướng"
            }
          >
            <SidebarSimpleIcon size={20} />
          </button>
        )}

        {onToggleMobile && (
          <button
            type="button"
            className="sidebar-toggle-btn mobile-toggle me-2"
            onClick={onToggleMobile}
            aria-label="Mở thanh điều hướng"
            title="Mở menu điều hướng"
          >
            <ListIcon size={20} weight="bold" />
          </button>
        )}

        <div className="breadcrumb-title">
          {breadcrumbs && breadcrumbs.length > 0 ? (
            breadcrumbs.map((crumb, idx) => (
              <span key={idx} className={idx < breadcrumbs.length - 1 ? "d-none d-sm-inline" : ""}>
                {crumb.to ? (
                  <Link to={crumb.to} className="text-decoration-none text-muted">
                    {crumb.label}
                  </Link>
                ) : (
                  crumb.label
                )}
              </span>
            ))
          ) : (
            <span className="d-none d-sm-inline">{sectionTitle}</span>
          )}
          <strong className="text-truncate">{pageTitle}</strong>
        </div>
      </div>

      
      {centerSlot ? (
        <div className="topbar-center d-none d-md-flex align-items-center">
          {centerSlot}
        </div>
      ) : quickSearch ? (
        <div className="topbar-center d-none d-md-flex align-items-center">
          <div className="quick-search">
            <MagnifyingGlassIcon size={16} />
            <input
              type="text"
              className="border-0 bg-transparent"
              style={{ outline: "none", fontSize: "13px", width: "100%" }}
              placeholder={quickSearch.placeholder || "Tìm kiếm nhanh..."}
              value={quickSearch.value || ""}
              onChange={(e) => quickSearch.onChange?.(e.target.value)}
            />
          </div>
        </div>
      ) : null}

      
      <div className="topbar-actions flex-shrink-0">
        {actionsSlot}

        
        {notifications && (
          <button
            type="button"
            className="icon-button notification-button btn btn-light"
            onClick={notifications.onClick}
            aria-label={notifications.ariaLabel || "Xem thông báo"}
          >
            <BellIcon size={18} weight="regular" />
            {notifications.count > 0 && <i aria-hidden="true" />}
          </button>
        )}

        
        <Dropdown align="end" className="admin-user-dropdown">
          <Dropdown.Toggle
            variant="light"
            className="admin-account user-menu-toggle"
          >
            <div className="user-avatar-badge">
              {getInitial(displayName)}
            </div>
            <div className="admin-account-info d-none d-md-flex">
              <strong>{displayName}</strong>
              <small>{displayRole}</small>
            </div>
            <CaretDownIcon size={14} weight="bold" className="caret-icon d-none d-md-inline" />
          </Dropdown.Toggle>

          <Dropdown.Menu className="admin-user-dropdown-menu">
            <div className="user-dropdown-header">
              <strong>{displayName}</strong>
              {displayEmail && <small>{displayEmail}</small>}
            </div>

            <Dropdown.Divider />

            {showHomeLink && (
              <Dropdown.Item as={Link} to="/" className="dropdown-action-item">
                <HouseIcon size={18} weight="regular" />
                <span>Về trang chủ BUFU</span>
              </Dropdown.Item>
            )}

            <Dropdown.Item as={Link} to="/profile" className="dropdown-action-item">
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

            {extraMenuItems}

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
  );
}
