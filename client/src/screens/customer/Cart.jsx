import { useEffect, useState } from "react";
import { Container, Row, Col, Alert, Spinner, Button } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import {
  ShoppingBagIcon,
  ArrowClockwiseIcon,
  ArrowLeftIcon,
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
  const [carts, setCarts] = useState([]);
  const [selectedCartId, setSelectedCartId] = useState(MOCK_CARTS[0]?.id || null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isOrdering, setIsOrdering] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(null);

  
  const loadCarts = async () => {
    try {
      const response = await authApis.get(CART_ENDPOINTS.GET_CARTS);

      if (response?.data) {
        setCarts(response.data);
        if (response.data.length > 0) {
          setSelectedCartId(response.data[0].id);
        }
      }
    } catch (err) {
      console.warn(
        "Chưa kết nối được API giỏ hàng, sử dụng dữ liệu giả lập MOCK_CARTS:",
        err,
      );
     
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCarts();
  }, []);

  
  const handleResetMockData = () => {
    setCarts(MOCK_CARTS);
    setSelectedCartId(MOCK_CARTS[0]?.id);
    setOrderSuccess(null);
    setError(null);
  };

  
  const selectedCart = carts.find((c) => c.id === selectedCartId) || carts[0] || null;

  
  const handleUpdateQuantity = async (restaurantId, dishId, newQuantity) => {
    try {
      const response = await authApis.post(CART_ENDPOINTS.ADD_OR_UPDATE, {
        restaurantId,
        dishId,
        quantity: newQuantity,
      });

      const updatedCarts = response?.data;

      setCarts((prev) => {
        prev.map((cart) => cart.restaurantId === updatedCarts.restaurantId )
      });

    } catch (err) {
      console.error("Lỗi khi cập nhật số lượng món:", err);
    }
  };
  
  const handleRemoveItem = async (cartId, itemId) => {
    try {
      await authApis.delete(CART_ENDPOINTS.DELETE_ITEM(cartId, itemId));

      setCarts(prevCarts => 
        prevCarts.map(cart => {
          if (cart.id === cartId) {
            return {
              ...cart,
              cartItems: cart.cartItems.filter(item => item.id !== itemId),
            };
          }
          return cart;
        })
      );
    } catch (error) {
      console.error(error?.response?.data?.error);
    }
  };
  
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
        
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4 pb-2 border-bottom">
          <div>
            <h1 className="cart-header-title mb-1">Giỏ hàng của bạn</h1>
          </div>

          <div className="d-flex gap-2">
            <Button
              variant="light"
              className="border rounded-pill px-3 py-1.5 fw-semibold d-inline-flex align-items-center gap-1.5"
              onClick={() => navigate("/")}
            >
              <ArrowLeftIcon size={16} weight="bold" />
              <span>Tiếp tục chọn món</span>
            </Button>
          </div>
        </div>

        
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

        
        {orderSuccess && (
          <Alert variant="success" className="rounded-3 shadow-sm p-4 mb-4">
            <h4 className="alert-heading fw-bold mb-2">
               Đặt hàng thành công!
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

        
        {loading && (
          <div className="text-center py-5">
            <Spinner animation="border" variant="success" />
            <div className="text-muted mt-2">Đang tải giỏ hàng của bạn...</div>
          </div>
        )}

        
        {!loading && carts.length === 0 && !orderSuccess && (
          <div className="text-center py-5 bg-white rounded-4 border p-5 shadow-sm my-4">
            <div
              className="mx-auto rounded-circle d-flex align-items-center justify-content-center bg-light mb-3"
              style={{ width: "80px", height: "80px" }}
            >
              <ShoppingBagIcon size={40} weight="duotone" className="text-muted" />
            </div>
            <h4 className="fw-bold text-dark mb-2">
              Giỏ hàng của bạn đang trống
            </h4>
          
            <div className="d-flex justify-content-center gap-3">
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

        
        {!loading && carts.length > 0 && (
          <Row className="g-4 align-items-start">
            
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
