import {
  FacebookLogo,
  InstagramLogo,
  YoutubeLogo,
  TiktokLogo,
  MapPin,
  Phone,
  EnvelopeSimple,
  ShieldCheck,
  Motorcycle,
  Storefront,
} from "@phosphor-icons/react";
import { Col, Container, Image, Row } from "react-bootstrap";
import { Link } from "react-router-dom";
import { useMyUser } from "../contexts/MyUserContext";
import brandLogo from "../assets/bf-food-logo.svg";
import "./Footer.css";

function Footer() {
  const { user } = useMyUser();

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
  return (
    <footer className="site-footer">
      <Container className="footer-shell">
        <Row className="footer-main gy-4 gy-lg-5">
          {/* Cột 1: Thông tin thương hiệu */}
          <Col lg={4} md={6}>
            <Link to="/" className="footer-brand" aria-label="Trang chủ BUFU FOOD">
              <Image src={brandLogo} alt="BUFU FOOD" className="footer-brand-img" />
            </Link>
            <p className="footer-intro">
              Hệ thống đặt món và giao đồ ăn trực tuyến hàng đầu. Món ngon từ những gian bếp chất lượng được giao nhanh chóng đến tận cửa nhà bạn.
            </p>
            <div className="footer-contact-list">
              <div className="footer-contact-item">
                <MapPin size={18} weight="fill" className="footer-contact-icon" />
                <span>Số 128 Nguyễn Đình Chiểu, Quận 3, TP. Hồ Chí Minh</span>
              </div>
              <div className="footer-contact-item">
                <Phone size={18} weight="fill" className="footer-contact-icon" />
                <a href="tel:19001234">1900 1234 (Hỗ trợ 24/7)</a>
              </div>
              <div className="footer-contact-item">
                <EnvelopeSimple size={18} weight="fill" className="footer-contact-icon" />
                <a href="mailto:support@bufufood.vn">support@bufufood.vn</a>
              </div>
            </div>
          </Col>

          {/* Cột 2: Khám phá */}
          <Col lg={2} sm={6} xs={6}>
            <h5 className="footer-col-title">Khám phá</h5>
            <nav className="footer-links" aria-label="Khám phá">
              <Link to="/">Trang chủ</Link>
              <a href="#popular-dishes">Món ngon nổi bật</a>
              <a href="#nearest-restaurants">Quán ăn gần bạn</a>
              <a href="#deals">Khuyến mãi Flash Deal</a>
              <Link to="/cart">Giỏ hàng của bạn</Link>
            </nav>
          </Col>

          {/* Cột 3: Hợp tác & Đối tác */}
          <Col lg={3} sm={6} xs={6}>
            <h5 className="footer-col-title">Hợp tác & Đồng hành</h5>
            <nav className="footer-links" aria-label="Hợp tác">
              {isMerchant ? (
                <Link to="/merchant" className="d-flex align-items-center gap-1.5">
                  <Storefront size={16} weight="bold" className="text-success" />
                  <span>Quán của tôi</span>
                </Link>
              ) : (
                <Link to="/register-restaurant" className="d-flex align-items-center gap-1.5">
                  <Storefront size={16} weight="bold" className="text-warning" />
                  <span>Đăng ký mở quán</span>
                </Link>
              )}

              {isShipper ? (
                <Link to="/shipper" className="d-flex align-items-center gap-1.5">
                  <Motorcycle size={16} weight="bold" className="text-success" />
                  <span>Trang shipper</span>
                </Link>
              ) : (
                <Link to="/register-shipper" className="d-flex align-items-center gap-1.5">
                  <Motorcycle size={16} weight="bold" className="text-warning" />
                  <span>Đăng ký shipper</span>
                </Link>
              )}
              <Link to="/profile">Tài khoản khách hàng</Link>
              <a href="#merchant">Dành cho chủ nhà hàng</a>
            </nav>
          </Col>

          {/* Cột 4: Kết nối & An tâm */}
          <Col lg={3} md={6}>
            <h5 className="footer-col-title">Kết nối với BUFU</h5>
            <p className="footer-social-copy">
              Theo dõi chúng tôi để cập nhật mã giảm giá và món ngon mới mỗi ngày.
            </p>
            <div className="footer-social-links">
              <a href="#facebook" aria-label="Facebook" className="social-icon-btn">
                <FacebookLogo size={20} weight="fill" />
              </a>
              <a href="#instagram" aria-label="Instagram" className="social-icon-btn">
                <InstagramLogo size={20} weight="fill" />
              </a>
              <a href="#tiktok" aria-label="TikTok" className="social-icon-btn">
                <TiktokLogo size={20} weight="fill" />
              </a>
              <a href="#youtube" aria-label="YouTube" className="social-icon-btn">
                <YoutubeLogo size={20} weight="fill" />
              </a>
            </div>

            <div className="footer-trust-badge mt-4">
              <ShieldCheck size={20} weight="fill" className="text-success" />
              <span>Giao dịch an toàn & Cam kết tươi ngon</span>
            </div>
          </Col>
        </Row>

        {/* Chân trang bản quyền */}
        <div className="footer-bottom">
          <div className="footer-copyright">
            © 2026 <strong>BUFU FOOD</strong>. Tất cả quyền được bảo lưu.
          </div>
          <div className="footer-bottom-links">
            <a href="#terms">Điều khoản sử dụng</a>
            <span className="dot-divider">•</span>
            <a href="#privacy">Chính sách bảo mật</a>
            <span className="dot-divider">•</span>
            <a href="#help">Quy chế hoạt động</a>
          </div>
        </div>
      </Container>
    </footer>
  );
}

export default Footer;
