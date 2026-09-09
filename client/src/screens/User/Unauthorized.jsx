import { Link, useNavigate } from "react-router-dom";
import { House, ArrowLeft, ShieldWarning } from "@phosphor-icons/react";
import shieldImg from "../../assets/unauthorized-shield.jpg";
import "./style/Unauthorized.css";

function Unauthorized() {
  const navigate = useNavigate();

  return (
    <main className="unauthorized-page" id="unauthorized-page">
      <div className="unauthorized-card">
        {/* Illustration */}
        <div className="unauthorized-illustration">
          <img
            src={shieldImg}
            alt="Biểu tượng khiên bảo mật"
            draggable="false"
          />
        </div>

        {/* Error code badge */}
        <div className="unauthorized-code">
          <ShieldWarning size={16} weight="bold" aria-hidden="true" />
          LỖI 403
        </div>

        {/* Heading */}
        <h1 className="unauthorized-title">
          Không có quyền truy cập
        </h1>

        {/* Description */}
        <p className="unauthorized-description">
          Bạn không có quyền truy cập vào trang này.
          Vui lòng liên hệ quản trị viên nếu bạn cho rằng đây là nhầm lẫn.
        </p>

        {/* Action buttons */}
        <div className="unauthorized-actions">
          <Link to="/" className="unauthorized-btn-home" id="unauthorized-go-home">
            <House size={20} weight="bold" aria-hidden="true" />
            Về trang chủ
          </Link>

          <button
            type="button"
            className="unauthorized-btn-back"
            id="unauthorized-go-back"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft size={18} weight="bold" aria-hidden="true" />
            Quay lại
          </button>
        </div>

        {/* Divider */}
        <div className="unauthorized-divider" aria-hidden="true" />

        {/* Help text */}
        <p className="unauthorized-help">
          Bạn cần đăng nhập bằng tài khoản khác?{" "}
          <Link to="/login">Đăng nhập</Link>
        </p>
      </div>
    </main>
  );
}

export default Unauthorized;
