import { useState, useMemo } from "react";
import {
  ArrowRight,
  BowlFood,
  Coffee,
  ForkKnife,
  Hamburger,
  Pizza,
  ShieldCheck,
  ClockCountdown,
  MagnifyingGlass,
  Fire,
  Star,
  Storefront,
  Tag,
  Plus,
  Motorcycle,
  Sparkle,
} from "@phosphor-icons/react";
import { Button, Col, Container, Form, Image, Row, Badge } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import Footer from "../../components/Footer";
import Header from "../../components/Header";
import heroImage from "../../assets/home-food-hero.jpg";
import "./Home.css";

// 1. Danh mục ẩm thực chính
const QUICK_CATEGORIES = [
  { id: "all", name: "Tất cả", icon: ForkKnife },
  { id: "com", name: "Cơm & Món Việt", icon: BowlFood },
  { id: "bun-pho", name: "Bún & Phở", icon: BowlFood },
  { id: "fastfood", name: "Gà Rán & Burger", icon: Hamburger },
  { id: "pizza", name: "Pizza & Ý", icon: Pizza },
  { id: "drinks", name: "Trà Sữa & Cà Phê", icon: Coffee },
];

// 2. Món ăn Flash Deal / Giảm giá sốc
const DEAL_DISHES = [
  {
    id: 1,
    name: "Cơm Gà Xối Mỡ Giòn Rụm",
    restaurant: "Cơm Gà Hải Nam 68",
    originalPrice: 65000,
    price: 49000,
    discount: "-25%",
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80",
    sold: 142,
    rating: 4.9,
  },
  {
    id: 2,
    name: "Phở Bò Tái Lăn Hà Nội",
    restaurant: "Phở Gia Truyền Bát Đàn",
    originalPrice: 70000,
    price: 52000,
    discount: "-26%",
    image: "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=600&q=80",
    sold: 98,
    rating: 4.8,
  },
  {
    id: 3,
    name: "Burger Bò Phô Mai Nướng",
    restaurant: "Burger House Sài Gòn",
    originalPrice: 69000,
    price: 48000,
    discount: "-30%",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80",
    sold: 215,
    rating: 4.9,
  },
  {
    id: 4,
    name: "Trà Đào Cam Sả Hạt Chia",
    restaurant: "The Coffee & Tea Garden",
    originalPrice: 45000,
    price: 32000,
    discount: "-29%",
    image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80",
    sold: 310,
    rating: 4.8,
  },
];

// 3. Món ăn Bán Chạy / Popular Dishes
const BEST_SELLER_DISHES = [
  {
    id: 11,
    name: "Cơm Tấm Sườn Bì Chả Đặc Biệt",
    category: "Cơm & Món Việt",
    restaurant: "Bếp Cơm Tấm Sài Gòn",
    price: 55000,
    rating: 4.9,
    deliveryTime: "20-25 phút",
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80",
    badge: "Bán chạy #1",
  },
  {
    id: 12,
    name: "Bún Chả Hà Nội Nướng Than Hoa",
    category: "Bún & Phở",
    restaurant: "Bún Chả Hương Quê",
    price: 50000,
    rating: 4.8,
    deliveryTime: "25-30 phút",
    image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=600&q=80",
    badge: "Đậm vị Bắc",
  },
  {
    id: 13,
    name: "Gà Rán Giòn Cay Sốt Mật Ong (2 miếng)",
    category: "Gà Rán & Burger",
    restaurant: "Texas Chicken Kitchen",
    price: 62000,
    rating: 4.9,
    deliveryTime: "15-20 phút",
    image: "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=600&q=80",
    badge: "Giòn rụm",
  },
  {
    id: 14,
    name: "Trà Sữa Trân Châu Đường Đen",
    category: "Trà Sữa & Cà Phê",
    restaurant: "KOI Thé Milk Tea",
    price: 42000,
    rating: 4.9,
    deliveryTime: "15-20 phút",
    image: "https://images.unsplash.com/photo-1558857563-b37cfb4421b9?auto=format&fit=crop&w=600&q=80",
    badge: "Must-try",
  },
];

// 4. Quán ăn nổi bật gần bạn
const FEATURED_RESTAURANTS = [
  {
    id: 201,
    name: "Bếp Cơm Tấm Sài Gòn 68",
    category: "Cơm tấm, Món Việt",
    rating: 4.9,
    reviews: 580,
    distance: "1.2 km",
    prepTime: "15-20 phút",
    promo: "Freeship 15K",
    image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 202,
    name: "Phở Bò Gia Truyền Bát Đàn",
    category: "Phở bò, Bún bò",
    rating: 4.8,
    reviews: 420,
    distance: "2.0 km",
    prepTime: "20-25 phút",
    promo: "Giảm 20K đơn 100K",
    image: "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 203,
    name: "Pizza Napoli & Pasta Italiano",
    category: "Pizza, Mì Ý, Salad",
    rating: 4.9,
    reviews: 670,
    distance: "2.8 km",
    prepTime: "25-30 phút",
    promo: "Mua 1 Tặng 1",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80",
  },
];

// 5. Toàn bộ thực đơn theo Category Tabs
const ALL_MENU_DISHES = [
  {
    id: 301,
    name: "Cơm Sườn Nướng Mật Ong",
    category: "com",
    categoryLabel: "Cơm & Món Việt",
    restaurant: "Cơm Tấm Sài Gòn",
    price: 52000,
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 302,
    name: "Cơm Bò Xào Lúc Lắc",
    category: "com",
    categoryLabel: "Cơm & Món Việt",
    restaurant: "Bếp Nhà Mộc",
    price: 65000,
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 303,
    name: "Phở Bò Tái Nạm Đặc Biệt",
    category: "bun-pho",
    categoryLabel: "Bún & Phở",
    restaurant: "Phở Bốn Mùa",
    price: 58000,
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 304,
    name: "Bún Bò Huế Chả Cua",
    category: "bun-pho",
    categoryLabel: "Bún & Phở",
    restaurant: "Bún Bò O Cúc",
    price: 55000,
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 305,
    name: "Gà Giòn Sốt Phô Mai Tuyết",
    category: "fastfood",
    categoryLabel: "Gà Rán & Burger",
    restaurant: "Seoul Fried Chicken",
    price: 59000,
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 306,
    name: "Pizza Hải Sản Sốt Pesto",
    category: "pizza",
    categoryLabel: "Pizza & Ý",
    restaurant: "Pizza Napoli",
    price: 119000,
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 307,
    name: "Trà Xoài Macchiato Kem Cheese",
    category: "drinks",
    categoryLabel: "Trà Sữa & Cà Phê",
    restaurant: "KOI Thé",
    price: 45000,
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1558857563-b37cfb4421b9?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 308,
    name: "Cà Phê Muối Kem Béo Huế",
    category: "drinks",
    categoryLabel: "Trà Sữa & Cà Phê",
    restaurant: "Góc Cafe Phố",
    price: 29000,
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80",
  },
];

function formatVND(amount) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(amount);
}

function Home() {
  const navigate = useNavigate();
  const [selectedTab, setSelectedTab] = useState("all");
  const [searchKeyword, setSearchKeyword] = useState("");

  const filteredMenuDishes = useMemo(() => {
    return ALL_MENU_DISHES.filter((dish) => {
      const matchCategory = selectedTab === "all" || dish.category === selectedTab;
      const matchSearch =
        !searchKeyword.trim() ||
        dish.name.toLowerCase().includes(searchKeyword.toLowerCase()) ||
        dish.restaurant.toLowerCase().includes(searchKeyword.toLowerCase());
      return matchCategory && matchSearch;
    });
  }, [selectedTab, searchKeyword]);

  return (
    <div className="home-page">
      <Header />

      <main>
        {/* --- HERO SECTION --- */}
        <section className="home-hero">
          <Container className="home-container">
            <Row className="align-items-center gy-5">
              <Col lg={6}>
                <div className="hero-copy">
                  <div className="hero-eyebrow">
                    <Sparkle size={16} weight="fill" className="me-1 text-warning" />
                    Giao nhanh trong thành phố • 25 - 30 phút
                  </div>
                  <h1>Món ngon bạn thích, giao đến khi còn nóng.</h1>
                  <p className="hero-description">
                    Khám phá hàng nghìn món ngon từ các gian bếp uy tín, giao hàng siêu tốc và đảm bảo hương vị tươi mới.
                  </p>

                  {/* Thanh tìm kiếm chính */}
                  <Form
                    className="address-search"
                    onSubmit={(e) => {
                      e.preventDefault();
                      const element = document.getElementById("explore-menu");
                      element?.scrollIntoView({ behavior: "smooth" });
                    }}
                  >
                    <MagnifyingGlass size={20} weight="bold" aria-hidden="true" />
                    <Form.Control
                      aria-label="Tìm tên món ăn hoặc quán ăn"
                      placeholder="Tìm món ăn, quán ăn, trà sữa..."
                      value={searchKeyword}
                      onChange={(e) => setSearchKeyword(e.target.value)}
                    />
                    <Button type="submit" variant="search" className="btn-search">
                      Tìm món
                    </Button>
                  </Form>

                  {/* Cam kết dịch vụ */}
                  <div className="hero-meta" aria-label="Cam kết dịch vụ">
                    <span>
                      <ClockCountdown weight="bold" size={18} /> Giao nhanh 30 phút
                    </span>
                    <span>
                      <ShieldCheck weight="bold" size={18} /> Quán ăn chọn lọc
                    </span>
                    <span>
                      <Motorcycle weight="bold" size={18} /> Freeship đơn đầu
                    </span>
                  </div>
                </div>
              </Col>

              <Col lg={6}>
                <div className="hero-visual">
                  <Image
                    src={heroImage}
                    alt="Bàn ăn Việt ngon miệng"
                    className="hero-image"
                    fluid
                  />
                  <div className="hero-delivery-note">
                    <span className="badge-pulse" />
                    <div>
                      <strong>Đang có 1.200+ quán mở cửa</strong>
                      <small>Sẵn sàng phục vụ bạn ngay lúc này</small>
                    </div>
                  </div>
                </div>
              </Col>
            </Row>
          </Container>
        </section>

        {/* --- HEADER SECTION 1: QUICK CATEGORY CAROUSEL / PILLS --- */}
        <section className="category-section" id="categories">
          <Container className="home-container">
            <div className="section-heading-clean mb-4">
              <div className="d-flex align-items-center gap-2">
                <span className="section-icon-badge">
                  <ForkKnife size={20} weight="bold" />
                </span>
                <div>
                  <h2>Hôm nay bạn muốn ăn gì?</h2>
                  <p>Khám phá nhanh danh mục ẩm thực phong phú</p>
                </div>
              </div>
            </div>

            <div className="quick-category-grid">
              {QUICK_CATEGORIES.map(({ id, name, icon: Icon }) => (
                <button
                  key={id}
                  className={`quick-category-card ${selectedTab === id ? "active" : ""}`}
                  type="button"
                  onClick={() => {
                    setSelectedTab(id);
                    const el = document.getElementById("explore-menu");
                    el?.scrollIntoView({ behavior: "smooth" });
                  }}
                >
                  <div className="quick-category-icon">
                    <Icon size={24} weight="regular" />
                  </div>
                  <span className="quick-category-name">{name}</span>
                </button>
              ))}
            </div>
          </Container>
        </section>

        
        <section className="food-section deals-section" id="deals">
          <Container className="home-container">
            <div className="section-heading-clean d-flex justify-content-between align-items-end mb-4">
              <div>
                <div className="d-flex align-items-center gap-2">
                  <span className="section-icon-badge hot">
                    <Fire size={20} weight="fill" />
                  </span>
                  <div>
                    <h2>Deal Hot Hôm Nay</h2>
                    <p>Giảm giá đặc biệt từ các quán ăn được yêu thích</p>
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="section-action-link"
                onClick={() => {
                  setSelectedTab("all");
                  document.getElementById("explore-menu")?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                Xem tất cả deal <ArrowRight size={16} />
              </button>
            </div>

            <Row className="g-3 g-md-4">
              {DEAL_DISHES.map((dish) => (
                <Col key={dish.id} sm={6} lg={3}>
                  <div className="food-card deal-card">
                    <div className="food-card-media">
                      <img src={dish.image} alt={dish.name} loading="lazy" />
                      <span className="discount-tag">{dish.discount}</span>
                    </div>
                    <div className="food-card-body">
                      <div className="food-card-meta">
                        <span className="restaurant-name text-truncate">{dish.restaurant}</span>
                        <span className="rating-badge">
                          <Star size={13} weight="fill" /> {dish.rating}
                        </span>
                      </div>
                      <h4 className="food-title text-truncate" title={dish.name}>
                        {dish.name}
                      </h4>
                      <div className="food-card-bottom">
                        <div className="food-prices">
                          <span className="current-price">{formatVND(dish.price)}</span>
                          <span className="original-price">{formatVND(dish.originalPrice)}</span>
                        </div>
                        <button
                          type="button"
                          className="food-add-btn"
                          title="Đặt món ngay"
                          onClick={() => navigate("/login")}
                        >
                          <Plus size={16} weight="bold" />
                        </button>
                      </div>
                    </div>
                  </div>
                </Col>
              ))}
            </Row>
          </Container>
        </section>

        
        <section className="food-section best-seller-section" id="popular-dishes">
          <Container className="home-container">
            <div className="section-heading-clean d-flex justify-content-between align-items-end mb-4">
              <div>
                <div className="d-flex align-items-center gap-2">
                  <span className="section-icon-badge star">
                    <Star size={20} weight="fill" />
                  </span>
                  <div>
                    <h2>Món Ngon Bán Chạy Nhất</h2>
                    <p>Được khách hàng đặt nhiều nhất trong tuần qua</p>
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="section-action-link"
                onClick={() => {
                  setSelectedTab("all");
                  document.getElementById("explore-menu")?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                Xem thêm <ArrowRight size={16} />
              </button>
            </div>

            <Row className="g-3 g-md-4">
              {BEST_SELLER_DISHES.map((dish) => (
                <Col key={dish.id} sm={6} lg={3}>
                  <div className="food-card">
                    <div className="food-card-media">
                      <img src={dish.image} alt={dish.name} loading="lazy" />
                      <span className="feature-badge">{dish.badge}</span>
                    </div>
                    <div className="food-card-body">
                      <div className="food-card-meta">
                        <span className="category-tag">{dish.category}</span>
                        <span className="delivery-time-tag">
                          <ClockCountdown size={13} weight="bold" /> {dish.deliveryTime}
                        </span>
                      </div>
                      <h4 className="food-title text-truncate" title={dish.name}>
                        {dish.name}
                      </h4>
                      <small className="restaurant-sub text-truncate">{dish.restaurant}</small>
                      <div className="food-card-bottom">
                        <span className="current-price">{formatVND(dish.price)}</span>
                        <button
                          type="button"
                          className="food-add-btn"
                          title="Đặt món"
                          onClick={() => navigate("/login")}
                        >
                          <Plus size={16} weight="bold" />
                        </button>
                      </div>
                    </div>
                  </div>
                </Col>
              ))}
            </Row>
          </Container>
        </section>

        {/* --- HEADER SECTION 4: QUÁN ĂN NỔI BẬT GẦN BẠN --- */}
        <section className="food-section restaurants-section" id="nearest-restaurants">
          <Container className="home-container">
            <div className="section-heading-clean mb-4">
              <div className="d-flex align-items-center gap-2">
                <span className="section-icon-badge store">
                  <Storefront size={20} weight="bold" />
                </span>
                <div>
                  <h2>Quán Ăn Nổi Bật Gần Bạn</h2>
                  <p>Gian bếp chất lượng cao, chuẩn vị và chuẩn bị món siêu tốc</p>
                </div>
              </div>
            </div>

            <Row className="g-3 g-md-4">
              {FEATURED_RESTAURANTS.map((res) => (
                <Col key={res.id} md={4}>
                  <div className="restaurant-card">
                    <div className="restaurant-card-media">
                      <img src={res.image} alt={res.name} loading="lazy" />
                      <span className="restaurant-promo-tag">{res.promo}</span>
                    </div>
                    <div className="restaurant-card-body">
                      <div className="d-flex justify-content-between align-items-start mb-1">
                        <h4 className="restaurant-title text-truncate" title={res.name}>
                          {res.name}
                        </h4>
                        <span className="rating-badge">
                          <Star size={13} weight="fill" /> {res.rating}
                        </span>
                      </div>
                      <p className="restaurant-cuisine text-truncate">{res.category}</p>
                      <div className="restaurant-footer">
                        <span>📍 {res.distance}</span>
                        <span>•</span>
                        <span>⏱ {res.prepTime}</span>
                        <span>•</span>
                        <small className="text-muted">{res.reviews}+ đánh giá</small>
                      </div>
                    </div>
                  </div>
                </Col>
              ))}
            </Row>
          </Container>
        </section>

        {/* --- HEADER SECTION 5: KHÁM PHÁ THỰC ĐƠN ĐA DẠNG (TAB FILTER) --- */}
        <section className="food-section menu-explore-section" id="explore-menu">
          <Container className="home-container">
            <div className="section-heading-clean text-center mb-4">
              <span className="section-eyebrow">Thực Đơn Đa Dạng</span>
              <h2>Khám Phá Món Ngon Đúng Sở Thích</h2>
              <p>Hàng trăm món ăn hấp dẫn đang chờ bạn thưởng thức</p>
            </div>

            {/* Tabs Filter */}
            <div className="menu-tabs-wrapper mb-4">
              {QUICK_CATEGORIES.map(({ id, name }) => (
                <button
                  key={id}
                  type="button"
                  className={`menu-tab-btn ${selectedTab === id ? "active" : ""}`}
                  onClick={() => setSelectedTab(id)}
                >
                  {name}
                </button>
              ))}
            </div>

            {/* Filtered Dishes Grid */}
            <Row className="g-3 g-md-4">
              {filteredMenuDishes.map((dish) => (
                <Col key={dish.id} sm={6} lg={3}>
                  <div className="food-card">
                    <div className="food-card-media">
                      <img src={dish.image} alt={dish.name} loading="lazy" />
                      <span className="category-tag-over">{dish.categoryLabel}</span>
                    </div>
                    <div className="food-card-body">
                      <div className="food-card-meta">
                        <span className="restaurant-name text-truncate">{dish.restaurant}</span>
                        <span className="rating-badge">
                          <Star size={13} weight="fill" /> {dish.rating}
                        </span>
                      </div>
                      <h4 className="food-title text-truncate" title={dish.name}>
                        {dish.name}
                      </h4>
                      <div className="food-card-bottom">
                        <span className="current-price">{formatVND(dish.price)}</span>
                        <button
                          type="button"
                          className="food-add-btn"
                          title="Chọn món"
                          onClick={() => navigate("/login")}
                        >
                          <Plus size={16} weight="bold" />
                        </button>
                      </div>
                    </div>
                  </div>
                </Col>
              ))}
            </Row>
          </Container>
        </section>

        <section className="steps-section" id="how-it-works">
          <Container className="home-container">
            <Row className="align-items-center gy-5">
              <Col lg={5}>
                <div className="section-heading-clean vertical-heading">
                  <span className="section-eyebrow">Đơn Giản & Tiện Lợi</span>
                  <h2>Từ lựa chọn đến bàn ăn, thật dễ dàng.</h2>
                  <p>BUFU FOOD đảm bảo trải nghiệm đặt món tiện lợi, nhanh chóng và tin cậy.</p>
                </div>
                <Button
                  className="start-order-button mt-4"
                  variant="start"
                  onClick={() => {
                    const el = document.getElementById("explore-menu");
                    el?.scrollIntoView({ behavior: "smooth" });
                  }}
                >
                  Bắt đầu đặt món ngay <ArrowRight size={18} />
                </Button>
              </Col>
              <Col lg={7}>
                <ol className="steps-list">
                  <li>
                    <span>01</span>
                    <div>
                      <h3>Chọn món yêu thích</h3>
                      <p>Khám phá menu đa dạng từ hàng nghìn nhà hàng đối tác.</p>
                    </div>
                  </li>
                  <li>
                    <span>02</span>
                    <div>
                      <h3>Xác nhận & Đặt hàng</h3>
                      <p>Kiểm tra giỏ hàng, áp mã giảm giá và chọn phương thức thanh toán linh hoạt.</p>
                    </div>
                  </li>
                  <li>
                    <span>03</span>
                    <div>
                      <h3>Nhận món nóng hổi</h3>
                      <p>Theo dõi tài xế theo thời gian thực và thưởng thức bữa ăn ngon miệng.</p>
                    </div>
                  </li>
                </ol>
              </Col>
            </Row>
          </Container>
        </section>

        
        <section className="home-cta">
          <Container className="home-container">
            <div className="cta-panel">
              <div>
                <span className="cta-eyebrow">Ưu đãi dành cho bạn</span>
                <h2>Giảm ngay 30.000đ cho đơn hàng đầu tiên</h2>
                <p className="cta-desc">Đăng nhập hoặc đăng ký tài khoản để nhận trọn bộ voucher chào mừng.</p>
              </div>
              <Button variant="light" className="cta-btn" onClick={() => navigate("/login")}>
                Đăng nhập ngay
              </Button>
            </div>
          </Container>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default Home;
