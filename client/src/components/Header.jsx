import { useState, useEffect } from "react";
import { Button, Container, Image, Nav, Navbar, Offcanvas } from "react-bootstrap";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import brandLogo from "../assets/bf-food-logo.svg";
import "./Header.css";
import {
  BasketIcon,
  ListIcon,
  HouseIcon,
  MapPinIcon,
  FireIcon,
  StarIcon,
  StorefrontIcon,
  MotorcycleIcon,
  SignInIcon,
} from "@phosphor-icons/react";
import { useMyUser } from "../contexts/MyUserContext";
import { useCart } from "../contexts/CartContext";
import UserMenu from "./UserMenu";

function Header() {
  const navigate = useNavigate();
  const { hash, pathname } = useLocation();
  const { user } = useMyUser();
  const { totalItemCount } = useCart();
  const [showMobileNav, setShowMobileNav] = useState(false);

  const isShipper = Boolean(
    user &&
      (user.role === "SHIPPER" ||
        user.role === "ROLE_SHIPPER" ||
        (Array.isArray(user.roles) &&
          user.roles.some((r) => {
            const name = typeof r === "string" ? r : r?.name || r?.roleName || "";
            const upper = name.toUpperCase();
            return upper === "SHIPPER" || upper === "ROLE_SHIPPER";
          })))
  );

  const isMerchant = Boolean(
    user &&
      (user.role === "MERCHANT" ||
        user.role === "ROLE_MERCHANT" ||
        (Array.isArray(user.roles) &&
          user.roles.some((r) => {
            const name = typeof r === "string" ? r : r?.name || r?.roleName || "";
            const upper = name.toUpperCase();
            return upper === "MERCHANT" || upper === "ROLE_MERCHANT";
          })))
  );

  // Close mobile drawer on route/hash change
  useEffect(() => {
    setShowMobileNav(false);
  }, [pathname, hash]);

  const navClassName =
    pathname === "/"
      ? {
          "#nearest-restaurants": "is-section-active section-nearest-restaurants",
          "#popular-dishes": "is-section-active section-popular-dishes",
          "#deals": "is-section-active section-deals",
        }[hash] || ""
      : "";

  return (
    <>
      <Navbar className="site-header" sticky="top">
        <Container className="site-header-inner d-flex align-items-center justify-content-between">
          {/* Brand Logo */}
          <Navbar.Brand
            as={Link}
            to="/"
            className="site-brand"
            aria-label="Trang chủ BUFU FOOD"
          >
            <Image src={brandLogo} alt="BUFU FOOD" className="site-brand-logo" />
          </Navbar.Brand>

          {/* Desktop Navigation Links */}
          <Nav className={`main-nav mx-auto d-none d-lg-flex ${navClassName}`.trim()}>
            <Nav.Link as={NavLink} to="/">
              Trang chủ
            </Nav.Link>
            <Nav.Link href="/#nearest-restaurants">Gần bạn</Nav.Link>
            <Nav.Link href="/#popular-dishes">Món ngon</Nav.Link>
            <Nav.Link href="/#deals">Đang giảm giá</Nav.Link>
          </Nav>

          {/* Right Header Actions (Both Desktop & Mobile) */}
          <div className="header-actions d-flex align-items-center gap-2 gap-sm-3">
            {/* Cart Button */}
            <Button
              className="btn-header-cart"
              onClick={() => navigate("/cart")}
              aria-label="Xem giỏ hàng"
            >
              <BasketIcon size={24} weight="fill" />
              {totalItemCount > 0 && (
                <span className="header-cart-badge">
                  {totalItemCount > 99 ? "99+" : totalItemCount}
                </span>
              )}
            </Button>

            {/* User Menu / Login Action */}
            {user ? (
              <UserMenu />
            ) : (
              <Button
                className="login-action d-none d-sm-inline-flex"
                onClick={() => navigate("/login")}
              >
                Đăng nhập
              </Button>
            )}

            {/* Mobile Hamburger Toggle Button */}
            <button
              type="button"
              className="header-mobile-toggle-btn d-lg-none"
              onClick={() => setShowMobileNav(true)}
              aria-label="Mở menu điều hướng"
            >
              <ListIcon size={22} weight="bold" />
            </button>
          </div>
        </Container>
      </Navbar>

      {/* Mobile Drawer Offcanvas */}
      <Offcanvas
        show={showMobileNav}
        onHide={() => setShowMobileNav(false)}
        placement="end"
        className="mobile-nav-offcanvas d-lg-none"
        aria-labelledby="mobile-nav-title"
      >
        <Offcanvas.Header closeButton className="mobile-offcanvas-header border-bottom">
          <Offcanvas.Title id="mobile-nav-title" className="d-flex align-items-center">
            <Image src={brandLogo} alt="BUFU FOOD" height={32} />
          </Offcanvas.Title>
        </Offcanvas.Header>

        <Offcanvas.Body className="mobile-offcanvas-body p-0 d-flex flex-column">
          <div className="mobile-offcanvas-menu p-3 flex-grow-1">
            <div className="mobile-menu-section-label">Điều hướng</div>
            <Nav className="flex-column mobile-offcanvas-nav mb-3">
              <Nav.Link
                as={Link}
                to="/"
                className={`mobile-offcanvas-link ${pathname === "/" && !hash ? "active" : ""}`}
                onClick={() => setShowMobileNav(false)}
              >
                <HouseIcon size={20} weight="bold" />
                <span>Trang chủ</span>
              </Nav.Link>

              <Nav.Link
                href="/#nearest-restaurants"
                className={`mobile-offcanvas-link ${hash === "#nearest-restaurants" ? "active" : ""}`}
                onClick={() => setShowMobileNav(false)}
              >
                <MapPinIcon size={20} weight="bold" />
                <span>Quán gần bạn</span>
              </Nav.Link>

              <Nav.Link
                href="/#popular-dishes"
                className={`mobile-offcanvas-link ${hash === "#popular-dishes" ? "active" : ""}`}
                onClick={() => setShowMobileNav(false)}
              >
                <StarIcon size={20} weight="bold" />
                <span>Món ngon nổi bật</span>
              </Nav.Link>

              <Nav.Link
                href="/#deals"
                className={`mobile-offcanvas-link ${hash === "#deals" ? "active" : ""}`}
                onClick={() => setShowMobileNav(false)}
              >
                <FireIcon size={20} weight="bold" />
                <span>Món đang giảm giá</span>
              </Nav.Link>

              <Nav.Link
                as={Link}
                to="/explore"
                className={`mobile-offcanvas-link ${pathname === "/explore" || pathname === "/restaurants" || pathname === "/dishes" ? "active" : ""}`}
                onClick={() => setShowMobileNav(false)}
              >
                <StorefrontIcon size={20} weight="bold" />
                <span>Khám phá toàn bộ</span>
              </Nav.Link>
            </Nav>

            <div className="mobile-menu-section-label">Hợp tác cùng BUFU</div>
            <Nav className="flex-column mobile-offcanvas-nav mb-3">
              {isMerchant ? (
                <Nav.Link
                  as={Link}
                  to="/merchant"
                  className="mobile-offcanvas-link"
                  onClick={() => setShowMobileNav(false)}
                >
                  <StorefrontIcon size={20} weight="bold" className="text-success" />
                  <span>Quán của tôi</span>
                </Nav.Link>
              ) : (
                <Nav.Link
                  as={Link}
                  to="/register-restaurant"
                  className="mobile-offcanvas-link"
                  onClick={() => setShowMobileNav(false)}
                >
                  <StorefrontIcon size={20} weight="bold" className="text-success" />
                  <span>Đăng ký mở quán</span>
                </Nav.Link>
              )}

              {isShipper ? (
                <Nav.Link
                  as={Link}
                  to="/shipper"
                  className="mobile-offcanvas-link"
                  onClick={() => setShowMobileNav(false)}
                >
                  <MotorcycleIcon size={20} weight="bold" className="text-success" />
                  <span>Trang shipper</span>
                </Nav.Link>
              ) : (
                <Nav.Link
                  as={Link}
                  to="/register-shipper"
                  className="mobile-offcanvas-link"
                  onClick={() => setShowMobileNav(false)}
                >
                  <MotorcycleIcon size={20} weight="bold" className="text-warning" />
                  <span>Đăng ký shipper</span>
                </Nav.Link>
              )}
            </Nav>

            {!user && (
              <div className="mobile-offcanvas-auth mt-4 pt-3 border-top">
                <Button
                  variant="success"
                  className="w-100 py-2.5 fw-bold rounded-3 mb-2 d-flex align-items-center justify-content-center gap-2"
                  onClick={() => {
                    setShowMobileNav(false);
                    navigate("/login");
                  }}
                >
                  <SignInIcon size={18} weight="bold" />
                  <span>Đăng nhập</span>
                </Button>
                <Button
                  variant="outline-secondary"
                  className="w-100 py-2 fw-semibold rounded-3"
                  onClick={() => {
                    setShowMobileNav(false);
                    navigate("/register");
                  }}
                >
                  Tạo tài khoản mới
                </Button>
              </div>
            )}
          </div>
        </Offcanvas.Body>
      </Offcanvas>
    </>
  );
}

export default Header;
