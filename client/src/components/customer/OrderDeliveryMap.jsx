import { useEffect, useState } from "react";
import { authApis, ORDER_ENDPOINTS } from "../../configs/Apis";
import DeliveryRouteMap from "./DeliveryRouteMap";
import { toCoordinate } from "../../utils/deliveryCoordinates";

export default function OrderDeliveryMap({ order }) {
  const [tracking, setTracking] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!order?.id) return;
    let active = true;
    let timeout;
    const controller = new AbortController();
    const refresh = async () => {
      let finished = false;
      try {
        const response = await authApis.get(ORDER_ENDPOINTS.TRACKING(order.id), { signal: controller.signal });
        if (!active) return;
        const data = response?.data;
        if (!data || String(data.id) !== String(order.id)) throw new Error("Invalid tracking response");
        setTracking(data);
        setError("");
        finished = ["COMPLETED", "CANCELLED"].includes(data.status);
      } catch {
        if (active) setError("Chưa cập nhật được vị trí tài xế. Đang thử kết nối lại.");
      } finally {
        if (active && !finished) timeout = setTimeout(refresh, 10000);
      }
    };
    refresh();
    return () => {
      active = false;
      controller.abort();
      clearTimeout(timeout);
    };
  }, [order?.id]);

  const current = String(tracking?.id) === String(order.id) ? { ...order, ...tracking } : order;
  const locationFresh = !error && current.shipperLocationUpdatedAt;
  return (
    <div>
      {error && <div className="small text-warning mb-2" role="status">{error}</div>}
      <DeliveryRouteMap
        key={order.id}
        restaurantCoord={toCoordinate(current.restaurantLatitude, current.restaurantLongitude)}
        restaurantName={current.restaurantName}
        restaurantAddress={current.restaurantAddress}
        customerCoord={toCoordinate(current.deliveryLatitude, current.deliveryLongitude)}
        customerName={current.customerName}
        customerAddress={current.deliveryAddress || current.customerAddress}
        shipperCoord={locationFresh ? toCoordinate(current.shipperLatitude, current.shipperLongitude) : null}
        shipperName={current.shipperName}
        hasShipper={Boolean(current.shipperId)}
        deliveryStatus={current.status}
      />
    </div>
  );
}
