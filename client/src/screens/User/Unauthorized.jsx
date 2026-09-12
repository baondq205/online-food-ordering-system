import { Link, useNavigate } from "react-router-dom";
import { House, ArrowLeft, ShieldWarning, ShieldWarningIcon, HouseIcon, ArrowLeftIcon } from "@phosphor-icons/react";
import shieldImg from "../../assets/unauthorized-shield.jpg";
import "./style/Unauthorized.css";

function Unauthorized() {
  const navigate = useNavigate();

  return (
    <main className="unauthorized-page" id="unauthorized-page">
      <div className="unauthorized-card">
        <div className="unauthorized-illustration">
          <img
            src={shieldImg}
            alt="Biểu tượng khiên bảo mật"
            draggable="false"
          />
        </div>

        <div className="unauthorized-code">
          <ShieldWarningIcon size={16} weight="bold" aria-hidden="true" />
          LỖI 403
        </div>

        <h1 className="unauthorized-title">
          Không có quyền truy cập
        </h1>

        <p className="unauthorized-description">
          Bạn không có quyền truy cập vào trang này.
          Vui lòng liên hệ quản trị viên nếu bạn cho rằng đây là nhầm lẫn.
        </p>

        <div className="unauthorized-actions">
          <Link to="/" className="unauthorized-btn-home" id="unauthorized-go-home">
            <HouseIcon size={20} weight="bold" aria-hidden="true" />
            Về trang chủ
          </Link>

          <button
            type="button"
            className="unauthorized-btn-back"
            id="unauthorized-go-back"
            onClick={() => navigate(-1)}
          >
            <ArrowLeftIcon size={18} weight="bold" aria-hidden="true" />
            Quay lại
          </button>
        </div>

        <div className="unauthorized-divider" aria-hidden="true" />

        <p className="unauthorized-help">
          Bạn cần đăng nhập bằng tài khoản khác?{" "}
          <Link to="/login">Đăng nhập</Link>
        </p>
      </div>
    </main>
  );
}

export default Unauthorized;
