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
} from "@phosphor-icons/react";
import { useMyUser } from "../contexts/MyUserContext";

function UserMenu() {
  const navigate = useNavigate();
  const { user, dispatch } = useMyUser();

  if (!user) return null;

  const handleLogout = () => {
    dispatch({ type: "LOGOUT" });
    navigate("/login");
  };

  const getInitial = (name) => {
    if (!name) return "U";
    const parts = name.trim().split(" ");
    return parts[parts.length - 1].charAt(0).toUpperCase();
  };

  return (
    <Dropdown align="end" className="user-dropdown">
      <Dropdown.Toggle
        variant="light"
        className="admin-account user-menu-toggle"
      >
        <div className="user-avatar-badge">
          {getInitial(user.fullName || user.username)}
        </div>
        <span className="user-name">{user.fullName || user.username}</span>
        <CaretDownIcon size={14} weight="bold" className="caret-icon" />
      </Dropdown.Toggle>

      <Dropdown.Menu className="user-dropdown-menu">
        <div className="user-dropdown-header">
          <strong>{user.fullName || user.username}</strong>
          {user.email && <small>{user.email}</small>}
        </div>
        <Dropdown.Divider />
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
        <Dropdown.Item
          as={Link}
          to="/register-restaurant"
          className="dropdown-action-item"
        >
          <NewspaperClippingIcon size={18} />
          <span>Đăng ký kinh doanh</span>
        </Dropdown.Item>
        {(user.role === "ADMIN" || user.roles?.includes("ADMIN")) && (
          <Dropdown.Item as={Link} to="/admin" className="dropdown-action-item">
            <ShieldCheckIcon size={18} weight="regular" />
            <span>Trang quản trị</span>
          </Dropdown.Item>
        )}
        {(user.role === "MERCHANT" || user.roles?.includes("MERCHANT")) && (
          <Dropdown.Item
            as={Link}
            to="/merchant"
            className="dropdown-action-item"
          >
            <ShoppingBagIcon size={18} weight="regular" />
            <span>Quán của tôi</span>
          </Dropdown.Item>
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
  );
}

export default UserMenu;
