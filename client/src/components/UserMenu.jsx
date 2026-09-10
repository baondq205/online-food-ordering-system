import { useCallback, useEffect, useState } from "react";
import { Dropdown } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import {
  CaretDownIcon,
  HeartIcon,
  NewspaperClippingIcon,
  ReceiptIcon,
  ShieldCheckIcon,
  ShoppingBagIcon,
  SignOutIcon,
  UserIcon,
  WalletIcon,
  PlusCircleIcon,
  ClockCounterClockwiseIcon,
  MotorcycleIcon,
  HouseIcon,
  KeyIcon,
} from "@phosphor-icons/react";
import { useMyUser } from "../contexts/MyUserContext";
import { authApis, WALLET_ENDPOINTS } from "../configs/Apis";
import TopUpModal from "./wallet/TopUpModal";
import "./Header.css";

const checkIsShipper = (u) => {
  if (!u) return false;
  if (u.role === "SHIPPER" || u.role === "ROLE_SHIPPER") return true;
  if (Array.isArray(u.roles)) {
    return u.roles.some((r) => {
      const name = typeof r === "string" ? r : r?.name || r?.roleName || "";
      const upper = name.toUpperCase();
      return upper === "SHIPPER" || upper === "ROLE_SHIPPER";
    });
  }
  return false;
};

const formatVND = (amount) => {
  if (amount === undefined || amount === null) return "0 đ";
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(amount);
};

export function UserAvatar({ user, fallback, className = "user-avatar-badge" }) {
  const [imageError, setImageError] = useState(false);

  return (
    <div className={className}>
      {user?.avatar && !imageError ? (
        <img
          src={user.avatar}
          alt=""
          className="user-avatar-image"
          onError={() => setImageError(true)}
        />
      ) : (
        fallback
      )}
    </div>
  );
}

function UserMenu({
  user: propUser,
  onLogout,
  showHomeLink = true,
  extraMenuItems,
  adminMode = false,
}) {
  const navigate = useNavigate();
  const { user: contextUser, dispatch } = useMyUser();
  const user = propUser || contextUser;
  const [wallet, setWallet] = useState(null);
  const [showTopUpModal, setShowTopUpModal] = useState(false);
  const isShipper = checkIsShipper(user);

  const fetchWallet = useCallback(async () => {
    if (!user) return;
    try {
      const res = await authApis.get(WALLET_ENDPOINTS.GET_WALLET);
      const data = res?.data || res;
      setWallet(data);
    } catch {
      // Wallet fetch fail shouldn't break user menu
    }
  }, [user]);

  useEffect(() => {
    let ignore = false;
    const loadWallet = async () => {
      if (!user) return;
      try {
        const res = await authApis.get(WALLET_ENDPOINTS.GET_WALLET);
        const data = res?.data || res;
        if (!ignore) {
          setWallet(data);
        }
      } catch {
        // Ignore silent failure
      }
    };
    loadWallet();
    return () => {
      ignore = true;
    };
  }, [user]);

  if (!user) return null;

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
      return;
    }
    dispatch({ type: "LOGOUT" });
    navigate("/login");
  };

  const getInitial = (name) => {
    if (!name) return "U";
    const parts = name.trim().split(" ");
    return parts[parts.length - 1].charAt(0).toUpperCase();
  };

  const displayName = user.fullName || user.username;
  return (
    <>
      <Dropdown
        align="end"
        className={`user-dropdown ${adminMode ? "admin-user-dropdown" : ""}`.trim()}
      >
        <Dropdown.Toggle
          variant="light"
          className="admin-account user-menu-toggle"
        >
          <UserAvatar
            key={user.avatar || displayName}
            user={user}
            fallback={getInitial(displayName)}
          />
          <span className="user-name">
            {displayName}
          </span>
          {!adminMode && wallet?.balance !== undefined && (
            <span className="user-wallet-pill d-none d-sm-inline-flex" title="Số dư ví BFFoods">
              <WalletIcon size={13} weight="fill" />
              <span>{formatVND(wallet.balance)}</span>
            </span>
          )}
          <CaretDownIcon size={14} weight="bold" className="caret-icon" />
        </Dropdown.Toggle>

        <Dropdown.Menu
          className={`user-dropdown-menu ${
            adminMode ? "admin-user-dropdown-menu" : ""
          }`.trim()}
        >
          <div className="user-dropdown-header">
            <strong>{displayName}</strong>
            {user.email && <small>{user.email}</small>}
          </div>

          {adminMode ? (
            <>
              {showHomeLink && (
                <Dropdown.Item as={Link} to="/" className="dropdown-action-item">
                  <HouseIcon size={18} weight="regular" />
                  <span>Về trang chủ BUFU</span>
                </Dropdown.Item>
              )}
              <Dropdown.Item as={Link} to="/profile" className="dropdown-action-item">
                <UserIcon size={18} weight="regular" />
                <span>Hồ sơ cá nhân</span>
              </Dropdown.Item>
              <Dropdown.Item as={Link} to="/change-password" className="dropdown-action-item">
                <KeyIcon size={18} weight="regular" />
                <span>Đổi mật khẩu</span>
              </Dropdown.Item>
              {extraMenuItems}
            </>
          ) : (
            <>
              <div className="user-dropdown-wallet-card">
                <div
                  className="user-dropdown-wallet-info"
                  role="button"
                  onClick={() => navigate("/wallet")}
                  title="Nhấn để xem chi tiết ví"
                  style={{ cursor: "pointer" }}
                >
                  <span className="user-dropdown-wallet-label">
                    <WalletIcon size={14} weight="fill" />
                    <span>Ví BF Foods</span>
                  </span>
                  <span className="user-dropdown-wallet-balance">
                    {formatVND(wallet?.balance || 0)}
                  </span>
                </div>
                <button
                  type="button"
                  className="user-dropdown-wallet-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowTopUpModal(true);
                  }}
                  title="Nạp tiền vào ví"
                >
                  <PlusCircleIcon size={14} weight="bold" />
                  <span>Nạp tiền</span>
                </button>
              </div>
              <Dropdown.Divider />
              <Dropdown.Item as={Link} to="/wallet" className="dropdown-action-item">
                <ClockCounterClockwiseIcon size={18} weight="regular" />
                <span>Lịch sử giao dịch ví</span>
              </Dropdown.Item>
              <Dropdown.Item as={Link} to="/profile" className="dropdown-action-item">
                <UserIcon size={18} weight="regular" />
                <span>Thông tin cá nhân</span>
              </Dropdown.Item>
              <Dropdown.Item as={Link} to="/favorites" className="dropdown-action-item">
                <HeartIcon size={18} weight="regular" />
                <span>Món ăn yêu thích</span>
              </Dropdown.Item>
              <Dropdown.Item as={Link} to="/orders-history" className="dropdown-action-item">
                <ReceiptIcon size={18} weight="regular" />
                <span>Đơn hàng của tôi</span>
              </Dropdown.Item>
              <Dropdown.Item as={Link} to="/register-restaurant" className="dropdown-action-item">
                <NewspaperClippingIcon size={18} />
                <span>Đăng ký kinh doanh</span>
              </Dropdown.Item>
              {isShipper ? (
                <Dropdown.Item as={Link} to="/shipper" className="dropdown-action-item">
                  <MotorcycleIcon size={18} weight="fill" className="text-success" />
                  <span>Trang shipper</span>
                </Dropdown.Item>
              ) : (
                <Dropdown.Item as={Link} to="/register-shipper" className="dropdown-action-item">
                  <MotorcycleIcon size={18} weight="regular" />
                  <span>Đăng ký shipper</span>
                </Dropdown.Item>
              )}
              {(user.role === "ADMIN" || user.roles?.includes("ADMIN")) && (
                <Dropdown.Item as={Link} to="/admin" className="dropdown-action-item">
                  <ShieldCheckIcon size={18} weight="regular" />
                  <span>Trang quản trị</span>
                </Dropdown.Item>
              )}
              {(user.role === "MERCHANT" || user.roles?.includes("MERCHANT")) && (
                <Dropdown.Item as={Link} to="/merchant" className="dropdown-action-item">
                  <ShoppingBagIcon size={18} weight="regular" />
                  <span>Quán của tôi</span>
                </Dropdown.Item>
              )}
            </>
          )}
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

      {/* TopUpModal */}
      <TopUpModal
        show={showTopUpModal}
        onHide={() => setShowTopUpModal(false)}
        onTopUpSuccess={() => {
          fetchWallet();
        }}
      />
    </>
  );
}

export default UserMenu;
