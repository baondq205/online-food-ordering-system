import { useEffect, useMemo, useState } from "react";
import {
  Container,
  Row,
  Col,
  Alert,
  Spinner,
  Button,
  Badge,
} from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import {
  ShoppingBagIcon,
  ArrowLeftIcon,
  CheckCircleIcon,
  ReceiptIcon,
  StorefrontIcon,
} from "@phosphor-icons/react";
import CartDetail from "../../components/customer/CartDetail";
import CartSummaryCard from "../../components/customer/CartSummaryCard";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import {
  authApis,
  CART_ENDPOINTS,
  ORDER_ENDPOINTS,
  PAYMENT_ENDPOINTS,
  WALLET_ENDPOINTS,
} from "../../configs/Apis";
import "../../components/customer/style/Cart.css";
import { useCart } from "../../contexts/CartContext";
import { useToast } from "../../contexts/ToastContext";

function Cart() {
  const navigate = useNavigate();
  const {
    carts,
    isLoading: loading,
    addToCart,
    removeItem,
    loadCarts,
    setCarts,
  } = useCart();
  const [selectedCartId, setSelectedCartId] = useState(null);
  const [error, setError] = useState(null);
  const [isOrdering, setIsOrdering] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(null);
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth < 992 : false
  );
  const [mobileStep, setMobileStep] = useState("list"); 
  const showToast = useToast();

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 992);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const selectedCart = useMemo(() => {
    if (selectedCartId) {
      const found = carts.find((c) => c.id === selectedCartId);
      if (found) return found;
    }
    return carts.length > 0 ? carts[0] : null;
  }, [carts, selectedCartId]);

  const handleSelectCart = (cartId) => {
    setSelectedCartId(cartId);
    if (isMobile) {
      setMobileStep("summary");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleUpdateQuantity = async (
    restaurantId,
    itemId,
    newQuantity,
    itemType = "DISH",
  ) => {
    await addToCart(restaurantId, itemId, newQuantity, itemType);
  };

  const handleRemoveItem = async (cartId, itemId) => {
    await removeItem(cartId, itemId);
  };

  // Đặt hàng
  const handleOrder = async (orderPayload) => {
    try {
      setIsOrdering(true);
      setError(null);

      const chosenPaymentMethod = orderPayload.paymentMethod || "COD";
      const payload = {
        cartId: orderPayload.cartId,
        note: orderPayload.note || "",
        deliveryDistance: orderPayload.deliveryDistance || 0,
        paymentMethod: chosenPaymentMethod,
        voucherId: orderPayload.voucherId ?? null,
        deliveryLatitude: orderPayload.deliveryLatitude,
        deliveryLongitude: orderPayload.deliveryLongitude,
        deliveryAddress: orderPayload.deliveryAddress,
      };

      const response = await authApis.post(ORDER_ENDPOINTS.ORDER, payload);
      const orderData = response?.data?.data || response?.data || response;
      const orderId = orderData?.id || "Mới";
      const invoiceId = orderData?.invoiceId;
      const confirmedTotal = orderData?.orderFee != null && orderData?.deliveryFee != null
        ? Number(orderData.orderFee) + Number(orderData.deliveryFee)
        : orderPayload.grandTotal;
      const clearOrderedCart = async () => {
        await authApis.delete(CART_ENDPOINTS.DELETE_CART(orderPayload.cartId));
        setCarts((prev) =>
          prev.filter((cart) => cart.id !== orderPayload.cartId),
        );
        setSelectedCartId(null);
      };

      
      if (chosenPaymentMethod === "VNPAY" && invoiceId) {
        try {
          const vnpayRes = await authApis.post(
            PAYMENT_ENDPOINTS.VNPAY_INVOICE(invoiceId),
          );
          const vnpayData = vnpayRes?.data?.data || vnpayRes?.data || vnpayRes;
          if (vnpayData?.vnpayUrl) {
            await clearOrderedCart();
            window.location.href = vnpayData.vnpayUrl;
            return;
          }
        } catch (vnpayErr) {
          console.error("Lỗi tạo thanh toán VNPAY:", vnpayErr);
        }
      }

      if (chosenPaymentMethod === "WALLET") {
        try {
          const response = await authApis.post(
            WALLET_ENDPOINTS.PAY_INVOICE(invoiceId),
            {
              params: {
                amount: confirmedTotal,
              },
            },
          );
          if (response?.success === true) {
            await authApis.put(`${ORDER_ENDPOINTS.UPDATE_STATUS(orderId)}?status=CONFIRMED`);
          }
        } catch (error) {
          console.error("Lỗi thanh toán bằng ví:", error);
        }
      }

      setOrderSuccess({
        orderId: orderId,
        restaurantName: orderPayload.cart?.restaurantName || "Quán ăn",
        grandTotal: confirmedTotal,
        paymentMethod: chosenPaymentMethod,
      });
      showToast("Đặt hàng thành công!", "success", "Thông báo");
      setMobileStep("list");
      await clearOrderedCart();
      await loadCarts();
    } catch (err) {
      console.error("Đặt hàng thất bại:", err);
      showToast(err?.response?.data?.error || "Đặt hàng thất bại. Vui lòng kiểm tra lại thông tin!", 
      "danger", 
      "Thông báo");
    } finally {
      setIsOrdering(false);
    }
  };

  return (
    <div className="cart-page-wrapper d-flex flex-column min-vh-100">
      <Header />
      <Container className="py-3 py-lg-5 flex-grow-1">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4 pb-2 border-bottom">
          <div>
            <h1 className="cart-header-title mb-1">
              {isMobile && mobileStep === "summary"
                ? "Thanh toán đơn hàng"
                : "Giỏ hàng của bạn"}
            </h1>
          </div>

          {(!isMobile || mobileStep !== "summary") && (
            <div className="d-flex gap-2">
              <Button
                variant="light"
                className="border rounded-pill px-3 py-1.5 fw-semibold d-inline-flex align-items-center gap-1.5 shadow-xs"
                onClick={() => navigate("/")}
              >
                <ArrowLeftIcon size={16} weight="bold" />
                <span>Tiếp tục chọn món</span>
              </Button>
            </div>
          )}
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

        {loading && (
          <div className="text-center py-5">
            <Spinner animation="border" variant="success" />
            <div className="text-muted mt-2">Đang tải giỏ hàng của bạn...</div>
          </div>
        )}

        {orderSuccess && (
          <div className="text-center py-5 bg-white rounded-4 border p-4 p-md-5 shadow-sm my-4">
            <div
              className="mx-auto rounded-circle d-flex align-items-center justify-content-center mb-3"
              style={{
                width: "80px",
                height: "80px",
                background: "linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%)",
                color: "#16a34a",
              }}
            >
              <CheckCircleIcon size={46} weight="fill" />
            </div>

            <h3 className="fw-bold text-dark mb-1">Đặt hàng thành công!</h3>
            <div className="d-inline-flex align-items-center gap-2 px-3 py-1.5 rounded-pill bg-light border mb-4">
              <span className="small text-muted">Phương thức:</span>
              <Badge
                bg={
                  orderSuccess.paymentMethod === "COD"
                    ? "success"
                    : orderSuccess.paymentMethod === "VNPAY"
                      ? "primary"
                      : "info"
                }
              >
                {orderSuccess.paymentMethod === "COD"
                  ? "Tiền mặt (COD)"
                  : orderSuccess.paymentMethod === "VNPAY"
                    ? "Cổng VNPAY"
                    : "Ví FoodOrdering"}
              </Badge>
              <span className="text-muted small">|</span>
              <span className="small text-muted">Tổng tiền:</span>
              <strong className="text-danger small">
                {Number(orderSuccess.grandTotal).toLocaleString("vi-VN")} đ
              </strong>
            </div>

            <div className="d-flex justify-content-center flex-wrap gap-2.5">
              <Button
                variant="outline-dark"
                className="px-3.5 py-2 fw-semibold rounded-pill d-inline-flex align-items-center gap-1.5"
                onClick={() => navigate("/orders-history")}
              >
                <ReceiptIcon size={18} weight="bold" />
                <span>Xem đơn hàng</span>
              </Button>
            </div>
          </div>
        )}

        {!loading && carts.length === 0 && !orderSuccess && (
          <div className="text-center py-5 bg-white rounded-4 border p-5 shadow-sm my-4">
            <div
              className="mx-auto rounded-circle d-flex align-items-center justify-content-center bg-light mb-3"
              style={{ width: "80px", height: "80px" }}
            >
              <ShoppingBagIcon
                size={40}
                weight="duotone"
                className="text-muted"
              />
            </div>
            <h4 className="fw-bold text-dark mb-2">
              Giỏ hàng của bạn đang trống
            </h4>

            <div className="d-flex justify-content-center gap-3 pt-3">
              <Button
                variant="success"
                size="md"
                className="px-4 fw-bold rounded-pill shadow-sm"
                onClick={() => navigate("/")}
              >
                Thêm món ngay
              </Button>
            </div>
          </div>
        )}

        {!loading && carts.length > 0 && (
          <>
            {isMobile && mobileStep === "summary" && selectedCart ? (
              <div className="cart-mobile-summary-view">
                <div className="cart-mobile-summary-header mb-3">
                  <button
                    type="button"
                    className="cart-btn-back shadow-xs"
                    onClick={() => setMobileStep("list")}
                  >
                    <ArrowLeftIcon size={16} weight="bold" />
                    <span>Quay lại giỏ hàng</span>
                  </button>

                  <div className="cart-summary-store-tag">
                    <StorefrontIcon size={16} weight="fill" className="text-success flex-shrink-0" />
                    <span className="text-truncate" style={{ maxWidth: "170px" }}>
                      {selectedCart?.restaurantName || "Quán ăn"}
                    </span>
                  </div>
                </div>

                <CartSummaryCard
                  selectedCart={selectedCart}
                  onOrder={handleOrder}
                  isOrdering={isOrdering}
                />
              </div>
            ) : isMobile ? (
              <div className="cart-mobile-list-view">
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
                      onSelectCart={handleSelectCart}
                      onUpdateQuantity={handleUpdateQuantity}
                      onRemoveItem={handleRemoveItem}
                    />
                  ))}
                </div>
              </div>
            ) : (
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
                        onSelectCart={handleSelectCart}
                        onUpdateQuantity={handleUpdateQuantity}
                        onRemoveItem={handleRemoveItem}
                      />
                    ))}
                  </div>
                </Col>

                <Col lg={4} xl={4}>
                  <CartSummaryCard
                    selectedCart={selectedCart}
                    onOrder={handleOrder}
                    isOrdering={isOrdering}
                  />
                </Col>
              </Row>
            )}
          </>
        )}
      </Container>

      <Footer />
    </div>
  );
}

export default Cart;
