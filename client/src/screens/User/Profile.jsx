import { useEffect, useState } from 'react'
import { Alert, Button, Col, Container, Form, Row } from 'react-bootstrap'
import {
  SignOutIcon,
  PhoneCallIcon,
  EnvelopeSimpleIcon,
  UserIcon,
  PencilSimpleIcon,
  XIcon,
  FloppyDiskIcon,
} from '@phosphor-icons/react'
import Cookies from 'js-cookie'
import { useNavigate } from 'react-router-dom'
import Header from '../../components/Header'
import Footer from '../../components/Footer'
import { authApis, USER_ENDPOINTS } from '../../configs/Apis'
import { useMyUser } from '../../contexts/MyUserContext'
import MySpinner from '../../components/MySpinner'
import './style/Profile.css'

const ROLE_LABELS = {
  ADMIN: 'Quản trị viên',
  CUSTOMER: 'Khách hàng',
  MERCHANT: 'Chủ nhà hàng',
  SHIPPER: 'Giao hàng',
}

function Profile() {
  const navigate = useNavigate()
  const { user, dispatch } = useMyUser()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({})
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    if (!user) {
      navigate('/login', { replace: true })
      return
    }

    const loadProfile = async () => {
      try {
        setLoading(true)
        const response = await authApis.get(USER_ENDPOINTS.PROFILE)
        setProfile(response.data)
        setFormData({
          fullName: response.data.fullName || '',
          email: response.data.email || '',
          phone: response.data.phone || '',
        })
      } catch {
        setError('Không thể tải thông tin tài khoản.')
      } finally {
        setLoading(false)
      }
    }

    loadProfile()
  }, [user, navigate])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSave = async () => {
    setError('')
    setSuccess('')
    setSaving(true)

    try {
      const response = await authApis.put(USER_ENDPOINTS.UPDATE(profile.id), {
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
      })

      const updatedProfile = { ...profile, ...formData }
      setProfile(updatedProfile)

      const updatedUser = { ...user, ...formData }
      Cookies.set('user', JSON.stringify(updatedUser), { path: '/' })
      dispatch({ type: 'LOGIN', payload: updatedUser })

      setSuccess('Cập nhật thông tin thành công!')
      setIsEditing(false)
    } catch (err) {
      setError(err.response?.data?.message || 'Cập nhật thất bại. Vui lòng thử lại.')
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    setFormData({
      fullName: profile.fullName || '',
      email: profile.email || '',
      phone: profile.phone || '',
    })
    setIsEditing(false)
    setError('')
    setSuccess('')
  }

  const handleLogout = () => {
    Cookies.remove('accessToken', { path: '/' })
    Cookies.remove('refreshToken', { path: '/' })
    Cookies.remove('user', { path: '/' })
    dispatch({ type: 'LOGOUT' })
    navigate('/', { replace: true })
  }

  const getInitials = (name) => {
    if (!name) return '?'
    return name
      .split(' ')
      .map((w) => w[0])
      .slice(0, 2)
      .join('')
      .toUpperCase()
  }

  if (loading) {
    return (
      <div className="profile-page">
        <Header />
        <main className="profile-main">
          <MySpinner />
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="profile-page">
      <Header />

      <main className="profile-main">
        <Container className="profile-container">
          <div className="profile-header-section">
            <div className="profile-avatar-block">
              <div className="profile-avatar">{getInitials(profile?.fullName)}</div>
              <div className="profile-identity">
                <h1 className="profile-name">{profile?.fullName}</h1>
                <p className="profile-username">@{profile?.username}</p>
                <div className="profile-roles">
                  {profile?.roles?.map((role) => (
                    <span key={role} className="role-tag">
                      {ROLE_LABELS[role] || role}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="profile-header-actions">
              {!isEditing ? (
                <Button
                  variant="outline-secondary"
                  className="profile-action-btn"
                  onClick={() => setIsEditing(true)}
                >
                  <PencilSimpleIcon size={18} weight="bold" />
                  Chỉnh sửa
                </Button>
              ) : (
                <div className="d-flex gap-2">
                  <Button
                    variant="outline-secondary"
                    className="profile-action-btn"
                    onClick={handleCancel}
                    disabled={saving}
                  >
                    <XIcon size={18} weight="bold" />
                    Hủy
                  </Button>
                  <Button
                    className="profile-action-btn profile-save-btn"
                    onClick={handleSave}
                    disabled={saving}
                  >
                    <FloppyDiskIcon size={18} weight="bold" />
                    {saving ? 'Đang lưu...' : 'Lưu'}
                  </Button>
                </div>
              )}
            </div>
          </div>

          {error && (
            <Alert variant="danger" className="profile-alert" onClose={() => setError('')} dismissible>
              {error}
            </Alert>
          )}
          {success && (
            <Alert variant="success" className="profile-alert" onClose={() => setSuccess('')} dismissible>
              {success}
            </Alert>
          )}

          <Row className="gy-4">
            <Col lg={8}>
              <div className="profile-card">
                <h2 className="card-section-title">Thông tin cá nhân</h2>

                <div className="info-grid">
                  <div className="info-item">
                    <div className="info-icon">
                      <UserIcon size={18} weight="bold" />
                    </div>
                    <div className="info-content">
                      <span className="info-label">Họ và tên</span>
                      {isEditing ? (
                        <Form.Control
                          name="fullName"
                          value={formData.fullName}
                          onChange={handleChange}
                          className="profile-input"
                          placeholder="Nhập họ và tên"
                        />
                      ) : (
                        <span className="info-value">{profile?.fullName}</span>
                      )}
                    </div>
                  </div>

                  <div className="info-item">
                    <div className="info-icon">
                      <EnvelopeSimpleIcon size={18} weight="bold" />
                    </div>
                    <div className="info-content">
                      <span className="info-label">Email</span>
                      {isEditing ? (
                        <Form.Control
                          name="email"
                          type="email"
                          value={formData.email}
                          onChange={handleChange}
                          className="profile-input"
                          placeholder="example@mail.com"
                        />
                      ) : (
                        <span className="info-value">{profile?.email}</span>
                      )}
                    </div>
                  </div>

                  <div className="info-item">
                    <div className="info-icon">
                      <PhoneCallIcon size={18} weight="bold" />
                    </div>
                    <div className="info-content">
                      <span className="info-label">Số điện thoại</span>
                      {isEditing ? (
                        <Form.Control
                          name="phone"
                          type="tel"
                          value={formData.phone}
                          onChange={handleChange}
                          className="profile-input"
                          placeholder="0912345678"
                        />
                      ) : (
                        <span className="info-value">{profile?.phone || 'Chưa cập nhật'}</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </Col>

            <Col lg={4}>
              <div className="profile-card">
                <h2 className="card-section-title">Tài khoản</h2>

                <div className="account-info-list">
                  <div className="account-row">
                    <span className="account-label">Tên đăng nhập</span>
                    <span className="account-value">@{profile?.username}</span>
                  </div>
                  <div className="account-row">
                    <span className="account-label">Ngày tạo</span>
                    <span className="account-value">{profile?.createdAt || 'N/A'}</span>
                  </div>
                  <div className="account-row">
                    <span className="account-label">Vai trò</span>
                    <span className="account-value">
                      {profile?.roles?.map((r) => ROLE_LABELS[r] || r).join(', ')}
                    </span>
                  </div>
                </div>

                <Button
                  variant="outline-danger"
                  className="logout-btn w-100 mt-4"
                  onClick={handleLogout}
                >
                  <SignOutIcon size={18} weight="bold" />
                  Đăng xuất
                </Button>
              </div>
            </Col>
          </Row>
        </Container>
      </main>

      <Footer />
    </div>
  )
}

export default Profile
