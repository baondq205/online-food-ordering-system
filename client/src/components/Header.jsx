import { MapPin } from '@phosphor-icons/react/MapPin'
import { ShoppingBag } from '@phosphor-icons/react/ShoppingBag'
import { Badge, Button, Container, Image, Nav, Navbar } from 'react-bootstrap'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import brandLogo from '../assets/bufu-food-logo.png'
import './Header.css'
import { MapPinAreaIcon } from '@phosphor-icons/react'
import { useMyUser } from '../contexts/MyUserContext'

function Header() {
  const navigate = useNavigate()
  const { user } = useMyUser() 

  return (
    <Navbar className="site-header" expand="lg" sticky="top">
      <Container className="site-header-inner">
        <Navbar.Brand as={Link} to="/" className="site-brand" aria-label="Trang chủ BUFU FOOD">
          <Image src={brandLogo} alt="BUFU FOOD" className="site-brand-logo" />
        </Navbar.Brand>

        <button className="delivery-location d-none d-md-flex" type="button">
          <MapPinAreaIcon size={19} weight="fill" aria-hidden="true" />
          <span>
            <small>Giao đến</small>
            <strong>Đại học Mở</strong>
          </span>
        </button>

        <Navbar.Toggle aria-controls="main-navigation" />
        <Navbar.Collapse id="main-navigation">
          <Nav className="main-nav mx-lg-auto">
            <Nav.Link as={NavLink} to="/">Trang chủ</Nav.Link>
            <Nav.Link href="#popular">Món ngon</Nav.Link>
            <Nav.Link href="#how-it-works">Cách đặt món</Nav.Link>
          </Nav>

          <div className="header-actions">
            <div>{user ? `Xin chào, ${user.fullName}` : ''}</div>
            <Button className="login-action" variant="link" onClick={() => navigate('/login')}>
              Đăng nhập
            </Button>
            <Button className="cart-action" variant="cart" aria-label="Giỏ hàng, chưa có món">
              <ShoppingBag size={21} weight="regular" aria-hidden="true" />
              <span>Giỏ hàng</span>
              <Badge className="cart-count">0</Badge>
            </Button>
          </div>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  )
}

export default Header
