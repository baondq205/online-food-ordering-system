import { NavLink, useLocation } from "react-router-dom";
import {
  HouseIcon,
  StorefrontIcon,
  ReceiptIcon,
  WalletIcon,
  BasketIcon,
} from "@phosphor-icons/react";
import { useCart } from "../contexts/CartContext";
import "./MobileBottomNav.css";

function MobileBottomNav() {
  const location = useLocation();
  const { totalItemCount } = useCart();

  // Hide on admin, merchant, and shipper paths
  const hiddenRoutes = ["/admin", "/merchant", "/shipper"];
  const shouldHide = hiddenRoutes.some((route) =>
    location.pathname.startsWith(route)
  );

  if (shouldHide) return null;

  return (
    <nav className="mobile-bottom-nav d-md-none" aria-label="Thanh điều hướng di động">
      <div className="mobile-bottom-nav-inner">
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `mobile-nav-item ${isActive ? "active" : ""}`
          }
        >
          <div className="mobile-nav-icon-wrap">
            <HouseIcon size={22} weight="bold" />
          </div>
          <span className="mobile-nav-label">Trang chủ</span>
        </NavLink>

        <NavLink
          to="/explore"
          className={({ isActive }) =>
            `mobile-nav-item ${
              isActive ||
              location.pathname === "/restaurants" ||
              location.pathname === "/dishes"
                ? "active"
                : ""
            }`
          }
        >
          <div className="mobile-nav-icon-wrap">
            <StorefrontIcon size={22} weight="bold" />
          </div>
          <span className="mobile-nav-label">Khám phá</span>
        </NavLink>

        <NavLink
          to="/cart"
          className={({ isActive }) =>
            `mobile-nav-item cart-item ${isActive ? "active" : ""}`
          }
        >
          <div className="mobile-nav-icon-wrap">
            <BasketIcon size={22} weight="fill" />
            {totalItemCount > 0 && (
              <span className="mobile-cart-badge">
                {totalItemCount > 99 ? "99+" : totalItemCount}
              </span>
            )}
          </div>
          <span className="mobile-nav-label">Giỏ hàng</span>
        </NavLink>

        <NavLink
          to="/orders-history"
          className={({ isActive }) =>
            `mobile-nav-item ${isActive ? "active" : ""}`
          }
        >
          <div className="mobile-nav-icon-wrap">
            <ReceiptIcon size={22} weight="bold" />
          </div>
          <span className="mobile-nav-label">Đơn hàng</span>
        </NavLink>

        <NavLink
          to="/wallet"
          className={({ isActive }) =>
            `mobile-nav-item ${isActive ? "active" : ""}`
          }
        >
          <div className="mobile-nav-icon-wrap">
            <WalletIcon size={22} weight="bold" />
          </div>
          <span className="mobile-nav-label">Ví BUFU</span>
        </NavLink>
      </div>
    </nav>
  );
}

export default MobileBottomNav;
