import { useCallback, useRef, useState } from "react";
import ShipperRatingModal from "./ShipperRatingModal";
import { useMyUser } from "../../contexts/MyUserContext";
import { useToast } from "../../contexts/ToastContext";
import { useWebSocket } from "../../hooks/useWebSocket";

export default function CustomerOrderNotifications() {
  const { user } = useMyUser();
  const showToast = useToast();
  const [ratingOrder, setRatingOrder] = useState(null);
  const handledOrderIds = useRef(new Set());

  const customerTopic = user?.id ? `/topic/customer/${user.id}` : null;
  const handleMessage = useCallback(
    (_topic, message) => {
      if (
        !message ||
        message.type !== "ORDER_STATUS_UPDATED" ||
        message.status !== "COMPLETED" ||
        !message.order
      ) {
        return;
      }

      const orderId = String(message.orderId ?? message.order.id);
      if (handledOrderIds.current.has(orderId)) return;
      handledOrderIds.current.add(orderId);

      showToast(
        `Đơn hàng #${orderId} đã được giao thành công. Hãy đánh giá tài xế.`,
        "success",
        "Giao hàng hoàn tất",
      );
      if (message.order.shipperId) {
        setRatingOrder(message.order);
      }
    },
    [showToast],
  );

  useWebSocket(
    customerTopic ? [customerTopic] : [],
    handleMessage,
    Boolean(customerTopic),
  );

  return ratingOrder ? (
    <ShipperRatingModal
      show
      onHide={() => setRatingOrder(null)}
      order={ratingOrder}
      onRatingSuccess={() => setRatingOrder(null)}
    />
  ) : null;
}
