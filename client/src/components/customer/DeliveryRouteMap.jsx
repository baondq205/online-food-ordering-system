import { useEffect, useRef, useState, useCallback } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "./DeliveryRouteMap.css";
import {
  MotorcycleIcon,
  ArrowsOutCardinalIcon,
  PlayIcon,
  PauseIcon,
  CrosshairIcon,
  ClockIcon,
  NavigationArrowIcon,
} from "@phosphor-icons/react";

// Default coordinates in Ho Chi Minh City if not provided
const DEFAULT_RESTAURANT = [10.7769, 106.7009]; // Ben Nghe, District 1
const DEFAULT_CUSTOMER = [10.7925, 106.6872]; // Vo Thi Sau, District 3

// Generate intermediate road-like waypoints between two points
function generateRouteWaypoints(start, end, numSteps = 24) {
  const [lat1, lng1] = start;
  const [lat2, lng2] = end;
  const waypoints = [];

  // Slight Manhattan curve to simulate city streets instead of a straight air line
  const midLat = lat1 + (lat2 - lat1) * 0.45;
  const midLng = lng1 + (lng2 - lng1) * 0.55;

  const p1 = [lat1, lng1];
  const p2 = [midLat, lng1 + (lng2 - lng1) * 0.2];
  const p3 = [midLat + (lat2 - lat1) * 0.1, midLng];
  const p4 = [lat2 - (lat2 - lat1) * 0.15, midLng + (lng2 - lng1) * 0.2];
  const p5 = [lat2, lng2];

  const controlPoints = [p1, p2, p3, p4, p5];

  for (let i = 0; i <= numSteps; i++) {
    const t = i / numSteps;
    // Cubic bezier or multi-point interpolation
    const segment = Math.min(
      Math.floor(t * (controlPoints.length - 1)),
      controlPoints.length - 2
    );
    const segT = (t * (controlPoints.length - 1)) - segment;
    const ptA = controlPoints[segment];
    const ptB = controlPoints[segment + 1];

    const lat = ptA[0] + (ptB[0] - ptA[0]) * segT;
    const lng = ptA[1] + (ptB[1] - ptA[1]) * segT;
    waypoints.push([lat, lng]);
  }

  return waypoints;
}

export default function DeliveryRouteMap({
  restaurantCoord = DEFAULT_RESTAURANT,
  restaurantName = "Quán ăn đối tác BUFU",
  restaurantAddress = "Bến Nghé, Quận 1, TP. Hồ Chí Minh",
  customerCoord = DEFAULT_CUSTOMER,
  customerName = "Địa chỉ nhận hàng",
  customerAddress = "Võ Thị Sáu, Quận 3, TP. Hồ Chí Minh",
  shipperName = "Nguyễn Văn Shipper",
  shipperPlate = "59-X1 888.88",
  shipperPhone = "0901234567",
  deliveryStatus = "DELIVERING",
  initialDistanceKm = 2.8,
  onProgressUpdate,
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);

  // Markers and layers references
  const restaurantMarkerRef = useRef(null);
  const customerMarkerRef = useRef(null);
  const shipperMarkerRef = useRef(null);
  const fullRouteLineRef = useRef(null);
  const passedRouteLineRef = useRef(null);

  const rCoordInit = restaurantCoord || DEFAULT_RESTAURANT;
  const cCoordInit = customerCoord || DEFAULT_CUSTOMER;

  // Simulation state with lazy initializer
  const [isSimulating, setIsSimulating] = useState(true);
  const [routePoints, setRoutePoints] = useState(() =>
    generateRouteWaypoints(rCoordInit, cCoordInit, 30)
  );
  const [progressIndex, setProgressIndex] = useState(() =>
    Math.floor(generateRouteWaypoints(rCoordInit, cCoordInit, 30).length * 0.35)
  );
  const [remainingDistance, setRemainingDistance] = useState(initialDistanceKm);
  const [remainingMinutes, setRemainingMinutes] = useState(
    Math.max(5, Math.round(initialDistanceKm * 3.5))
  );
  const [currentSpeed, setCurrentSpeed] = useState(32); // km/h

  // Update route points when coordinates change
  useEffect(() => {
    const rCoord = restaurantCoord || DEFAULT_RESTAURANT;
    const cCoord = customerCoord || DEFAULT_CUSTOMER;
    const waypoints = generateRouteWaypoints(rCoord, cCoord, 30);
    const timeout = setTimeout(() => {
      setRoutePoints(waypoints);
      setProgressIndex(Math.floor(waypoints.length * 0.35));
    }, 0);
    return () => clearTimeout(timeout);
  }, [restaurantCoord, customerCoord]);

  const initialCenterRef = useRef([
    ((rCoordInit)[0] + (cCoordInit)[0]) / 2,
    ((rCoordInit)[1] + (cCoordInit)[1]) / 2,
  ]);

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: initialCenterRef.current,
      zoom: 14,
      zoomControl: false,
    });

    // CartoDB Voyager tiles (crisp, modern, pleasant food app style)
    L.tileLayer(
      "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
      {
        attribution: '&copy; <a href="https://carto.com/">CARTO</a>, OpenStreetMap',
        maxZoom: 19,
        subdomains: "abcd",
      }
    ).addTo(map);

    // Custom Zoom controls on bottom right
    L.control.zoom({ position: "bottomright" }).addTo(map);

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Setup / Update Markers and Polylines
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || routePoints.length === 0) return;

    const rCoord = restaurantCoord || DEFAULT_RESTAURANT;
    const cCoord = customerCoord || DEFAULT_CUSTOMER;
    const currentShipperCoord =
      routePoints[progressIndex] || routePoints[0] || rCoord;

    // 1. Restaurant Marker
    if (!restaurantMarkerRef.current) {
      const restaurantIcon = L.divIcon({
        className: "custom-map-marker",
        html: `
          <div class="marker-pin-wrap">
            <div class="marker-bubble restaurant-bubble">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                <polyline points="9 22 9 12 15 12 15 22"></polyline>
              </svg>
            </div>
            <div class="marker-label">Nhà hàng</div>
          </div>
        `,
        iconSize: [46, 54],
        iconAnchor: [23, 50],
      });

      const rMarker = L.marker(rCoord, { icon: restaurantIcon }).addTo(map);
      rMarker.bindPopup(`
        <div class="map-popup-title">${restaurantName}</div>
        <div class="map-popup-sub">${restaurantAddress}</div>
      `);
      restaurantMarkerRef.current = rMarker;
    } else {
      restaurantMarkerRef.current.setLatLng(rCoord);
    }

    // 2. Customer Destination Marker
    if (!customerMarkerRef.current) {
      const customerIcon = L.divIcon({
        className: "custom-map-marker",
        html: `
          <div class="marker-pin-wrap">
            <div class="marker-bubble customer-bubble">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                <circle cx="12" cy="10" r="3"></circle>
              </svg>
            </div>
            <div class="marker-label">Giao đến bạn</div>
          </div>
        `,
        iconSize: [46, 54],
        iconAnchor: [23, 50],
      });

      const cMarker = L.marker(cCoord, { icon: customerIcon }).addTo(map);
      cMarker.bindPopup(`
        <div class="map-popup-title">${customerName}</div>
        <div class="map-popup-sub">${customerAddress}</div>
      `);
      customerMarkerRef.current = cMarker;
    } else {
      customerMarkerRef.current.setLatLng(cCoord);
    }

    // 3. Shipper Marker with Animated Radar
    if (!shipperMarkerRef.current) {
      const shipperIcon = L.divIcon({
        className: "custom-map-marker",
        html: `
          <div class="marker-pin-wrap" id="shipper-marker-pin">
            <div class="shipper-radar-wave"></div>
            <div class="shipper-radar-core"></div>
            <div class="marker-bubble shipper-bubble">
              <svg width="26" height="26" viewBox="0 0 256 256" fill="currentColor">
                <path d="M247.31,124.76A8,8,0,0,0,240,120H198.83l-22.11-44.22A16.08,16.08,0,0,0,162.4,67.14L125.7,54.91A16,16,0,0,0,105.45,64.2L89.18,104.88,59.39,75.09A16,16,0,0,0,48.08,70.4H16a8,8,0,0,0,0,16H48.08l32,32L54.7,162.72A48,48,0,1,0,88,176a48.5,48.5,0,0,0-1.85-13.19l31.29-37.55L145,142.14A16,16,0,0,0,157.49,147h34.66a48,48,0,1,0,32.74-21.49ZM48,208a32,32,0,1,1,32-32A32,32,0,0,1,48,208Zm160,0a32,32,0,1,1,32-32A32,32,0,0,1,208,208Z"></path>
              </svg>
            </div>
            <div class="marker-label" style="background: #1d4ed8;">${shipperName} (${shipperPlate})</div>
          </div>
        `,
        iconSize: [52, 60],
        iconAnchor: [26, 30],
      });

      const sMarker = L.marker(currentShipperCoord, {
        icon: shipperIcon,
        zIndexOffset: 1000,
      }).addTo(map);

      sMarker.bindPopup(`
        <div class="map-popup-title">${shipperName}</div>
        <div class="map-popup-sub">Biển số: ${shipperPlate} - SĐT: ${shipperPhone}</div>
      `);
      shipperMarkerRef.current = sMarker;
    } else {
      shipperMarkerRef.current.setLatLng(currentShipperCoord);
    }

    // 4. Polylines (Planned route & Passed route)
    if (!fullRouteLineRef.current) {
      fullRouteLineRef.current = L.polyline(routePoints, {
        color: "#94a3b8",
        weight: 6,
        opacity: 0.7,
        dashArray: "6, 10",
        lineCap: "round",
      }).addTo(map);
    } else {
      fullRouteLineRef.current.setLatLngs(routePoints);
    }

    const passedPoints = routePoints.slice(0, progressIndex + 1);
    if (!passedRouteLineRef.current) {
      passedRouteLineRef.current = L.polyline(passedPoints, {
        color: "#2563eb",
        weight: 7,
        opacity: 0.9,
        lineCap: "round",
      }).addTo(map);
    } else {
      passedRouteLineRef.current.setLatLngs(passedPoints);
    }
  }, [
    routePoints,
    progressIndex,
    restaurantCoord,
    customerCoord,
    restaurantName,
    restaurantAddress,
    customerName,
    customerAddress,
    shipperName,
    shipperPlate,
    shipperPhone,
  ]);

  // Simulation loop: advance shipper along the route
  useEffect(() => {
    if (!isSimulating || routePoints.length === 0) return;

    const interval = setInterval(() => {
      setProgressIndex((prev) => {
        const next = prev + 1;
        if (next >= routePoints.length) {
          return 0; // loop simulation for demonstration
        }

        const totalSteps = routePoints.length - 1;
        const remainingFraction = (totalSteps - next) / totalSteps;
        const newDist = Math.max(0.1, Number((initialDistanceKm * remainingFraction).toFixed(1)));
        const newMin = Math.max(1, Math.round(newDist * 3.5));

        setRemainingDistance(newDist);
        setRemainingMinutes(newMin);

        // Fluctuate speed realistically
        setCurrentSpeed(Math.floor(28 + Math.random() * 8));

        if (onProgressUpdate) {
          onProgressUpdate({
            remainingKm: newDist,
            remainingMin: newMin,
            currentCoord: routePoints[next],
            progressPercent: Math.round(((next) / totalSteps) * 100),
          });
        }

        return next;
      });
    }, 1500);

    return () => clearInterval(interval);
  }, [isSimulating, routePoints, initialDistanceKm, onProgressUpdate]);

  // Center on Driver
  const handleCenterShipper = useCallback(() => {
    const map = mapInstanceRef.current;
    if (!map || routePoints.length === 0) return;
    const currentCoord = routePoints[progressIndex] || routePoints[0];
    map.flyTo(currentCoord, 16, { animate: true, duration: 1 });
  }, [routePoints, progressIndex]);

  // Fit all bounds (Restaurant, Shipper, Customer)
  const handleFitBounds = useCallback(() => {
    const map = mapInstanceRef.current;
    if (!map || routePoints.length === 0) return;
    const rCoord = restaurantCoord || DEFAULT_RESTAURANT;
    const cCoord = customerCoord || DEFAULT_CUSTOMER;
    const bounds = L.latLngBounds([rCoord, cCoord, ...routePoints]);
    map.fitBounds(bounds, { padding: [60, 60], animate: true });
  }, [routePoints, restaurantCoord, customerCoord]);

  return (
    <div className="delivery-map-wrapper">
      {/* Map DOM target */}
      <div ref={mapContainerRef} className="delivery-map-container" />

      {/* Floating Top Bar */}
      <div className="map-floating-panel map-top-bar">
        <div className="map-live-status-pill">
          <span className="map-live-dot" />
          <span>
            {deliveryStatus === "COMPLETED"
              ? "Đã giao thành công"
              : isSimulating
              ? "Đang theo dõi trực tiếp vị trí tài xế"
              : "Đã tạm dừng mô phỏng"}
          </span>
        </div>

        <div className="map-action-buttons">
          <button
            type="button"
            className={`map-glass-btn ${isSimulating ? "active" : ""}`}
            onClick={() => setIsSimulating((prev) => !prev)}
            title={isSimulating ? "Tạm dừng mô phỏng" : "Tiếp tục mô phỏng"}
          >
            {isSimulating ? (
              <>
                <PauseIcon size={14} weight="bold" />
                <span>Tạm dừng</span>
              </>
            ) : (
              <>
                <PlayIcon size={14} weight="bold" />
                <span>Tiếp tục</span>
              </>
            )}
          </button>

          <button
            type="button"
            className="map-glass-btn"
            onClick={handleCenterShipper}
            title="Tập trung vị trí tài xế"
          >
            <CrosshairIcon size={14} weight="bold" />
            <span>Định vị tài xế</span>
          </button>

          <button
            type="button"
            className="map-glass-btn"
            onClick={handleFitBounds}
            title="Xem toàn tuyến giao hàng"
          >
            <ArrowsOutCardinalIcon size={14} weight="bold" />
            <span>Toàn tuyến</span>
          </button>
        </div>
      </div>

      {/* Floating Bottom Metrics Chips */}
      <div className="map-floating-panel map-bottom-metrics">
        <div className="map-metric-chip">
          <div className="map-metric-icon-wrap">
            <ClockIcon size={20} weight="bold" />
          </div>
          <div>
            <div className="map-metric-label">Thời gian dự kiến</div>
            <div className="map-metric-val">~{remainingMinutes} phút</div>
          </div>
        </div>

        <div className="map-metric-chip">
          <div className="map-metric-icon-wrap">
            <NavigationArrowIcon size={20} weight="fill" />
          </div>
          <div>
            <div className="map-metric-label">Khoảng cách còn lại</div>
            <div className="map-metric-val">{remainingDistance} km</div>
          </div>
        </div>

        <div className="map-metric-chip d-none d-sm-flex">
          <div className="map-metric-icon-wrap">
            <MotorcycleIcon size={20} weight="fill" />
          </div>
          <div>
            <div className="map-metric-label">Tốc độ tài xế</div>
            <div className="map-metric-val">{currentSpeed} km/h</div>
          </div>
        </div>
      </div>
    </div>
  );
}
