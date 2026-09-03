import { Button, Container, Image, Nav, Navbar } from "react-bootstrap";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import brandLogo from "../assets/bufu-food-logo.png";
import "./Header.css";
import { BasketIcon } from "@phosphor-icons/react";
import { useMyUser } from "../contexts/MyUserContext";
import { useCart } from "../contexts/CartContext";
import UserMenu from "./UserMenu";

function Header() {
  const navigate = useNavigate();
  const { hash, pathname } = useLocation();
  const { user } = useMyUser();
  const { totalItemCount } = useCart();
  const navClassName =
    pathname === "/"
      ? {
          "#nearest-restaurants": "is-section-active section-nearest-restaurants",
          "#popular-dishes": "is-section-active section-popular-dishes",
          "#deals": "is-section-active section-deals",
        }[hash] || ""
      : "";

  return (
    <Navbar className="site-header" expand="lg" sticky="top">
      <Container className="site-header-inner">
        <Navbar.Brand
          as={Link}
          to="/"
          className="site-brand"
        >
          <Image src={brandLogo} alt="BUFU FOOD" className="site-brand-logo" />
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="main-navigation" />
        <Navbar.Collapse id="main-navigation">
          <Nav className={`main-nav mx-lg-auto ${navClassName}`.trim()}>
            <Nav.Link as={NavLink} to="/">
              Trang chủ
            </Nav.Link>
            <Nav.Link href="/#nearest-restaurants">Gần bạn</Nav.Link>
            <Nav.Link href="/#popular-dishes">Món ngon</Nav.Link>
            <Nav.Link href="/#deals">Đang giảm giá</Nav.Link>
          </Nav>

          <div className="header-actions">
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

            {user ? (
              <UserMenu />
            ) : (
              <Button
                className="login-action"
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
