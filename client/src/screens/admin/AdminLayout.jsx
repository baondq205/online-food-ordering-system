import { useState } from 'react'
import { Outlet, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { Button, Dropdown, Image, Nav, Offcanvas } from 'react-bootstrap'
import { SquaresFour, Receipt, Storefront, BowlFood, Tag, Users, Motorcycle, Ticket, CreditCard, Wallet, Star, ShieldCheck, ChartBar, Gear, List, MagnifyingGlass, Bell, SignOut, UserCircle, Key, CaretLeft, CaretRight } from '@phosphor-icons/react'
import brandLogo from '../../assets/bufu-food-logo.png'
import { useMyUser } from '../../configs/MyUserContext'
import './admin.css'

const links = [
  ['Tổng quan', '/admin', SquaresFour], ['Đơn hàng', '/admin/orders', Receipt], ['Nhà hàng', '/admin/restaurants', Storefront], ['Món ăn', '/admin/foods', BowlFood], ['Danh mục món ăn', '/admin/categories', Tag], ['Người dùng', '/admin/users', Users], ['Shipper', '/admin/shippers', Motorcycle], ['Khuyến mãi', '/admin/promotions', Ticket], ['Thanh toán', '/admin/payments', CreditCard], ['Ví và giao dịch', '/admin/transactions', Wallet], ['Đánh giá', '/admin/reviews', Star], ['Vai trò và quyền hạn', '/admin/roles', ShieldCheck], ['Báo cáo thống kê', '/admin/reports', ChartBar], ['Cài đặt', '/admin/settings', Gear],
]

function SidebarContent({ collapsed, closeMobile }) {
  return <div className="sidebar-content"><div className="admin-brand"><div className="admin-brand__mark"><Image className="admin-brand__logo" src={brandLogo} alt="BUFU FOOD" /></div><span className="admin-brand__label">Bảng điều khiển quản trị</span></div><Nav className="admin-nav flex-column">{links.map(([label, to, Icon]) => <Nav.Link as={NavLink} end={to === '/admin'} to={to} key={to} onClick={closeMobile} title={collapsed ? label : undefined}><Icon size={20} weight="regular" aria-hidden="true"/><span>{label}</span></Nav.Link>)}</Nav><div className="sidebar-meta"><span>Hệ thống</span><strong>Hoạt động ổn định</strong></div></div>
}

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('bufu-admin-sidebar') === 'collapsed')
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation(); const navigate = useNavigate(); const { user } = useMyUser()
  const current = links.find(([, to]) => to === location.pathname)?.[0] || 'Quản trị hệ thống'
  const toggleSidebar = () => {
    if (window.innerWidth < 992) return setMobileOpen(true)
    setCollapsed(currentState => {
      const nextState = !currentState
      localStorage.setItem('bufu-admin-sidebar', nextState ? 'collapsed' : 'expanded')
      return nextState
    })
  }
  return <div className={`admin-shell ${collapsed ? 'sidebar-collapsed' : ''}`}>
    <aside id="admin-navigation" className="admin-sidebar d-none d-lg-flex"><SidebarContent collapsed={collapsed} /></aside>
    <Offcanvas show={mobileOpen} onHide={() => setMobileOpen(false)} placement="start" backdrop scroll={false} className="admin-mobile-nav"><Offcanvas.Header closeButton closeLabel="Đóng menu"/><Offcanvas.Body><SidebarContent closeMobile={() => setMobileOpen(false)} /></Offcanvas.Body></Offcanvas>
    <div className="admin-workspace">
      <header className="admin-topbar">
        <div className="topbar-left"><Button variant="light" className="icon-button sidebar-toggle" onClick={toggleSidebar} aria-label={collapsed ? 'Mở rộng thanh điều hướng' : 'Thu gọn thanh điều hướng'} aria-expanded={!collapsed} aria-controls="admin-navigation">{collapsed ? <CaretRight className="desktop-toggle-icon" size={20}/> : <CaretLeft className="desktop-toggle-icon" size={20}/>}<List className="mobile-toggle-icon" size={20}/></Button><div className="breadcrumb-title"><span>BUFU Admin</span><strong>{current}</strong></div></div>
        <div className="topbar-actions"><button className="quick-search" type="button" onClick={() => document.querySelector('.admin-search input')?.focus()}><MagnifyingGlass size={18}/><span>Tìm nhanh</span><kbd>Ctrl K</kbd></button><Button variant="light" className="icon-button notification-button" aria-label="Thông báo"><Bell size={20}/><i /></Button><Dropdown align="end"><Dropdown.Toggle variant="light" className="admin-account"><span className="avatar">{(user?.fullName || 'Quản trị').slice(0,1)}</span><span><strong>{user?.fullName || 'Minh Quân'}</strong><small>Quản trị viên</small></span></Dropdown.Toggle><Dropdown.Menu><Dropdown.Item><UserCircle size={18}/> Hồ sơ cá nhân</Dropdown.Item><Dropdown.Item><Key size={18}/> Đổi mật khẩu</Dropdown.Item><Dropdown.Divider/><Dropdown.Item onClick={() => navigate('/login')} className="text-danger"><SignOut size={18}/> Đăng xuất</Dropdown.Item></Dropdown.Menu></Dropdown></div>
      </header>
      <main className="admin-main"><Outlet /></main>
    </div>
  </div>
}
