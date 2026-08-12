import { ArrowRight } from "@phosphor-icons/react/ArrowRight";
import { BowlFood } from "@phosphor-icons/react/BowlFood";
import { Clock } from "@phosphor-icons/react/Clock";
import { Coffee } from "@phosphor-icons/react/Coffee";
import { ForkKnife } from "@phosphor-icons/react/ForkKnife";
import { Hamburger } from "@phosphor-icons/react/Hamburger";
import { MapPin } from "@phosphor-icons/react/MapPin";
import { Motorcycle } from "@phosphor-icons/react/Motorcycle";
import { Pizza } from "@phosphor-icons/react/Pizza";
import {
  ShieldCheck,
  ShieldCheckIcon,
} from "@phosphor-icons/react/ShieldCheck";
import { Button, Col, Container, Form, Image, Row } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import Footer from "../../components/Footer";
import Header from "../../components/Header";
import heroImage from "../../assets/home-food-hero.jpg";
import "./Home.css";
import {
  ClockCountdownIcon,
  MagnifyingGlassIcon,
  MapPinAreaIcon,
} from "@phosphor-icons/react";

const categories = [
  { name: "Món Việt", icon: BowlFood },
  { name: "Đồ ăn nhanh", icon: Hamburger },
  { name: "Pizza", icon: Pizza },
  { name: "Cơm trưa", icon: ForkKnife },
  { name: "Đồ uống", icon: Coffee },
];

const popularDishes = [
  {
    name: "Cơm gà nướng thảo mộc",
    restaurant: "Bếp Nhà BUFU",
    price: "59.000đ",
    className: "popular-main",
    imagePosition: "74% 72%",
  },
  {
    name: "Phở bò tái truyền thống",
    restaurant: "Phở Bốn Mùa",
    price: "49.000đ",
    className: "popular-side",
    imagePosition: "88% 18%",
  },
  {
    name: "Chả giò giòn nóng",
    restaurant: "Góc Bếp Việt",
    price: "39.000đ",
    className: "popular-side",
    imagePosition: "57% 30%",
  },
];

function Home() {
  const navigate = useNavigate();

  return (
    <div className="home-page">
      <Header />

      <main>
        <section className="category-section pt-5" id="categories">
          <Container className="home-container">
            <div className="category-heading-row">
              <div className="heading-text">
                <h2>Hôm nay bạn muốn ăn gì?</h2>
                <p>Khám phá nhanh theo khẩu vị của bạn.</p>
              </div>

              <div className="heading-search-wrap">
                <Form
                  className="address-search"
                  onSubmit={(event) => event.preventDefault()}
                >
                  <MagnifyingGlassIcon
                    size={20}
                    weight="bold"
                    aria-hidden="true"
                  />
                  <Form.Control
                    aria-label="Tìm tên món ăn hoặc quán ăn"
                    placeholder="Nhập tên món ăn, quán ăn..."
                  />
                  <Button type="submit" variant="search">
                    Tìm món
                  </Button>
                </Form>
              </div>
            </div>
            <div className="category-grid">
              {categories.map(({ name, icon: Icon }) => (
                <button className="category-item" key={name} type="button">
                  <span>
                    <Icon size={26} weight="regular" aria-hidden="true" />
                  </span>
                  {name}
                </button>
              ))}
            </div>
          </Container>
        </section>
        <section className="category-section pt-5" id="deals">
          <Container className="home-container">
            <div className="section-heading vertical-heading">
              <h2>Deal hot</h2>
              <p>Khám phá các món đang giảm giá.</p>
            </div>
            <div className="category-grid">
              {categories.map(({ name, icon: Icon }) => (
                <button className="category-item" key={name} type="button">
                  <span>
                    <Icon size={26} weight="regular" aria-hidden="true" />
                  </span>
                  {name}
                </button>
              ))}
            </div>
          </Container>
        </section>
        <section className="category-section pt-5" id="nearest-restaurants">
          <Container className="home-container">
            <div className="section-heading vertical-heading">
              <h2>Các quán gần bạn</h2>
              <p>Khám phá các quán gần bạn.</p>
            </div>
            <div className="category-grid">
              {categories.map(({ name, icon: Icon }) => (
                <button className="category-item" key={name} type="button">
                  <span>
                    <Icon size={26} weight="regular" aria-hidden="true" />
                  </span>
                  {name}
                </button>
              ))}
            </div>
          </Container>
        </section>
        <section className="category-section pt-5" id="popular-dishes">
          <Container className="home-container">
            <div className="section-heading vertical-heading">
              <h2>Các món được ưa chuộng</h2>
              <p>Khám phá các món được ưa chuộng.</p>
            </div>
            <div className="category-grid">
              {categories.map(({ name, icon: Icon }) => (
                <button className="category-item" key={name} type="button">
                  <span>
                    <Icon size={26} weight="regular" aria-hidden="true" />
                  </span>
                  {name}
                </button>
              ))}
            </div>
          </Container>
        </section>

        <section className="home-hero">
          <Container className="home-container">
            <Row className="align-items-center gy-5">
              <Col lg={5}>
                <div className="hero-copy">
                  <p className="hero-eyebrow">Giao nhanh trong thành phố</p>
                  <h1>Món ngon bạn thích, giao đến khi còn nóng.</h1>
                  <p className="hero-description">
                    Chọn món từ những gian bếp được yêu thích và theo dõi đơn
                    hàng ngay trên BUFU FOOD.
                  </p>
                  <Form
                    className="address-search"
                    onSubmit={(event) => event.preventDefault()}
                  >
                    <MagnifyingGlassIcon
                      size={20}
                      weight="bold"
                      aria-hidden="true"
                    />
                    <Form.Control
                      aria-label="Tìm tên món ăn hoặc quán ăn"
                      placeholder="Nhập tên món ăn, quán ăn..."
                    />
                    <Button type="submit" variant="search">
                      Tìm món
                    </Button>
                  </Form>
                  <div className="hero-meta" aria-label="Cam kết dịch vụ">
                    <span>
                      <ClockCountdownIcon weight="bold" size={18} /> Giao nhanh
                      30 phút
                    </span>
                    <span>
                      <ShieldCheckIcon weight="bold" size={18} /> Đối tác chọn
                      lọc
                    </span>
                  </div>
                </div>
              </Col>

              <Col lg={7}>
                <div className="hero-visual">
                  <Image
                    src={heroImage}
                    alt="Bàn ăn Việt với cơm gà, phở và chả giò"
                    className="hero-image"
                    fluid
                  />
                </div>
              </Col>
            </Row>
          </Container>
        </section>

        <section className="popular-section" id="popular">
          <Container className="home-container">
            <div className="section-heading popular-heading">
              <div>
                <h2>Món ngon được gọi nhiều</h2>
                <p>Những lựa chọn được yêu thích trong tuần này.</p>
              </div>
              <button className="text-action" type="button">
                Xem tất cả <ArrowRight size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="popular-grid">
              {popularDishes.map((dish) => (
                <article
                  className={`dish-card ${dish.className}`}
                  key={dish.name}
                >
                  <Image
                    src={heroImage}
                    alt={dish.name}
                    style={{ objectPosition: dish.imagePosition }}
                  />
                  <div className="dish-card-content">
                    <div>
                      <p>{dish.restaurant}</p>
                      <h3>{dish.name}</h3>
                    </div>
                    <strong>{dish.price}</strong>
                  </div>
                </article>
              ))}
            </div>
          </Container>
        </section>

        <section className="steps-section" id="how-it-works">
          <Container className="home-container">
            <Row className="align-items-end gy-5">
              <Col lg={5}>
                <div className="section-heading vertical-heading steps-heading">
                  <h2>Từ lựa chọn đến bàn ăn, thật đơn giản.</h2>
                  <p>BUFU FOOD giữ mọi bước đặt món rõ ràng và nhanh chóng.</p>
                </div>
                <Button
                  className="start-order-button"
                  variant="start"
                  onClick={() => navigate("/login")}
                >
                  Bắt đầu đặt món <ArrowRight size={18} />
                </Button>
              </Col>
              <Col lg={7}>
                <ol className="steps-list">
                  <li>
                    <span>01</span>
                    <div>
                      <h3>Chọn món bạn thích</h3>
                      <p>Tìm theo món ăn, nhà hàng hoặc khoảng cách.</p>
                    </div>
                  </li>
                  <li>
                    <span>02</span>
                    <div>
                      <h3>Xác nhận đơn hàng</h3>
                      <p>Kiểm tra món, địa chỉ và phương thức thanh toán.</p>
                    </div>
                  </li>
                  <li>
                    <span>03</span>
                    <div>
                      <h3>Nhận món còn nóng</h3>
                      <p>
                        Theo dõi tài xế và thời gian giao theo thời gian thực.
                      </p>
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
                <p>Ưu đãi dành cho thành viên mới</p>
                <h2>Bữa ăn đầu tiên ngon hơn với BUFU.</h2>
              </div>
              <Button variant="light" onClick={() => navigate("/login")}>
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
