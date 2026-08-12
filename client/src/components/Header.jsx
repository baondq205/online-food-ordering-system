import { Button, Container, Dropdown, Form, Image, Nav, Navbar } from "react-bootstrap";
import { Link, NavLink, useNavigate } from "react-router-dom";
import brandLogo from "../assets/bufu-food-logo.png";
import "./Header.css";
import {
  BasketIcon,
  MapPinAreaIcon,
  SignOutIcon,
  ShieldCheckIcon,
  ReceiptIcon,
  CaretDownIcon,
  UserIcon,
} from "@phosphor-icons/react";
import { useMyUser } from "../contexts/MyUserContext";
import CustomButton from "./CustomButton";

function Header() {
  const navigate = useNavigate();
  const { user, dispatch } = useMyUser();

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
    <Navbar className="site-header" expand="lg" sticky="top">
      <Container className="site-header-inner">
        <Navbar.Brand
          as={Link}
          to="/"
          className="site-brand"
          aria-label="Trang chủ BUFU FOOD"
        >
          <Image src={brandLogo} alt="BUFU FOOD" className="site-brand-logo" />
        </Navbar.Brand>

        <Form className="header-address-search d-none d-md-flex" onSubmit={(e) => e.preventDefault()}>
          <MapPinAreaIcon size={18} weight="fill" className="location-icon" aria-hidden="true" />
          <Form.Control
            type="text"
            placeholder="Nhập địa chỉ giao hàng..."
            aria-label="Địa chỉ giao hàng"
          />
        </Form>

        <Navbar.Toggle aria-controls="main-navigation" />
        <Navbar.Collapse id="main-navigation">
          <Nav className="main-nav mx-lg-auto">
            <Nav.Link as={NavLink} to="/">
              Trang chủ
            </Nav.Link>
            <Nav.Link href="#nearest-restaurants">Gần bạn</Nav.Link>
            <Nav.Link href="#popular-dishes">Món ngon</Nav.Link>
            <Nav.Link href="#deals">Đang giảm giá</Nav.Link>
          </Nav>

          <div className="header-actions">
            <CustomButton
              variant="outline"
              onClick={() => navigate("/cart")}
              size="lg"
            >
              <BasketIcon size={24} weight="regular" />
            </CustomButton>

            {user ? (
              <Dropdown align="end" className="user-dropdown">
                <Dropdown.Toggle
                  id="user-menu-dropdown"
                  className="user-menu-toggle"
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
                  <Dropdown.Item as={Link} to="/orders" className="dropdown-action-item">
                    <ReceiptIcon size={18} weight="regular" />
                    <span>Đơn hàng của tôi</span>
                  </Dropdown.Item>
                  {(user.role === "ADMIN" || user.roles?.includes("ADMIN")) && (
                    <Dropdown.Item as={Link} to="/admin" className="dropdown-action-item">
                      <ShieldCheckIcon size={18} weight="regular" />
                      <span>Trang quản trị</span>
                    </Dropdown.Item>
                  )}
                  <Dropdown.Divider />
                  <Dropdown.Item onClick={handleLogout} className="dropdown-action-item logout-item">
                    <SignOutIcon size={18} weight="regular" />
                    <span>Đăng xuất</span>
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            ) : (
              <Button
                className="login-action"
                variant="link"
                onClick={() => navigate("/login")}
              >
                Đăng nhập
              </Button>
            )}
          </div>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default Header;
