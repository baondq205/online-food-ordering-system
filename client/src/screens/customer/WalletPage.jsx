import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Container, Button } from "react-bootstrap";
import {
  WalletIcon,
  ArrowDownLeftIcon,
  ArrowUpRightIcon,
  ArrowClockwiseIcon,
  PlusCircleIcon,
  ReceiptIcon,
  CoinsIcon,
  HouseIcon,
  TrendUpIcon,
  TrendDownIcon,
  ClockIcon,
} from "@phosphor-icons/react";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import TopUpModal from "../../components/wallet/TopUpModal";
import { authApis, WALLET_ENDPOINTS } from "../../configs/Apis";
import { useToast } from "../../contexts/ToastContext";
import { useMyUser } from "../../contexts/MyUserContext";
import "./WalletPage.css";

const formatVND = (amount) => {
  if (amount === undefined || amount === null) return "0 đ";
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(amount);
};

const formatDateTime = (dateStr) => {
  if (!dateStr) return "";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return dateStr;
  }
};

const TRANSACTION_TYPE_META = {
  DEPOSIT: {
    label: "Nạp tiền vào ví",
    icon: ArrowDownLeftIcon,
    class: "deposit",
    sign: "+",
    amountClass: "positive",
  },
  TRANSFER_IN: {
    label: "Nhận tiền chuyển vào",
    icon: ArrowDownLeftIcon,
    class: "transfer",
    sign: "+",
    amountClass: "positive",
  },
  TRANSFER_OUT: {
    label: "Thanh toán dịch vụ",
    icon: ArrowUpRightIcon,
    class: "payment",
    sign: "-",
    amountClass: "negative",
  },
};

export default function WalletPage({ embedded = false }) {
  const [searchParams] = useSearchParams();
  const showToast = useToast();
  const { user } = useMyUser();

  const [wallet, setWallet] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filterType, setFilterType] = useState("ALL");
  const [showTopUpModal, setShowTopUpModal] = useState(
    () => searchParams.get("action") === "topup"
  );

  // Load wallet details
  const fetchWallet = useCallback(async () => {
    try {
      const res = await authApis.get(WALLET_ENDPOINTS.GET_WALLET);
      const data = res?.data || res;
      setWallet(data);
    } catch (err) {
      console.error("Lỗi khi tải thông tin ví:", err);
      showToast("Không thể tải thông tin ví!", "error");
    }
  }, [showToast]);

  // Load transactions
  const fetchTransactions = useCallback(async () => {
    try {
      const res = await authApis.get(WALLET_ENDPOINTS.GET_TRANSACTIONS);
      const data = res?.data || res;
      setTransactions(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Lỗi khi tải lịch sử giao dịch:", err);
    }
  }, []);

  // Initial load
  useEffect(() => {
    let ignore = false;

    const loadData = async () => {
      setLoading(true);
      try {
        const [walletRes, transRes] = await Promise.allSettled([
          authApis.get(WALLET_ENDPOINTS.GET_WALLET),
          authApis.get(WALLET_ENDPOINTS.GET_TRANSACTIONS),
        ]);

        if (!ignore) {
          if (walletRes.status === "fulfilled") {
            setWallet(walletRes.value?.data || walletRes.value);
          }
          if (transRes.status === "fulfilled") {
            const list = transRes.value?.data || transRes.value;
            setTransactions(Array.isArray(list) ? list : []);
          }
        }
      } catch (err) {
        console.error("Lỗi khởi tạo ví:", err);
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadData();

    return () => {
      ignore = true;
    };
  }, []);

  // Manual refresh
  const handleRefresh = async () => {
    setRefreshing(true);
    await Promise.all([fetchWallet(), fetchTransactions()]);
    setRefreshing(false);
    showToast("Đã làm mới dữ liệu ví!", "success");
  };

  // Filtered transactions
  const filteredTransactions = useMemo(() => {
    if (filterType === "ALL") return transactions;
    return transactions.filter((t) => t.type === filterType);
  }, [transactions, filterType]);

  // Computed summary stats
  const summary = useMemo(() => {
    let totalDeposit = 0;
    let totalSpent = 0;

    transactions.forEach((t) => {
      const amt = parseFloat(t.amount) || 0;
      if (t.type === "DEPOSIT" || t.type === "TRANSFER_IN") {
        totalDeposit += amt;
      } else if (t.type === "TRANSFER_OUT") {
        totalSpent += amt;
      }
    });

    return {
      totalDeposit,
      totalSpent,
      count: transactions.length,
    };
  }, [transactions]);

  return (
    <div className={embedded ? "admin-container" : "d-flex flex-column min-vh-100"}>
      {!embedded && <Header />}

      <main className={`wallet-page-wrapper ${embedded ? "" : "flex-grow-1"}`}>
        <Container className="wallet-container">
          {/* Breadcrumb navigation */}
          {!embedded && (
            <div className="d-flex align-items-center gap-2 mb-3 text-muted small">
              <Link to="/" className="text-decoration-none text-muted d-flex align-items-center gap-1">
                <HouseIcon size={16} />
                <span>Trang chủ</span>
              </Link>
              <span>/</span>
              <span className="text-dark fw-semibold">Ví BUFU</span>
            </div>
          )}

          {/* Hero Balance Card */}
          <div className="wallet-hero-card">
            <div className="wallet-hero-header">
              <div className="wallet-brand-badge">
                <WalletIcon size={18} weight="fill" />
                <span>VÍ ĐIỆN TỬ BUFU</span>
              </div>
              <div className="wallet-chip-icon" />
            </div>

            <div className="wallet-balance-label">Số dư khả dụng</div>
            <div className="wallet-balance-amount">
              {loading ? "..." : formatVND(wallet?.balance || 0)}
            </div>

            <div className="wallet-hero-footer">
              <div className="wallet-owner-info">
                <span className="wallet-owner-name">
                  {wallet?.fullName || user?.fullName || user?.username || "Tài khoản BUFU"}
                </span>
                <span className="wallet-id-tag">
                  Mã ví: #{wallet?.id ? String(wallet.id).padStart(6, "0") : "------"}
                </span>
              </div>

              <div className="wallet-hero-actions">
                <Button
                  variant="outline-light"
                  className="btn-wallet-refresh"
                  onClick={handleRefresh}
                  disabled={refreshing || loading}
                  title="Làm mới số dư"
                >
                  <ArrowClockwiseIcon
                    size={20}
                    weight="bold"
                    className={refreshing ? "spin-animation" : ""}
                  />
                </Button>
                <Button
                  variant="success"
                  className="btn-wallet-topup"
                  onClick={() => setShowTopUpModal(true)}
                >
                  <PlusCircleIcon size={20} weight="bold" />
                  <span>Nạp tiền vào ví</span>
                </Button>
              </div>
            </div>
          </div>

          {/* Quick Stats Grid */}
          <div className="wallet-stats-grid">
            <div className="wallet-stat-card">
              <div className="wallet-stat-icon-wrap deposit">
                <TrendUpIcon size={22} weight="bold" />
              </div>
              <div className="wallet-stat-info">
                <span className="wallet-stat-label">Tổng tiền đã nạp</span>
                <span className="wallet-stat-val text-success">
                  {formatVND(summary.totalDeposit)}
                </span>
              </div>
            </div>

            <div className="wallet-stat-card">
              <div className="wallet-stat-icon-wrap spent">
                <TrendDownIcon size={22} weight="bold" />
              </div>
              <div className="wallet-stat-info">
                <span className="wallet-stat-label">Tổng tiền chi tiêu</span>
                <span className="wallet-stat-val text-danger">
                  {formatVND(summary.totalSpent)}
                </span>
              </div>
            </div>

            <div className="wallet-stat-card">
              <div className="wallet-stat-icon-wrap count">
                <ReceiptIcon size={22} weight="bold" />
              </div>
              <div className="wallet-stat-info">
                <span className="wallet-stat-label">Tổng số giao dịch</span>
                <span className="wallet-stat-val">{summary.count} giao dịch</span>
              </div>
            </div>
          </div>

          {/* Transaction History Section */}
          <div className="wallet-history-card">
            <div className="wallet-history-header">
              <h5 className="wallet-history-title">
                <ClockIcon size={20} weight="bold" className="text-success" />
                <span>Lịch sử biến động số dư</span>
              </h5>

              {/* Filter Tabs */}
              <div className="wallet-history-filters">
                <button
                  type="button"
                  className={`wallet-filter-tab ${filterType === "ALL" ? "active" : ""}`}
                  onClick={() => setFilterType("ALL")}
                >
                  Tất cả ({transactions.length})
                </button>
                <button
                  type="button"
                  className={`wallet-filter-tab ${filterType === "DEPOSIT" ? "active" : ""}`}
                  onClick={() => setFilterType("DEPOSIT")}
                >
                  Nạp tiền
                </button>
                <button
                  type="button"
                  className={`wallet-filter-tab ${filterType === "TRANSFER_OUT" ? "active" : ""}`}
                  onClick={() => setFilterType("TRANSFER_OUT")}
                >
                  Chi tiêu
                </button>
              </div>
            </div>

            {/* Transactions List */}
            {loading ? (
              <div className="d-flex flex-column gap-3">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="wallet-shimmer-row" />
                ))}
              </div>
            ) : filteredTransactions.length === 0 ? (
              <div className="transaction-empty-state">
                <div className="transaction-empty-icon">
                  <CoinsIcon size={32} weight="duotone" />
                </div>
                <h6 className="transaction-empty-title">Chưa có giao dịch nào</h6>
                <p className="transaction-empty-desc">
                  {transactions.length === 0
                    ? "Bạn chưa có giao dịch nào phát sinh trên ví BUFU. Hãy nạp tiền ngay để đặt món thuận tiện."
                    : "Không có giao dịch nào phù hợp với bộ lọc đã chọn."}
                </p>
                {transactions.length === 0 && (
                  <Button
                    variant="success"
                    className="btn-emerald-primary"
                    onClick={() => setShowTopUpModal(true)}
                  >
                    <PlusCircleIcon size={18} weight="bold" />
                    <span>Nạp tiền ngay</span>
                  </Button>
                )}
              </div>
            ) : (
              <div className="transaction-list">
                {filteredTransactions.map((tx) => {
                  const meta = TRANSACTION_TYPE_META[tx.type] || TRANSACTION_TYPE_META.DEPOSIT;
                  const Icon = meta.icon;
                  const isSuccess = tx.status === "SUCCESS";

                  return (
                    <div key={tx.id} className="transaction-item">
                      <div className="transaction-left">
                        <div className={`transaction-icon-box ${meta.class}`}>
                          <Icon size={20} weight="bold" />
                        </div>
                        <div className="transaction-details">
                          <span className="transaction-name">{meta.label}</span>
                          <div className="transaction-meta">
                            <span>{formatDateTime(tx.createdAt)}</span>
                            {tx.balanceBefore !== undefined && tx.balanceAfter !== undefined && (
                              <span>
                                • Số dư: {formatVND(tx.balanceBefore)} → {formatVND(tx.balanceAfter)}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="transaction-right">
                        <span className={`transaction-amount ${meta.amountClass}`}>
                          {meta.sign} {formatVND(tx.amount)}
                        </span>
                        <span
                          className={`transaction-status-tag ${
                            isSuccess ? "success" : tx.status === "PENDING" ? "pending" : "failed"
                          }`}
                        >
                          {isSuccess ? "Thành công" : tx.status === "PENDING" ? "Đang xử lý" : "Thất bại"}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </Container>
      </main>

      {/* Top Up Modal */}
      <TopUpModal
        show={showTopUpModal}
        onHide={() => setShowTopUpModal(false)}
        onTopUpSuccess={handleRefresh}
      />

      {!embedded && <Footer />}
    </div>
  );
}
