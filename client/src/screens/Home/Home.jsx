import { useState, useMemo, useEffect, useRef } from "react";
import {
  FireIcon,
  StarIcon,
  StorefrontIcon,
  MapPinIcon,
  ClockIcon,
  MagnifyingGlassIcon,
  ArrowRightIcon,
  ForkKnifeIcon,
  TagIcon,
  XCircleIcon,
} from "@phosphor-icons/react";
import { Container, Row, Col, Button, Spinner } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import Footer from "../../components/Footer";
import Header from "../../components/Header";
import foodDefaultImg from "../../assets/food_default.png";
import DishSection from "../../components/dish/DishSection";
import {
  authApis,
  DISH_ENDPOINTS,
  RESTAURANT_ENDPOINTS,
} from "../../configs/Apis";
import "./Home.css";

// Helper: Currency formatting in VND
const formatVND = (amount) => {
  if (amount == null) return "0 ₫";
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(amount);
};

const POPULAR_SEARCH_TAGS = [
  "Cơm tấm",
  "Bún bò Huế",
  "Trà sữa",
  "Gà rán",
  "Pizza",
  "Bánh mì",
  "Phở bò",
];

export default function Home() {
  const navigate = useNavigate();

  
  const [dealDishes, setDealDishes] = useState([]);
  const [bestSellerDishes, setBestSellerDishes] = useState([]);
  const [loadingDealDishes, setLoadingDealDishes] = useState(true);
  const [loadingBestSellerDishes, setLoadingBestSellerDishes] = useState(true);
  const [dealDishesError, setDealDishesError] = useState(false);
  const [bestSellerDishesError, setBestSellerDishesError] = useState(false);

  
  const [searchKeyword, setSearchKeyword] = useState("");
  const [searchedDishes, setSearchedDishes] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const searchContainerRef = useRef(null);

  
  const [restaurants, setRestaurants] = useState([]);
  const [loadingRestaurants, setLoadingRestaurants] = useState(false);
  const [activeFilter, setActiveFilter] = useState("all"); 

  
  const loadDealDish = async () => {
    setLoadingDealDishes(true);
    setDealDishesError(false);
    try {
      const response = await authApis.get(DISH_ENDPOINTS.DISHES, {
        params: {
          isOpen: true,
          isDiscount: true,
          isAvailable: true,
          sortBy: "discountAmount",
          sortDir: "desc",
          page: 0,
          size: 4,
        },
      });
      setDealDishes(response?.data?.content || response?.content || []);
    } catch (error) {
      console.error("Lỗi khi tải món đang giảm giá:", error);
      setDealDishes([]);
      setDealDishesError(true);
    } finally {
      setLoadingDealDishes(false);
    }
  };

  const loadBestSellerDishes = async () => {
    setLoadingBestSellerDishes(true);
    setBestSellerDishesError(false);
    try {
      const response = await authApis.get(DISH_ENDPOINTS.DISHES, {
        params: {
          isOpen: true,
          isAvailable: true,
          sortBy: "quantitySold",
          sortDir: "desc",
          page: 0,
          size: 4,
        },
      });
      setBestSellerDishes(response?.data?.content || response?.content || []);
    } catch (error) {
      console.error("Lỗi khi tải món bán chạy:", error);
      setBestSellerDishes([]);
      setBestSellerDishesError(true);
    } finally {
      setLoadingBestSellerDishes(false);
    }
  };

  
  const loadRestaurants = async () => {
    setLoadingRestaurants(true);
    try {
      const res = await authApis.get(RESTAURANT_ENDPOINTS.GET, {
        params: {
          status: "APPROVED",
          size: 50,
        },
      });
      const content = res?.data?.content || res?.content || [];
      setRestaurants(content);
    } catch (error) {
      console.error("Lỗi khi tải danh sách quán ăn:", error);
    } finally {
      setLoadingRestaurants(false);
    }
  };

  useEffect(() => {
    loadDealDish();
    loadBestSellerDishes();
    loadRestaurants();
  }, []);

  
  useEffect(() => {
    const keyword = searchKeyword.trim();
    if (!keyword) {
      setSearchedDishes([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    setShowDropdown(true);

    const timer = setTimeout(async () => {
      try {
        const response = await authApis.get(DISH_ENDPOINTS.DISHES, {
          params: {
            name: keyword,
            isAvailable: true,
            size: 8,
            page: 0,
          },
        });
        const dishes = response?.data?.content || response?.content || [];
        setSearchedDishes(dishes);
      } catch (err) {
        console.error("Lỗi tìm kiếm món ăn:", err);
        setSearchedDishes([]);
      } finally {
        setIsSearching(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [searchKeyword]);

  
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target)
      ) {
        setShowDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, []);

  const handleSearchSubmit = (e) => {
    if (e) e.preventDefault();
    if (searchKeyword.trim()) {
      setShowDropdown(false);
      navigate(`/dishes?q=${encodeURIComponent(searchKeyword.trim())}`);
    }
  };

  const handleSelectDish = (dish) => {
    setShowDropdown(false);
    const restaurantId = dish?.category?.restaurantId || dish?.restaurantId;
    const dishId = dish?.id;
    const categoryId = dish?.category?.id || dish?.categoryId;

    if (restaurantId) {
      navigate(`/restaurants/${restaurantId}`, {
        state: { dishId, categoryId },
      });
    } else {
      navigate(`/dishes?q=${encodeURIComponent(dish.name)}`);
    }
  };

  const handleTagClick = (tag) => {
    setSearchKeyword(tag);
    setShowDropdown(true);
  };

  
  const processedRestaurants = useMemo(() => {
    let list = [...restaurants];
    if (activeFilter === "open") {
      list = list.filter((r) => r.isOpen);
    }
    return list;
  }, [restaurants, activeFilter]);

  const openCount = useMemo(
    () => restaurants.filter((r) => r.isOpen).length,
    [restaurants],
  );

  const DISHES_SECTIONS = [
    {
      title: "Đang giảm giá",
      subTitle: "Món ngon ưu đãi đặc biệt hôm nay",
      id: "deals",
      icon: FireIcon,
      dishes: dealDishes,
      isLoading: loadingDealDishes,
      hasError: dealDishesError,
      emptyTitle: "Chưa có món đang giảm giá",
      emptyMessage: "Các ưu đãi mới sẽ được cập nhật tại đây.",
      loadingMessage: "Đang tải món đang giảm giá...",
      onRetry: loadDealDish,
      viewAllPath: "/dishes?filter=deals",
    },
    {
      title: "Bán chạy nhất",
      subTitle: "Món ăn được thực khách đặt nhiều nhất",
      id: "best-seller",
      icon: StarIcon,
      dishes: bestSellerDishes,
      isLoading: loadingBestSellerDishes,
      hasError: bestSellerDishesError,
      emptyTitle: "Chưa có dữ liệu món bán chạy",
      emptyMessage: "Các món được đặt nhiều sẽ xuất hiện tại đây.",
      loadingMessage: "Đang tải món bán chạy...",
      onRetry: loadBestSellerDishes,
      viewAllPath: "/dishes?filter=best-seller",
    },
  ];

  return (
    <div className="home-page">
      <Header />

      <main>
        
        <section className="home-search-hero-section py-4 py-lg-5 bg-white border-bottom">
          <Container className="home-container">
            <div
              className="home-search-hero-inner mx-auto"
              ref={searchContainerRef}
            >
              <div className="text-center mb-3 mb-md-4">
                <span className="home-search-badge">
                  <ForkKnifeIcon size={16} weight="bold" /> Khám phá ẩm thực
                </span>
                <h1 className="home-search-title mt-2">
                  Bạn muốn ăn món gì hôm nay?
                </h1>
                <p className="home-search-subtitle text-muted mb-0">
                  Tìm kiếm món ngon yêu thích từ hàng trăm quán ăn chất lượng
                </p>
              </div>

              
              <form
                onSubmit={handleSearchSubmit}
                className="home-search-bar-form position-relative"
              >
                <div className="home-search-input-wrapper">
                  <MagnifyingGlassIcon
                    size={22}
                    className="home-search-icon"
                    weight="bold"
                  />
                  <input
                    type="text"
                    className="form-control home-search-input"
                    placeholder="Tìm kiếm món ăn..."
                    value={searchKeyword}
                    onChange={(e) => setSearchKeyword(e.target.value)}
                    onFocus={() => {
                      if (searchKeyword.trim()) setShowDropdown(true);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Escape") setShowDropdown(false);
                    }}
                  />
                  {searchKeyword && (
                    <button
                      type="button"
                      className="home-search-clear-btn"
                      onClick={() => {
                        setSearchKeyword("");
                        setSearchedDishes([]);
                        setShowDropdown(false);
                      }}
                      title="Xóa tìm kiếm"
                    >
                      <XCircleIcon size={20} weight="fill" />
                    </button>
                  )}
                  <button type="submit" className="home-search-submit-btn">
                    Tìm kiếm
                  </button>
                </div>

                {showDropdown && searchKeyword.trim().length > 0 && (
                  <div className="home-search-dropdown shadow-lg">
                    <div className="dropdown-header-bar d-flex justify-content-between align-items-center">
                      <span className="dropdown-header-title">
                        {isSearching ? (
                          <>
                            <Spinner
                              animation="border"
                              size="sm"
                              className="me-2 text-success"
                              style={{ width: 14, height: 14, borderWidth: 2 }}
                            />
                            Đang tìm kiếm món ăn...
                          </>
                        ) : (
                          <>
                            Kết quả tìm kiếm cho{" "}
                            <strong className="text-dark">
                              "{searchKeyword}"
                            </strong>
                          </>
                        )}
                      </span>
                      {!isSearching && searchedDishes.length > 0 && (
                        <span className="dropdown-count-badge">
                          {searchedDishes.length} món
                        </span>
                      )}
                    </div>

                    {isSearching && searchedDishes.length === 0 ? (
                      <div className="dropdown-loading-state text-center py-4">
                        <Spinner
                          animation="border"
                          variant="success"
                          className="mb-2"
                        />
                        <div className="text-muted small">
                          Đang tìm món ngon phù hợp...
                        </div>
                      </div>
                    ) : !isSearching && searchedDishes.length === 0 ? (
                      <div className="dropdown-empty-state text-center py-4 px-3">
                        <ForkKnifeIcon
                          size={38}
                          className="text-muted mb-2 opacity-50"
                        />
                        <div className="dropdown-empty-title">
                          Không tìm thấy món ăn nào khớp với "{searchKeyword}"
                        </div>
                        <div className="dropdown-empty-desc text-muted small mt-1">
                          Thử tìm kiếm với các từ khóa phổ biến như Cơm, Bún,
                          Phở, Trà sữa...
                        </div>
                      </div>
                    ) : (
                      <div className="dropdown-dish-list">
                        {searchedDishes.map((dish) => {
                          const restaurantName =
                            dish?.category?.restaurantName || "Quán ăn BUFU";
                          const isDiscounted =
                            (dish?.discountAmount &&
                              dish?.discountAmount > 0) ||
                            dish?.isDiscount;
                          const originalPrice = isDiscounted
                            ? dish.price + (dish.discountAmount || 0)
                            : null;

                          return (
                            <div
                              key={dish.id}
                              className="dropdown-dish-item"
                              onClick={() => handleSelectDish(dish)}
                            >
                              <div className="dish-thumb-wrapper">
                                <img
                                  src={dish.imageUrl || foodDefaultImg}
                                  alt={dish.name}
                                  className="dish-thumb-img"
                                  onError={(e) => {
                                    e.target.onerror = null;
                                    e.target.src = foodDefaultImg;
                                  }}
                                />
                                {isDiscounted && (
                                  <span className="dish-thumb-discount">
                                    Giảm giá
                                  </span>
                                )}
                              </div>

                              <div className="dish-info-content">
                                <div
                                  className="dish-item-name"
                                  title={dish.name}
                                >
                                  {dish.name}
                                </div>
                                <div className="dish-item-meta">
                                  <span className="dish-restaurant-name text-truncate">
                                    <StorefrontIcon
                                      size={14}
                                      className="me-1"
                                    />
                                    {restaurantName}
                                  </span>
                                  {dish.quantitySold > 0 && (
                                    <span className="dish-sold-badge">
                                      · Đã bán {dish.quantitySold}
                                    </span>
                                  )}
                                  {dish.rating > 0 && (
                                    <span className="dish-rating-badge">
                                      <StarIcon
                                        size={12}
                                        weight="fill"
                                        color="#eab308"
                                      />
                                      {dish.rating}
                                    </span>
                                  )}
                                </div>
                              </div>

                              <div className="dish-price-section text-end">
                                <div className="dish-current-price">
                                  {formatVND(dish.price)}
                                </div>
                                {originalPrice && (
                                  <div className="dish-original-price">
                                    {formatVND(originalPrice)}
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <div
                      className="dropdown-footer-bar text-center"
                      onClick={handleSearchSubmit}
                    >
                      <span>Xem tất cả kết quả cho "{searchKeyword}"</span>
                      <ArrowRightIcon size={15} weight="bold" />
                    </div>
                  </div>
                )}
              </form>

              <div className="popular-tags-wrapper mt-3 d-flex align-items-center flex-wrap gap-2 justify-content-center">
                <span className="popular-tags-label text-muted small d-inline-flex align-items-center gap-1">
                  <TagIcon size={14} /> Gợi ý tìm kiếm:
                </span>
                {POPULAR_SEARCH_TAGS.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    className="popular-tag-btn"
                    onClick={() => handleTagClick(tag)}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          </Container>
        </section>

        <section
          id="nearest-restaurants"
          className="food-section restaurants-section"
        >
          <Container className="home-container">
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-4">
              <div className="d-flex align-items-center gap-3">
                <div className="section-icon-badge store">
                  <StorefrontIcon size={22} weight="bold" />
                </div>
                <div>
                  <h2
                    style={{
                      fontSize: 22,
                      fontWeight: 800,
                      color: "#0f172a",
                      margin: 0,
                    }}
                  >
                    Danh sách quán ăn
                  </h2>
                </div>
              </div>

              <div className="d-flex align-items-center gap-2 mt-3 mt-md-0">
                <Button
                  className="dish-section-btn-all"
                  onClick={() => navigate("/restaurants")}
                >
                  Xem tất cả quán
                </Button>
              </div>
            </div>

            <div className="filter-pills-container">
              <button
                className={`filter-pill-btn ${activeFilter === "all" ? "active" : ""}`}
                onClick={() => setActiveFilter("all")}
              >
                Tất cả quán ({restaurants.length})
              </button>
              <button
                className={`filter-pill-btn ${activeFilter === "open" ? "active" : ""}`}
                onClick={() => setActiveFilter("open")}
              >
                Đang mở cửa ({openCount})
              </button>
            </div>

            
            {loadingRestaurants ? (
              <div className="empty-state-card">
                <div
                  className="spinner-border text-success mb-2"
                  role="status"
                />
                <div>Đang tải danh sách quán ăn...</div>
              </div>
            ) : processedRestaurants.length === 0 ? (
              <div className="empty-state-card">
                <StorefrontIcon size={44} color="#94a3b8" />
                <div
                  style={{
                    fontWeight: 700,
                    fontSize: 15,
                    color: "#1e293b",
                    marginTop: 10,
                  }}
                >
                  Không tìm thấy quán ăn phù hợp
                </div>
                <div style={{ fontSize: 13, color: "#64748b", marginTop: 4 }}>
                  {activeFilter !== "all"
                    ? "Thử chọn bộ lọc khác để xem thêm quán ăn."
                    : "Hiện chưa có quán ăn nào trong danh sách."}
                </div>
                {activeFilter !== "all" && (
                  <Button
                    variant="outline-success"
                    size="sm"
                    className="mt-3"
                    onClick={() => setActiveFilter("all")}
                  >
                    Xem tất cả quán
                  </Button>
                )}
              </div>
            ) : (
              <>
                <Row lg={4} md={3} sm={2} xs={1} className="g-3 g-md-4">
                  {processedRestaurants.slice(0, 4).map((res) => (
                    <Col key={res.id} className="d-flex">
                      <Link
                        to={`/restaurants/${res.id}`}
                        className="restaurant-card-link w-100"
                      >
                        <div className="restaurant-card-item">
                          
                          <div className="restaurant-media-wrapper">
                            <img
                              src={res.imageUrl || foodDefaultImg}
                              alt={res.name}
                              className="restaurant-media-img"
                              onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = foodDefaultImg;
                              }}
                            />
                            <span
                              className={`restaurant-open-badge ${
                                res.isOpen ? "open" : "closed"
                              }`}
                            >
                              {res.isOpen ? "Đang mở" : "Tạm đóng"}
                            </span>
                          </div>

                          
                          <div className="restaurant-body-content">
                            <div
                              className="restaurant-card-title text-truncate"
                              title={res.name}
                            >
                              {res.name}
                            </div>
                            <div
                              className="restaurant-card-address text-truncate"
                              title={res.address}
                            >
                              <MapPinIcon
                                size={14}
                                color="#64748b"
                                style={{
                                  flexShrink: 0,
                                  marginRight: 4,
                                  display: "inline",
                                }}
                              />
                              {res.address || "Chưa cập nhật địa chỉ"}
                            </div>

                            <div className="restaurant-card-foot">
                      
                              <span
                                style={{
                                  color: "#16a34a",
                                  fontWeight: 700,
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: 2,
                                }}
                              >
                                Xem món <ArrowRightIcon size={12} />
                              </span>
                            </div>
                          </div>
                        </div>
                      </Link>
                    </Col>
                  ))}
                </Row>

                {processedRestaurants.length > 4 && (
                  <div className="d-flex justify-content-center mt-4">
                    <Button
                      className="dish-section-btn-all px-4 py-2"
                      onClick={() => navigate("/restaurants")}
                    >
                      Xem tất cả {processedRestaurants.length} quán ăn <ArrowRightIcon size={14} className="ms-1" />
                    </Button>
                  </div>
                )}
              </>
            )}
          </Container>
        </section>

        
        {DISHES_SECTIONS.map((dishSection) => (
          <DishSection
            key={dishSection.id}
            title={dishSection.title}
            subTitle={dishSection.subTitle}
            sectionId={dishSection.id}
            icon={dishSection.icon}
            dishes={dishSection.dishes}
            isLoading={dishSection.isLoading}
            hasError={dishSection.hasError}
            emptyTitle={dishSection.emptyTitle}
            emptyMessage={dishSection.emptyMessage}
            loadingMessage={dishSection.loadingMessage}
            onRetry={dishSection.onRetry}
            viewAllPath={dishSection.viewAllPath}
          />
        ))}
      </main>

      <Footer />
    </div>
  );
}
