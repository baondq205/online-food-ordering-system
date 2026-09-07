import { useState, useEffect, useMemo, useCallback } from "react";
import { useSearchParams, Link, useNavigate } from "react-router-dom";
import {
  ForkKnifeIcon,
  StorefrontIcon,
  MagnifyingGlassIcon,
  FireIcon,
  StarIcon,
  NavigationArrowIcon,
  ClockIcon,
  MapPinIcon,
  ArrowRightIcon,
  XCircleIcon,
  ArrowsClockwiseIcon,
} from "@phosphor-icons/react";
import { Container, Row, Col, Button, Spinner } from "react-bootstrap";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import DishCard from "../../components/dish/DishCard";
import Pagination from "../../components/Pagination";
import foodDefaultImg from "../../assets/food_default.png";
import {
  authApis,
  DISH_ENDPOINTS,
  RESTAURANT_ENDPOINTS,
} from "../../configs/Apis";
import "./ExplorePage.css";

// Helper: Haversine distance in km
const calculateDistanceKm = (lat1, lon1, lat2, lon2) => {
  if (lat1 == null || lon1 == null || lat2 == null || lon2 == null) return null;
  const numLat1 = Number(lat1);
  const numLon1 = Number(lon1);
  const numLat2 = Number(lat2);
  const numLon2 = Number(lon2);
  if (isNaN(numLat1) || isNaN(numLon1) || isNaN(numLat2) || isNaN(numLon2))
    return null;

  const R = 6371; // Earth radius in km
  const dLat = ((numLat2 - numLat1) * Math.PI) / 180;
  const dLon = ((numLon2 - numLon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((numLat1 * Math.PI) / 180) *
      Math.cos((numLat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c;
  return Math.round(d * 10) / 10;
};

export default function ExplorePage({ defaultTab = "dishes" }) {
  const [searchParams, setSearchParams] = useSearchParams();

  // Active Tab: 'dishes' | 'restaurants'
  const activeTab = searchParams.get("tab") || defaultTab;
  const currentFilter = searchParams.get("filter") || "all";
  const searchKeyword = searchParams.get("q") || "";
  const pageParam = parseInt(searchParams.get("page") || "1", 10);

  // Dishes state
  const [dishes, setDishes] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalDishes, setTotalDishes] = useState(0);
  const [loadingDishes, setLoadingDishes] = useState(false);

  // Restaurants state
  const [restaurants, setRestaurants] = useState([]);
  const [loadingRestaurants, setLoadingRestaurants] = useState(false);
  const [userCoords, setUserCoords] = useState(null);
  const [locating, setLocating] = useState(false);
  const [locationName, setLocationName] = useState("");

  // Input search state for smooth typing
  const [searchInput, setSearchInput] = useState(searchKeyword);

  useEffect(() => {
    setSearchInput(searchKeyword);
  }, [searchKeyword]);

  // Update query params helper
  const updateParams = (newParams) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(newParams).forEach(([k, v]) => {
      if (v === null || v === undefined || v === "") {
        next.delete(k);
      } else {
        next.set(k, v);
      }
    });
    setSearchParams(next);
  };

  // ─── Fetch Dishes ───
  const fetchDishes = useCallback(async () => {
    setLoadingDishes(true);
    try {
      const params = {
        page: pageParam - 1,
        size: 12,
        isOpen: true,
        isAvailable: true,
      };

      if (currentFilter === "deals") {
        params.isDiscount = true;
        params.sortBy = "discountAmount";
        params.sortDir = "desc";
      } else if (currentFilter === "best-seller") {
        params.sortBy = "quantitySold";
        params.sortDir = "desc";
      } else {
        params.sortBy = "id";
        params.sortDir = "desc";
      }

      if (searchKeyword.trim()) {
        params.name = searchKeyword.trim();
      }

      const res = await authApis.get(DISH_ENDPOINTS.DISHES, { params });
      const data = res?.data || res;
      setDishes(data?.content || []);
      setTotalPages(data?.totalPages || 1);
      setTotalDishes(data?.totalElements || 0);
    } catch (err) {
      console.error("Lỗi khi tải món ăn:", err);
    } finally {
      setLoadingDishes(false);
    }
  }, [pageParam, currentFilter, searchKeyword]);

  // ─── Fetch Restaurants ───
  const fetchRestaurants = useCallback(async () => {
    setLoadingRestaurants(true);
    try {
      const res = await authApis.get(RESTAURANT_ENDPOINTS.GET, {
        params: {
          status: "APPROVED",
          size: 60,
        },
      });
      const data = res?.data?.content || res?.content || [];
      setRestaurants(data);
    } catch (err) {
      console.error("Lỗi khi tải quán ăn:", err);
    } finally {
      setLoadingRestaurants(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === "dishes") {
      fetchDishes();
    } else {
      fetchRestaurants();
    }
  }, [activeTab, fetchDishes, fetchRestaurants]);

  // Geolocation Trigger
  const handleEnableLocation = () => {
    if (!navigator.geolocation) {
      alert("Trình duyệt không hỗ trợ định vị GPS.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setUserCoords({ lat, lng });
        setLocationName(`GPS: ${lat.toFixed(4)}, ${lng.toFixed(4)}`);
        setLocating(false);
      },
      () => {
        alert(
          "Không thể lấy vị trí GPS. Vui lòng cấp quyền truy cập vị trí trên trình duyệt.",
        );
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  // Process & Filter Restaurants
  const processedRestaurants = useMemo(() => {
    let list = restaurants.map((r) => {
      let distance = null;
      let estMinutes = null;
      if (userCoords && r.latitude && r.longitude) {
        distance = calculateDistanceKm(
          userCoords.lat,
          userCoords.lng,
          r.latitude,
          r.longitude,
        );
        if (distance != null) {
          estMinutes = Math.max(10, Math.round(distance * 4 + 10));
        }
      }
      return { ...r, distance, estMinutes };
    });

    if (userCoords) {
      list.sort((a, b) => {
        if (a.distance == null) return 1;
        if (b.distance == null) return -1;
        return a.distance - b.distance;
      });
    }

    if (currentFilter === "open") {
      list = list.filter((r) => r.isOpen);
    } else if (currentFilter === "near3") {
      list = list.filter((r) => r.distance != null && r.distance <= 3);
    } else if (currentFilter === "near5") {
      list = list.filter((r) => r.distance != null && r.distance <= 5);
    }

    if (searchKeyword.trim()) {
      const kw = searchKeyword.toLowerCase().trim();
      list = list.filter(
        (r) =>
          r.name?.toLowerCase().includes(kw) ||
          r.address?.toLowerCase().includes(kw),
      );
    }

    return list;
  }, [restaurants, userCoords, currentFilter, searchKeyword]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParams({ q: searchInput.trim(), page: 1 });
  };

  return (
    <div className="explore-page">
      <Header />

      <main className="explore-main">
        <div className="explore-container">
          {/* ─── Topbar Controls: Tab switcher & Search ─── */}
          <div className="explore-top-bar">
            {/* Tab Switcher */}
            <div className="explore-tab-switcher">
              <button
                className={`explore-tab-btn ${activeTab === "dishes" ? "active" : ""}`}
                onClick={() => {
                  updateParams({ tab: "dishes", filter: "all", page: 1 });
                }}
              >
                <ForkKnifeIcon size={18} weight="bold" />
                Khám phá món ăn
              </button>
              <button
                className={`explore-tab-btn ${activeTab === "restaurants" ? "active" : ""}`}
                onClick={() => {
                  updateParams({ tab: "restaurants", filter: "all", page: 1 });
                }}
              >
                <StorefrontIcon size={18} weight="bold" />
                Danh sách quán ăn
              </button>
            </div>

            {/* Search Box */}
            <form onSubmit={handleSearchSubmit} className="explore-search-wrap">
              <MagnifyingGlassIcon size={18} className="explore-search-icon" />
              <input
                type="text"
                className="explore-search-input"
                placeholder={
                  activeTab === "dishes"
                    ? "Tìm kiếm tên món ăn..."
                    : "Tìm kiếm quán ăn, địa chỉ..."
                }
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
              {searchInput && (
                <button
                  type="button"
                  className="explore-clear-btn"
                  onClick={() => {
                    setSearchInput("");
                    updateParams({ q: "", page: 1 });
                  }}
                >
                  ✕
                </button>
              )}
            </form>
          </div>

          {/* ─── Filter Pills Bar ─── */}
          <div className="explore-filter-row">
            {activeTab === "dishes" ? (
              <>
                <button
                  className={`explore-filter-pill ${currentFilter === "all" ? "active" : ""}`}
                  onClick={() => updateParams({ filter: "all", page: 1 })}
                >
                  Tất cả món
                </button>
                <button
                  className={`explore-filter-pill ${currentFilter === "deals" ? "active" : ""}`}
                  onClick={() => updateParams({ filter: "deals", page: 1 })}
                >
                  <FireIcon size={15} weight="fill" />
                  Đang giảm giá
                </button>
                <button
                  className={`explore-filter-pill ${currentFilter === "best-seller" ? "active" : ""}`}
                  onClick={() =>
                    updateParams({ filter: "best-seller", page: 1 })
                  }
                >
                  <StarIcon size={15} weight="fill" />
                  Bán chạy nhất
                </button>
              </>
            ) : (
              <>
                <button
                  className={`explore-filter-pill ${currentFilter === "all" ? "active" : ""}`}
                  onClick={() => updateParams({ filter: "all" })}
                >
                  Tất cả quán ({restaurants.length})
                </button>
                {userCoords ? (
                  <>
                    <button
                      className={`explore-filter-pill ${currentFilter === "near3" ? "active" : ""}`}
                      onClick={() => updateParams({ filter: "near3" })}
                    >
                       Gần nhất (&lt; 3 km)
                    </button>
                    <button
                      className={`explore-filter-pill ${currentFilter === "near5" ? "active" : ""}`}
                      onClick={() => updateParams({ filter: "near5" })}
                    >
                       Dưới 5 km
                    </button>
                  </>
                ) : (
                  <button
                    className="explore-filter-pill"
                    style={{
                      background: "#f0fdf4",
                      color: "#16a34a",
                      borderColor: "rgba(22, 163, 74, 0.3)",
                    }}
                    onClick={handleEnableLocation}
                    disabled={locating}
                  >
                    <NavigationArrowIcon size={15} weight="bold" />
                    {locating ? "Đang định vị..." : "Bật GPS tìm quán gần"}
                  </button>
                )}
                <button
                  className={`explore-filter-pill ${currentFilter === "open" ? "active" : ""}`}
                  onClick={() => updateParams({ filter: "open" })}
                >
                   Đang mở cửa
                </button>
              </>
            )}
          </div>

          {/* ─── Header Info & Title ─── */}
          <div className="explore-header-info">
            <h1 className="explore-title-main">
              {activeTab === "dishes" ? (
                <>
                  {currentFilter === "deals" && "Món Ngon Đang Giảm Giá"}
                  {currentFilter === "best-seller" && "Món Ăn Bán Chạy Nhất"}
                  {currentFilter === "all" && "Tất Cả Món Ăn"}
                </>
              ) : (
                <>
                  {userCoords
                    ? " Quán Ăn Gần Bạn Nhất"
                    : " Danh Sách Quán Ăn"}
                </>
              )}
            </h1>

            <span className="explore-count-badge">
              {activeTab === "dishes"
                ? `${totalDishes} món ăn`
                : `${processedRestaurants.length} quán`}
            </span>
          </div>

          {/* ─── Content Grid: Dishes ─── */}
          {activeTab === "dishes" && (
            <>
              {loadingDishes ? (
                <div className="explore-empty-box">
                  <Spinner animation="border" variant="success" />
                  <div className="mt-2">Đang tải danh sách món ăn...</div>
                </div>
              ) : dishes.length === 0 ? (
                <div className="explore-empty-box">
                  <ForkKnifeIcon size={48} color="#94a3b8" />
                  <div className="explore-empty-title">
                    Không tìm thấy món ăn phù hợp
                  </div>
                  <p>Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm của bạn.</p>
                </div>
              ) : (
                <>
                  <Row lg={4} md={3} sm={2} xs={2} className="g-2 g-md-4 mb-4">
                    {dishes.map((dish) => (
                      <Col key={dish.id} className="d-flex">
                        <DishCard dish={dish} isClickable={true} />
                      </Col>
                    ))}
                  </Row>

                  {/* Pagination */}
                  <div className="d-flex justify-content-center mt-4">
                    <Pagination
                      page={pageParam}
                      totalPages={totalPages}
                      onPageChange={(newPage) =>
                        updateParams({ page: newPage })
                      }
                    />
                  </div>
                </>
              )}
            </>
          )}

          {/* ─── Content Grid: Restaurants ─── */}
          {activeTab === "restaurants" && (
            <>
              {loadingRestaurants ? (
                <div className="explore-empty-box">
                  <Spinner animation="border" variant="success" />
                  <div className="mt-2">Đang tải danh sách quán ăn...</div>
                </div>
              ) : processedRestaurants.length === 0 ? (
                <div className="explore-empty-box">
                  <StorefrontIcon size={48} color="#94a3b8" />
                  <div className="explore-empty-title">
                    Không tìm thấy quán ăn phù hợp
                  </div>
                  <p>
                    Thử mở rộng bán kính tìm kiếm hoặc chọn bộ lọc Tất cả quán.
                  </p>
                </div>
              ) : (
                <Row lg={4} md={3} sm={2} xs={1} className="g-3 g-md-4">
                  {processedRestaurants.map((res) => (
                    <Col key={res.id} className="d-flex">
                      <Link
                        to={`/restaurants/${res.id}`}
                        className="explore-res-card w-100"
                      >
                        <div className="explore-res-media">
                          <img
                            src={res.imageUrl || foodDefaultImg}
                            alt={res.name}
                            className="explore-res-img"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = foodDefaultImg;
                            }}
                          />
                          <span
                            className={`explore-res-badge ${
                              res.isOpen ? "open" : "closed"
                            }`}
                          >
                            {res.isOpen ? " Đang mở" : " Tạm đóng"}
                          </span>

                          {res.distance != null && (
                            <span className="explore-dist-badge">
                               {res.distance} km
                            </span>
                          )}
                        </div>

                        <div className="explore-res-body">
                          <div className="explore-res-name text-truncate" title={res.name}>{res.name}</div>
                          <div className="explore-res-addr text-truncate" title={res.address}>
                            <MapPinIcon
                              size={14}
                              color="#64748b"
                              style={{ display: "inline", marginRight: 3, flexShrink: 0 }}
                            />
                            {res.address || "Chưa cập nhật địa chỉ"}
                          </div>

                          <div className="explore-res-footer">
                            {res.estMinutes ? (
                              <span className="explore-res-time">
                                <ClockIcon size={14} /> Giao ~{res.estMinutes} phút
                              </span>
                            ) : (
                              <span
                                style={{
                                  color: "#16a34a",
                                  fontWeight: 600,
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: 4,
                                  fontSize: 12,
                                }}
                              >
                                <ClockIcon size={13} /> Giao nhanh
                              </span>
                            )}
                            <span
                              style={{
                                color: "#16a34a",
                                fontWeight: 700,
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 2,
                              }}
                            >
                              Xem quán <ArrowRightIcon size={12} />
                            </span>
                          </div>
                        </div>
                      </Link>
                    </Col>
                  ))}
                </Row>
              )}
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
