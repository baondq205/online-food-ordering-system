import { useState, useEffect, useRef, useCallback } from "react";
import { Modal, Spinner } from "react-bootstrap";
import {
  ChatCircleDotsIcon,
  PaperPlaneTiltIcon,
  PhoneCallIcon,
  XIcon,
  UserIcon,
  MotorcycleIcon,
  CheckCircleIcon,
} from "@phosphor-icons/react";
import { authApis, CHAT_ENDPOINTS } from "../../configs/Apis";
import { useWebSocket } from "../../hooks/useWebSocket";
import "./OrderChatModal.css";

const QUICK_REPLIES_CUSTOMER = [
  "Tôi đang ở sảnh chờ ",
  "Vui lòng gọi khi đến nơi ",
  "Để hàng trước cửa giúp tôi nhé ",
  "Cảm ơn tài xế nhiều ạ! ",
];

const QUICK_REPLIES_SHIPPER = [
  "Tôi đang đến quán lấy món ",
  "Đang trên đường giao tới bạn ",
  "Tôi đã đến trước cửa/sảnh ",
  "Vui lòng kiểm tra điện thoại nhé ",
];

export default function OrderChatModal({
  show,
  onHide,
  order,
  currentUser,
  userRole = "CUSTOMER", // "CUSTOMER" | "SHIPPER"
}) {
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  const orderId = order?.id;
  const partnerName =
    userRole === "CUSTOMER"
      ? order?.shipperName || "Tài xế giao hàng"
      : order?.customerName || "Khách hàng";
  const partnerPhone =
    userRole === "CUSTOMER" ? order?.shipperPhone : order?.customerPhone;
  const partnerAvatar =
    userRole === "CUSTOMER" ? order?.shipperAvatar : order?.customerAvatar;
  const partnerRoleLabel =
    userRole === "CUSTOMER" ? "Tài xế giao hàng" : "Khách hàng";

  // Auto scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Load chat history
  const loadMessages = useCallback(async () => {
    if (!orderId || !show) return;
    try {
      setLoading(true);
      const res = await authApis.get(CHAT_ENDPOINTS.GET_MESSAGES(orderId));
      const list = res?.data || res || [];
      setMessages(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error("Lỗi tải lịch sử chat:", err);
    } finally {
      setLoading(false);
    }
  }, [orderId, show]);

  useEffect(() => {
    if (show) {
      loadMessages();
    }
  }, [show, loadMessages]);

  // WebSocket subscription for real-time messages
  const topic = orderId ? `/topic/order/${orderId}/chat` : null;

  const handleWsMessage = useCallback((_topic, newMsg) => {
    if (!newMsg || typeof newMsg !== "object") return;
    setMessages((prev) => {
      // Tránh trùng tin nhắn nếu đã được thêm bởi API response
      const exists = prev.some((m) => m.id === newMsg.id);
      if (exists) return prev;
      return [...prev, newMsg];
    });
  }, []);

  useWebSocket(topic ? [topic] : [], handleWsMessage, !!orderId && show);

  // Send message
  const handleSendMessage = async (textToSend) => {
    const text = (textToSend || inputText).trim();
    if (!text || !orderId || sending) return;

    try {
      setSending(true);
      setInputText("");
      const res = await authApis.post(CHAT_ENDPOINTS.SEND_MESSAGE(orderId), {
        message: text,
      });
      const savedMsg = res?.data || res;
      if (savedMsg && savedMsg.id) {
        setMessages((prev) => {
          const exists = prev.some((m) => m.id === savedMsg.id);
          return exists ? prev : [...prev, savedMsg];
        });
      }
    } catch (err) {
      console.error("Lỗi gửi tin nhắn:", err);
      alert("Không thể gửi tin nhắn. Vui lòng thử lại!");
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const quickReplies =
    userRole === "CUSTOMER" ? QUICK_REPLIES_CUSTOMER : QUICK_REPLIES_SHIPPER;

  const isMe = (msg) => {
    if (currentUser?.id && msg.senderId) {
      return Number(msg.senderId) === Number(currentUser.id);
    }
    if (currentUser?.username && msg.senderName) {
      return msg.senderName === currentUser.fullName || msg.senderName === currentUser.username;
    }
    return msg.senderRole === userRole;
  };

  const getInitials = (name) => {
    if (!name) return "U";
    return name
      .trim()
      .split(" ")
      .map((w) => w[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  };

  return (
    <Modal
      show={show}
      onHide={onHide}
      centered
      className="order-chat-modal"
      backdrop="static"
    >
      {/* Header */}
      <div className="chat-modal-header">
        <div className="chat-partner-info">
          <div className="chat-avatar-wrapper">
            {partnerAvatar ? (
              <img
                src={partnerAvatar}
                alt={partnerName}
                className="chat-avatar-img"
              />
            ) : (
              <div className="chat-avatar-placeholder">
                {getInitials(partnerName)}
              </div>
            )}
            <span className="chat-online-dot" />
          </div>

          <div>
            <div className="chat-partner-name">{partnerName}</div>
            <div className="chat-partner-role">
              {userRole === "CUSTOMER" ? (
                <MotorcycleIcon size={12} weight="fill" />
              ) : (
                <UserIcon size={12} weight="fill" />
              )}
              <span>{partnerRoleLabel}</span>
            </div>
          </div>
        </div>

        <div className="chat-header-actions">
          {partnerPhone && (
            <a
              href={`tel:${partnerPhone}`}
              className="chat-action-btn"
              title={`Gọi cho ${partnerName} (${partnerPhone})`}
            >
              <PhoneCallIcon size={18} weight="fill" />
            </a>
          )}
          <button
            type="button"
            className="chat-action-btn"
            onClick={onHide}
            title="Đóng cuộc trò chuyện"
          >
            <XIcon size={18} weight="bold" />
          </button>
        </div>
      </div>

      {/* Order Info Banner */}
      <div className="chat-order-banner">
        <span>
          Đơn hàng: <strong>#{orderId}</strong>
        </span>
        <span className="d-flex align-items-center gap-1 text-success">
          <CheckCircleIcon size={14} weight="fill" />
          {order?.status === "DELIVERING"
            ? "Đang giao hàng"
            : order?.status === "PICKED_UP"
            ? "Đã lấy món"
            : "Đang xử lý"}
        </span>
      </div>

      {/* Messages Scroll Area */}
      <div className="chat-messages-container">
        {loading && (
          <div className="text-center py-4">
            <Spinner animation="border" size="sm" variant="success" />
            <div className="text-muted small mt-2">Đang tải tin nhắn...</div>
          </div>
        )}

        {!loading && messages.length === 0 && (
          <div className="chat-empty-state">
            <ChatCircleDotsIcon size={42} weight="duotone" className="mb-2 text-muted" />
            <div className="fw-semibold text-dark mb-1">Bắt đầu cuộc trò chuyện</div>
            <div>Gửi tin nhắn hoặc chọn các câu mẫu phía dưới để liên hệ nhanh với {partnerName}</div>
          </div>
        )}

        {!loading &&
          messages.map((msg, index) => {
            const myMessage = isMe(msg);
            return (
              <div
                key={msg.id || index}
                className={`chat-bubble-row ${myMessage ? "me" : "partner"}`}
              >
                <div className="chat-bubble">
                  <div>{msg.message}</div>
                  <span className="chat-time">
                    {msg.createdAt
                      ? new Date(msg.createdAt).toLocaleTimeString("vi-VN", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "Vừa xong"}
                  </span>
                </div>
              </div>
            );
          })}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Replies */}
      <div className="chat-quick-replies">
        {quickReplies.map((reply, i) => (
          <button
            key={i}
            type="button"
            className="quick-reply-chip"
            onClick={() => handleSendMessage(reply)}
            disabled={sending}
          >
            {reply}
          </button>
        ))}
      </div>

      {/* Input Form */}
      <div className="chat-input-container">
        <input
          type="text"
          className="chat-input-field"
          placeholder="Nhập tin nhắn..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={sending}
        />
        <button
          type="button"
          className="chat-send-btn"
          onClick={() => handleSendMessage()}
          disabled={!inputText.trim() || sending}
          title="Gửi tin nhắn (Enter)"
        >
          {sending ? (
            <Spinner animation="border" size="sm" />
          ) : (
            <PaperPlaneTiltIcon size={18} weight="fill" />
          )}
        </button>
      </div>
    </Modal>
  );
}
