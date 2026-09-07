import { useState, useEffect } from "react";
import { Badge, Spinner } from "react-bootstrap";
import {
  BankIcon,
  MoneyIcon,
  CreditCardIcon,
  WalletIcon,
  WarningCircleIcon,
  ShieldCheckIcon,
  ArrowRightIcon,
} from "@phosphor-icons/react";
import { Link } from "react-router-dom";
import { useMyUser } from "../../contexts/MyUserContext";
import { authApis, WALLET_ENDPOINTS } from "../../configs/Apis";
import "./PaymentMethodSelector.css";

const formatVND = (amount) => {
  if (amount === undefined || amount === null) return "0 đ";
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(amount);
};

const PAYMENT_OPTIONS = [
  {
    id: "COD",
    title: "Tiền mặt (COD)",
    subtitle: "Thanh toán bằng tiền mặt khi shipper giao tận nơi",
    icon: MoneyIcon || BankIcon,
    colorTheme: "#16a34a",
    bgTheme: "#f0fdf4",
  },
  {
    id: "VNPAY",
    title: "VNPAY",
    subtitle: "Thanh toán bằng dịch vụ",
    icon: CreditCardIcon,
    colorTheme: "#0284c7",
    bgTheme: "#f0f9ff",
  },
  {
    id: "WALLET",
    title: "BFWallet",
    subtitle: "Thanh toán bằng ví của bạn",
    icon: WalletIcon,
    colorTheme: "#7c3aed",
    bgTheme: "#faf5ff",
  },
];

function PaymentMethodSelector({
  selectedMethod = "COD",
  onSelectMethod,
  totalAmount = 0,
  disabled = false,
}) {
  const { user } = useMyUser();
  const [wallet, setWallet] = useState(null);
  const [loadingWallet, setLoadingWallet] = useState(false);

  useEffect(() => {
    let active = true;
    const fetchWalletBalance = async () => {
      if (!user) return;
      try {
        setLoadingWallet(true);
        const res = await authApis.get(WALLET_ENDPOINTS.GET_WALLET);
        const data = res?.data || res;
        if (active) {
          setWallet(data);
        }
      } catch {
        // Vi fetch fail khong chan luong dat hang
      } finally {
        if (active) setLoadingWallet(false);
      }
    };

    fetchWalletBalance();
    return () => {
      active = false;
    };
  }, [user]);

  const walletBalance = Number(wallet?.balance || 0);
  const isWalletInsufficient =
    selectedMethod === "WALLET" && wallet && walletBalance < Number(totalAmount || 0);

  return (
    <div className="payment-method-selector mb-3">
      <div className="d-flex align-items-center justify-content-between mb-2">
        <label className="form-label small fw-bold text-dark d-flex align-items-center gap-1.5 mb-0">
          <CreditCardIcon size={16} weight="bold" className="text-success" />
          <span>Phương thức thanh toán</span>
        </label>
        <span className="payment-security-pill d-inline-flex align-items-center gap-1">
          <ShieldCheckIcon size={14} weight="fill" className="text-success" />
          <span>Bảo mật 100%</span>
        </span>
      </div>

      <div className="payment-options-group d-flex flex-column gap-2">
        {PAYMENT_OPTIONS.map((opt) => {
          const isSelected = selectedMethod === opt.id;
          const IconComp = opt.icon;

          return (
            <div
              key={opt.id}
              className={`payment-option-card ${isSelected ? "is-selected" : ""} ${
                disabled ? "is-disabled" : ""
              }`}
              onClick={() => {
                if (!disabled && onSelectMethod) {
                  onSelectMethod(opt.id);
                }
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if ((e.key === "Enter" || e.key === " ") && !disabled && onSelectMethod) {
                  e.preventDefault();
                  onSelectMethod(opt.id);
                }
              }}
            >
              <div className="d-flex align-items-start gap-2.5 w-100">
                <div
                  className="payment-icon-wrapper flex-shrink-0"
                  style={{ backgroundColor: opt.bgTheme, color: opt.colorTheme }}
                >
                  <IconComp size={20} weight="fill" />
                </div>

                <div className="flex-grow-1 min-w-0">
                  <div className="d-flex align-items-center justify-content-between gap-1 mb-0.5">
                    <span className="fw-bold text-dark payment-card-title">
                      {opt.title}
                    </span>
                    {opt.badge && (
                      <Badge
                        bg={opt.badgeBg || "secondary"}
                        className="payment-badge fw-semibold rounded-pill"
                      >
                        {opt.badge}
                      </Badge>
                    )}
                  </div>

                  <p className="small text-muted payment-card-desc mb-0">
                    {opt.subtitle}
                  </p>

                  {opt.id === "WALLET" && (
                    <div className="wallet-status-row mt-1.5 pt-1.5 border-top border-light-subtle d-flex align-items-center justify-content-between">
                      <span className="small text-muted">Số dư ví hiện có:</span>
                      {loadingWallet ? (
                        <span className="d-inline-flex align-items-center gap-1 small text-muted">
                          <Spinner animation="border" size="sm" style={{ width: "12px", height: "12px" }} />
                          <span>Đang kiểm tra...</span>
                        </span>
                      ) : (
                        <span className={`fw-bold small ${walletBalance >= totalAmount ? "text-success" : "text-danger"}`}>
                          {formatVND(walletBalance)}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="payment-radio-circle flex-shrink-0 mt-1">
                  {isSelected && <div className="payment-radio-dot" />}
                </div>
              </div>

              {isSelected && opt.id === "WALLET" && isWalletInsufficient && (
                <div className="wallet-insufficient-alert mt-2 p-2 rounded-2 bg-danger-subtle border border-danger-subtle text-danger small d-flex align-items-center justify-content-between">
                  <div className="d-flex align-items-center gap-1.5">
                    <WarningCircleIcon size={16} weight="fill" className="flex-shrink-0" />
                    <span>Số dư ví không đủ để thanh toán đơn hàng này.</span>
                  </div>
                  <Link
                    to="/wallet"
                    className="btn btn-sm btn-outline-danger py-0 px-2 fw-semibold d-inline-flex align-items-center gap-1 text-decoration-none"
                    style={{ fontSize: "0.75rem" }}
                  >
                    <span>Nạp ví</span>
                    <ArrowRightIcon size={12} weight="bold" />
                  </Link>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default PaymentMethodSelector;
