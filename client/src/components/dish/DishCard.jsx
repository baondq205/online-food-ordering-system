import { useState } from "react";
import { Badge, Card, Image } from "react-bootstrap";
import { PlusIcon, MinusIcon } from "@phosphor-icons/react";
import "./style/DishCard.css";
import foodDefault from "../../assets/food_default.png";
import { useNavigate } from "react-router-dom";
import FavoriteButton from "./FavoriteButton";

function formatVND(amount) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(amount);
}

function DishCard({
  dish,
  isClickable,
  isOrderable = false,
  quantity: controlledQuantity,
  onQuantityChange,
  minQuantity = 0,
  maxQuantity = 99,
  onClick,
  isFavorite,
  onFavoriteToggle,
  mobileHorizontal = false,
}) {
  const navigate = useNavigate();
  const [internalQuantity, setInternalQuantity] = useState(0);
  const quantity =
    controlledQuantity !== undefined ? controlledQuantity : internalQuantity;
  const price = Number(dish?.price) || 0;
  const discountAmount = Number(dish?.discountAmount) || 0;
  const hasDiscount =
    Boolean(dish?.isDishcount || dish?.isDiscount) && discountAmount > 0;
  const discountedPrice = hasDiscount
    ? Math.max(price - discountAmount, 0)
    : price;

  const handleDecrease = (e) => {
    e.stopPropagation();
    if (quantity > minQuantity) {
      const nextQty = quantity - 1;
      if (controlledQuantity === undefined) {
        setInternalQuantity(nextQty);
      }
      if (onQuantityChange) {
        onQuantityChange(nextQty, dish);
      }
    }
  };

  const handleIncrease = (e) => {
    e.stopPropagation();
    if (!maxQuantity || quantity < maxQuantity) {
      const nextQty = quantity + 1;
      if (controlledQuantity === undefined) {
        setInternalQuantity(nextQty);
      }
      if (onQuantityChange) {
        onQuantityChange(nextQty, dish);
      }
    }
  };

  const handleClick = () => {
    if (!isClickable) return;

    if (onClick) {
      onClick(dish);
      return;
    }
    const restaurantId = dish?.category?.restaurantId || dish?.restaurantId;
    const dishId = dish?.id;
    const categoryId = dish?.category?.id || dish?.categoryId;

    if (restaurantId) {
      navigate(`/restaurants/${restaurantId}`, {
        state: { dishId, categoryId },
      });
    }
  };

  return (
    <Card
      className={`w-100 h-100 d-flex flex-column dish-card ${mobileHorizontal ? "dish-card-mobile-horizontal" : ""}`}
      onClick={handleClick}
      style={{
        cursor: isClickable ? "pointer" : "default",
        userSelect: "none",
      }}
    >
      <Card.Header className="p-0 position-relative border-0 overflow-hidden dish-card-header">
        <Image
          className="w-100 h-100 card-img-zoom"
          style={{ objectFit: "cover" }}
          src={dish?.imageUrl || foodDefault}
          alt={dish?.name || "Món ăn"}
        />
        <div className="position-absolute top-0 start-0 m-2" style={{ zIndex: 3 }}>
          <FavoriteButton
            dish={dish}
            isFavorite={isFavorite !== undefined ? isFavorite : dish?.isFavorite}
            onToggle={onFavoriteToggle}
          />
        </div>
        {hasDiscount && (
          <Badge
            bg="danger"
            className="position-absolute top-0 end-0 m-2 px-2 py-1 dish-badge-discount"
          >
            giảm giá
          </Badge>
        )}
        {dish?.discount && (
          <span className="dish-card-discount-tag">{dish.discount}</span>
        )}
      </Card.Header>
      <Card.Body className="d-flex flex-column p-3">
        <div className="d-flex justify-content-between align-items-center mb-1">
          <span
            className="dish-card-restaurant text-truncate"
            title={dish?.category?.restaurantName || ""}
          >
            {dish?.category?.restaurantName || "Quán ăn"}
          </span>
          <span
            className={`dish-card-rating ${!dish?.rating ? "dish-card-rating-new" : ""}`}
          >
            {dish?.rating ? `★ ${dish.rating}` : "Mới"}
          </span>
        </div>
        <span className="dish-card-sold">Đã bán {dish?.quantitySold ?? 0}</span>
        <h4 className="dish-card-name" title={dish?.name}>
          {dish?.name}
        </h4>
      </Card.Body>
      <Card.Footer className="bg-transparent border-0 pt-0 px-3 pb-3">
        <div className="d-flex justify-content-between align-items-center pt-2 border-top border-light-subtle">
          <div className="dish-card-price-group">
            <span className="dish-card-price">{formatVND(discountedPrice)}</span>
            {hasDiscount && (
              <span className="dish-card-original-price">
                {formatVND(price)}
              </span>
            )}
          </div>
          {isOrderable && (
            <div
              className="dish-qty-control d-flex align-items-center gap-2"
              onClick={(e) => e.stopPropagation()}
            >
              {quantity > 0 ? (
                <>
                  <button
                    type="button"
                    className="dish-qty-btn"
                    onClick={handleDecrease}
                    aria-label="Giảm số lượng"
                  >
                    <MinusIcon size={13} weight="bold" />
                  </button>
                  <span className="dish-qty-value">{quantity}</span>
                </>
              ) : null}
              <button
                type="button"
                className="dish-qty-btn"
                disabled={maxQuantity && quantity >= maxQuantity}
                onClick={handleIncrease}
                aria-label="Tăng số lượng"
              >
                <PlusIcon size={13} weight="bold" />
              </button>
            </div>
          )}
        </div>
      </Card.Footer>
    </Card>
  );
}

export default DishCard;
