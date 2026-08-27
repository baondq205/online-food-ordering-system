import { useLocation, useNavigate, useParams } from "react-router-dom";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import RestaurantInfo from "../../components/restaurant/RestaurantInfo";
import CategoriesTab from "../../components/restaurant/CategoriesTab";
import {
  authApis,
  DISH_ENDPOINTS,
  RESTAURANT_ENDPOINTS,
  CART_ENDPOINTS,
} from "../../configs/Apis";
import DishCard from "../../components/dish/DishCard";
import { useEffect, useRef, useState } from "react";
import "./RestaurantDishes.css";
import OptionModal from "../../components/restaurant/OptionModal";

function RestaurantDishes() {
  const { id } = useParams();
  const location = useLocation();
  const targetCategoryId = location.state?.categoryId;

  const [restaurant, setRestaurant] = useState({});
  const [categories, setCategories] = useState([]);
  const [dishes, setDishes] = useState([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [cartItems, setCartItems] = useState([]);

  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [sortConfig, setSortConfig] = useState({
    sortBy: "id",
    sortDir: "desc",
  });

  const scrollContainerRef = useRef(null);
  const isTabClickingRef = useRef(false);
  const isSwitchingCategoryRef = useRef(false);
  const [selectedDish, setSelectedDish] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [id]);

  // Load giỏ hàng để biết món nào đã có
  useEffect(() => {
    const loadCart = async () => {
      try {
        const response = await authApis.get(CART_ENDPOINTS.GET_CARTS);
        const carts = response?.data || [];

        const cart = carts.find((c) => String(c.restaurantId) === String(id));

        setCartItems(cart?.cartItems || []);
      } catch (error) {
        console.error("Lỗi tải giỏ hàng:", error);
      }
    };
    if (id) loadCart();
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
    try {
      const response = await authApis.post(CART_ENDPOINTS.CARTS, {
        restaurantId: id,
        dishId: dish.id,
        quantity: newQuantity,
      });

      const updatedCartItems = response?.data?.cartItems;

      setCartItems((prev) => {
        const existing = prev.find(
          (cartItem) => cartItem.id === updatedCartItems.id,
        );
        if (existing) {
          return prev.map((cartItem) =>
            cartItem.id === updatedCartItems.id
              ? { ...cartItem, quantity: updatedCartItems.qu }
              : cartItem,
          );
        }
        return [...prev, { dish: { id: dish.id }, quantity: newQuantity }];
      });
    } catch (error) {
      console.error("Lỗi cập nhật giỏ hàng:", error);
    }
  };

  const handleConfirmAddToCart = async (dish, quantity) => {
    try {
      const response = await authApis.post(CART_ENDPOINTS.CARTS, {
        restaurantId: id,
        dishId: dish.id,
        quantity: quantity,
      });
      setCartItems((prev) => {
        const existing = prev.find((cartItem) => cartItem.dish?.id === dish.id);
        if (existing) {
          return prev.map((cartItem) =>
            cartItem.dish?.id === dish.id
              ? { ...cartItem, quantity: cartItem.quantity + quantity }
              : cartItem,
          );
        }
        return [...prev, { dish: { id: dish.id }, quantity: quantity }];
      });
      // Đóng modal
      setShowModal(false);
      setSelectedDish(null);
    } catch (error) {
      console.error("Lỗi khi thêm vào giỏ từ modal:", error);
    }
  };

  useEffect(() => {
    const loadRestaurant = async () => {
      setIsLoading(true);
      try {
        const response = await authApis.get(RESTAURANT_ENDPOINTS.GET_RES(id));
        setRestaurant(response?.data);
      } catch (error) {
        console.error(error?.response?.data?.error);
      } finally {
        setIsLoading(false);
      }
    };

    if (id) loadRestaurant();
  }, [id]);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const response = await authApis.get(
          RESTAURANT_ENDPOINTS.GET_CATES(restaurant.id),
        );

        const categoriesData = response?.data;

        if (categoriesData && categoriesData.length > 0) {
          setCategories(categoriesData);
          const initialCate =
            targetCategoryId &&
            categoriesData.some(
              (c) => String(c.id) === String(targetCategoryId),
            )
              ? targetCategoryId
              : categoriesData[0].id;
          setSelectedCategoryId(initialCate);
        }
      } catch (error) {
        console.error(error?.response?.data?.error);
      }
    };
    if (restaurant.id) loadCategories();
  }, [restaurant.id, targetCategoryId]);

  useEffect(() => {
    const loadDishes = async () => {
      const isFirstPage = currentPage === 1;
      if (isFirstPage) {
        setIsLoading(true);
      } else {
        setIsLoadingMore(true);
      }

      try {
        const response = await authApis.get(DISH_ENDPOINTS.GET_DISHES, {
          params: {
            categoryId: selectedCategoryId,
            page: currentPage - 1,
            size: 8,
            ...sortConfig,
          },
        });
        const content = response?.data?.content || [];
        const pages = response?.data?.totalPages || 1;
        setTotalPages(pages);

        if (isFirstPage) {
          setDishes(content);
          if (scrollContainerRef.current) {
            scrollContainerRef.current.scrollTop = 0;
          }
        } else {
          setDishes((prev) => {
            const existingIds = new Set(prev.map((d) => d.id));
            const uniqueNewDishes = content.filter(
              (d) => !existingIds.has(d.id),
            );
            return [...prev, ...uniqueNewDishes];
          });
        }
      } catch (error) {
        console.error(error?.response?.data?.error || error.message);
      } finally {
        setIsLoading(false);
        setIsLoadingMore(false);
      }
    };

    if (selectedCategoryId) loadDishes();
  }, [selectedCategoryId, currentPage, sortConfig]);

  const handleSelectedTab = (cateId) => {
    if (String(cateId) === String(selectedCategoryId)) return;
    isTabClickingRef.current = true;
    setSelectedCategoryId(cateId);
    setCurrentPage(1);

    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }

    setTimeout(() => {
      isTabClickingRef.current = false;
    }, 600);
  };

  const handleScroll = (e) => {
    if (
      categories.length === 0 ||
      isLoading ||
      isLoadingMore ||
      isTabClickingRef.current ||
      isSwitchingCategoryRef.current
    ) {
      return;
    }

    const { scrollTop, scrollHeight, clientHeight } = e.target;

    const isNearBottom = scrollHeight - (scrollTop + clientHeight) <= 40;

    if (isNearBottom) {
      if (currentPage < totalPages) {
        setCurrentPage((prev) => prev + 1);
      } else {
        const currentIndex = categories.findIndex(
          (c) => String(c.id) === String(selectedCategoryId),
        );

        if (currentIndex !== -1 && currentIndex < categories.length - 1) {
          const nextCategory = categories[currentIndex + 1];
          if (nextCategory && nextCategory.id) {
            isSwitchingCategoryRef.current = true;
            setSelectedCategoryId(nextCategory.id);
            setCurrentPage(1);

            setTimeout(() => {
              isSwitchingCategoryRef.current = false;
            }, 800);
          }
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
            activeKey={selectedCategoryId}
            onSelectCategory={handleSelectedTab}
          />

          <div
            ref={scrollContainerRef}
            onScroll={handleScroll}
            className="rd-dish-grid-wrap"
          >
            {isLoading ? (
              <div className="rd-dish-grid">{renderSkeletons()}</div>
            ) : dishes && dishes.length > 0 ? (
              <>
                <div className="rd-dish-grid">
                  {dishes.map((dish) => (
                    <DishCard
                      key={dish.id}
                      dish={dish}
                      isClickable={true}
                      isOrderable={true}
                      quantity={getCartQuantity(dish.id)}
                      onQuantityChange={handleQuantityChange}
                      onClick={(selectedDish) => navigate(`/dishes/${selectedDish.id}`)}
                    />
                  ))}
                </div>
                {isLoadingMore && (
                  <div className="d-flex justify-content-center align-items-center py-3 gap-2">
                    <div
                      className="spinner-border text-success spinner-border-sm"
                      role="status"
                    />
                    <span className="text-muted small">
                      Đang tải thêm món...
                    </span>
                  </div>
                )}
              </>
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
                  Chưa có món ăn trong danh mục này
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
