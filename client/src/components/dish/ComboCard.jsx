import { MinusIcon, PlusIcon, PackageIcon } from "@phosphor-icons/react";
import { Card, Image } from "react-bootstrap";
import foodDefault from "../../assets/food_default.png";
import "./style/ComboCard.css";

const formatVND = (amount) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(Number(amount) || 0);

function ComboCard({
  combo,
  quantity = 0,
  onQuantityChange,
  minQuantity = 0,
  maxQuantity = 99,
}) {
  const isAvailable = combo?.isAvailable !== false;
  const itemSummary = (combo?.items || [])
    .map((item) => `${item.quantity}x ${item.dish?.name || "Món ăn"}`)
    .join(" · ");

  const changeQuantity = (event, nextQuantity) => {
    event.stopPropagation();
    onQuantityChange?.(nextQuantity, combo);
  };

  return (
    <Card className="combo-card w-100 h-100">
      <div className="combo-card-media">
        <Image
          src={combo?.imageUrl || foodDefault}
          alt={combo?.name || "Combo món ăn"}
          className="combo-card-image"
        />
        <span className="combo-card-badge">
          <PackageIcon size={13} weight="fill" />
          Combo
        </span>
      </div>

      <div className="combo-card-content">
        <Card.Body className="combo-card-body">
          <span className="combo-card-restaurant text-truncate">
            {combo?.restaurantName || "Quán ăn"}
          </span>
          <h4 className="combo-card-name" title={combo?.name}>
            {combo?.name}
          </h4>
          <p className="combo-card-items" title={itemSummary}>
            {itemSummary || "Combo món ăn hấp dẫn"}
          </p>
        </Card.Body>

        <Card.Footer className="combo-card-footer">
          <span className="combo-card-price">{formatVND(combo?.price)}</span>
          <div className="combo-qty-control">
            {quantity > minQuantity && (
              <>
                <button
                  type="button"
                  className="combo-qty-btn"
                  onClick={(event) => changeQuantity(event, quantity - 1)}
                  aria-label="Giảm số lượng combo"
                >
                  <MinusIcon size={13} weight="bold" />
                </button>
                <span className="combo-qty-value">{quantity}</span>
              </>
            )}
            <button
              type="button"
              className="combo-qty-btn combo-qty-btn--add"
              disabled={!isAvailable || (maxQuantity && quantity >= maxQuantity)}
              onClick={(event) => changeQuantity(event, quantity + 1)}
              aria-label={isAvailable ? "Tăng số lượng combo" : "Combo đang tạm hết"}
            >
              <PlusIcon size={13} weight="bold" />
            </button>
          </div>
        </Card.Footer>
      </div>
    </Card>
  );
}

export default ComboCard;
