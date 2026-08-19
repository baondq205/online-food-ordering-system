import { NavLink, Link } from "react-router-dom";
import { Button, Image, Nav } from "react-bootstrap";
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
} from "@phosphor-icons/react";
import defaultLogo from "../assets/bufu-food-logo.png";

export const adminNavLinks = [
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

export const merchantNavLinks = [
  ["Tổng quan", "/merchant", SquaresFourIcon],
  ["Thực đơn", "/merchant/foods", BowlFoodIcon],
  ["Đơn hàng", "/merchant/orders", ReceiptIcon],
  ["Khuyến mãi", "/merchant/promotions", TicketIcon],
  ["Đánh giá", "/merchant/reviews", StarAndCrescentIcon],
  ["Doanh thu", "/merchant/revenue", ChartBarHorizontalIcon],
  ["Thông tin quán", "/merchant/restaurant", StorefrontIcon],
];

export default function SidebarContent({
  collapsed = false,
  closeMobile,
  toggleSidebar,
  navLinks = adminNavLinks,
  brandLogo = defaultLogo,
  brandAlt = "BUFU FOOD",
  brandLink,
  brandBadge,
  headerSlot,
  footerSlot,
  className = "",
}) {
  const BrandContainer = brandLink ? Link : "div";
  const brandProps = brandLink
    ? { to: brandLink, className: "admin-brand__mark text-decoration-none" }
    : { className: "admin-brand__mark" };

  return (
    <div className={`sidebar-content ${className}`.trim()}>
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
          <BrandContainer {...brandProps}>
            <Image
              className="admin-brand__logo"
              src={brandLogo}
              alt={brandAlt}
            />
            {brandBadge && (
              <span className="badge admin-brand__badge ms-2">{brandBadge}</span>
            )}
          </BrandContainer>
        )}
      </div>

      {headerSlot}

      <Nav className="admin-nav flex-column">
        {navLinks.map((item, index) => {
          const label = Array.isArray(item) ? item[0] : item.label;
          const to = Array.isArray(item) ? item[1] : item.to;
          const Icon = Array.isArray(item) ? item[2] : (item.icon || item.Icon);
          const end = Array.isArray(item)
            ? (item[3] !== undefined ? item[3] : (to === "/admin" || to === "/merchant" || to === "/"))
            : (item.end !== undefined ? item.end : (to === "/admin" || to === "/merchant" || to === "/"));
          const badge = !Array.isArray(item) ? item.badge : null;

          return (
            <Nav.Link
              as={NavLink}
              end={end}
              to={to}
              key={to || index}
              onClick={closeMobile}
              title={collapsed ? label : undefined}
            >
              {Icon && <Icon size={20} weight="regular" aria-hidden="true" />}
              {!collapsed && (
                <>
                  <span className="nav-label">{label}</span>
                  {badge && <span className="nav-badge ms-auto">{badge}</span>}
                </>
              )}
            </Nav.Link>
          );
        })}
      </Nav>

      {footerSlot}
    </div>
  );
}
