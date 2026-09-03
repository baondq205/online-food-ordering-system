import { useEffect, useState } from "react";
import { Container, Image } from "react-bootstrap";
import { useParams } from "react-router-dom";
import { authApis, DISH_ENDPOINTS } from "../../configs/Apis";
import "./DishDetail.css";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import ReviewCard from "../../components/dish/ReviewCard";
import FavoriteButton from "../../components/dish/FavoriteButton";

function DishDetail() {
  const { id } = useParams();
  const [dish, setDish] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    const loadDish = async () => {
      if (!id) return;
      setIsLoading(true);
      try {
        const response = await authApis.get(DISH_ENDPOINTS.DISH(id));
        setDish(response?.data);
      } catch (err) {
        console.error(err?.response?.data?.error);
      } finally {
        setIsLoading(false);
      }
    };
    loadDish();
  }, [id]);

  useEffect(() => {
    const loadReviews = async () => {
      if (!dish.id) return;
      try {
        const response = await authApis.get(DISH_ENDPOINTS.REVIEWS(dish.id));
        if (response?.data) {
          setReviews(response.data);
        }
      } catch (err) {
        console.error("Tải danh sách đánh giá thất bại!", err);
      }
    };
    loadReviews();
  }, [dish]);

  const formatPrice = (price) => {
    if (!price && price !== 0) return "";
    if (typeof price === "number") {
      return price.toLocaleString("vi-VN") + " ₫";
    }
    const num = Number(price);
    if (!isNaN(num)) {
      return num.toLocaleString("vi-VN") + " ₫";
    }
    return price;
  };

  return (
    <div className="dish-detail-page-wrapper">
      <Header />
      <Container className="dish-detail-container">
        <div className="dish-hero-card d-flex py-5">
          <div className="img dish-image-wrapper">
            <Image
              src={dish.imageUrl}
              alt={dish.name}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </div>
          <div className="mx-4 dish-info-wrapper">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <h5 className="dish-name mb-0">{dish.name}</h5>
              <FavoriteButton dish={dish} size={19} />
            </div>
            <p className="dish-description">{dish?.description || "mô tả món ăn"}</p>
            <p className="dish-price">{formatPrice(dish.price)}</p>
          </div>
        </div>

        <div className="dish-reviews-section">
          <div className="dish-reviews-header">
            <h4 className="dish-reviews-title">Đánh giá từ khách hàng</h4>
            <span className="dish-reviews-badge">{reviews.length} đánh giá</span>
          </div>

          {reviews.length === 0 ? (
            <div className="dish-empty-reviews">
              <p>Món chưa có đánh giá nào!</p>
            </div>
          ) : (
            <div className="dish-reviews-grid">
              {reviews.map((review, index) => (
                <div key={review.id || index} className="dish-review-item">
                  <ReviewCard review={review} />
                </div>
              ))}
            </div>
          )}
        </div>
      </Container>
      <Footer />
    </div>
  );
}
export default DishDetail;
