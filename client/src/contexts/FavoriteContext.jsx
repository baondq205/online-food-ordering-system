import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useMyUser } from "./MyUserContext";
import { authApis, CUSTOMER_ENDPOINTS, DISH_ENDPOINTS } from "../configs/Apis";

const FavoriteContext = createContext();

export const FavoriteProvider = ({ children }) => {
  const { user } = useMyUser();
  const [favorites, setFavorites] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const loadFavorites = async () => {
    if (!user || !user.id) {
      setFavorites([]);
      return;
    }

    try {
      setIsLoading(true);
      const response = await authApis.get(
        CUSTOMER_ENDPOINTS.FAVORITE_DISHES(user.id),
      );

      if (response?.data) {
        setFavorites(Array.isArray(response.data) ? response.data : []);
      }
    } catch (error) {
      console.error("Lỗi tải danh sách yêu thích", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadFavorites();
  }, [user]);

  const favoriteIds = useMemo(() => {
    const ids = new Set();
    favorites.forEach((item) => {
      const id = item?.dish?.id || item?.dishId || item?.id;
      if (id) ids.add(Number(id));
    });
    return ids;
  }, [favorites]);

  const isFavorite = (dishId) => {
    if (!dishId) return false;
    return favoriteIds.has(Number(dishId));
  };

  const toggleFavorite = async (dish) => {
    if (!user) return false;

    const dishId = dish?.id ?? dish;
    if (!dishId) return false;

    const currentlyFavorite = isFavorite(dishId);
    const nextState = !currentlyFavorite;

    try {
      if (currentlyFavorite) {
        await authApis.delete(DISH_ENDPOINTS.FAVORITES(dishId));

        setFavorites((prev) =>
          prev.filter(
            (item) => (item?.dish?.id || item?.dishId || item?.id) !== dishId,
          ),
        );
      } else {
        const response = await authApis.post(DISH_ENDPOINTS.FAVORITES(dishId));

        if (response?.data) {
          const newFavItem = response.data;
          setFavorites((prev) => [newFavItem, ...prev]);
        } else {
          setFavorites((prev) => [
            {
              id: Date.now(),
              dish: typeof dish === "object" ? dish : { id: dishId },
            },
            ...prev,
          ]);
        }
      }
      return nextState;
    } catch (error) {
      console.error("Lỗi khi cập nhật món ăn yêu thích", error);
      return currentlyFavorite;
    }
  };

  return (
    <FavoriteContext.Provider
      value={{
        favorites,
        favoriteIds,
        isLoading,
        isFavorite,
        toggleFavorite,
        loadFavorites,
        totalFavorites: favorites.length,
      }}
    >
      {children}
    </FavoriteContext.Provider>
  );
};

export const useFavorite = () => {
  const context = useContext(FavoriteContext);
  if (!context) {
    return {
      favorites: [],
      favoriteIds: new Set(),
      isLoading: false,
      isFavorite: () => false,
      toggleFavorite: async () => false,
      loadFavorites: async () => {},
      totalFavorites: 0,
    };
  }
  return context;
};

export default FavoriteContext;

