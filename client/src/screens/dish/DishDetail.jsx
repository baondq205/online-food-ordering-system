import { useEffect, useMemo, useState } from "react";
import { Container, Image } from "react-bootstrap";
import { useParams, useNavigate, useLocation, Link } from "react-router-dom";
import {
  PlusIcon,
  MinusIcon,
  StorefrontIcon,
} from "@phosphor-icons/react";
import { authApis, DISH_ENDPOINTS } from "../../configs/Apis";
import "./style/DishDetail.css";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import ReviewCard from "../../components/dish/ReviewCard";
import FavoriteButton from "../../components/dish/FavoriteButton";
import OptionModal from "../../components/restaurant/OptionModal";
import { useCart } from "../../contexts/CartContext";
import { useMyUser } from "../../contexts/MyUserContext";
import { useConfirm } from "../../contexts/ConfirmContext";

function DishDetail() {
  const { restaurantId, id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useMyUser();
  const showConfirm = useConfirm();
  const { carts, addToCart } = useCart();

  const [dish, setDish] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [isUpdatingCart, setIsUpdatingCart] = useState(false);

  const promptLogin = async () => {
    setShowModal(false);

    const shouldLogin = await showConfirm({
      title: "Bạn chưa đăng nhập",
      message: "Vui lòng đăng nhập để thêm món vào giỏ hàng.",
      confirmText: "Đăng nhập",
      cancelText: "Để sau",
      variant: "primary",
    });

    if (shouldLogin) {
      navigate("/login", { state: { from: location.pathname } });
    }
  };

  const effectiveRestaurantId = restaurantId || dish?.category?.restaurantId;

  const currentCart = useMemo(
    () =>
      carts.find(
        (c) => String(c.restaurantId) === String(effectiveRestaurantId),
      ),
    [carts, effectiveRestaurantId],
  );
  const cartItem = currentCart?.cartItems?.find(
    (item) => item.dish?.id === dish?.id,
  );
  const cartQuantity = cartItem ? cartItem.quantity : 0;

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

  const handleDecrease = async () => {
    if (!effectiveRestaurantId || !dish?.id || isUpdatingCart) return;
    if (cartQuantity > 0) {
      setIsUpdatingCart(true);
      try {
        await addToCart(effectiveRestaurantId, dish.id, cartQuantity - 1);
      } finally {
        setIsUpdatingCart(false);
      }
    }
  };

  const handleIncrease = async () => {
    if (!effectiveRestaurantId || !dish?.id || isUpdatingCart) return;
    if (!user) {
      await promptLogin();
      return;
    }
    if (cartQuantity === 0) {
      setShowModal(true);
      return;
    }
    setIsUpdatingCart(true);
    try {
      await addToCart(effectiveRestaurantId, dish.id, cartQuantity + 1);
    } finally {
      setIsUpdatingCart(false);
    }
  };

  const handleOpenOptionModal = async () => {
    if (!user) {
      await promptLogin();
      return;
    }
    setShowModal(true);
  };

  const handleConfirmAddToCart = async (selectedDish, addQuantity) => {
    if (!effectiveRestaurantId || !selectedDish?.id) return;
    if (!user) {
      await promptLogin();
      return;
    }
    setIsUpdatingCart(true);
    try {
      await addToCart(
        effectiveRestaurantId,
        selectedDish.id,
        cartQuantity + addQuantity,
      );
      setShowModal(false);
    } finally {
      setIsUpdatingCart(false);
    }
  };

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
            <div className="d-flex justify-content-between align-items-center w-100 mb-1">
              <h5 className="dish-name mb-0">{dish.name}</h5>
              <FavoriteButton dish={dish} size={19} />
            </div>

            
            <div className="dish-meta-row d-flex align-items-center gap-2 flex-wrap">
              {dish?.category?.restaurantName && (
                <Link
                  to={`/restaurants/${effectiveRestaurantId}`}
                  className="dish-meta-restaurant text-decoration-none"
                  title="Xem quán ăn"
                >
                  <StorefrontIcon size={14} weight="fill" className="me-1" />
                  <span>{dish.category.restaurantName}</span>
                </Link>
              )}
              <span
                className={`dish-meta-rating ${
                  !dish?.rating ? "dish-meta-rating-new" : ""
                }`}
              >
                ★ {dish?.rating ? Number(dish.rating).toFixed(1) : "Mới"}
              </span>
              {dish?.quantitySold !== undefined && (
                <span className="dish-meta-sold">
                  Đã bán {dish.quantitySold}
                </span>
              )}
            </div>

            <p className="dish-description">
              {dish?.description}
            </p>

            
            <div className="dish-action-box w-100 pt-3 mt-auto border-top border-light-subtle">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <div>
                  <span className="text-muted small d-block mb-0.5">
                    Giá món ăn
                  </span>
                  <span className="dish-detail-price">
                    {formatPrice(dish.price)}
                  </span>
                </div>

                
                <div className="dish-qty-control d-flex align-items-center gap-2">
                  {cartQuantity > 0 && (
                    <>
                      <button
                        type="button"
                        className="dish-qty-btn"
                        onClick={handleDecrease}
                        aria-label="Giảm số lượng"
                        disabled={isUpdatingCart}
                      >
                        <MinusIcon size={14} weight="bold" />
                      </button>
                      <span className="dish-qty-value">{cartQuantity}</span>
                    </>
                  )}
                  <button
                    type="button"
                    className="dish-qty-btn"
                    onClick={handleIncrease}
                    aria-label="Tăng số lượng"
                    disabled={isUpdatingCart}
                  >
                    <PlusIcon size={14} weight="bold" />
                  </button>
                </div>
              </div>

             
             
            </div>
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

      
      <OptionModal
        show={showModal}
        dish={dish}
        onHide={() => setShowModal(false)}
        onConfirm={handleConfirmAddToCart}
      />
    </div>
  );
}

export default DishDetail;
