import { Table, Image, Badge } from "react-bootstrap";
import {
  PlusIcon,
  TrashIcon,
  MinusIcon,
  StorefrontIcon,
} from "@phosphor-icons/react";
import { useNavigate } from "react-router-dom";

function CartDetail({ cart, isSelected = false, onSelectCart, onUpdateQuantity, onRemoveItem }) {
  const cartItems = cart?.cartItems || [];
  const totalPrice =
    cart?.totalPrice ??
    cartItems.reduce((sum, item) => {
      const price = Number(item.dish?.price || item.price || 0);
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
        <div className="cart-select-radio">
          <div className="cart-radio-circle">
            {isSelected && <div className="cart-radio-dot" />}
          </div>

          <div>
            <div className="cart-restaurant-name">
              <StorefrontIcon
                size={20}
                weight="fill"
                className={isSelected ? "text-success" : "text-secondary"}
              />
              <span
                as="Link"
                onClick={() => navigate(`/restaurants/${cart?.restaurantId}`)}
              >
                {cart?.restaurantName || " "}
              </span>
            </div>
            {cart?.restaurant?.address && (
              <div className="cart-restaurant-meta">
                {cart.restaurant.address}
              </div>
            )}
          </div>
        </div>

        <div className="d-flex align-items-center gap-2">
          {isSelected && (
            <Badge
              bg="success-subtle"
              className="text-success border border-success-subtle px-2 py-1"
            >
              Đang chọn
            </Badge>
          )}
          <Badge
            bg="light"
            text="dark"
            className="border px-2.5 py-1.5 fw-semibold"
          >
            {cartItems.length} món
          </Badge>
        </div>
      </div>

      {/* Mobile Cart Items Card List */}
      <div className="cart-mobile-items-list d-md-none p-3">
        {cartItems.length === 0 ? (
          <div className="text-center py-3 text-muted small">
            Chưa có món nào trong giỏ hàng này
          </div>
        ) : (
          cartItems.map((item, index) => {
            const id = item.id;
            const dish = item.dish || item;
            const dishId = dish.id || item.id;
            const itemPrice = Number(dish.price || 0);
            const quantity = item.quantity || 1;
            const subTotal = itemPrice * quantity;

            return (
              <div key={dishId || index} className="cart-mobile-item pb-3 mb-3 border-bottom">
                <div className="d-flex gap-2.5 align-items-start">
                  <Image
                    src={dish.imageUrl || "https://placehold.co/100x100?text=Food"}
                    alt={dish.name}
                    className="cart-mobile-dish-thumb rounded-3"
                    style={{ width: 64, height: 64, objectFit: "cover", flexShrink: 0 }}
                  />
                  <div className="flex-grow-1 min-w-0">
                    <div className="d-flex justify-content-between align-items-start gap-1">
                      <div className="cart-dish-title fw-bold text-dark text-truncate" style={{ fontSize: 14 }}>
                        {dish.name}
                      </div>
                      <button
                        type="button"
                        className="cart-remove-btn border-0 bg-transparent text-danger p-1"
                        title="Xóa món"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (onRemoveItem) onRemoveItem(cart?.id, id);
                        }}
                      >
                        <TrashIcon size={16} weight="bold" />
                      </button>
                    </div>
                    <div className="text-muted small mt-0.5">
                      {itemPrice.toLocaleString("vi-VN")} đ
                    </div>
                    <div className="d-flex justify-content-between align-items-center mt-2">
                      <div
                        className="qty-stepper"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          className="qty-btn"
                          disabled={quantity <= 1}
                          onClick={() =>
                            onUpdateQuantity &&
                            onUpdateQuantity(cart?.restaurantId, dishId, quantity - 1)
                          }
                        >
                          <MinusIcon size={13} weight="bold" />
                        </button>
                        <span className="qty-value">{quantity}</span>
                        <button
                          type="button"
                          className="qty-btn"
                          onClick={() =>
                            onUpdateQuantity &&
                            onUpdateQuantity(cart?.restaurantId, dishId, quantity + 1)
                          }
                        >
                          <PlusIcon size={13} weight="bold" />
                        </button>
                      </div>
                      <div className="fw-bold text-success font-monospace" style={{ fontSize: 14 }}>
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

      {/* Desktop & Tablet Table */}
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
                const dish = item.dish || item;
                const dishId = dish.id || item.id;
                const itemPrice = Number(dish.price || 0);
                const quantity = item.quantity || 1;
                const subTotal = itemPrice * quantity;

                return (
                  <tr key={dishId || index}>
                    <td>
                      <Image
                        src={
                          dish.imageUrl ||
                          "https://placehold.co/100x100?text=Food"
                        }
                        alt={dish.name}
                        className="cart-dish-thumb"
                      />
                    </td>

                    <td>
                      <div className="cart-dish-title">{dish.name}</div>
                      {dish.description && (
                        <div className="cart-dish-desc">{dish.description}</div>
                      )}
                    </td>

                    <td className="text-center">
                      <div
                        className="qty-stepper"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          className="qty-btn"
                          disabled={quantity <= 1}
                          onClick={() =>
                            onUpdateQuantity &&
                            onUpdateQuantity(cart?.restaurantId, dishId, quantity - 1)
                          }
                        >
                          <MinusIcon size={14} weight="bold" />
                        </button>
                        <span className="qty-value">{quantity}</span>
                        <button
                          type="button"
                          className="qty-btn"
                          onClick={() =>
                            onUpdateQuantity &&
                            onUpdateQuantity(cart?.restaurantId, dishId, quantity + 1)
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
                        className="cart-remove-btn"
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
        <span className="text-muted small">
          Tạm tính ({cartItems.length} món):
        </span>
        <span className="fw-bold text-success fs-6">
          {Number(totalPrice).toLocaleString("vi-VN")} đ
        </span>
      </div>
    </div>
  );
}

export default CartDetail;
