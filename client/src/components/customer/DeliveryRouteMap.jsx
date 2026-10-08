import { useEffect, useMemo, useRef, useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MotorcycleIcon, StorefrontIcon, MapPinIcon } from "@phosphor-icons/react";
import mapboxgl from "mapbox-gl";
import { authApis, MAPBOX_ENDPOINTS } from "../../configs/Apis";
import { toCoordinate, getRouteEndpoints, getRouteCoordinates } from "../../utils/deliveryCoordinates";
import "mapbox-gl/dist/mapbox-gl.css";
import "./style/DeliveryRouteMap.css";

const icons = { restaurant: StorefrontIcon, customer: MapPinIcon, shipper: MotorcycleIcon };
const mapboxToken = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN?.trim();
const mapboxStyle = import.meta.env.VITE_MAPBOX_STYLE_URL?.trim() || "mapbox://styles/mapbox/streets-v12";
const routeSourceId = "delivery-route";
const routeLayerId = "delivery-route-line";

function toLngLat(coord) {
  return [coord[1], coord[0]];
}

function createMarker(map, coord, kind, label, address) {
  const Icon = icons[kind];
  const element = document.createElement("div");
  element.className = "delivery-location-marker";
  element.innerHTML = renderToStaticMarkup(
    <span className={`delivery-pin delivery-pin-${kind}`}><Icon size={22} weight="fill" /></span>,
  );
  element.title = label;

  const popup = document.createElement("div");
  const title = document.createElement("strong");
  title.textContent = label;
  popup.append(title);
  if (address) {
    const description = document.createElement("div");
    description.textContent = address;
    popup.append(description);
  }

  return new mapboxgl.Marker({ element, anchor: "center" })
    .setLngLat(toLngLat(coord))
    .setPopup(new mapboxgl.Popup({ offset: 24 }).setDOMContent(popup))
    .addTo(map);
}

export default function DeliveryRouteMap({
  restaurantCoord, restaurantName = "Nhà hàng", restaurantAddress,
  customerCoord, customerName = "Người nhận", customerAddress,
  shipperCoord, shipperName = "Tài xế", hasShipper = false, deliveryStatus,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef([]);
  const fittedRef = useRef("");
  const [routeResult, setRouteResult] = useState(null);
  const [mapStatus, setMapStatus] = useState(mapboxToken ? "loading" : "missing-token");
  const [mapReady, setMapReady] = useState(false);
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
    if (!mapboxToken || !containerRef.current) {
      setMapStatus("missing-token");
      return undefined;
    }

    setMapReady(false);
    setMapStatus("loading");
    const map = new mapboxgl.Map({
      accessToken: mapboxToken,
      container: containerRef.current,
      style: mapboxStyle,
      center: [106, 16],
      zoom: 4,
      scrollZoom: false,
    });
    mapRef.current = map;
    map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), "bottom-right");

    const handleLoad = () => {
      setMapStatus("ready");
      setMapReady(true);
    };
    const handleError = () => {
      if (!map.loaded()) setMapStatus("error");
    };
    map.once("load", handleLoad);
    map.on("error", handleError);

    const resize = new ResizeObserver(() => map.resize());
    resize.observe(containerRef.current);
    return () => {
      resize.disconnect();
      map.off("error", handleError);
      markersRef.current.forEach((marker) => marker.remove());
      markersRef.current = [];
      map.remove();
      mapRef.current = null;
      fittedRef.current = "";
      setMapReady(false);
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return undefined;
    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current = [];
    if (restaurant) markersRef.current.push(createMarker(map, restaurant, "restaurant", restaurantName, restaurantAddress));
    if (customer) markersRef.current.push(createMarker(map, customer, "customer", customerName, customerAddress));
    if (hasShipper && shipper) markersRef.current.push(createMarker(map, shipper, "shipper", shipperName));

    const coordinates = [restaurant, customer, hasShipper ? shipper : null].filter(Boolean).map(toLngLat);
    const viewKey = `${restaurant}:${customer}:${Boolean(hasShipper && shipper)}`;
    if (viewKey !== fittedRef.current && coordinates.length) {
      const bounds = coordinates.reduce(
        (currentBounds, coordinate) => currentBounds.extend(coordinate),
        new mapboxgl.LngLatBounds(coordinates[0], coordinates[0]),
      );
      map.resize();
      map.fitBounds(bounds, { padding: 45, maxZoom: 16, duration: 0 });
      fittedRef.current = viewKey;
    }
    return () => {
      markersRef.current.forEach((marker) => marker.remove());
      markersRef.current = [];
    };
  }, [mapReady, restaurant, customer, shipper, restaurantName, restaurantAddress, customerName, customerAddress, shipperName, hasShipper]);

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
    const map = mapRef.current;
    if (!map || !mapReady) return;
    const data = {
      type: "FeatureCollection",
      features: route?.points?.length ? [{
        type: "Feature",
        properties: {},
        geometry: {
          type: "LineString",
          coordinates: route.points.map(toLngLat),
        },
      }] : [],
    };
    const source = map.getSource(routeSourceId);
    if (source) {
      source.setData(data);
      return;
    }
    map.addSource(routeSourceId, { type: "geojson", data });
    map.addLayer({
      id: routeLayerId,
      type: "line",
      source: routeSourceId,
      layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": "#198754", "line-width": 5, "line-opacity": 0.85 },
    });
  }, [mapReady, route]);

  return (
    <div className="delivery-route-map">
      <div ref={containerRef} className="delivery-map-canvas" aria-label="Bản đồ vị trí nhà hàng, tài xế và địa chỉ nhận hàng" />
      {mapStatus !== "ready" && (
        <div
          className="delivery-map-overlay small"
          role={mapStatus === "loading" ? "status" : "alert"}
        >
          {mapStatus === "loading" && "Đang tải bản đồ..."}
          {mapStatus === "missing-token" && "Chưa cấu hình Mapbox cho frontend."}
          {mapStatus === "error" && "Chưa tải được bản đồ."}
        </div>
      )}
    </div>
  );
}
