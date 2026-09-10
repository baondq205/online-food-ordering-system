import { Link } from "react-router-dom";
import {
  BellIcon,
  ListIcon,
  MagnifyingGlassIcon,
  SidebarSimpleIcon,
} from "@phosphor-icons/react";
import UserMenu from "./UserMenu";

export default function DashboardHeader({
  sectionTitle = "Quản trị",
  pageTitle = "Tổng quan",
  breadcrumbs,
  onToggleMobile,
  onToggleSidebar,
  collapsed = false,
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

        
        <UserMenu
          user={propUser}
          onLogout={onLogout}
          showHomeLink={showHomeLink}
          extraMenuItems={extraMenuItems}
          adminMode
        />
      </div>
    </header>
  );
}
