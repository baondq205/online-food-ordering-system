import { Table, Image, Badge } from "react-bootstrap";
import {
  PlusIcon,
  TrashIcon,
  MinusIcon,
  StorefrontIcon,
  ArrowRightIcon,
  CheckIcon,
} from "@phosphor-icons/react";
import { useNavigate } from "react-router-dom";

function CartDetail({ cart, isSelected = false, onSelectCart, onUpdateQuantity, onRemoveItem }) {
  const cartItems = cart?.cartItems || [];
  const totalPrice =
    cart?.totalPrice ??
    cartItems.reduce((sum, item) => {
      const orderableItem = item.combo || item.dish || item;
      const price = Number(item.unitPrice || orderableItem.price || 0);
      const qty = Number(item.quantity || 1);
      return sum + price * qty;
    }, 0);

  const navigate = useNavigate();

  return (
    <div
      className={`cart-restaurant-card ${isSelected ? "is-selected" : ""}`}
      onClick={() => onSelectCart && onSelectCart(cart.id)}
    >
      <div className="cart-card-header">
        <div className="d-flex align-items-center gap-2.5 min-w-0 flex-grow-1">
          <div className={`cart-radio-circle ${isSelected ? "selected" : ""}`}>
            {isSelected && <CheckIcon size={12} weight="bold" className="text-white" />}
          </div>

          <div className="cart-store-icon-wrap flex-shrink-0">
            <StorefrontIcon
              size={18}
              weight="fill"
              className={isSelected ? "text-success" : "text-secondary"}
            />
          </div>

          <div className="min-w-0 flex-grow-1">
            <div className="cart-restaurant-name text-truncate">
              <span
                role="button"
                className="cart-restaurant-link text-dark"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/restaurants/${cart?.restaurantId}`);
                }}
              >
                {cart?.restaurantName || "Quán ăn"}
              </span>
            </div>
            {cart?.restaurant?.address && (
              <div className="cart-restaurant-meta text-truncate">
                {cart.restaurant.address}
              </div>
            )}
          </div>
        </div>

        <div className="d-flex align-items-center gap-2 flex-shrink-0">
          {isSelected && (
            <Badge
              bg="success-subtle"
              className="text-success border border-success-subtle px-2.5 py-1 rounded-pill d-none d-sm-inline-flex align-items-center gap-1 fw-semibold"
              style={{ fontSize: "0.75rem" }}
            >
              <CheckIcon size={12} weight="bold" />
              <span>Đang chọn</span>
            </Badge>
          )}
          <span className="cart-badge-count">
            {cartItems.length} món
          </span>
        </div>
      </div>

      <div className="cart-mobile-items-list d-md-none p-3">
        {cartItems.length === 0 ? (
          <div className="text-center py-4 text-muted small">
            Chưa có món nào trong giỏ hàng này
          </div>
        ) : (
          cartItems.map((item, index) => {
            const id = item.id;
            const orderableItem = item.combo || item.dish || item;
            const itemId = orderableItem.id || item.id;
            const itemType = item.itemType || (item.combo ? "COMBO" : "DISH");
            const itemPrice = Number(item.unitPrice || orderableItem.price || 0);
            const quantity = item.quantity || 1;
            const subTotal = itemPrice * quantity;

            return (
              <div key={item.id || itemId || index} className="cart-mobile-item">
                <div className="d-flex gap-3 align-items-start">
                  <div className="cart-item-img-wrapper flex-shrink-0">
                    <Image
                      src={orderableItem.imageUrl || "https://placehold.co/120x120?text=Food"}
                      alt={orderableItem.name}
                      className="cart-item-img"
                    />
                  </div>

                  <div className="flex-grow-1 min-w-0 d-flex flex-column justify-content-between" style={{ minHeight: "72px" }}>
                    <div>
                      <div className="d-flex justify-content-between align-items-start gap-2">
                        <div className="cart-dish-name">
                          {orderableItem.name}
                          {itemType === "COMBO" && (
                            <Badge bg="warning-subtle" className="text-warning-emphasis ms-2">
                              Combo
                            </Badge>
                          )}
                        </div>
                        <button
                          type="button"
                          className="cart-btn-trash"
                          title="Xóa món này"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (onRemoveItem) onRemoveItem(cart?.id, id);
                          }}
                        >
                          <TrashIcon size={15} weight="bold" />
                        </button>
                      </div>

                      <div className="cart-dish-unit-price">
                        {itemPrice.toLocaleString("vi-VN")} đ / phần
                      </div>
                    </div>

                    <div className="d-flex justify-content-between align-items-center mt-2.5">
                      <div
                        className="cart-modern-stepper"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          className="cart-stepper-btn"
                          disabled={quantity <= 1}
                          onClick={() =>
                            onUpdateQuantity &&
                            onUpdateQuantity(
                              cart?.restaurantId,
                              itemId,
                              quantity - 1,
                              itemType,
                            )
                          }
                        >
                          <MinusIcon size={12} weight="bold" />
                        </button>
                        <span className="cart-stepper-val">{quantity}</span>
                        <button
                          type="button"
                          className="cart-stepper-btn"
                          onClick={() =>
                            onUpdateQuantity &&
                            onUpdateQuantity(
                              cart?.restaurantId,
                              itemId,
                              quantity + 1,
                              itemType,
                            )
                          }
                        >
                          <PlusIcon size={12} weight="bold" />
                        </button>
                      </div>

                      <div className="cart-dish-subtotal">
                        {subTotal.toLocaleString("vi-VN")} đ
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="table-responsive d-none d-md-block">
        <Table className="cart-items-table align-middle mb-0">
          <thead>
            <tr>
              <th style={{ width: "70px" }}>Món</th>
              <th>Tên món ăn</th>
              <th className="text-center" style={{ width: "130px" }}>
                Số lượng
              </th>
              <th className="text-end" style={{ width: "120px" }}>
                Đơn giá
              </th>
              <th className="text-end" style={{ width: "130px" }}>
                Thành tiền
              </th>
              <th className="text-center" style={{ width: "60px" }}></th>
            </tr>
          </thead>
          <tbody>
            {cartItems.length === 0 ? (
              <tr>
                <td colSpan="6" className="text-center py-4 text-muted">
                  Chưa có món nào trong giỏ hàng này
                </td>
              </tr>
            ) : (
              cartItems.map((item, index) => {
                const id = item.id;
                const orderableItem = item.combo || item.dish || item;
                const itemId = orderableItem.id || item.id;
                const itemType = item.itemType || (item.combo ? "COMBO" : "DISH");
                const itemPrice = Number(item.unitPrice || orderableItem.price || 0);
                const quantity = item.quantity || 1;
                const subTotal = itemPrice * quantity;

                return (
                  <tr key={item.id || itemId || index}>
                    <td>
                      <Image
                        src={
                          orderableItem.imageUrl ||
                          "https://placehold.co/100x100?text=Food"
                        }
                        alt={orderableItem.name}
                        className="cart-dish-thumb"
                      />
                    </td>

                    <td>
                      <div className="cart-dish-title">
                        {orderableItem.name}
                        {itemType === "COMBO" && (
                          <Badge bg="warning-subtle" className="text-warning-emphasis ms-2">
                            Combo
                          </Badge>
                        )}
                      </div>
                      {orderableItem.description && (
                        <div className="cart-dish-desc">{orderableItem.description}</div>
                      )}
                    </td>

                    <td className="text-center">
                      <div
                        className="cart-modern-stepper"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          className="cart-stepper-btn"
                          disabled={quantity <= 1}
                          onClick={() =>
                            onUpdateQuantity &&
                            onUpdateQuantity(
                              cart?.restaurantId,
                              itemId,
                              quantity - 1,
                              itemType,
                            )
                          }
                        >
                          <MinusIcon size={14} weight="bold" />
                        </button>
                        <span className="cart-stepper-val">{quantity}</span>
                        <button
                          type="button"
                          className="cart-stepper-btn"
                          onClick={() =>
                            onUpdateQuantity &&
                            onUpdateQuantity(
                              cart?.restaurantId,
                              itemId,
                              quantity + 1,
                              itemType,
                            )
                          }
                        >
                          <PlusIcon size={14} weight="bold" />
                        </button>
                      </div>
                    </td>

                    <td className="text-end text-muted font-monospace">
                      {itemPrice.toLocaleString("vi-VN")} đ
                    </td>

                    <td className="text-end fw-bold text-dark font-monospace">
                      {subTotal.toLocaleString("vi-VN")} đ
                    </td>

                    <td className="text-center">
                      <button
                        type="button"
                        className="cart-btn-trash"
                        title="Xóa món này"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (onRemoveItem) onRemoveItem(cart?.id, id);
                        }}
                      >
                        <TrashIcon size={16} weight="regular" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </Table>
      </div>

      <div className="cart-card-bottom">
        <div className="cart-bottom-left">
          <span className="cart-bottom-label">
            Tạm tính ({cartItems.length} món):
          </span>
          <span className="cart-bottom-total">
            {Number(totalPrice).toLocaleString("vi-VN")} đ
          </span>
        </div>

        <button
          type="button"
          className={`cart-btn-checkout ${isSelected ? "selected" : ""}`}
          onClick={(e) => {
            e.stopPropagation();
            if (onSelectCart) onSelectCart(cart.id);
          }}
        >
          <span>{isSelected ? "Thanh toán đơn này" : "Chọn đặt quán này"}</span>
          <ArrowRightIcon size={15} weight="bold" />
        </button>
      </div>
    </div>
  );
}

export default CartDetail;
