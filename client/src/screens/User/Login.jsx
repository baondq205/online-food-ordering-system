import { useState } from "react";
import { Eye, EyeSlash } from "@phosphor-icons/react";
import { Alert, Button, Form, Image, Spinner } from "react-bootstrap";
import Cookies from "js-cookie";
import { Link, useLocation, useNavigate } from "react-router-dom";
import brandLogo from "../../assets/bf-foods-logo.jpg";
import { api, authApis, USER_ENDPOINTS } from "../../configs/Apis";
import "./style/Login.css";
import MySpinner from "../../components/MySpinner";
import { useMyUser } from "../../contexts/MyUserContext";
import CustomButton from "../../components/CustomButton";
import { getRedirectPathByRole } from "../../utils/roleUtils";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const { dispatch } = useMyUser();

  const redirectPath = location.state?.from || "/";

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    const username = formData.get("username")?.toString().trim();
    const password = formData.get("password")?.toString();
    const remember = formData.get("remember") === "on";

    try {
      const { data } = await api.post(USER_ENDPOINTS.LOGIN, {
        username,
        password,
      });
      const cookieOptions = remember
        ? { expires: 7, sameSite: "strict", path: "/" }
        : { sameSite: "strict", path: "/" };

      Cookies.set("accessToken", data.accessToken, cookieOptions);
      Cookies.set("refreshToken", data.refreshToken, cookieOptions);

      const response = await authApis.get(USER_ENDPOINTS.PROFILE);

      let userData = response.data;

      if (userData) {
        Cookies.set("user", JSON.stringify(userData), { path: "/" });
        dispatch({ type: "LOGIN", payload: userData });
      } else {
        console.error("userData bị rỗng, không thể lưu!");
      }

      const path = getRedirectPathByRole(userData.roles);
      navigate(path, { replace: true });

    } catch (requestError) {
      const status = requestError.response?.status;
      const apiMessage = requestError.response?.data?.message;

      if (!requestError.response) {
        setError("Không thể kết nối đến máy chủ. Vui lòng thử lại sau.");
      } else if (status === 401 || status === 403) {
        setError(
          "Tên đăng nhập hoặc mật khẩu chưa chính xác. Vui lòng thử lại.",
        );
      } else {
        setError(apiMessage || "Đăng nhập không thành công. Vui lòng thử lại.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="login-page d-flex align-items-center justify-content-center min-vh-100 px-3 py-4">
      <div className="login-card w-100">
        <div className="brand-header text-center mb-4">
          <Link
            to="/"
            className="d-inline-block mb-3"
            aria-label="Về trang chủ BUFU FOOD"
          >
            <Image src={brandLogo} alt="BUFU FOOD" className="brand-logo" />
          </Link>
          <h1 className="login-title mb-1" id="login-title">
            ĐĂNG NHẬP
          </h1>
          <p className="login-subtitle text-muted mb-0">
            Chào mừng bạn quay trở lại
          </p>
        </div>

        <Form
          className="login-form"
          onSubmit={handleSubmit}
          aria-labelledby="login-title"
        >
          <Form.Group className="mb-3" controlId="username">
            <Form.Label className="form-label">
              Tên đăng nhập / Email
            </Form.Label>
            <Form.Control
              name="username"
              type="text"
              autoComplete="username"
              placeholder="Nhập tên đăng nhập hoặc email"
              disabled={isSubmitting}
              required
              className="custom-input"
            />
          </Form.Group>

          <Form.Group className="mb-3" controlId="password">
            <Form.Label className="form-label">Mật khẩu</Form.Label>
            <div className="password-input-wrap">
              <Form.Control
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Nhập mật khẩu"
                minLength={6}
                disabled={isSubmitting}
                required
                className="custom-input"
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                aria-pressed={showPassword}
                tabIndex={-1}
              >
                {showPassword ? (
                  <EyeSlash size={20} weight="regular" aria-hidden="true" />
                ) : (
                  <Eye size={20} weight="regular" aria-hidden="true" />
                )}
              </button>
            </div>
          </Form.Group>

          <div className="d-flex align-items-center justify-content-between mb-4 remember-forgot-row">
            <Form.Check
              id="remember"
              name="remember"
              type="checkbox"
              label="Ghi nhớ đăng nhập"
              disabled={isSubmitting}
              className="remember-checkbox"
            />
            <Link to="/forgot-password" className="forgot-password-link">
              Quên mật khẩu?
            </Link>
          </div>

          {error && (
            <Alert className="form-error mb-3" variant="danger" role="alert">
              {error}
            </Alert>
          )}
          <CustomButton type="submit" variant="primary" className="submit-btn w-100 mb-3" disabled={isSubmitting}>
            {isSubmitting ? <Spinner as="span" animation="border" size="sm" /> : "Đăng nhập"}
          </CustomButton>
        </Form>

        <p className="signup-prompt text-center mb-0">
          Chưa có tài khoản?{" "}
          <Link to="/register" className="signup-link">
            Đăng ký
          </Link>
        </p>
      </div>
    </main>
  );
}

export default Login;
