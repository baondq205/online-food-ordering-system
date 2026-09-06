import { useState } from "react";
import {
  Alert,
  Button,
  Form,
  InputGroup,
  Modal,
  Spinner,
} from "react-bootstrap";
import {
  WalletIcon,
  CreditCardIcon,
  QrCodeIcon,
  BankIcon,
  ShieldCheckIcon,
  ArrowRightIcon,
  CheckCircleIcon,
} from "@phosphor-icons/react";
import { authApis, WALLET_ENDPOINTS } from "../../configs/Apis";
import { useToast } from "../../contexts/ToastContext";
import "./TopUpModal.css";

const PRESET_AMOUNTS = [
  50000, 100000, 200000, 500000, 1000000, 2000000,
];

const PAYMENT_METHODS = [
  {
    id: "",
    title: "Cổng thanh toán VNPay",
    desc: "Tự do chọn quét mã QR, thẻ ATM hoặc thẻ quốc tế",
    icon: CreditCardIcon,
  },
  {
    id: "VNPAYQR",
    title: "VNPAY-QR",
    desc: "Thanh toán bằng ứng dụng ngân hàng quét mã QR",
    icon: QrCodeIcon,
  },
  {
    id: "VNBANK",
    title: "Thẻ ATM / Tài khoản nội địa",
    desc: "Hỗ trợ hơn 40 ngân hàng nội địa tại Việt Nam",
    icon: BankIcon,
  },
  {
    id: "INTCARD",
    title: "Thẻ thanh toán quốc tế",
    desc: "Hỗ trợ Visa, MasterCard, JCB",
    icon: CreditCardIcon,
  },
];

const formatVND = (num) => {
  if (!num) return "0 đ";
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(num);
};

export default function TopUpModal({ show, onHide, onTopUpSuccess }) {
  const showToast = useToast();
  const [selectedAmount, setSelectedAmount] = useState(100000);
  const [customAmount, setCustomAmount] = useState("100000");
  const [bankCode, setBankCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSelectPreset = (amount) => {
    setSelectedAmount(amount);
    setCustomAmount(String(amount));
    setError(null);
  };

  const handleCustomAmountChange = (e) => {
    const rawVal = e.target.value.replace(/\D/g, "");
    setCustomAmount(rawVal);
    const num = parseInt(rawVal, 10);
    if (!isNaN(num)) {
      setSelectedAmount(num);
    } else {
      setSelectedAmount(0);
    }
    setError(null);
  };

  const handleTopUp = async (e) => {
    e.preventDefault();
    const amount = parseInt(customAmount, 10);

    if (isNaN(amount) || amount < 10000) {
      setError("Số tiền nạp tối thiểu là 10.000 đ");
      return;
    }

    if (amount > 50000000) {
      setError("Số tiền nạp tối đa cho mỗi giao dịch là 50.000.000 đ");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const payload = {
        amount,
        bankCode: bankCode || null,
      };

      const res = await authApis.post(WALLET_ENDPOINTS.TOPUP_VNPAY, payload);
      const data = res?.data || res;
      const vnpayUrl = data?.vnpayUrl;

      if (vnpayUrl) {
        showToast("Đang chuyển hướng tới cổng thanh toán VNPay...", "info");
        onHide?.();
        onTopUpSuccess?.();
        // Redirect to VNPay payment URL
        window.location.href = vnpayUrl;
      } else {
        throw new Error("Không nhận được liên kết thanh toán từ máy chủ.");
      }
    } catch (err) {
      console.error("Lỗi khởi tạo nạp tiền:", err);
      const msg =
        err?.customMessage ||
        err?.response?.data?.message ||
        "Không thể khởi tạo giao dịch nạp tiền. Vui lòng thử lại sau.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      show={show}
      onHide={() => !loading && onHide?.()}
      centered
      dialogClassName="topup-modal-dialog"
      contentClassName="topup-modal-content"
    >
      <Modal.Header closeButton={!loading} className="topup-modal-header">
        <Modal.Title className="topup-modal-title d-flex align-items-center gap-2">
          <WalletIcon size={22} weight="duotone" className="text-success" />
          <span>Nạp tiền vào ví BUFU</span>
        </Modal.Title>
      </Modal.Header>

      <Form onSubmit={handleTopUp}>
        <Modal.Body className="topup-modal-body">
          {error && (
            <Alert variant="danger" className="py-2 px-3 mb-3 small">
              {error}
            </Alert>
          )}

          {/* Preset Amounts */}
          <Form.Label className="small fw-bold text-secondary mb-2">
            Chọn số tiền muốn nạp
          </Form.Label>
          <div className="topup-presets-grid">
            {PRESET_AMOUNTS.map((amt) => (
              <button
                key={amt}
                type="button"
                className={`topup-preset-btn ${selectedAmount === amt ? "active" : ""}`}
                onClick={() => handleSelectPreset(amt)}
              >
                {formatVND(amt)}
              </button>
            ))}
          </div>

          {/* Custom Amount Input */}
          <Form.Group className="mb-3">
            <Form.Label className="small fw-bold text-secondary">
              Hoặc nhập số tiền tùy chỉnh (tối thiểu 10.000 đ)
            </Form.Label>
            <InputGroup className="topup-custom-input-group">
              <Form.Control
                type="text"
                value={
                  customAmount
                    ? new Intl.NumberFormat("vi-VN").format(parseInt(customAmount, 10) || 0)
                    : ""
                }
                onChange={handleCustomAmountChange}
                placeholder="100.000"
              />
              <InputGroup.Text>VND</InputGroup.Text>
            </InputGroup>
          </Form.Group>

          {/* Payment Method Selector */}
          <Form.Label className="small fw-bold text-secondary mb-2">
            Phương thức thanh toán
          </Form.Label>
          <div>
            {PAYMENT_METHODS.map((method) => {
              const Icon = method.icon;
              const isSelected = bankCode === method.id;
              return (
                <div
                  key={method.id}
                  className={`topup-method-card ${isSelected ? "active" : ""}`}
                  onClick={() => setBankCode(method.id)}
                >
                  <div className="topup-method-icon">
                    <Icon size={20} weight={isSelected ? "fill" : "regular"} />
                  </div>
                  <div className="topup-method-info">
                    <div className="topup-method-title">{method.title}</div>
                    <div className="topup-method-desc">{method.desc}</div>
                  </div>
                  {isSelected && (
                    <CheckCircleIcon size={20} weight="fill" className="text-success" />
                  )}
                </div>
              );
            })}
          </div>

          {/* Notice Box */}
          <div className="topup-notice-box">
            <ShieldCheckIcon size={18} weight="fill" />
            <span>
              Giao dịch được bảo mật và xử lý an toàn qua cổng VNPay. Số dư sẽ được cập nhật tự động vào ví ngay sau khi thanh toán thành công.
            </span>
          </div>
        </Modal.Body>

        <Modal.Footer className="bg-light border-top">
          <Button
            variant="outline-secondary"
            className="btn-ghost-secondary"
            onClick={onHide}
            disabled={loading}
          >
            Hủy bỏ
          </Button>
          <Button
            type="submit"
            variant="success"
            className="btn-emerald-primary"
            disabled={loading}
          >
            {loading ? (
              <>
                <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" />
                <span>Đang xử lý...</span>
              </>
            ) : (
              <>
                <span>Thanh toán {formatVND(parseInt(customAmount, 10) || 0)}</span>
                <ArrowRightIcon size={16} weight="bold" />
              </>
            )}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
