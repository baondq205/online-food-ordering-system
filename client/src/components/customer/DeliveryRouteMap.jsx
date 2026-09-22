import { useEffect, useMemo, useRef, useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Button } from "react-bootstrap";
import { MotorcycleIcon, StorefrontIcon, MapPinIcon, ArrowsOutCardinalIcon } from "@phosphor-icons/react";
import L from "leaflet";
import { authApis, MAPBOX_ENDPOINTS } from "../../configs/Apis";
import { toCoordinate, getRouteEndpoints, getRouteCoordinates } from "../../utils/deliveryCoordinates";
import { mountDeliveryTiles } from "../../utils/deliveryMapTiles";
import "leaflet/dist/leaflet.css";
import "./style/DeliveryRouteMap.css";

const icons = { restaurant: StorefrontIcon, customer: MapPinIcon, shipper: MotorcycleIcon };
function addMarker(group, coord, kind, label, address) {
  if (!coord) return;
  const Icon = icons[kind];
  const icon = L.divIcon({
    className: "delivery-location-marker",
    html: renderToStaticMarkup(<span className={`delivery-pin delivery-pin-${kind}`}><Icon size={22} weight="fill" /></span>),
    iconSize: [40, 40], iconAnchor: [20, 20],
  });
  const popup = document.createElement("div");
  const title = document.createElement("strong");
  title.textContent = label;
  popup.append(title);
  if (address) {
    const description = document.createElement("div");
    description.textContent = address;
    popup.append(description);
  }
  L.marker(coord, { icon, title: label, zIndexOffset: kind === "shipper" ? 1000 : 0 }).bindPopup(popup).addTo(group);
}

export default function DeliveryRouteMap({
  restaurantCoord, restaurantName = "Nhà hàng", restaurantAddress,
  customerCoord, customerName = "Người nhận", customerAddress,
  shipperCoord, shipperName = "Tài xế", hasShipper = false, deliveryStatus,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef(null);
  const routeLayerRef = useRef(null);
  const fittedRef = useRef("");
  const [routeResult, setRouteResult] = useState(null);
  const [tileStatus, setTileStatus] = useState("loading");
  const [tileRetry, setTileRetry] = useState(0);
  const restaurantLat = restaurantCoord?.[0], restaurantLng = restaurantCoord?.[1];
  const customerLat = customerCoord?.[0], customerLng = customerCoord?.[1];
  const shipperLat = shipperCoord?.[0], shipperLng = shipperCoord?.[1];
  const restaurant = useMemo(() => toCoordinate(restaurantLat, restaurantLng), [restaurantLat, restaurantLng]);
  const customer = useMemo(() => toCoordinate(customerLat, customerLng), [customerLat, customerLng]);
  const shipper = useMemo(() => toCoordinate(shipperLat, shipperLng), [shipperLat, shipperLng]);
  const [start, end] = getRouteEndpoints(restaurant, customer, shipper, deliveryStatus);
  const routeKey = start && end ? `${start.join(",")}:${end.join(",")}` : "";
  const route = routeResult?.key === routeKey ? routeResult : null;

  useEffect(() => {
    const map = L.map(containerRef.current, { zoomControl: false, scrollWheelZoom: false });
    // Only the overview is defaulted; every marker requires real coordinates.
    map.setView([16, 106], 5);
    mapRef.current = map;
    markersRef.current = L.featureGroup().addTo(map);
    routeLayerRef.current = L.layerGroup().addTo(map);
    L.control.zoom({ position: "bottomright" }).addTo(map);
    const resize = new ResizeObserver(() => map.invalidateSize({ pan: false }));
    resize.observe(containerRef.current);
    return () => {
      resize.disconnect();
      map.remove();
      mapRef.current = null;
      markersRef.current = null;
      routeLayerRef.current = null;
      fittedRef.current = "";
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    return mountDeliveryTiles(map, L.tileLayer, setTileStatus);
  }, [tileRetry]);

  useEffect(() => {
    const group = markersRef.current, map = mapRef.current;
    if (!group || !map) return;
    group.clearLayers();
    addMarker(group, restaurant, "restaurant", restaurantName, restaurantAddress);
    addMarker(group, customer, "customer", customerName, customerAddress);
    if (hasShipper) addMarker(group, shipper, "shipper", shipperName);
    const viewKey = `${restaurant}:${customer}:${Boolean(hasShipper && shipper)}`;
    if (viewKey !== fittedRef.current && group.getBounds().isValid()) {
      map.invalidateSize();
      map.fitBounds(group.getBounds(), { padding: [45, 45], maxZoom: 16 });
      fittedRef.current = viewKey;
    }
  }, [restaurant, customer, shipper, restaurantName, restaurantAddress, customerName, customerAddress, shipperName, hasShipper]);

  useEffect(() => {
    if (!routeKey) return;
    const controller = new AbortController();
    const [origin, destination] = routeKey.split(":").map((point) => point.split(",").map(Number));
    authApis.get(MAPBOX_ENDPOINTS.DIRECTION, {
      params: { startLatitude: origin[0], startLongitude: origin[1], endLatitude: destination[0], endLongitude: destination[1] },
      signal: controller.signal,
    }).then((response) => {
      if (controller.signal.aborted) return;
      const data = response?.data || response;
      const points = getRouteCoordinates(data.geometry);
      setRouteResult({ key: routeKey, points, distanceKm: data.distanceKm, error: points.length === 0 });
    }).catch(() => {
      if (!controller.signal.aborted) setRouteResult({ key: routeKey, points: [], error: true });
    });
    return () => controller.abort();
  }, [routeKey]);

  useEffect(() => {
    const layer = routeLayerRef.current;
    if (!layer) return;
    layer.clearLayers();
    if (route?.points?.length) L.polyline(route.points, { color: "#198754", weight: 5, opacity: 0.85 }).addTo(layer);
  }, [route]);

  const fitMarkers = () => {
    const bounds = markersRef.current?.getBounds();
    if (bounds?.isValid()) mapRef.current?.fitBounds(bounds, { padding: [45, 45], maxZoom: 16 });
  };

  return (
    <div className="delivery-route-map">
      <div className="delivery-map-toolbar">
        <span className="small text-muted" role="status">
          {["COMPLETED", "CANCELLED"].includes(deliveryStatus) ? "Đơn hàng đã kết thúc" : !hasShipper ? "Đang chờ tài xế nhận đơn" : shipper ? "Vị trí GPS gần nhất của tài xế" : "Đang chờ tài xế cập nhật GPS"}
        </span>
        <Button variant="outline-success" size="sm" onClick={fitMarkers} disabled={!restaurant && !customer && !shipper} aria-label="Xem tất cả vị trí trên bản đồ">
          <ArrowsOutCardinalIcon size={18} />
        </Button>
      </div>
      <div ref={containerRef} className="delivery-map-canvas" aria-label="Bản đồ vị trí nhà hàng, tài xế và địa chỉ nhận hàng" />
      <div className="delivery-map-legend small">
        <span><StorefrontIcon className="text-success" size={16} /> Nhà hàng</span>
        <span><MotorcycleIcon className="text-primary" size={16} /> Tài xế</span>
        <span><MapPinIcon className="text-danger" size={16} /> Nơi nhận</span>
      </div>
      <div className="small text-muted" aria-live="polite">
        {!restaurant && <div>Chưa có tọa độ nhà hàng.</div>}
        {!customer && <div>Đơn hàng chưa lưu tọa độ nơi nhận.</div>}
        {tileStatus === "loading" && <div>Đang tải nền bản đồ...</div>}
        {tileStatus === "error" && (
          <div role="alert">
            Chưa kết nối được máy chủ bản đồ.{" "}
            <Button variant="link" size="sm" className="p-0" onClick={() => setTileRetry((value) => value + 1)}>
              Tải lại bản đồ
            </Button>
          </div>
        )}
        {route?.error && <div>Chưa tải được đường đi. Các vị trí GPS vẫn được hiển thị.</div>}
        {route?.distanceKm != null && !route.error && <div>Quãng đường dự kiến: {Number(route.distanceKm).toLocaleString("vi-VN", { maximumFractionDigits: 1 })} km</div>}
      </div>
    </div>
  );
}
