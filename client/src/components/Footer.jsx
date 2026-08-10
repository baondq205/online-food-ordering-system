import { FacebookLogo } from '@phosphor-icons/react/FacebookLogo'
import { InstagramLogo } from '@phosphor-icons/react/InstagramLogo'
import { MapPin } from '@phosphor-icons/react/MapPin'
import { Phone } from '@phosphor-icons/react/Phone'
import { Col, Container, Image, Row } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import brandLogo from '../assets/bufu-food-logo.png'
import './Footer.css'

function Footer() {
  return (
    <footer className="site-footer">
      <Container className="footer-shell">
        <Row className="footer-main gy-5">
          <Col lg={5}>
            <Link to="/" className="footer-brand" aria-label="Trang chủ BUFU FOOD">
              <Image src={brandLogo} alt="BUFU FOOD" />
            </Link>
            <p className="footer-intro">
              Món ngon từ những gian bếp bạn yêu thích, giao nhanh đến tận cửa.
            </p>
            <div className="footer-contact">
              <span><MapPin size={18} aria-hidden="true" /> Hà Nội, Việt Nam</span>
              <a href="tel:19001234"><Phone size={18} aria-hidden="true" /> 1900 1234</a>
            </div>
          </Col>

          <Col xs={6} lg={2}>
            <h2>Khám phá</h2>
            <nav className="footer-links" aria-label="Khám phá">
              <a href="#popular">Món nổi bật</a>
              <a href="#categories">Danh mục</a>
              <a href="#how-it-works">Cách đặt món</a>
            </nav>
          </Col>

          <Col xs={6} lg={2}>
            <h2>Hỗ trợ</h2>
            <nav className="footer-links" aria-label="Hỗ trợ">
              <Link to="/help">Trung tâm hỗ trợ</Link>
              <Link to="/terms">Điều khoản</Link>
              <Link to="/privacy">Bảo mật</Link>
            </nav>
          </Col>

          <Col lg={3}>
            <h2>Theo dõi BUFU</h2>
            <p className="footer-social-copy">Ưu đãi mới và món ngon mỗi tuần.</p>
            <div className="social-links">
              <a href="#facebook" aria-label="Facebook"><FacebookLogo size={21} /></a>
              <a href="#instagram" aria-label="Instagram"><InstagramLogo size={21} /></a>
            </div>
          </Col>
        </Row>

        <div className="footer-bottom">
          <span>© 2026 BUFU FOOD. All rights reserved.</span>
          <span>Đặt món vui, ăn món ngon.</span>
        </div>
      </Container>
    </footer>
  )
}

export default Footer
