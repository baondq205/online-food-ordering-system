import {
  PhoneCallIcon,
  MapPinAreaIcon,
  EnvelopeSimpleIcon,
  StorefrontIcon,
  MotorcycleIcon,
  FacebookLogoIcon,
  InstagramLogoIcon,
  TiktokLogoIcon,
  YoutubeLogoIcon,
  ShieldCheckIcon,
} from "@phosphor-icons/react";
import { Col, Container, Image, Row } from "react-bootstrap";
import { Link } from "react-router-dom";
import { useMyUser } from "../contexts/MyUserContext";
import brandIcon from "../assets/bf-food-icon.svg";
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
          <Col lg={4} md={6}>
            <Link to="/" className="footer-brand" aria-label="Trang chủ BF FOODS">
              <Image src={brandIcon} alt="BF FOODS" className="footer-brand-logo-icon" />
              <div className="footer-brand-copy">
                <span className="footer-brand-title">BF FOODS</span>
                <span className="footer-brand-tagline">Món ngon giao tận nơi</span>
              </div>
            </Link>
            <p className="footer-intro">
              Hệ thống đặt món và giao đồ ăn trực tuyến hàng đầu. Món ngon từ những gian bếp chất lượng được giao nhanh chóng đến tận cửa nhà bạn.
            </p>
            <div className="footer-contact-list">
              <div className="footer-contact-item">
                <MapPinAreaIcon size={18} weight="fill" className="footer-contact-icon" />
                <span>Nhà Bè, Tp. Hồ Chí Minh</span>
              </div>
              <div className="footer-contact-item">
                <PhoneCallIcon size={18} weight="fill" className="footer-contact-icon" />
                <a href="tel:19001234">1900 1234 (Hỗ trợ 24/7)</a>
              </div>
              <div className="footer-contact-item">
                <EnvelopeSimpleIcon size={18} weight="fill" className="footer-contact-icon" />
                <a href="mailto:support@bffoods.vn">support@bffoods.vn</a>
              </div>
            </div>
          </Col>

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

          <Col lg={3} sm={6} xs={6}>
            <h5 className="footer-col-title">Hợp tác & Đồng hành</h5>
            <nav className="footer-links" aria-label="Hợp tác">
              {isMerchant ? (
                <Link to="/merchant" className="d-flex align-items-center gap-1.5">
                  <StorefrontIcon size={16} weight="bold" className="text-warning" />
                  <span>Quán của tôi</span>
                </Link>
              ) : (
                <Link to="/register-restaurant" className="d-flex align-items-center gap-1.5">
                  <StorefrontIcon size={16} weight="bold" className="text-warning" />
                  <span>Đăng ký mở quán</span>
                </Link>
              )}

              {isShipper ? (
                <Link to="/shipper" className="d-flex align-items-center gap-1.5">
                  <MotorcycleIcon size={16} weight="bold" className="text-warning" />
                  <span>Trang shipper</span>
                </Link>
              ) : (
                <Link to="/register-shipper" className="d-flex align-items-center gap-1.5">
                  <MotorcycleIcon size={16} weight="bold" className="text-warning" />
                  <span>Đăng ký shipper</span>
                </Link>
              )}
              <Link to="/profile">Tài khoản khách hàng</Link>
              <a href="#merchant">Dành cho chủ nhà hàng</a>
            </nav>
          </Col>

          <Col lg={3} md={6}>
            <h5 className="footer-col-title">Kết nối với BUFU</h5>
            <p className="footer-social-copy">
              Theo dõi chúng tôi để cập nhật mã giảm giá và món ngon mới mỗi ngày.
            </p>
            <div className="footer-social-links">
              <a href="#facebook" aria-label="Facebook" className="social-icon-btn">
                <FacebookLogoIcon size={20} weight="fill" />
              </a>
              <a href="#instagram" aria-label="Instagram" className="social-icon-btn">
                <InstagramLogoIcon size={20} weight="fill" />
              </a>
              <a href="#tiktok" aria-label="TikTok" className="social-icon-btn">
                <TiktokLogoIcon size={20} weight="fill" />
              </a>
              <a href="#youtube" aria-label="YouTube" className="social-icon-btn">
                <YoutubeLogoIcon size={20} weight="fill" />
              </a>
            </div>

            <div className="footer-trust-badge mt-4">
              <ShieldCheckIcon size={20} weight="fill" className="text-warning" />
              <span>Giao dịch an toàn & Cam kết tươi ngon</span>
            </div>
          </Col>
        </Row>

        <div className="footer-bottom">
          <div className="footer-copyright">
            © 2026 <strong>BF FOODS</strong>. Tất cả quyền được bảo lưu.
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
