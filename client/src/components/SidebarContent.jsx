import { NavLink } from "react-router-dom";
import { Nav } from "react-bootstrap";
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
} from "@phosphor-icons/react";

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
  ["Thông tin quán", "/merchant/restaurant-info", StorefrontIcon],
  ["Thực đơn", "/merchant/foods", BowlFoodIcon],
  ["Đơn hàng", "/merchant/orders", ReceiptIcon],
  ["Khuyến mãi", "/merchant/promotions", TicketIcon],
  ["Đánh giá", "/merchant/reviews", StarAndCrescentIcon],
  ["Doanh thu", "/merchant/revenue", ChartBarHorizontalIcon],
];

export default function SidebarContent({
  collapsed = false,
  closeMobile,
  navLinks = adminNavLinks,
  headerSlot,
  footerSlot,
  className = "",
}) {
  return (
    <div className={`sidebar-content ${className}`.trim()}>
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
              className="sidebar-item"
            >
              {Icon && <Icon size={20} weight="regular" aria-hidden="true" className="sidebar-item-icon" />}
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
