import { Dropdown } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import {
  BellIcon,
  ReceiptIcon,
  ChecksIcon,
  TrashIcon,
  ClockIcon,
  ArrowRightIcon,
} from "@phosphor-icons/react";
import "./NotificationDropdown.css";

function timeAgo(dateString) {
  if (!dateString) return "";
  const now = new Date();
  const date = new Date(dateString);
  const diffInSeconds = Math.floor((now - date) / 1000);

  if (diffInSeconds < 60) return "Vừa xong";
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) return `${diffInMinutes} phút trước`;
  const diffInHours = Math.floor(diffInSeconds / 60);
  if (diffInHours < 24) return `${diffInHours} giờ trước`;
  return date.toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function NotificationDropdown({
  notifications = [],
  onMarkAsRead,
  onMarkAllAsRead,
  onClearAll,
  onItemClick,
  viewAllUrl = "/merchant/orders",
}) {
  const navigate = useNavigate();
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleClickItem = (item) => {
    if (!item.isRead && onMarkAsRead) {
      onMarkAsRead(item.id);
    }
    if (onItemClick) {
      onItemClick(item);
    } else if (item.orderId && viewAllUrl) {
      navigate(viewAllUrl);
    }
  };

  return (
    <Dropdown align="end" className="notification-dropdown">
      <Dropdown.Toggle
        as="button"
        className="notification-toggle-btn"
        aria-label="Thông báo"
      >
        <BellIcon size={20} weight={unreadCount > 0 ? "fill" : "regular"} />
        {unreadCount > 0 && (
          <span className="notification-badge-count">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </Dropdown.Toggle>

      <Dropdown.Menu className="notification-menu">
        {/* Header */}
        <div className="notification-menu-header">
          <div className="notification-header-title">
            <strong>Thông báo</strong>
            {unreadCount > 0 && (
              <span className="notification-unread-pill">{unreadCount} mới</span>
            )}
          </div>
          {unreadCount > 0 && onMarkAllAsRead && (
            <button
              type="button"
              className="notification-action-btn"
              onClick={onMarkAllAsRead}
              title="Đánh dấu tất cả đã đọc"
            >
              <ChecksIcon size={16} weight="bold" />
              <span>Đã đọc tất cả</span>
            </button>
          )}
        </div>

        {/* Danh sách thông báo */}
        <div className="notification-list">
          {notifications.length === 0 ? (
            <div className="notification-empty">
              <div className="notification-empty-icon">
                <BellIcon size={26} weight="regular" />
              </div>
              <p>Chưa có thông báo nào</p>
              <small>Các thông báo về đơn hàng mới sẽ xuất hiện ở đây.</small>
            </div>
          ) : (
            notifications.map((item) => (
              <div
                key={item.id}
                className={`notification-item ${!item.isRead ? "unread" : ""}`}
                onClick={() => handleClickItem(item)}
              >
                <div
                  className={`notification-icon-box ${
                    item.type === "NEW_ORDER" ? "new-order" : "default"
                  }`}
                >
                  {item.type === "NEW_ORDER" ? (
                    <ReceiptIcon size={20} weight="duotone" />
                  ) : (
                    <BellIcon size={20} weight="duotone" />
                  )}
                </div>

                <div className="notification-content">
                  <div className="notification-title">{item.title}</div>
                  <div className="notification-message">{item.message}</div>
                  <div className="notification-footer-meta">
                    <ClockIcon size={13} weight="regular" />
                    <span>{timeAgo(item.createdAt)}</span>
                  </div>
                </div>

                {!item.isRead && <div className="notification-unread-dot" />}
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {notifications.length > 0 && (
          <div className="notification-menu-footer">
            {onClearAll && (
              <button
                type="button"
                className="notification-clear-btn"
                onClick={onClearAll}
              >
                <TrashIcon size={15} weight="regular" />
                <span>Xóa tất cả</span>
              </button>
            )}
            {viewAllUrl && (
              <Link to={viewAllUrl} className="notification-view-all-btn">
                <span>Xem đơn hàng</span>
                <ArrowRightIcon size={13} weight="bold" />
              </Link>
            )}
          </div>
        )}
      </Dropdown.Menu>
    </Dropdown>
  );
}
