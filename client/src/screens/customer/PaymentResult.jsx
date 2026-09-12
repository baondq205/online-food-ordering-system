import { useEffect, useState, useRef } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { Container, Card, Row, Col, Button, Spinner, Badge } from "react-bootstrap";
import {
  WarningCircleIcon,
  HouseIcon,
  CheckCircleIcon,
  XCircleIcon,
  WalletIcon,
  ReceiptIcon,
  CreditCardIcon,
  HouseLineIcon,
  ArrowRightIcon,
} from "@phosphor-icons/react";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import { api, PAYMENT_ENDPOINTS } from "../../configs/Apis";
import { ClockIcon } from "@phosphor-icons/react/dist/ssr";

function PaymentResult() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const hasProcessed = useRef(false);

  useEffect(() => {
    if (hasProcessed.current) return;
    hasProcessed.current = true;

    const verifyPayment = async () => {
      try {
        setLoading(true);
        const params = Object.fromEntries([...searchParams.entries()]);

        if (!params || Object.keys(params).length === 0) {
          setError("Không tìm thấy thông tin giao dịch.");
          setLoading(false);
          return;
        }

        const res = await api.get(PAYMENT_ENDPOINTS.VNPAY_RETURN, { params });
        const data = res.data?.data || res.data;
        setResult(data);
      } catch (err) {
        console.error("Lỗi xác thực thanh toán:", err);
        setError(
          err.response?.data?.message ||
            err.customMessage ||
            "Không thể xác thực kết quả giao dịch. Vui lòng liên hệ hỗ trợ."
        );
      } finally {
        setLoading(false);
      }
    };

    verifyPayment();
  }, [searchParams]);

  const formatCurrency = (amount) => {
    if (!amount && amount !== 0) return "0 đ";
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  const isSuccess = result?.isSuccess || searchParams.get("vnp_ResponseCode") === "00";

  return (
    <div className="d-flex flex-column min-vh-100 bg-light">
      <Header />
      <Container className="py-5 flex-grow-1 d-flex align-items-center justify-content-center">
        <Card
          className="shadow-sm border-0 rounded-4 overflow-hidden w-100"
          style={{ maxWidth: "600px" }}
        >
          {loading ? (
            <Card.Body className="text-center py-5">
              <Spinner animation="border" variant="warning" className="mb-3" style={{ width: "3rem", height: "3rem" }} />
              <h5 className="fw-bold text-secondary">Đang kiểm tra kết quả giao dịch...</h5>
              <p className="text-muted small mb-0">Vui lòng không đóng trình duyệt.</p>
            </Card.Body>
          ) : error ? (
            <Card.Body className="text-center py-5 px-4">
              <WarningCircleIcon size={72} weight="fill" className="text-danger mb-3" />
              <h4 className="fw-bold text-danger mb-2">Đã xảy ra lỗi</h4>
              <p className="text-muted mb-4">{error}</p>
              <Button
                variant="warning"
                className="rounded-pill px-4 fw-bold"
                onClick={() => navigate("/")}
              >
                <HouseIcon size={20} className="me-1" /> Về trang chủ
              </Button>
            </Card.Body>
          ) : (
            <>
              <div
                className={`py-4 text-center text-white ${
                  isSuccess
                    ? "bg-success bg-gradient"
                    : "bg-danger bg-gradient"
                }`}
              >
                {isSuccess ? (
                  <CheckCircleIcon size={80} weight="fill" className="mb-2" />
                ) : (
                  <XCircleIcon size={80} weight="fill" className="mb-2" />
                )}
                <h3 className="fw-bold mb-1">
                  {isSuccess
                    ? result?.purpose === "WALLET_TOP_UP"
                      ? "Nạp tiền thành công!"
                      : "Thanh toán thành công!"
                    : "Thanh toán không thành công"}
                </h3>
                <p className="mb-0 opacity-75 small">
                  {isSuccess
                    ? "Cảm ơn bạn đã sử dụng dịch vụ của chúng tôi."
                    : result?.message || "Giao dịch đã bị hủy hoặc xảy ra lỗi trong quá trình thanh toán."}
                </p>
              </div>

              <Card.Body className="p-4">
                <div className="bg-light p-3 rounded-3 mb-4">
                  <div className="d-flex justify-content-between align-items-center mb-2 pb-2 border-bottom">
                    <span className="text-muted small">Số tiền giao dịch</span>
                    <span className="fw-bold fs-5 text-dark">
                      {formatCurrency(
                        result?.amount ||
                          (searchParams.get("vnp_Amount")
                            ? Number(searchParams.get("vnp_Amount")) / 100
                            : 0)
                      )}
                    </span>
                  </div>

                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="text-muted small">Mục đích</span>
                    <span className="fw-semibold text-dark">
                      {result?.purpose === "WALLET_TOP_UP" ? (
                        <Badge bg="primary" className="d-inline-flex align-items-center gap-1">
                          <WalletIcon size={14} /> Nạp ví
                        </Badge>
                      ) : (
                        <Badge bg="info" className="d-inline-flex align-items-center gap-1">
                          <ReceiptIcon size={14} /> Hóa đơn đơn hàng
                        </Badge>
                      )}
                    </span>
                  </div>

                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="text-muted small">Mã tham chiếu (TxnRef)</span>
                    <span className="fw-semibold text-dark small">
                      {result?.txnRef || searchParams.get("vnp_TxnRef") || "---"}
                    </span>
                  </div>

                  {(result?.transactionNo || searchParams.get("vnp_TransactionNo")) && (
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span className="text-muted small">Mã GD VNPay</span>
                      <span className="fw-semibold text-dark small">
                        {result?.transactionNo || searchParams.get("vnp_TransactionNo")}
                      </span>
                    </div>
                  )}

                  {(result?.bankCode || searchParams.get("vnp_BankCode")) && (
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span className="text-muted small">Ngân hàng / Cổng</span>
                      <span className="fw-semibold text-dark small d-inline-flex align-items-center gap-1">
                        <CreditCardIcon size={16} /> {result?.bankCode || searchParams.get("vnp_BankCode")}
                      </span>
                    </div>
                  )}

                  <div className="d-flex justify-content-between align-items-center">
                    <span className="text-muted small">Thời gian</span>
                    <span className="fw-semibold text-dark small d-inline-flex align-items-center gap-1">
                      <ClockIcon size={16} /> {new Date().toLocaleString("vi-VN")}
                    </span>
                  </div>
                </div>

                <div className="d-flex flex-column flex-sm-row gap-2">
                  <Button
                    variant="outline-secondary"
                    className="w-100 rounded-pill py-2 fw-semibold d-inline-flex align-items-center justify-content-center gap-2"
                    as={Link}
                    to="/"
                  >
                    <HouseLineIcon size={18} /> Về trang chủ
                  </Button>

                  {result?.purpose === "WALLET_TOP_UP" ? (
                    <Button
                      variant="warning"
                      className="w-100 rounded-pill py-2 fw-semibold d-inline-flex align-items-center justify-content-center gap-2 text-dark"
                      as={Link}
                      to="/wallet"
                    >
                      <WalletIcon size={18} /> Xem ví của bạn <ArrowRightIcon size={18} />
                    </Button>
                  ) : (
                    <Button
                      variant="warning"
                      className="w-100 rounded-pill py-2 fw-semibold d-inline-flex align-items-center justify-content-center gap-2 text-dark"
                      as={Link}
                      to="/orders-history"
                    >
                      <ReceiptIcon size={18} /> Xem đơn hàng <ArrowRightIcon size={18} />
                    </Button>
                  )}
                </div>
              </Card.Body>
            </>
          )}
        </Card>
      </Container>
      <Footer />
    </div>
  );
}

export default PaymentResult;
