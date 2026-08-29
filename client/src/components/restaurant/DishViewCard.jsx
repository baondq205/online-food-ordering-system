import { useState } from "react";
import { Card, Button, Image } from "react-bootstrap";
import {
  EyeIcon,
  PencilSimpleIcon,
  TrashIcon,
  TagIcon,
  BowlFoodIcon,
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
  onClickDelete,
  onToggleStatus,
}) {
  const [imageError, setImageError] = useState(false);

  if (!dish) return null;

  const isAvailable = dish.isAvailable !== false;

  return (
    <Card className="dish-mgmt-card">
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
            <BowlFoodIcon size={38} weight="duotone" />
            <span>Hình ảnh món</span>
          </div>
        )}

        
        <div className="dish-mgmt-badges">
          {dish.categoryName && (
            <span className="dish-mgmt-category-tag" title={dish.categoryName}>
              <TagIcon size={12} weight="bold" />
              {dish.categoryName}
            </span>
          )}

          <div
            className={`dish-mgmt-status-badge ${isAvailable ? "available" : "unavailable"}`}
            onClick={
              onToggleStatus
                ? (e) => {
                    e.stopPropagation();
                    onToggleStatus(dish);
                  }
                : undefined
            }
            style={onToggleStatus ? { cursor: "pointer" } : undefined}
            title={onToggleStatus ? "Nhấp để đổi trạng thái" : undefined}
          >
            <span className="dish-mgmt-status-dot" />
            <span>{isAvailable ? "Đang bán" : "Tạm hết"}</span>
          </div>
        </div>
      </Card.Header>

      <Card.Body className="dish-mgmt-body">
        <Card.Title as="h4" className="dish-mgmt-title" title={dish.name}>
          {dish.name}
        </Card.Title>
        <Card.Text
          className={`dish-mgmt-desc ${!dish.description ? "empty" : ""}`}
          title={dish.description || "Chưa có mô tả"}
        >
          {dish.description || "Chưa có mô tả cho món ăn này."}
        </Card.Text>
      </Card.Body>

      <Card.Footer className="dish-mgmt-footer">
        <div className="dish-mgmt-price-wrap">
          <span className="dish-mgmt-price-label">Giá bán</span>
          <span className="dish-mgmt-price">{formatPrice(dish.price)}</span>
        </div>

        <div className="dish-mgmt-actions">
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
            <EyeIcon size={18} weight="bold" />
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
            <PencilSimpleIcon size={18} weight="bold" />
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
            <TrashIcon size={18} weight="bold" />
          </Button>
        </div>
      </Card.Footer>
    </Card>
  );
}

export default DishViewCard;
