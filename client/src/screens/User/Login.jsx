import { useState } from 'react'
import { Eye } from '@phosphor-icons/react/Eye'
import { EyeSlash } from '@phosphor-icons/react/EyeSlash'
import { Alert, Button, Col, Container, Form, Image, Row } from 'react-bootstrap'
import Cookies from 'js-cookie'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import brandLogo from '../../assets/bufu-food-logo.png'
import foodImage from '../../assets/login-food.png'
import { api, authApis, endpoint, USER_ENDPOINTS } from '../../configs/Apis'
import './Login.css'
import MySpinner from '../../components/MySpinner'
import { useMyUser } from '../../contexts/MyUserContext'

function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  const { dispatch } = useMyUser()

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    const formData = new FormData(event.currentTarget)
    const username = formData.get('username')?.toString().trim()
    const password = formData.get('password')?.toString()
    const remember = formData.get('remember') === 'on'

    try {
      const { data } = await api.post(USER_ENDPOINTS.LOGIN, { username, password })
      const cookieOptions = remember
        ? { expires: 7, sameSite: 'strict', path: '/' }
        : { sameSite: 'strict', path: '/' }

      Cookies.set('accessToken', data.accessToken, cookieOptions)
      Cookies.set('refreshToken', data.refreshToken, cookieOptions)

      const response = await authApis.get(USER_ENDPOINTS.PROFILE);

      let userData = response.data;

      if (userData) {
        Cookies.set('user', JSON.stringify(userData), { path: '/' });
        dispatch({ type: 'LOGIN', payload: userData});
      } else {
        console.error("userData bị rỗng, không thể lưu!");
      }

      const destination = location.state?.from?.pathname ?? '/'
      navigate(destination, { replace: true })
    } catch (requestError) {
      const status = requestError.response?.status
      const apiMessage = requestError.response?.data?.message

      if (!requestError.response) {
        setError('Không thể kết nối đến máy chủ. Vui lòng thử lại sau.')
      } else if (status === 401 || status === 403) {
        setError('Tên đăng nhập hoặc mật khẩu chưa chính xác. Vui lòng thử lại.')
      } else {
        setError(apiMessage || 'Đăng nhập không thành công. Vui lòng thử lại.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="login-page">
      <Container fluid className="p-0">
        <Row className="login-layout g-0">
          <Col lg={5} className="login-form-panel">
            <div className="login-form-shell">
              <Link className="brand" to="/" aria-label="Về trang chủ BUFU FOOD">
                <Image className="brand-logo" src={brandLogo} alt="BUFU FOOD" />
              </Link>

              <header className="login-heading">
                <p className="login-kicker">Chào bạn trở lại</p>
                <h1 id="login-title">Đăng nhập</h1>
                <p>Tiếp tục khám phá những bữa ăn ngon quanh bạn.</p>
              </header>

              <Form className="login-form" onSubmit={handleSubmit} aria-labelledby="login-title">
                <Form.Group className="form-field" controlId="username">
                  <Form.Label>Tên đăng nhập</Form.Label>
                  <Form.Control
                    name="username"
                    type="text"
                    autoComplete="username"
                    placeholder="Nhập tên đăng nhập"
                    disabled={isSubmitting}
                    required
                  />
                </Form.Group>

                <Form.Group className="form-field" controlId="password">
                  <div className="password-label-row">
                    <Form.Label>Mật khẩu</Form.Label>
                    <Link to="/forgot-password">Quên mật khẩu?</Link>
                  </div>
                  <div className="password-input-wrap">
                    <Form.Control
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      placeholder="Nhập mật khẩu"
                      minLength={6}
                      disabled={isSubmitting}
                      required
                    />
                    <Button
                      className="password-toggle"
                      variant="password"
                      type="button"
                      onClick={() => setShowPassword((value) => !value)}
                      aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                      aria-pressed={showPassword}
                    >
                      {showPassword ? (
                        <EyeSlash size={20} weight="regular" aria-hidden="true" />
                      ) : (
                        <Eye size={20} weight="regular" aria-hidden="true" />
                      )}
                    </Button>
                  </div>
                </Form.Group>

                <Form.Check
                  className="remember-row"
                  id="remember"
                  name="remember"
                  type="checkbox"
                  label="Ghi nhớ đăng nhập"
                  disabled={isSubmitting}
                />

                {error && (
                  <Alert className="form-error" variant="danger" role="alert">
                    {error}
                  </Alert>
                )}

                <Button
                  className="submit-button w-100"
                  variant="login"
                  type="submit"
                  disabled={isSubmitting}
                  aria-busy={isSubmitting}
                >
                  {isSubmitting ? <MySpinner /> : 'Đăng nhập'}
                </Button>
              </Form>

              <p className="signup-prompt">
                Chưa có tài khoản? <Link to="/register">Đăng ký ngay</Link>
              </p>

              <p className="login-legal">
                Bằng việc tiếp tục, bạn đồng ý với <Link to="/terms">Điều khoản sử dụng</Link> và{' '}
                <Link to="/privacy">Chính sách bảo mật</Link>.
              </p>
            </div>
          </Col>

          <Col lg={7} className="d-none d-lg-block">
            <aside className="login-visual" aria-label="Giới thiệu BUFU FOOD">
              <Image
                className="login-visual-image"
                src={foodImage}
                alt="Cơm gà nướng cùng rau xanh và chanh tươi"
                fluid
              />
              <div className="visual-scrim" />
              <div className="visual-copy">
                <p>Món ngon gần bạn</p>
                <h2>Bữa tối nóng hổi, chỉ vài chạm là tới.</h2>
                <div className="visual-note">
                  <span aria-hidden="true">30&apos;</span>
                  <p>Thời gian giao hàng dự kiến tại khu vực của bạn</p>
                </div>
              </div>
            </aside>
          </Col>
        </Row>
      </Container>
    </main>
  )
}

export default Login
