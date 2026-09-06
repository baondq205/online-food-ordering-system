import { useLocation, useNavigate, useParams } from "react-router-dom";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import RestaurantInfo from "../../components/restaurant/RestaurantInfo";
import CategoriesTab from "../../components/restaurant/CategoriesTab";
import {
  authApis,
  DISH_ENDPOINTS,
  RESTAURANT_ENDPOINTS,
} from "../../configs/Apis";
import DishCard from "../../components/dish/DishCard";
import { useEffect, useMemo, useRef, useState } from "react";
import "./RestaurantDishes.css";
import OptionModal from "../../components/restaurant/OptionModal";
import { useCart } from "../../contexts/CartContext";

function RestaurantDishes() {
  const { id } = useParams();
  const location = useLocation();
  const targetCategoryId = location.state?.categoryId;

  const { carts, addToCart } = useCart();
  const currentCart = useMemo(
    () => carts.find((c) => String(c.restaurantId) === String(id)),
    [carts, id]
  );
  const cartItems = currentCart?.cartItems || [];

  const [restaurant, setRestaurant] = useState({});
  const [categories, setCategories] = useState([]);
  const [dishesByCategory, setDishesByCategory] = useState([]);
  const [activeCategoryId, setActiveCategoryId] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const scrollContainerRef = useRef(null);
  const sectionRefs = useRef({});
  const isScrollingFromClick = useRef(false);
  const [selectedDish, setSelectedDish] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [id]);

  const getCartQuantity = (dishId) => {
    const item = cartItems.find((cartItem) => cartItem.dish?.id === dishId);
    return item ? item.quantity : 0;
  };

  const handleQuantityChange = async (newQuantity, dish) => {
    const currentQuantity = getCartQuantity(dish.id);
    if (currentQuantity === 0 && newQuantity > 0) {
      setSelectedDish(dish);
      setShowModal(true);
      return;
    }
    await addToCart(id, dish.id, newQuantity);
  };

  const handleConfirmAddToCart = async (dish, quantity) => {
    const currentQuantity = getCartQuantity(dish.id);
    await addToCart(id, dish.id, currentQuantity + quantity);
    setShowModal(false);
    setSelectedDish(null);
  };

  // 1. Tải thông tin quán
  useEffect(() => {
    const loadRestaurant = async () => {
      try {
        const response = await authApis.get(RESTAURANT_ENDPOINTS.GET_RES(id));
        setRestaurant(response?.data);
      } catch (error) {
        console.error(error?.response?.data?.error);
      }
    };
    if (id) loadRestaurant();
  }, [id]);

  // 2. Tải toàn bộ danh mục và món ăn của quán
  useEffect(() => {
    const loadMenuData = async () => {
      if (!id) return;
      setIsLoading(true);
      try {
        // Tải danh mục quán
        const cateRes = await authApis.get(RESTAURANT_ENDPOINTS.GET_CATES(id));
        const categoriesData = cateRes?.data || [];
        setCategories(categoriesData);

        if (categoriesData.length > 0) {
          const initialCate =
            targetCategoryId &&
            categoriesData.some((c) => String(c.id) === String(targetCategoryId))
              ? targetCategoryId
              : categoriesData[0].id;
          setActiveCategoryId(initialCate);

          // Tải toàn bộ món ăn của quán
          const dishesRes = await authApis.get(DISH_ENDPOINTS.DISHES, {
            params: {
              restaurantId: id,
              size: 200,
            },
          });
          const allDishes = dishesRes?.data?.content || [];

          // Gom món ăn theo từng danh mục
          const grouped = categoriesData
            .map((cate) => ({
              ...cate,
              dishes: allDishes.filter(
                (d) => String(d.category?.id || d.categoryId) === String(cate.id)
              ),
            }))
            .filter((cate) => cate.dishes.length > 0);

          setDishesByCategory(grouped);

          // Nếu có targetCategoryId truyền từ trang trước, scroll mượt tới section đó
          if (targetCategoryId) {
            setTimeout(() => {
              handleScrollToCategory(targetCategoryId);
            }, 300);
          }
        }
      } catch (error) {
        console.error("Lỗi tải menu:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadMenuData();
  }, [id, targetCategoryId]);

  // 3. Xử lý khi click vào Tab danh mục -> Cuộn mượt đến section tương ứng
  const handleScrollToCategory = (cateId) => {
    setActiveCategoryId(cateId);
    const targetElement = sectionRefs.current[cateId];
    const container = scrollContainerRef.current;

    if (targetElement && container) {
      isScrollingFromClick.current = true;
      const containerTop = container.getBoundingClientRect().top;
      const targetTop = targetElement.getBoundingClientRect().top;
      const offset = targetTop - containerTop + container.scrollTop - 10;

      container.scrollTo({
        top: Math.max(0, offset),
        behavior: "smooth",
      });

      setTimeout(() => {
        isScrollingFromClick.current = false;
      }, 700);
    }
  };

  // 4. ScrollSpy: Tự động cập nhật active tab khi người dùng cuộn chuột
  const handleScroll = (e) => {
    if (isScrollingFromClick.current || dishesByCategory.length === 0) return;

    const container = e.target;
    const containerTop = container.getBoundingClientRect().top;

    for (const cate of dishesByCategory) {
      const el = sectionRefs.current[cate.id];
      if (el) {
        const rect = el.getBoundingClientRect();
        if (rect.top - containerTop <= 120 && rect.bottom - containerTop > 40) {
          if (String(activeCategoryId) !== String(cate.id)) {
            setActiveCategoryId(cate.id);
          }
          break;
        }
      }
    }
  };

  const renderSkeletons = (count = 8) =>
    Array.from({ length: count }).map((_, i) => (
      <div key={`skel-${i}`} className="rd-skeleton-card">
        <div className="rd-skeleton-img" />
        <div className="rd-skeleton-body">
          <div className="rd-skeleton-line" />
          <div className="rd-skeleton-line rd-skeleton-line--short" />
          <div className="rd-skeleton-line rd-skeleton-line--price" />
        </div>
      </div>
    ));

  return (
    <div className="rd-page">
      <Header />

      <div className="rd-layout">
        <aside className="rd-sidebar">
          <RestaurantInfo restaurant={restaurant} />

          {categories.length > 0 && (
            <div className="rd-sidebar-meta">
              <div className="rd-meta-icon">
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="3" width="7" height="7" />
                  <rect x="14" y="3" width="7" height="7" />
                  <rect x="14" y="14" width="7" height="7" />
                  <rect x="3" y="14" width="7" height="7" />
                </svg>
              </div>
              <div>
                <div className="rd-meta-label">Danh mục</div>
                <div className="rd-meta-value">
                  {categories.length} danh mục
                </div>
              </div>
            </div>
          )}
        </aside>

        <div className="rd-content">
          <CategoriesTab
            categories={categories}
            activeKey={activeCategoryId}
            onSelectCategory={handleScrollToCategory}
          />

          <div
            ref={scrollContainerRef}
            onScroll={handleScroll}
            className="rd-dish-grid-wrap"
          >
            {isLoading ? (
              <div className="rd-dish-grid">{renderSkeletons(8)}</div>
            ) : dishesByCategory.length > 0 ? (
              dishesByCategory.map((cate) => (
                <section
                  key={cate.id}
                  id={`category-section-${cate.id}`}
                  ref={(el) => (sectionRefs.current[cate.id] = el)}
                  className="rd-category-section"
                >
                  <div className="rd-category-header">
                    <h2 className="rd-category-title">{cate.name}</h2>
                  </div>

                  <div className="rd-dish-grid">
                    {cate.dishes.map((dish) => (
                      <DishCard
                        key={dish.id}
                        dish={dish}
                        isClickable={true}
                        isOrderable={true}
                        quantity={getCartQuantity(dish.id)}
                        onQuantityChange={handleQuantityChange}
                        onClick={(selectedDish) =>
                          navigate(
                            `/restaurants/${restaurant.id}/dishes/${selectedDish.id}`
                          )
                        }
                      />
                    ))}
                  </div>
                </section>
              ))
            ) : (
              <div className="rd-empty-state">
                <div className="rd-empty-icon">
                  <svg
                    width="32"
                    height="32"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M3 2l1.578 17.824A2 2 0 0 0 6.556 21.5h10.888a2 2 0 0 0 1.978-1.676L21 2" />
                    <path d="M21 2H3" />
                    <path d="M10 10a2 2 0 1 0 4 0" />
                  </svg>
                </div>
                <p className="rd-empty-text">
                  Chưa có món ăn nào trong quán này
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
      <Footer />
      <OptionModal
        show={showModal}
        dish={selectedDish}
        onHide={() => {
          setShowModal(false);
          setSelectedDish(null);
        }}
        onConfirm={handleConfirmAddToCart}
      />
    </div>
  );
}

export default RestaurantDishes;
