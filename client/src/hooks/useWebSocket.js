import { useEffect, useRef, useCallback } from "react";
import { Client } from "@stomp/stompjs";
import Cookies from "js-cookie";

const getWebSocketUrl = () => {
  if (import.meta.env.VITE_WS_URL) {
    return import.meta.env.VITE_WS_URL;
  }
  const apiUrl = import.meta.env.VITE_API_URL;
  if (apiUrl) {
    try {
      const url = new URL(apiUrl);
      const protocol = url.protocol === "https:" ? "wss:" : "ws:";
      return `${protocol}//${url.host}/ws`;
    } catch (e) {
      console.error("Invalid VITE_API_URL for WebSocket derivation:", e);
    }
  }
  return "ws://localhost:8080/ws";
};

const WS_URL = getWebSocketUrl();


/**
 * Custom hook kết nối WebSocket STOMP.
 *
 * @param {string|string[]} topics - Topic hoặc mảng topics để subscribe (ví dụ: "/topic/shipper/123")
 * @param {function} onMessage - Callback nhận message: (topic, body) => void
 * @param {boolean} [enabled=true] - Bật/tắt kết nối (dùng để conditional connect)
 */
export function useWebSocket(topics, onMessage, enabled = true) {
  const clientRef = useRef(null);
  const onMessageRef = useRef(onMessage);

  // Giữ ref luôn up-to-date mà không cần reconnect
  useEffect(() => {
    onMessageRef.current = onMessage;
  }, [onMessage]);

  useEffect(() => {
    if (!enabled) return;

    const topicList = Array.isArray(topics) ? topics : [topics];
    if (topicList.length === 0) return;

    const token = Cookies.get("accessToken");
    let isDisposed = false;

    const client = new Client({
      // Dùng Native WebSocket chuẩn trình duyệt
      brokerURL: WS_URL,

      // Gửi JWT token trong STOMP CONNECT header
      connectHeaders: token ? { Authorization: `Bearer ${token}` } : {},

      // Reconnect tự động sau 3s nếu bị disconnect
      reconnectDelay: 3000,

      onConnect: () => {
        console.log("[WebSocket] Connected");

        topicList.forEach((topic) => {
          client.subscribe(topic, (frame) => {
            try {
              const body = JSON.parse(frame.body);
              onMessageRef.current?.(topic, body);
            } catch {
              onMessageRef.current?.(topic, frame.body);
            }
          });
        });
      },

      onDisconnect: () => {
        if (!isDisposed) {
          console.warn(
            "[WebSocket] Disconnected unexpectedly; reconnecting in 3 seconds",
          );
        }
      },

      onWebSocketClose: (event) => {
        if (!isDisposed) {
          console.warn("[WebSocket] Socket closed:", {
            code: event?.code,
            reason: event?.reason || "No reason provided",
          });
        }
      },

      onWebSocketError: (event) => {
        console.error("[WebSocket] Socket error:", event);
      },

      onStompError: (frame) => {
        console.error("[WebSocket] STOMP error:", frame.headers?.message);
      },
    });

    client.activate();
    clientRef.current = client;

    return () => {
      isDisposed = true;
      void client.deactivate();
      if (clientRef.current === client) {
        clientRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, JSON.stringify(topics)]);

  /** Gửi message từ client lên server (nếu cần) */
  const send = useCallback((destination, body) => {
    if (clientRef.current?.connected) {
      clientRef.current.publish({
        destination,
        body: JSON.stringify(body),
      });
    }
  }, []);

  return { send };
}
