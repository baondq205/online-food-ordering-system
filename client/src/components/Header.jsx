import { Button, Container, Form, Image, Nav, Navbar } from "react-bootstrap";
import { Link, NavLink, useNavigate } from "react-router-dom";
import brandLogo from "../assets/bufu-food-logo.png";
import "./Header.css";
import {
  BasketIcon,
  MapPinAreaIcon,
} from "@phosphor-icons/react";
import { useMyUser } from "../contexts/MyUserContext";
import CustomButton from "./CustomButton";
import UserMenu from "./UserMenu";

function Header() {
  const navigate = useNavigate();
  const { user } = useMyUser();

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
            <Button
              className="btn-header-cart"
              onClick={() => navigate("/cart")}
              aria-label="Xem giỏ hàng"
            >
              <BasketIcon size={22} weight="fill" />
            </Button>

            {user ? (
              <UserMenu />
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
