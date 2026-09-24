import { useLocation, useNavigate, useParams } from "react-router-dom";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import RestaurantInfo from "../../components/restaurant/RestaurantInfo";
import CategoriesTab from "../../components/restaurant/CategoriesTab";
import {
  authApis,
  COMBO_ENDPOINTS,
  DISH_ENDPOINTS,
  RESTAURANT_ENDPOINTS,
} from "../../configs/Apis";
import DishCard from "../../components/dish/DishCard";
import ComboCard from "../../components/dish/ComboCard";
import { useEffect, useMemo, useRef, useState } from "react";
import "./style/RestaurantDishes.css";
import OptionModal from "../../components/restaurant/OptionModal";
import { useCart } from "../../contexts/CartContext";
import { useMyUser } from "../../contexts/MyUserContext";
import { useConfirm } from "../../contexts/ConfirmContext";

function RestaurantDishes() {
  const { id } = useParams();
  const location = useLocation();
  const targetCategoryId = location.state?.categoryId;

  const { user } = useMyUser();
  const showConfirm = useConfirm();
  const { carts, addToCart } = useCart();
  const currentCart = useMemo(
    () => carts.find((c) => String(c.restaurantId) === String(id)),
    [carts, id]
  );
  const cartItems = currentCart?.cartItems || [];

  const [restaurant, setRestaurant] = useState({});
  const [categories, setCategories] = useState([]);
  const [dishesByCategory, setDishesByCategory] = useState([]);
  const [combos, setCombos] = useState([]);
  const [activeCategoryId, setActiveCategoryId] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const scrollContainerRef = useRef(null);
  const sectionRefs = useRef({});
  const isScrollingFromClick = useRef(false);
  const [selectedDish, setSelectedDish] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const navigate = useNavigate();

  const requireLogin = async () => {
    if (user) return false;

    setShowModal(false);
    setSelectedDish(null);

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

    return true;
  };

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [id]);

  const getCartQuantity = (itemId, itemType = "DISH") => {
    const item = cartItems.find((cartItem) => {
      const cartItemType = cartItem.itemType || (cartItem.combo ? "COMBO" : "DISH");
      const orderableItem = itemType === "COMBO" ? cartItem.combo : cartItem.dish;
      return cartItemType === itemType && orderableItem?.id === itemId;
    });
    return item ? item.quantity : 0;
  };

  const handleQuantityChange = async (newQuantity, dish) => {
    if (await requireLogin()) return;

    const currentQuantity = getCartQuantity(dish.id);
    if (currentQuantity === 0 && newQuantity > 0) {
      setSelectedDish(dish);
      setShowModal(true);
      return;
    }
    await addToCart(id, dish.id, newQuantity);
  };

  const handleConfirmAddToCart = async (dish, quantity) => {
    if (await requireLogin()) return;

    const currentQuantity = getCartQuantity(dish.id);
    await addToCart(id, dish.id, currentQuantity + quantity);
    setShowModal(false);
    setSelectedDish(null);
  };

  const handleComboQuantityChange = async (newQuantity, combo) => {
    if (await requireLogin()) return;

    await addToCart(id, combo.id, newQuantity, "COMBO");
  };

  const menuSections = useMemo(
    () => [
      ...(combos.length > 0
        ? [{ id: "combos", name: "Combo", isCombo: true, items: combos }]
        : []),
      ...dishesByCategory.map((category) => ({
        ...category,
        isCombo: false,
        items: category.dishes,
      })),
    ],
    [combos, dishesByCategory],
  );

  const navigationCategories = useMemo(
    () => menuSections.map(({ id: sectionId, name }) => ({ id: sectionId, name })),
    [menuSections],
  );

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

  useEffect(() => {
    const loadMenuData = async () => {
      if (!id) return;
      setIsLoading(true);
      try {
        const [cateRes, dishesRes, comboRes] = await Promise.all([
          authApis.get(RESTAURANT_ENDPOINTS.GET_CATES(id)),
          authApis.get(DISH_ENDPOINTS.DISHES, {
            params: { restaurantId: id, size: 200 },
          }),
          authApis.get(COMBO_ENDPOINTS.PUBLIC, {
            params: { restaurantId: id },
          }),
        ]);
        const categoriesData = cateRes?.data || [];
        const allDishes = dishesRes?.data?.content || [];
        const comboData = comboRes?.data || [];
        setCategories(categoriesData);
        setCombos(comboData);

        const grouped = categoriesData
          .map((cate) => ({
            ...cate,
            dishes: allDishes.filter(
              (dish) =>
                String(dish.category?.id || dish.categoryId) === String(cate.id),
            ),
          }))
          .filter((cate) => cate.dishes.length > 0);
        setDishesByCategory(grouped);

        const hasTargetCategory =
          targetCategoryId &&
          grouped.some((category) =>
            String(category.id) === String(targetCategoryId),
          );
        setActiveCategoryId(
          hasTargetCategory
            ? targetCategoryId
            : comboData.length > 0
              ? "combos"
              : grouped[0]?.id || "",
        );

        if (hasTargetCategory) {
          setTimeout(() => {
            handleScrollToCategory(targetCategoryId);
          }, 300);
        }
      } catch (error) {
        console.error("Lỗi tải menu:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadMenuData();
  }, [id, targetCategoryId]);

  const handleScroll = (e) => {
    if (isScrollingFromClick.current || menuSections.length === 0) return;

    const container = e.target;
    const containerTop = container.getBoundingClientRect().top;

    for (const cate of menuSections) {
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
            categories={navigationCategories}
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
            ) : menuSections.length > 0 ? (
              menuSections.map((cate) => (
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
                    {cate.items.map((item) =>
                      cate.isCombo ? (
                        <ComboCard
                          key={`combo-${item.id}`}
                          combo={item}
                          quantity={getCartQuantity(item.id, "COMBO")}
                          onQuantityChange={handleComboQuantityChange}
                        />
                      ) : (
                        <DishCard
                          key={item.id}
                          dish={item}
                          isClickable={true}
                          isOrderable={true}
                          mobileHorizontal={true}
                          quantity={getCartQuantity(item.id)}
                          onQuantityChange={handleQuantityChange}
                          onClick={(selectedDish) =>
                            navigate(
                              `/restaurants/${restaurant.id}/dishes/${selectedDish.id}`
                            )
                          }
                        />
                      ),
                    )}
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
                  Chưa có món ăn hoặc combo nào trong quán này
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
