import { Image } from "react-bootstrap";
import "./style/RestaurantInfo.css";

function RestaurantInfo({ restaurant }) {
  return (
    <div className="ri-root">
      
      {restaurant.imageUrl && (
        <div className="ri-image-wrap">
          <Image
            className="ri-image"
            src={restaurant.imageUrl}
            alt={restaurant.name}
          />
          <div className="ri-image-overlay" />
        </div>
      )}

      
      <h1 className="ri-name">{restaurant.name}</h1>

      
      {restaurant.address && (
        <div className="ri-address">
          <svg
            className="ri-address-icon"
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
          <span>{restaurant.address}</span>
        </div>
      )}

      
      <span
        className={`ri-status ${
          restaurant.isOpen ? "ri-status--open" : "ri-status--closed"
        }`}
      >
        <span className="ri-status-dot" />
        {restaurant.isOpen ? "Đang mở cửa" : "Đã đóng cửa"}
      </span>

      <hr className="ri-divider" />

      
      {restaurant.phone && (
        <div className="ri-info-row">
          <div className="ri-info-icon">
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
            </svg>
          </div>
          <div>
            <div className="ri-info-label">Liên hệ</div>
            <div className="ri-info-value">{restaurant.phone}</div>
          </div>
        </div>
      )}
    </div>
  );
}

export default RestaurantInfo;