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
  MapTrifoldIcon,
} from "@phosphor-icons/react";

// Default coordinates in Ho Chi Minh City if not provided
const DEFAULT_RESTAURANT = [10.7769, 106.7009]; // Ben Nghe, District 1
const DEFAULT_CUSTOMER = [10.7925, 106.6872]; // Vo Thi Sau, District 3

// Sanitize and validate coordinates safely
function sanitizeCoord(coord, fallback) {
  if (!coord || !Array.isArray(coord) || coord.length < 2) return fallback;
  let lat = Number(coord[0]);
  let lng = Number(coord[1]);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return fallback;
  if (lat === 0 && lng === 0) return fallback;
  // If coordinates were reversed (e.g. Mapbox format [lng, lat])
  if (Math.abs(lat) > 90 && Math.abs(lng) <= 90) {
    [lat, lng] = [lng, lat];
  }
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return fallback;
  return [lat, lng];
}

// Generate intermediate road-like waypoints between two points
function generateRouteWaypoints(start, end, numSteps = 24) {
  const safeStart = sanitizeCoord(start, DEFAULT_RESTAURANT);
  const safeEnd = sanitizeCoord(end, DEFAULT_CUSTOMER);
  const [lat1, lng1] = safeStart;
  const [lat2, lng2] = safeEnd;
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
  restaurantName = "Quán ăn",
  restaurantAddress = "Địa chỉ quán ăn",
  customerCoord = DEFAULT_CUSTOMER,
  customerName = "Địa chỉ nhận hàng",
  customerAddress = "Địa chỉ giao hàng",
  shipperName = "",
  shipperPlate = "",
  shipperPhone = "",
  hasShipper = false,
  deliveryStatus = "CONFIRMED",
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

  const safeRCoord = sanitizeCoord(restaurantCoord, DEFAULT_RESTAURANT);
  const safeCCoord = sanitizeCoord(customerCoord, DEFAULT_CUSTOMER);

  // Simulation state with lazy initializer
  const [isSimulating, setIsSimulating] = useState(true);
  const [mapStyle, setMapStyle] = useState("google"); // "google" | "carto"
  const [routePoints, setRoutePoints] = useState(() =>
    generateRouteWaypoints(safeRCoord, safeCCoord, 30)
  );
  const [progressIndex, setProgressIndex] = useState(() =>
    Math.floor(generateRouteWaypoints(safeRCoord, safeCCoord, 30).length * 0.35)
  );
  const [remainingDistance, setRemainingDistance] = useState(initialDistanceKm);
  const [remainingMinutes, setRemainingMinutes] = useState(
    Math.max(5, Math.round(initialDistanceKm * 3.5))
  );
  const [currentSpeed, setCurrentSpeed] = useState(32); // km/h

  // Update route points when coordinates change
  useEffect(() => {
    const rCoord = sanitizeCoord(restaurantCoord, DEFAULT_RESTAURANT);
    const cCoord = sanitizeCoord(customerCoord, DEFAULT_CUSTOMER);
    const waypoints = generateRouteWaypoints(rCoord, cCoord, 30);
    setRoutePoints(waypoints);
    setProgressIndex((prev) =>
      prev > 0 && prev < waypoints.length ? prev : Math.floor(waypoints.length * 0.35)
    );

    // Auto re-fit bounds if map is already initialized
    if (mapInstanceRef.current && waypoints.length > 0) {
      try {
        const bounds = L.latLngBounds(waypoints);
        if (bounds.isValid()) {
          mapInstanceRef.current.fitBounds(bounds, { padding: [60, 60], maxZoom: 16 });
        }
      } catch (e) {
        console.warn("fitBounds error:", e);
      }
    }
  }, [
    restaurantCoord?.[0],
    restaurantCoord?.[1],
    customerCoord?.[0],
    customerCoord?.[1],
  ]);

  // Tile layer reference for dynamic switching
  const tileLayerRef = useRef(null);

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const rCoord = sanitizeCoord(restaurantCoord, DEFAULT_RESTAURANT);
    const cCoord = sanitizeCoord(customerCoord, DEFAULT_CUSTOMER);
    const initialCenter = [(rCoord[0] + cCoord[0]) / 2, (rCoord[1] + cCoord[1]) / 2];

    const map = L.map(mapContainerRef.current, {
      center: initialCenter,
      zoom: 14,
      zoomControl: false,
    });

    // Primary: Google Maps tiles (high speed, accurate, native Vietnamese labels, unblocked)
    const primaryTile = L.tileLayer(
      "https://mt{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}&hl=vi",
      {
        subdomains: ["0", "1", "2", "3"],
        attribution: '&copy; <a href="https://maps.google.com" target="_blank" rel="noreferrer">Google Maps</a>',
        maxZoom: 20,
      }
    );

    // Fallback: CartoDB Voyager if Google fails repeatedly
    let tileErrorCount = 0;
    primaryTile.on("tileerror", () => {
      tileErrorCount++;
      if (tileErrorCount >= 4 && tileLayerRef.current === primaryTile) {
        setTimeout(() => {
          if (mapInstanceRef.current && tileLayerRef.current === primaryTile) {
            try {
              map.removeLayer(primaryTile);
              const fallbackTile = L.tileLayer(
                "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
                {
                  subdomains: "abcd",
                  attribution: '&copy; <a href="https://carto.com/">CARTO</a>',
                  maxZoom: 19,
                }
              ).addTo(map);
              tileLayerRef.current = fallbackTile;
              setMapStyle("carto");
            } catch (err) {
              console.warn("Fallback tile switch warning:", err);
            }
          }
        }, 50);
      }
    });

    primaryTile.addTo(map);
    tileLayerRef.current = primaryTile;

    // Custom Zoom controls on bottom right
    L.control.zoom({ position: "bottomright" }).addTo(map);

    mapInstanceRef.current = map;

    // Force map to adapt to container layout immediately & after DOM stabilization
    map.invalidateSize();
    const t1 = setTimeout(() => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.invalidateSize();
      }
    }, 150);

    const t2 = setTimeout(() => {
      if (mapInstanceRef.current && routePoints.length > 0) {
        mapInstanceRef.current.invalidateSize();
        try {
          const bounds = L.latLngBounds(routePoints);
          if (bounds.isValid()) {
            mapInstanceRef.current.fitBounds(bounds, { padding: [60, 60], maxZoom: 16 });
          }
        } catch {
          // ignore
        }
      }
    }, 450);

    // ResizeObserver to handle layout / window changes
    let resizeObserver = null;
    if (window.ResizeObserver && mapContainerRef.current) {
      resizeObserver = new ResizeObserver(() => {
        if (mapInstanceRef.current) {
          mapInstanceRef.current.invalidateSize();
        }
      });
      resizeObserver.observe(mapContainerRef.current);
    }

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Setup / Update Markers and Polylines
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || routePoints.length === 0) return;

    const rCoord = sanitizeCoord(restaurantCoord, DEFAULT_RESTAURANT);
    const cCoord = sanitizeCoord(customerCoord, DEFAULT_CUSTOMER);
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
    if (!hasShipper) {
      if (shipperMarkerRef.current) {
        map.removeLayer(shipperMarkerRef.current);
        shipperMarkerRef.current = null;
      }
    } else {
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
              <div class="marker-label" style="background: #1d4ed8;">${shipperName || "Tài xế"} (${shipperPlate || "Giao hàng"})</div>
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
          <div class="map-popup-title">${shipperName || "Tài xế phụ trách"}</div>
          <div class="map-popup-sub">Biển số: ${shipperPlate || "N/A"} - SĐT: ${shipperPhone || "N/A"}</div>
        `);
        shipperMarkerRef.current = sMarker;
      } else {
        shipperMarkerRef.current.setLatLng(currentShipperCoord);
      }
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
    hasShipper,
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

  // Simulation loop: only advance if hasShipper is true
  useEffect(() => {
    if (!hasShipper || !isSimulating || routePoints.length === 0) return;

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
  }, [hasShipper, isSimulating, routePoints, initialDistanceKm, onProgressUpdate]);

  // Center on Driver
  const handleCenterShipper = useCallback(() => {
    const map = mapInstanceRef.current;
    if (!map || routePoints.length === 0) return;
    map.invalidateSize();
    const currentCoord = routePoints[progressIndex] || routePoints[0];
    map.flyTo(currentCoord, 16, { animate: true, duration: 1 });
  }, [routePoints, progressIndex]);

  // Fit bounds to show whole trip
  const handleFitBounds = useCallback(() => {
    const map = mapInstanceRef.current;
    if (!map || routePoints.length === 0) return;
    map.invalidateSize();
    const bounds = L.latLngBounds(routePoints);
    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [60, 60], animate: true, duration: 0.8 });
    }
  }, [routePoints]);

  // Switch between Google Maps and CartoDB styles
  const handleToggleMapStyle = useCallback(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    const nextStyle = mapStyle === "google" ? "carto" : "google";
    setMapStyle(nextStyle);

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    let newLayer;
    if (nextStyle === "carto") {
      newLayer = L.tileLayer(
        "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
        {
          subdomains: "abcd",
          attribution: '&copy; <a href="https://carto.com/">CARTO</a>',
          maxZoom: 19,
        }
      );
    } else {
      newLayer = L.tileLayer(
        "https://mt{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}&hl=vi",
        {
          subdomains: ["0", "1", "2", "3"],
          attribution: '&copy; <a href="https://maps.google.com" target="_blank" rel="noreferrer">Google Maps</a>',
          maxZoom: 20,
        }
      );
    }

    newLayer.addTo(map);
    tileLayerRef.current = newLayer;
  }, [mapStyle]);

  return (
    <div className="delivery-map-wrapper">
      {/* Map DOM target */}
      <div ref={mapContainerRef} className="delivery-map-container" />

      {/* Floating Top Bar */}
      <div className="map-floating-panel map-top-bar">
        <div className="map-live-status-pill">
          <span className={`map-live-dot ${hasShipper ? "" : "pulse-amber"}`} />
          <span>
            {deliveryStatus === "COMPLETED"
              ? "Đã giao thành công"
              : !hasShipper
              ? "Đang quét tìm tài xế gần quán ăn..."
              : isSimulating
              ? `Tài xế ${shipperName || ""} đang di chuyển`
              : "Đã tạm dừng mô phỏng"}
          </span>
        </div>

        <div className="map-action-buttons">
          {hasShipper && (
            <>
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
            </>
          )}

          <button
            type="button"
            className="map-glass-btn"
            onClick={handleFitBounds}
            title="Xem toàn tuyến giao hàng"
          >
            <ArrowsOutCardinalIcon size={14} weight="bold" />
            <span>Toàn tuyến</span>
          </button>

          <button
            type="button"
            className="map-glass-btn"
            onClick={handleToggleMapStyle}
            title={mapStyle === "google" ? "Đổi sang bản đồ CartoDB" : "Đổi sang bản đồ Google Maps"}
          >
            <MapTrifoldIcon size={14} weight="bold" />
            <span>{mapStyle === "google" ? "Google" : "CartoDB"}</span>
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
            <div className="map-metric-val">
              {hasShipper ? `~${remainingMinutes} phút` : "~15 - 25 phút"}
            </div>
          </div>
        </div>

        <div className="map-metric-chip">
          <div className="map-metric-icon-wrap">
            <NavigationArrowIcon size={20} weight="fill" />
          </div>
          <div>
            <div className="map-metric-label">Khoảng cách tuyến</div>
            <div className="map-metric-val">{Number(initialDistanceKm || 2.5).toFixed(1)} km</div>
          </div>
        </div>

        <div className="map-metric-chip d-none d-sm-flex">
          <div className="map-metric-icon-wrap">
            <MotorcycleIcon size={20} weight="fill" />
          </div>
          <div>
            <div className="map-metric-label">Trạng thái tài xế</div>
            <div className="map-metric-val text-truncate" style={{ maxWidth: "160px" }}>
              {hasShipper ? `${currentSpeed} km/h` : "Đang điều phối..."}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
