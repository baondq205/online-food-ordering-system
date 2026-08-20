import { useEffect, useState } from "react";
import { Container, Row, Col, Alert, Spinner, Button } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import {
  ShoppingBag,
  ArrowLeft,
  Storefront,
  ArrowClockwise,
} from "@phosphor-icons/react";
import CartDetail from "../../components/customer/CartDetail";
import CartSummaryCard from "../../components/customer/CartSummaryCard";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import { authApis, CART_ENDPOINTS, ORDER_ENDPOINTS } from "../../configs/Apis";
import { MOCK_CARTS } from "../../utils/mockCartData";
import "../../components/customer/Cart.css";

function Cart() {
  const navigate = useNavigate();
  // Khởi tạo mặc định với dữ liệu mẫu MOCK_CARTS
  const [carts, setCarts] = useState(MOCK_CARTS);
  const [selectedCartId, setSelectedCartId] = useState(
    MOCK_CARTS[0]?.id || null,
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isOrdering, setIsOrdering] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(null);

  // Fetch cart data from API
  const loadCarts = async () => {
    try {
      setLoading(true);
      setError(null);

      // Gọi API lấy giỏ hàng từ server
      const res = await authApis.get(CART_ENDPOINTS.ADD_DISHES || "/cart");
      const data = res?.data || res;

      let cartList = [];
      if (Array.isArray(data) && data.length > 0) {
        cartList = data;
      } else if (
        data &&
        typeof data === "object" &&
        (data.cartItems || data.id)
      ) {
        cartList = [data];
      }

      if (cartList.length > 0) {
        setCarts(cartList);
        setSelectedCartId(cartList[0].id);
      } else {
        // Nếu API trả về rỗng, dùng dữ liệu giả lập MOCK_CARTS để tiện dev/test UI
        setCarts(MOCK_CARTS);
        setSelectedCartId(MOCK_CARTS[0]?.id);
      }
    } catch (err) {
      console.warn(
        "Chưa kết nối được API giỏ hàng, sử dụng dữ liệu giả lập MOCK_CARTS:",
        err,
      );
      setCarts(MOCK_CARTS);
      setSelectedCartId(MOCK_CARTS[0]?.id);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCarts();
  }, []);

  // Hàm khôi phục lại dữ liệu mẫu
  const handleResetMockData = () => {
    setCarts(MOCK_CARTS);
    setSelectedCartId(MOCK_CARTS[0]?.id);
    setOrderSuccess(null);
    setError(null);
  };

  // Giỏ hàng đang được tích chọn
  const selectedCart =
    carts.find((c) => c.id === selectedCartId) || carts[0] || null;

  // Cập nhật số lượng món
  const handleUpdateQuantity = async (cartId, dishId, newQuantity) => {
    if (newQuantity < 1) return;

    // Cập nhật optimistically trên UI trước
    setCarts((prevCarts) =>
      prevCarts.map((cart) => {
        if (cart.id !== cartId) return cart;
        const updatedItems = (cart.cartItems || []).map((item) => {
          const currentDishId = item.dish?.id || item.id;
          if (currentDishId === dishId) {
            return { ...item, quantity: newQuantity };
          }
          return item;
        });

        const newTotalPrice = updatedItems.reduce((sum, it) => {
          const price = Number(it.dish?.price || it.price || 0);
          return sum + price * (it.quantity || 1);
        }, 0);

        return { ...cart, cartItems: updatedItems, totalPrice: newTotalPrice };
      }),
    );

    try {
      // Gọi API cập nhật backend
      await authApis.post(CART_ENDPOINTS.ADD_DISHES || "/cart/items", {
        dishId,
        quantity: newQuantity,
      });
    } catch (err) {
      console.error("Lỗi khi cập nhật số lượng món:", err);
    }
  };

  // Xóa món khỏi giỏ hàng
  const handleRemoveItem = async (cartId, dishId) => {
    // Cập nhật state UI
    setCarts((prevCarts) =>
      prevCarts
        .map((cart) => {
          if (cart.id !== cartId) return cart;
          const updatedItems = (cart.cartItems || []).filter(
            (item) => (item.dish?.id || item.id) !== dishId,
          );
          const newTotalPrice = updatedItems.reduce((sum, it) => {
            const price = Number(it.dish?.price || it.price || 0);
            return sum + price * (it.quantity || 1);
          }, 0);
          return {
            ...cart,
            cartItems: updatedItems,
            totalPrice: newTotalPrice,
          };
        })
        .filter((cart) => (cart.cartItems || []).length > 0),
    );

    try {
      if (CART_ENDPOINTS?.REMOVE_ITEMS) {
        await authApis.delete(CART_ENDPOINTS.REMOVE_ITEMS(dishId));
      } else {
        await authApis.delete(`/cart/items/${dishId}`);
      }
    } catch (err) {
      console.error("Lỗi khi xóa món khỏi giỏ:", err);
    }
  };

  // Xử lý Đặt hàng cho giỏ được chọn
  const handleOrder = async (cartId, orderPayload) => {
    try {
      setIsOrdering(true);
      setError(null);

      const payload = {
        cartId: cartId,
        note: orderPayload.note || "",
        deliveryDistance: orderPayload.deliveryDistance || 2.5,
      };

      const response = await authApis.post(
        ORDER_ENDPOINTS?.CREATE || "/orders",
        payload,
      );

      setOrderSuccess({
        orderId: response?.data?.id || response?.id || "Mới",
        restaurantName:
          orderPayload.cart?.restaurantName ||
          orderPayload.cart?.restaurant?.name ||
          "Quán ăn",
        grandTotal: orderPayload.grandTotal,
      });

      // Xóa cart vừa đặt ra khỏi danh sách
      setCarts((prev) => prev.filter((c) => c.id !== cartId));
      setSelectedCartId(null);
    } catch (err) {
      console.error("Đặt hàng thất bại:", err);
      setError(
        err?.customMessage ||
          err?.response?.data?.message ||
          "Đặt hàng thất bại. Vui lòng kiểm tra lại thông tin!",
      );
    } finally {
      setIsOrdering(false);
    }
  };

  return (
    <div className="cart-page-wrapper d-flex flex-column min-vh-100">
      <Header />

      <Container className="py-4 py-lg-5 flex-grow-1">
        {/* Header điều hướng & Tiêu đề */}
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4 pb-2 border-bottom">
          <div>
            <h1 className="cart-header-title mb-1">Giỏ hàng của bạn</h1>
            <div className="cart-header-subtitle">
              {carts.length > 0
                ? `Bạn đang có giỏ hàng tại ${carts.length} quán ăn khác nhau.`
                : "Quản lý món ăn đã chọn và tiến hành thanh toán thuận tiện."}
            </div>
          </div>

          <div className="d-flex gap-2">
            <Button
              variant="outline-secondary"
              className="rounded-pill px-3 py-1.5 fw-semibold d-inline-flex align-items-center gap-1.5"
              onClick={handleResetMockData}
              title="Khôi phục lại dữ liệu mẫu"
            >
              <ArrowClockwise size={16} weight="bold" />
              <span>Nạp dữ liệu mẫu</span>
            </Button>

            <Button
              variant="light"
              className="border rounded-pill px-3 py-1.5 fw-semibold d-inline-flex align-items-center gap-1.5"
              onClick={() => navigate("/")}
            >
              <ArrowLeft size={16} weight="bold" />
              <span>Tiếp tục chọn món</span>
            </Button>
          </div>
        </div>

        {/* Thông báo lỗi nếu có */}
        {error && (
          <Alert
            variant="danger"
            dismissible
            onClose={() => setError(null)}
            className="rounded-3 shadow-sm mb-4"
          >
            {error}
          </Alert>
        )}

        {/* Thông báo đặt hàng thành công */}
        {orderSuccess && (
          <Alert variant="success" className="rounded-3 shadow-sm p-4 mb-4">
            <h4 className="alert-heading fw-bold mb-2">
              🎉 Đặt hàng thành công!
            </h4>
            <p className="mb-3">
              Đơn hàng tại <strong>{orderSuccess.restaurantName}</strong> đã
              được gửi tới quán thành công.
            </p>
            <div className="d-flex gap-2">
              <Button variant="success" size="sm" onClick={() => navigate("/")}>
                Khám phá thêm quán khác
              </Button>
              <Button
                variant="outline-success"
                size="sm"
                onClick={handleResetMockData}
              >
                Xem lại giỏ hàng mẫu
              </Button>
            </div>
          </Alert>
        )}

        {/* Loading Spinner */}
        {loading && (
          <div className="text-center py-5">
            <Spinner animation="border" variant="success" />
            <div className="text-muted mt-2">Đang tải giỏ hàng của bạn...</div>
          </div>
        )}

        {/* Trạng thái giỏ hàng rỗng */}
        {!loading && carts.length === 0 && !orderSuccess && (
          <div className="text-center py-5 bg-white rounded-4 border p-5 shadow-sm my-4">
            <div
              className="mx-auto rounded-circle d-flex align-items-center justify-content-center bg-light mb-3"
              style={{ width: "80px", height: "80px" }}
            >
              <ShoppingBag size={40} weight="duotone" className="text-muted" />
            </div>
            <h4 className="fw-bold text-dark mb-2">
              Giỏ hàng của bạn đang trống
            </h4>
            <p
              className="text-muted mb-4"
              style={{ maxWidth: "420px", margin: "0 auto" }}
            >
              Hãy khám phá các món ăn hấp dẫn gần bạn hoặc nạp dữ liệu mẫu để
              trải nghiệm giao diện!
            </p>
            <div className="d-flex justify-content-center gap-3">
              <Button
                variant="outline-secondary"
                size="md"
                className="px-4 fw-bold rounded-pill"
                onClick={handleResetMockData}
              >
                Nạp giỏ hàng mẫu
              </Button>
              <Button
                variant="success"
                size="md"
                className="px-4 fw-bold rounded-pill shadow-sm"
                onClick={() => navigate("/")}
              >
                Khám phá món ngon
              </Button>
            </div>
          </div>
        )}

        {/* BỐ CỤC CHÍNH: 70% BẢNG GIỎ HÀNG (TRÁI) & 30% TÓM TẮT ĐƠN HÀNG (PHẢI) */}
        {!loading && carts.length > 0 && (
          <Row className="g-4 align-items-start">
            {/* 70% CỘT TRÁI - DANH SÁCH GIỎ HÀNG TỪNG QUÁN */}
            <Col lg={8} xl={8}>
              <div className="d-flex align-items-center justify-content-between mb-3">
                <span className="fw-bold text-dark">
                  Chọn giỏ hàng để thanh toán:
                </span>
                <span className="text-muted small">
                  {carts.length} giỏ hàng
                </span>
              </div>

              <div className="cart-list-container">
                {carts.map((cart) => (
                  <CartDetail
                    key={cart.id}
                    cart={cart}
                    isSelected={selectedCart?.id === cart.id}
                    onSelectCart={(id) => setSelectedCartId(id)}
                    onUpdateQuantity={handleUpdateQuantity}
                    onRemoveItem={handleRemoveItem}
                  />
                ))}
              </div>
            </Col>

            {/* 30% CỘT PHẢI - CARD TÓM TẮT & NÚT ĐẶT HÀNG (STICKY) */}
            <Col lg={4} xl={4}>
              <CartSummaryCard
                selectedCart={selectedCart}
                deliveryDistance={2.5}
                deliveryFee={15000}
                onOrder={handleOrder}
                isOrdering={isOrdering}
              />
            </Col>
          </Row>
        )}
      </Container>

      <Footer />
    </div>
  );
}

export default Cart;
