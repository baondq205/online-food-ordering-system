import { useState } from 'react'
import { Eye } from '@phosphor-icons/react/Eye'
import { EyeSlash } from '@phosphor-icons/react/EyeSlash'
import { Alert, Button, Col, Container, Form, Image, Row } from 'react-bootstrap'
import { Link, useNavigate } from 'react-router-dom'
import brandLogo from '../../assets/bufu-food-logo.png'
import foodImage from '../../assets/login-food.png'
import { api, USER_ENDPOINTS } from '../../configs/Apis'
import MySpinner from '../../components/MySpinner'
import {
  validateFullName,
  validateUsername,
  validateEmail,
  validatePhone,
  validatePassword,
} from '../../utils/userValidation'
import './style/Register.css'

function Register() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    fullName: '',
    username: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  })

  const [fieldErrors, setFieldErrors] = useState({})
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))

    
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }))
    }
  }

  const validateFieldOnBlur = (fieldName) => {
    const value = formData[fieldName]
    let errorMsg = ''

    switch (fieldName) {
      case 'fullName':
        errorMsg = validateFullName(value)
        break
      case 'username':
        errorMsg = validateUsername(value)
        break
      case 'email':
        errorMsg = validateEmail(value)
        break
      case 'phone':
        errorMsg = validatePhone(value)
        break
      case 'password':
        errorMsg = validatePassword(value, true)
        break
      case 'confirmPassword':
        if (!value) {
          errorMsg = 'Vui lòng xác nhận lại mật khẩu'
        } else if (value !== formData.password) {
          errorMsg = 'Mật khẩu xác nhận không khớp'
        }
        break
      default:
        break
    }

    setFieldErrors((prev) => ({ ...prev, [fieldName]: errorMsg }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    
    const errors = {
      fullName: validateFullName(formData.fullName),
      username: validateUsername(formData.username),
      email: validateEmail(formData.email),
      phone: validatePhone(formData.phone),
      password: validatePassword(formData.password, true),
      confirmPassword: !formData.confirmPassword
        ? 'Vui lòng xác nhận lại mật khẩu'
        : formData.confirmPassword !== formData.password
        ? 'Mật khẩu xác nhận không khớp'
        : '',
    }

    
    const activeErrors = Object.fromEntries(
      Object.entries(errors).filter(([, val]) => Boolean(val))
    )

    if (Object.keys(activeErrors).length > 0) {
      setFieldErrors(activeErrors)
      setError('Vui lòng kiểm tra lại thông tin nhập trong biểu mẫu.')
      return
    }

    setIsSubmitting(true)

    try {
      const payload = {
        fullName: formData.fullName.trim(),
        username: formData.username.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        password: formData.password,
      }

      const response = await api.post(USER_ENDPOINTS.CREATE, payload)

      if (response.status === 201 || response.status === 200 || response.data?.success) {
        setSuccess('Đăng ký tài khoản thành công! Đang chuyển hướng đến trang đăng nhập...')
        setTimeout(() => {
          navigate('/login', { state: { registeredUsername: formData.username } })
        }, 1600)
      } else {
        setSuccess('Đăng ký tài khoản thành công! Bạn có thể đăng nhập ngay.')
        setTimeout(() => {
          navigate('/login')
        }, 1600)
      }
    } catch (requestError) {
      const status = requestError.response?.status
      const apiMessage = requestError.response?.data?.message || requestError.response?.data

      if (!requestError.response) {
        setError('Không thể kết nối đến máy chủ. Vui lòng kiểm tra lại kết nối mạng.')
      } else if (status === 409 || status === 400) {
        if (typeof apiMessage === 'string' && apiMessage.toLowerCase().includes('username')) {
          setFieldErrors((prev) => ({ ...prev, username: 'Tên đăng nhập này đã tồn tại.' }))
          setError('Tên đăng nhập đã được sử dụng. Vui lòng chọn tên đăng nhập khác.')
        } else if (typeof apiMessage === 'string' && apiMessage.toLowerCase().includes('email')) {
          setFieldErrors((prev) => ({ ...prev, email: 'Email này đã được sử dụng.' }))
          setError('Email đã được sử dụng cho một tài khoản khác.')
        } else {
          setError(typeof apiMessage === 'string' ? apiMessage : 'Đăng ký thất bại. Vui lòng kiểm tra thông tin.')
        }
      } else {
        setError(typeof apiMessage === 'string' ? apiMessage : 'Đã có lỗi xảy ra. Vui lòng thử lại sau.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="register-page">
      <Container fluid className="p-0">
        <Row className="register-layout g-0">
          <Col lg={5} className="register-form-panel">
            <div className="register-form-shell">
              <Link className="brand" to="/" aria-label="Về trang chủ BUFU FOOD">
                <Image className="brand-logo" src={brandLogo} alt="BUFU FOOD" />
              </Link>

              <header className="register-heading">
                <p className="register-kicker">Tạo tài khoản mới</p>
                <h1 id="register-title">Đăng ký</h1>
                <p>Bắt đầu hành trình thưởng thức ẩm thực tuyệt vời cùng BUFU FOOD.</p>
              </header>

              <Form className="register-form" onSubmit={handleSubmit} aria-labelledby="register-title" noValidate>
                <div className="register-form-grid">
                  <Form.Group className="form-field" controlId="fullName">
                    <Form.Label>Họ và tên</Form.Label>
                    <Form.Control
                      name="fullName"
                      type="text"
                      autoComplete="name"
                      placeholder="Nhập họ và tên"
                      value={formData.fullName}
                      onChange={handleChange}
                      onBlur={() => validateFieldOnBlur('fullName')}
                      isInvalid={Boolean(fieldErrors.fullName)}
                      disabled={isSubmitting}
                      required
                    />
                    {fieldErrors.fullName && (
                      <div className="field-error-text" role="alert">
                        {fieldErrors.fullName}
                      </div>
                    )}
                  </Form.Group>

                  <Form.Group className="form-field" controlId="username">
                    <Form.Label>Tên đăng nhập</Form.Label>
                    <Form.Control
                      name="username"
                      type="text"
                      autoComplete="username"
                      placeholder="VD: minhanh99"
                      value={formData.username}
                      onChange={handleChange}
                      onBlur={() => validateFieldOnBlur('username')}
                      isInvalid={Boolean(fieldErrors.username)}
                      disabled={isSubmitting}
                      required
                    />
                    {fieldErrors.username && (
                      <div className="field-error-text" role="alert">
                        {fieldErrors.username}
                      </div>
                    )}
                  </Form.Group>
                </div>

                <div className="register-form-grid">
                  <Form.Group className="form-field" controlId="email">
                    <Form.Label>Email</Form.Label>
                    <Form.Control
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="example@domain.com"
                      value={formData.email}
                      onChange={handleChange}
                      onBlur={() => validateFieldOnBlur('email')}
                      isInvalid={Boolean(fieldErrors.email)}
                      disabled={isSubmitting}
                      required
                    />
                    {fieldErrors.email && (
                      <div className="field-error-text" role="alert">
                        {fieldErrors.email}
                      </div>
                    )}
                  </Form.Group>

                  <Form.Group className="form-field" controlId="phone">
                    <Form.Label>Số điện thoại</Form.Label>
                    <Form.Control
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      placeholder="VD: 0986241875"
                      value={formData.phone}
                      onChange={handleChange}
                      onBlur={() => validateFieldOnBlur('phone')}
                      isInvalid={Boolean(fieldErrors.phone)}
                      disabled={isSubmitting}
                      required
                    />
                    {fieldErrors.phone && (
                      <div className="field-error-text" role="alert">
                        {fieldErrors.phone}
                      </div>
                    )}
                  </Form.Group>
                </div>

                <Form.Group className="form-field" controlId="password">
                  <Form.Label>Mật khẩu</Form.Label>
                  <div className="password-input-wrap">
                    <Form.Control
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      placeholder="Tối thiểu 6 ký tự"
                      value={formData.password}
                      onChange={handleChange}
                      onBlur={() => validateFieldOnBlur('password')}
                      isInvalid={Boolean(fieldErrors.password)}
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
                  {fieldErrors.password && (
                    <div className="field-error-text" role="alert">
                      {fieldErrors.password}
                    </div>
                  )}
                </Form.Group>

                <Form.Group className="form-field" controlId="confirmPassword">
                  <Form.Label>Xác nhận mật khẩu</Form.Label>
                  <div className="password-input-wrap">
                    <Form.Control
                      name="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      placeholder="Nhập lại mật khẩu"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      onBlur={() => validateFieldOnBlur('confirmPassword')}
                      isInvalid={Boolean(fieldErrors.confirmPassword)}
                      disabled={isSubmitting}
                      required
                    />
                    <Button
                      className="password-toggle"
                      variant="password"
                      type="button"
                      onClick={() => setShowConfirmPassword((value) => !value)}
                      aria-label={showConfirmPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                      aria-pressed={showConfirmPassword}
                    >
                      {showConfirmPassword ? (
                        <EyeSlash size={20} weight="regular" aria-hidden="true" />
                      ) : (
                        <Eye size={20} weight="regular" aria-hidden="true" />
                      )}
                    </Button>
                  </div>
                  {fieldErrors.confirmPassword && (
                    <div className="field-error-text" role="alert">
                      {fieldErrors.confirmPassword}
                    </div>
                  )}
                </Form.Group>

                {error && (
                  <Alert className="form-error" variant="danger" role="alert">
                    {error}
                  </Alert>
                )}

                {success && (
                  <Alert className="form-success" variant="success" role="alert">
                    {success}
                  </Alert>
                )}

                <Button
                  className="btn-register submit-button w-100"
                  variant="register"
                  type="submit"
                  disabled={isSubmitting}
                  aria-busy={isSubmitting}
                >
                  {isSubmitting ? <MySpinner /> : 'Tạo tài khoản'}
                </Button>
              </Form>

              <p className="signin-prompt">
                Đã có tài khoản? <Link to="/login">Đăng nhập ngay</Link>
              </p>

              <p className="register-legal">
                Bằng việc đăng ký, bạn đồng ý với <Link to="/terms">Điều khoản sử dụng</Link> và{' '}
                <Link to="/privacy">Chính sách bảo mật</Link> của BUFU FOOD.
              </p>
            </div>
          </Col>

          <Col lg={7} className="d-none d-lg-block">
            <aside className="register-visual" aria-label="Khám phá ưu đãi BUFU FOOD">
              <Image
                className="register-visual-image"
                src={foodImage}
                alt="Cơm gà nướng cùng rau xanh và chanh tươi"
                fluid
              />
              <div className="visual-scrim" />
              <div className="visual-copy">
                <p>Ưu đãi thành viên mới</p>
                <h2>Món ngon ngập tràn, ưu đãi trao tay.</h2>
                <div className="visual-note">
                  <span aria-hidden="true">-20%</span>
                  <p>Giảm ngay 20% cho đơn hàng đầu tiên khi bạn đăng ký tài khoản thành viên mới tại BUFU FOOD.</p>
                </div>
              </div>
            </aside>
          </Col>
        </Row>
      </Container>
    </main>
  )
}

export default Register