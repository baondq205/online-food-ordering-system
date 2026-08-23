import { useState, useCallback, useEffect } from "react";
import { authApis, ORDER_ENDPOINTS, SHIPPER_ENDPOINTS } from "../../configs/Apis";
import { useWebSocket } from "../../hooks/useWebSocket";
import {
  MotorcycleIcon,
  BellIcon,
  MapPinIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  WifiHighIcon,
  WifiSlashIcon,
  CurrencyDollarIcon,
  NavigationArrowIcon,
} from "@phosphor-icons/react";

// ─── Styles ─────────────────────────────────────────────────────────────────
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700&display=swap');

  .shipper-dashboard {
    font-family: 'Outfit', sans-serif;
    background: #0a0d14;
    min-height: 100dvh;
    color: #e2e8f0;
  }

  .status-badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 4px 12px;
    border-radius: 999px;
    font-size: 13px;
    font-weight: 500;
  }
  .status-badge.online  { background: rgba(34,197,94,0.15); color: #4ade80; border: 1px solid rgba(34,197,94,0.3); }
  .status-badge.offline { background: rgba(100,116,139,0.15); color: #94a3b8; border: 1px solid rgba(100,116,139,0.3); }

  .pulse-dot {
    width: 8px; height: 8px; border-radius: 50%; background: #4ade80;
    animation: pulse 2s infinite;
  }
  @keyframes pulse {
    0%, 100% { opacity: 1; transform: scale(1); }
    50% { opacity: 0.5; transform: scale(0.8); }
  }

  .stat-card {
    background: #111827;
    border: 1px solid #1f2937;
    border-radius: 16px;
    padding: 20px;
    transition: border-color 0.2s;
  }
  .stat-card:hover { border-color: #374151; }

  .request-overlay {
    position: fixed; inset: 0;
    background: rgba(0,0,0,0.75);
    backdrop-filter: blur(4px);
    display: flex; align-items: center; justify-content: center;
    z-index: 1000;
    animation: fadeIn 0.25s ease;
  }
  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

  .request-card {
    background: #111827;
    border: 1px solid #374151;
    border-radius: 24px;
    padding: 32px;
    width: 380px;
    max-width: 90vw;
    box-shadow: 0 25px 60px rgba(0,0,0,0.6);
    animation: slideUp 0.3s cubic-bezier(0.16,1,0.3,1);
  }
  @keyframes slideUp { from { opacity:0; transform: translateY(24px); } to { opacity:1; transform: translateY(0); } }

  .btn-accept {
    display: flex; align-items: center; justify-content: center; gap: 8px;
    width: 100%; padding: 14px; border-radius: 12px;
    background: linear-gradient(135deg, #22c55e, #16a34a);
    color: white; font-weight: 600; font-size: 15px;
    border: none; cursor: pointer;
    transition: opacity 0.2s, transform 0.15s;
  }
  .btn-accept:hover { opacity: 0.9; }
  .btn-accept:active { transform: scale(0.98); }

  .btn-decline {
    display: flex; align-items: center; justify-content: center; gap: 8px;
    width: 100%; padding: 14px; border-radius: 12px;
    background: #1f2937; color: #f87171;
    font-weight: 600; font-size: 15px;
    border: 1px solid #374151; cursor: pointer;
    transition: background 0.2s, transform 0.15s;
    margin-top: 10px;
  }
  .btn-decline:hover { background: #27303f; }
  .btn-decline:active { transform: scale(0.98); }

  .timer-bar {
    height: 4px; border-radius: 999px;
    background: #1f2937; margin-top: 20px; overflow: hidden;
  }
  .timer-fill {
    height: 100%; border-radius: 999px;
    background: linear-gradient(90deg, #f59e0b, #ef4444);
    transition: width 1s linear;
  }

  .toggle-btn {
    padding: 10px 20px; border-radius: 10px; border: none;
    font-weight: 600; font-size: 14px; cursor: pointer;
    transition: all 0.2s;
  }
  .toggle-online {
    background: rgba(239,68,68,0.15); color: #f87171;
    border: 1px solid rgba(239,68,68,0.3);
  }
  .toggle-online:hover { background: rgba(239,68,68,0.25); }
  .toggle-offline {
    background: rgba(34,197,94,0.15); color: #4ade80;
    border: 1px solid rgba(34,197,94,0.3);
  }
  .toggle-offline:hover { background: rgba(34,197,94,0.25); }

  .activity-item {
    display: flex; align-items: center; gap: 12px;
    padding: 14px 0;
    border-bottom: 1px solid #1f2937;
  }
  .activity-item:last-child { border-bottom: none; }

  .activity-dot {
    width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0;
  }
`;

const TIMER_SECONDS = 30;

export default function ShipperDashboard() {
  const [isOnline, setIsOnline] = useState(false);
  const [pendingRequest, setPendingRequest] = useState(null); // { orderId, message }
  const [timeLeft, setTimeLeft] = useState(TIMER_SECONDS);
  const [stats, setStats] = useState({ deliveries: 0, earned: 0, declined: 0 });
  const [activity, setActivity] = useState([]);
  const [userId, setUserId] = useState(null);
  const [loading, setLoading] = useState(false);

  // Lấy userId từ profile
  useEffect(() => {
    authApis.get("/users/profile").then((res) => {
      setUserId(res?.data?.id || res?.id);
    }).catch(() => {});
  }, []);

  // Timer đếm ngược khi có request
  useEffect(() => {
    if (!pendingRequest) return;
    setTimeLeft(TIMER_SECONDS);

    const interval = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(interval);
          handleDecline(pendingRequest.orderId, true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingRequest?.orderId]);

  // WebSocket: subscribe vào topic của shipper
  const topic = userId ? `/topic/shipper/${userId}` : null;

  const handleWsMessage = useCallback((_topic, body) => {
    if (body.type === "NEW_ORDER_REQUEST") {
      setPendingRequest({ orderId: body.orderId, message: body.message });
    }
  }, []);

  useWebSocket(topic ? [topic] : [], handleWsMessage, !!userId && isOnline);

  // Bật Online — bắt đầu gửi vị trí
  const handleGoOnline = async () => {
    if (!navigator.geolocation) {
      alert("Trình duyệt không hỗ trợ định vị");
      return;
    }
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          await authApis.put(SHIPPER_ENDPOINTS.UPDATE_LOCATION, {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          });
          setIsOnline(true);
          addActivity("Bạn đã Online và sẵn sàng nhận đơn", "online");
        } catch (e) {
          alert("Không thể cập nhật vị trí: " + (e?.customMessage || "Lỗi server"));
        } finally {
          setLoading(false);
        }
      },
      () => {
        alert("Không thể lấy vị trí GPS. Vui lòng cấp quyền truy cập vị trí.");
        setLoading(false);
      }
    );
  };

  // Tắt Offline
  const handleGoOffline = async () => {
    try {
      await authApis.post(SHIPPER_ENDPOINTS.OFFLINE);
    } catch (_) { /* ignore */ }
    setIsOnline(false);
    setPendingRequest(null);
    addActivity("Bạn đã Offline", "offline");
  };

  // Nhận đơn
  const handleAccept = async (orderId) => {
    setPendingRequest(null);
    setLoading(true);
    try {
      await authApis.post(`/orders/${orderId}/shipper/accept`);
      setStats((s) => ({ ...s, deliveries: s.deliveries + 1, earned: s.earned + 25000 }));
      addActivity(`Đã nhận đơn #${orderId}`, "accept");
    } catch (e) {
      addActivity(`Lỗi khi nhận đơn #${orderId}`, "error");
    } finally {
      setLoading(false);
    }
  };

  // Từ chối đơn
  const handleDecline = async (orderId, timeout = false) => {
    setPendingRequest(null);
    try {
      await authApis.post(`/orders/${orderId}/shipper/decline`);
      setStats((s) => ({ ...s, declined: s.declined + 1 }));
      addActivity(
        timeout ? `Đơn #${orderId} tự động từ chối (hết thời gian)` : `Từ chối đơn #${orderId}`,
        "decline"
      );
    } catch (_) { /* ignore */ }
  };

  const addActivity = (text, type) => {
    setActivity((prev) => [
      { text, type, time: new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }) },
      ...prev.slice(0, 9),
    ]);
  };

  const timerPercent = ((timeLeft / TIMER_SECONDS) * 100).toFixed(0);

  const dotColor = {
    online: "#4ade80", offline: "#94a3b8", accept: "#60a5fa",
    decline: "#f87171", error: "#fb923c",
  };

  return (
    <>
      <style>{styles}</style>
      <div className="shipper-dashboard">

        {/* Header */}
        <header style={{
          padding: "20px 24px", borderBottom: "1px solid #1f2937",
          display: "flex", alignItems: "center", justifyContent: "space-between",
          background: "#0d111a",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{
              width: 40, height: 40, borderRadius: 12,
              background: "linear-gradient(135deg,#3b82f6,#6366f1)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <MotorcycleIcon size={22} color="#fff" weight="fill" />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 17 }}>Shipper Dashboard</div>
              <div style={{ fontSize: 12, color: "#64748b" }}>Bảng điều khiển giao hàng</div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span className={`status-badge ${isOnline ? "online" : "offline"}`}>
              {isOnline ? <span className="pulse-dot" /> : <WifiSlashIcon size={12} />}
              {isOnline ? "Online" : "Offline"}
            </span>

            {isOnline ? (
              <button className="toggle-btn toggle-online" onClick={handleGoOffline}>
                Tắt hoạt động
              </button>
            ) : (
              <button className="toggle-btn toggle-offline" onClick={handleGoOnline} disabled={loading}>
                {loading ? "Đang kết nối..." : "Bắt đầu nhận đơn"}
              </button>
            )}
          </div>
        </header>

        {/* Body */}
        <main style={{ maxWidth: 900, margin: "0 auto", padding: "32px 24px" }}>

          {/* Stats */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16, marginBottom: 32 }}>
            <div className="stat-card">
              <div style={{ color: "#64748b", fontSize: 13, marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}>
                <CheckCircleIcon size={14} /> Đơn đã giao
              </div>
              <div style={{ fontSize: 36, fontWeight: 700, color: "#4ade80" }}>{stats.deliveries}</div>
              <div style={{ fontSize: 12, color: "#475569", marginTop: 4 }}>Hôm nay</div>
            </div>

            <div className="stat-card">
              <div style={{ color: "#64748b", fontSize: 13, marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}>
                <CurrencyDollarIcon size={14} /> Thu nhập
              </div>
              <div style={{ fontSize: 36, fontWeight: 700, color: "#60a5fa" }}>
                {stats.earned.toLocaleString("vi-VN")}₫
              </div>
              <div style={{ fontSize: 12, color: "#475569", marginTop: 4 }}>Ước tính hôm nay</div>
            </div>

            <div className="stat-card">
              <div style={{ color: "#64748b", fontSize: 13, marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}>
                <XCircleIcon size={14} /> Từ chối
              </div>
              <div style={{ fontSize: 36, fontWeight: 700, color: "#f87171" }}>{stats.declined}</div>
              <div style={{ fontSize: 12, color: "#475569", marginTop: 4 }}>Hôm nay</div>
            </div>
          </div>

          {/* Online instruction */}
          {!isOnline && (
            <div style={{
              background: "#111827", border: "1px dashed #374151", borderRadius: 16,
              padding: "40px 24px", textAlign: "center", marginBottom: 32,
            }}>
              <WifiSlashIcon size={48} color="#374151" style={{ margin: "0 auto 16px" }} />
              <div style={{ fontWeight: 600, fontSize: 18, marginBottom: 8 }}>Bạn đang Offline</div>
              <div style={{ color: "#64748b", fontSize: 14 }}>
                Bấm <strong style={{ color: "#4ade80" }}>Bắt đầu nhận đơn</strong> để chuyển sang chế độ Online<br />
                và bắt đầu nhận đơn giao hàng từ hệ thống.
              </div>
            </div>
          )}

          {isOnline && (
            <div style={{
              background: "rgba(34,197,94,0.05)", border: "1px solid rgba(34,197,94,0.2)",
              borderRadius: 16, padding: "16px 20px", marginBottom: 32,
              display: "flex", alignItems: "center", gap: 12,
            }}>
              <WifiHighIcon size={20} color="#4ade80" />
              <div>
                <div style={{ fontWeight: 600, fontSize: 14, color: "#4ade80" }}>Đang hoạt động — Chờ đơn hàng mới</div>
                <div style={{ fontSize: 13, color: "#64748b" }}>
                  Hệ thống sẽ thông báo khi có đơn trong khu vực 2km
                </div>
              </div>
            </div>
          )}

          {/* Activity */}
          <div className="stat-card">
            <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
              <ClockIcon size={16} color="#64748b" /> Hoạt động gần đây
            </div>
            {activity.length === 0 ? (
              <div style={{ color: "#475569", fontSize: 14, textAlign: "center", padding: "20px 0" }}>
                Chưa có hoạt động nào...
              </div>
            ) : (
              activity.map((item, i) => (
                <div key={i} className="activity-item">
                  <span className="activity-dot" style={{ background: dotColor[item.type] || "#64748b" }} />
                  <span style={{ flex: 1, fontSize: 14 }}>{item.text}</span>
                  <span style={{ fontSize: 12, color: "#475569" }}>{item.time}</span>
                </div>
              ))
            )}
          </div>
        </main>

        {/* ─── Order Request Popup ────────────────────────────────────────── */}
        {pendingRequest && (
          <div className="request-overlay">
            <div className="request-card">
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
                <div style={{
                  width: 48, height: 48, borderRadius: 14,
                  background: "rgba(59,130,246,0.15)", border: "1px solid rgba(59,130,246,0.3)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  <BellIcon size={24} color="#60a5fa" weight="fill" />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 18 }}>Đơn hàng mới!</div>
                  <div style={{ fontSize: 13, color: "#64748b" }}>Đơn #{pendingRequest.orderId}</div>
                </div>
              </div>

              <div style={{
                background: "#1a2032", borderRadius: 12, padding: "14px 16px",
                marginBottom: 20, fontSize: 14, color: "#94a3b8",
                display: "flex", alignItems: "center", gap: 10,
              }}>
                <MapPinIcon size={16} color="#60a5fa" />
                {pendingRequest.message}
              </div>

              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
                <span style={{ fontSize: 13, color: "#64748b" }}>Thời gian còn lại</span>
                <span style={{
                  fontSize: 18, fontWeight: 700,
                  color: timeLeft <= 10 ? "#ef4444" : "#f59e0b",
                }}>
                  {timeLeft}s
                </span>
              </div>

              <div className="timer-bar">
                <div className="timer-fill" style={{ width: `${timerPercent}%` }} />
              </div>

              <div style={{ marginTop: 20 }}>
                <button className="btn-accept" onClick={() => handleAccept(pendingRequest.orderId)}>
                  <CheckCircleIcon size={20} weight="fill" />
                  Nhận đơn
                </button>
                <button className="btn-decline" onClick={() => handleDecline(pendingRequest.orderId)}>
                  <XCircleIcon size={20} weight="fill" />
                  Từ chối
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
