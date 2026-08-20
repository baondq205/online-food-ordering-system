import { Table, Image, Badge } from "react-bootstrap";
import {
  Storefront,
  Trash,
  Plus,
  Minus,
  CheckCircle,
  Circle,
} from "@phosphor-icons/react";

function CartDetail({
  cart,
  isSelected = false,
  onSelectCart,
  onUpdateQuantity,
  onRemoveItem,
}) {
  const cartItems = cart?.cartItems || cart?.cartItem || [];

  const totalPrice =
    cart?.totalPrice ??
    cartItems.reduce((sum, item) => {
      const price = Number(item.dish?.price || item.price || 0);
      const qty = Number(item.quantity || 1);
      return sum + price * qty;
    }, 0);

  return (
    <div
      className={`cart-restaurant-card ${isSelected ? "is-selected" : ""}`}
      onClick={() => onSelectCart && onSelectCart(cart.id)}
    >
      {/* Header quán: Radio chọn cart + Tên quán */}
      <div className="cart-card-header">
        <div className="cart-select-radio">
          <div className="cart-radio-circle">
            {isSelected && <div className="cart-radio-dot" />}
          </div>

          <div>
            <div className="cart-restaurant-name">
              <Storefront
                size={20}
                weight="fill"
                className={isSelected ? "text-success" : "text-secondary"}
              />
              <span>
                {cart?.restaurantName ||
                  cart?.restaurant?.name ||
                  `Quán #${cart?.id || ""}`}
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

      {/* Bảng danh sách món ăn */}
      <div className="table-responsive">
        <Table className="cart-items-table align-middle">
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
                const dish = item.dish || item;
                const dishId = dish.id || item.id;
                const itemPrice = Number(dish.price || 0);
                const quantity = item.quantity || 1;
                const subTotal = itemPrice * quantity;

                return (
                  <tr key={dishId || index}>
                    {/* Hình ảnh */}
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

                    {/* Tên món */}
                    <td>
                      <div className="cart-dish-title">{dish.name}</div>
                      {dish.description && (
                        <div className="cart-dish-desc">{dish.description}</div>
                      )}
                    </td>

                    {/* Bộ tăng giảm số lượng */}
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
                            onUpdateQuantity(cart?.id, dishId, quantity - 1)
                          }
                          aria-label="Giảm số lượng"
                        >
                          <Minus size={14} weight="bold" />
                        </button>
                        <span className="qty-value">{quantity}</span>
                        <button
                          type="button"
                          className="qty-btn"
                          onClick={() =>
                            onUpdateQuantity &&
                            onUpdateQuantity(cart?.id, dishId, quantity + 1)
                          }
                          aria-label="Tăng số lượng"
                        >
                          <Plus size={14} weight="bold" />
                        </button>
                      </div>
                    </td>

                    {/* Đơn giá */}
                    <td className="text-end text-muted font-monospace">
                      {itemPrice.toLocaleString("vi-VN")} đ
                    </td>

                    {/* Thành tiền */}
                    <td className="text-end fw-bold text-dark font-monospace">
                      {subTotal.toLocaleString("vi-VN")} đ
                    </td>

                    {/* Xóa món */}
                    <td className="text-center">
                      <button
                        type="button"
                        className="cart-remove-btn"
                        title="Xóa món này"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (onRemoveItem) onRemoveItem(cart?.id, dishId);
                        }}
                      >
                        <Trash size={16} weight="regular" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </Table>
      </div>

      {/* Footer nhỏ của giỏ hàng */}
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
