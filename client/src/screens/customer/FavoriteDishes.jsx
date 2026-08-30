import { Container, Row, Col, Spinner, Button, Badge } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { HeartIcon, ArrowLeftIcon, SparkleIcon } from "@phosphor-icons/react";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import DishCard from "../../components/dish/DishCard";
import { useFavorite } from "../../contexts/FavoriteContext";
import { useMyUser } from "../../contexts/MyUserContext";
import "./style/FavoriteDishes.css";

function FavoriteDishes() {
  const navigate = useNavigate();
  const { user } = useMyUser();
  const { favorites, isLoading } = useFavorite();

  if (!user) {
    navigate("/login");
    return null;
  }

  return (
    <div className="favorite-page-wrapper">
      <Header />
      <main className="favorite-page-content py-4 py-md-5">
        <Container>
          {/* Header thanh điều hướng */}
          <div className="d-flex align-items-center justify-content-between mb-4">
            <div className="d-flex align-items-center gap-3">
              <button
                type="button"
                className="btn-back-home"
                onClick={() => navigate(-1)}
                title="Quay lại"
                aria-label="Quay lại"
              >
                <ArrowLeftIcon size={18} weight="bold" />
              </button>
              <div>
                <div className="d-flex align-items-center gap-2 mb-1">
                  <h2 className="favorite-page-title mb-0">Món ăn yêu thích</h2>
                  <HeartIcon size={24} weight="fill" color="#ef4444" />
                  <Badge bg="danger" className="rounded-pill ms-2 px-2.5 py-1">
                    {favorites.length} món
                  </Badge>
                </div>
                <p className="favorite-page-subtitle mb-0">
                  Danh sách những món ăn bạn đã lưu lại để đặt món nhanh chóng
                </p>
              </div>
            </div>
          </div>

          {/* Nội dung danh sách món */}
          {isLoading ? (
            <div className="text-center py-5">
              <Spinner animation="border" variant="success" />
              <p className="mt-3 text-muted">Đang tải danh sách món yêu thích...</p>
            </div>
          ) : favorites.length === 0 ? (
            /* Giao diện khi chưa có món yêu thích */
            <div className="favorite-empty-card text-center">
              <div className="favorite-empty-icon">
                <HeartIcon size={48} weight="duotone" color="#ef4444" />
              </div>
              <h4 className="fw-bold text-dark mb-2">Chưa có món ăn yêu thích nào</h4>
              <p className="text-muted mb-4">
                Hãy nhấn vào biểu tượng trái tim ở các món ăn bạn thích để dễ dàng tìm và đặt lại sau này!
              </p>
              <Button
                variant="success"
                className="px-4 py-2 rounded-pill fw-semibold shadow-sm d-inline-flex align-items-center gap-2"
                onClick={() => navigate("/")}
              >
                <SparkleIcon size={18} weight="bold" />
                Khám phá món ngon ngay
              </Button>
            </div>
          ) : (
            /* Grid hiển thị các món ăn */
            <Row lg={4} md={3} sm={2} xs={1} className="g-3 g-md-4">
              {favorites.map((item) => {
                const dish = item?.dish || item;
                return (
                  <Col key={item?.id || dish?.id} className="d-flex">
                    <DishCard dish={dish} isClickable={true} />
                  </Col>
                );
              })}
            </Row>
          )}
        </Container>
      </main>
      <Footer />
    </div>
  );
}

export default FavoriteDishes;