import { useState } from "react";
import { Card, Button, Image } from "react-bootstrap";
import {
  EyeIcon,
  PencilSimpleIcon,
  TrashIcon,
  TagIcon,
  BowlFoodIcon,
  PercentIcon,
} from "@phosphor-icons/react";
import "./style/DishViewCard.css";

const formatPrice = (price) => {
  if (typeof price === "number") {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(price);
  }
  if (!price) return "0 ₫";
  const num = Number(price);
  if (!isNaN(num)) {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(num);
  }
  return price;
};

function DishViewCard({
  dish,
  onClickView,
  onClickEdit,
  onClickDiscount,
  onClickDelete,
  onToggleStatus,
}) {
  const [imageError, setImageError] = useState(false);

  if (!dish) return null;

  const isAvailable = dish.isAvailable !== false;
  const categoryName = dish.categoryName || dish.category?.name;
  const hasDiscount =
    Boolean(dish.isDiscount) && Number(dish.discountAmount) > 0;
  const finalPrice = hasDiscount
    ? Math.max(Number(dish.price) - Number(dish.discountAmount), 0)
    : Number(dish.price);

  return (
    <Card className="dish-mgmt-card">
      <div className="dish-mgmt-media-wrap">
        <Card.Header className="dish-mgmt-media">
          {dish.imageUrl && !imageError ? (
            <Image
              src={dish.imageUrl}
              alt={dish.name}
              className="dish-mgmt-image"
              loading="lazy"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="dish-mgmt-placeholder">
              <BowlFoodIcon size={34} weight="duotone" />
              <span>Hình ảnh</span>
            </div>
          )}

          {/* Desktop Overlay Badges */}
          <div className="dish-mgmt-badges d-none d-md-flex">
            {categoryName && (
              <span className="dish-mgmt-category-tag" title={categoryName}>
                <TagIcon size={12} weight="bold" />
                {categoryName}
              </span>
            )}

            <button
              type="button"
              className={`dish-mgmt-status-badge ${isAvailable ? "available" : "unavailable"}`}
              onClick={
                onToggleStatus
                  ? (e) => {
                      e.stopPropagation();
                      onToggleStatus(dish);
                    }
                  : undefined
              }
              title={onToggleStatus ? "Nhấp để đổi trạng thái bán" : undefined}
            >
              <span className="dish-mgmt-status-dot" />
              <span>{isAvailable ? "Đang bán" : "Tạm hết"}</span>
            </button>
          </div>
        </Card.Header>
      </div>

      <div className="dish-mgmt-content-wrap">
        <Card.Body className="dish-mgmt-body">
          {categoryName && (
            <div className="dish-mgmt-mobile-category d-flex d-md-none">
              <span className="dish-mgmt-category-pill">
                <TagIcon size={11} weight="bold" />
                {categoryName}
              </span>
            </div>
          )}

          <Card.Title as="h4" className="dish-mgmt-title" title={dish.name}>
            {dish.name}
          </Card.Title>

          {hasDiscount && (
            <div className="dish-mgmt-discount-note">
              <PercentIcon size={13} weight="bold" />
              Giảm {formatPrice(dish.discountAmount)}
            </div>
          )}

          <Card.Text
            className={`dish-mgmt-desc ${!dish.description ? "empty" : ""}`}
            title={dish.description || "Chưa có mô tả"}
          >
            {dish.description || "Chưa có mô tả cho món ăn này."}
          </Card.Text>

          {/* Mobile inline price & status switch */}
          <div className="dish-mgmt-mobile-price-row d-flex d-md-none">
            <span className="dish-mgmt-price">
              {formatPrice(hasDiscount ? finalPrice : dish.price)}
            </span>
            <button
              type="button"
              className={`dish-mgmt-status-badge mobile-badge ${isAvailable ? "available" : "unavailable"}`}
              onClick={
                onToggleStatus
                  ? (e) => {
                      e.stopPropagation();
                      onToggleStatus(dish);
                    }
                  : undefined
              }
              title="Nhấp để đổi trạng thái"
            >
              <span className="dish-mgmt-status-dot" />
              <span>{isAvailable ? "Đang bán" : "Tạm hết"}</span>
            </button>
          </div>
        </Card.Body>

        <Card.Footer className="dish-mgmt-footer">
          <div className="dish-mgmt-price-wrap d-none d-md-flex">
            <span className="dish-mgmt-price-label">
              {hasDiscount ? "Giá sau giảm" : "Giá bán"}
            </span>
            <span className="dish-mgmt-price">
              {formatPrice(hasDiscount ? finalPrice : dish.price)}
            </span>
            {hasDiscount && (
              <span className="dish-mgmt-original-price">
                {formatPrice(dish.price)}
              </span>
            )}
          </div>

          <div className="dish-mgmt-actions">
            <Button
              variant="light"
              size="sm"
              className={`dish-mgmt-btn discount ${hasDiscount ? "active" : ""}`}
              onClick={(e) => {
                e.stopPropagation();
                onClickDiscount?.(dish);
              }}
              title="Cập nhật giảm giá"
              aria-label="Cập nhật giảm giá"
            >
              <PercentIcon size={17} weight="bold" />
            </Button>

            <Button
              variant="light"
              size="sm"
              className="dish-mgmt-btn view"
              onClick={(e) => {
                e.stopPropagation();
                onClickView?.(dish);
              }}
              title="Xem chi tiết"
              aria-label="Xem chi tiết"
            >
              <EyeIcon size={17} weight="bold" />
            </Button>

            <Button
              variant="light"
              size="sm"
              className="dish-mgmt-btn edit"
              onClick={(e) => {
                e.stopPropagation();
                onClickEdit?.(dish);
              }}
              title="Chỉnh sửa món"
              aria-label="Chỉnh sửa món"
            >
              <PencilSimpleIcon size={17} weight="bold" />
            </Button>

            <Button
              variant="light"
              size="sm"
              className="dish-mgmt-btn delete"
              onClick={(e) => {
                e.stopPropagation();
                onClickDelete?.(dish);
              }}
              title="Xóa món ăn"
              aria-label="Xóa món ăn"
            >
              <TrashIcon size={17} weight="bold" />
            </Button>
          </div>
        </Card.Footer>
      </div>
    </Card>
  );
}

export default DishViewCard;
