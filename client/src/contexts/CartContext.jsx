import { createContext, useContext, useEffect, useState, useMemo } from "react";
import { useMyUser } from "./MyUserContext";
import { authApis, CART_ENDPOINTS } from "../configs/Apis";

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user } = useMyUser();
  const [carts, setCarts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const loadCarts = async () => {
    if (!user) {
      setCarts([]);
      return;
    }
    try {
      setIsLoading(true);
      console.log("username", user.username);
      const response = await authApis.get(CART_ENDPOINTS.CARTS);
      if (response?.data) {
        setCarts(Array.isArray(response.data) ? response.data : []);
      }
    } catch (err) {
      console.error("Lỗi tải giỏ hàng:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCarts();
  }, [user]);

  const addToCart = async (
    restaurantId,
    itemId,
    quantity,
    itemType = "DISH",
  ) => {
    if (!user) {
      return { success: false, requiresLogin: true };
    }

    try {
      const response = await authApis.post(CART_ENDPOINTS.CARTS, {
        restaurantId,
        itemId,
        itemType,
        quantity,
      });

      const updatedCart = response?.data;
      if (updatedCart) {
        setCarts((prev) => {
          if (!updatedCart.cartItems || updatedCart.cartItems.length === 0) {
            return prev.filter((c) => c.id !== updatedCart.id);
          }
          const index = prev.findIndex((c) => c.id === updatedCart.id);
          if (index !== -1) {
            return prev.map((c) => (c.id === updatedCart.id ? updatedCart : c));
          }
          return [...prev, updatedCart];
        });
      }
      return { success: true, data: updatedCart };
    } catch (err) {
      console.error("Lỗi cập nhật giỏ hàng:", err);
      return { success: false, error: err };
    }
  };

  const removeItem = async (cartId, itemId) => {
    try {
      await authApis.delete(CART_ENDPOINTS.DELETE_ITEM(cartId, itemId));
      setCarts((prev) =>
        prev
          .map((cart) => {
            if (cart.id === cartId) {
              const updatedItems = (cart.cartItems || []).filter(
                (i) => i.id !== itemId,
              );
              return { ...cart, cartItems: updatedItems };
            }
            return cart;
          })
          .filter((cart) => cart.cartItems && cart.cartItems.length > 0),
      );
      return true;
    } catch (err) {
      console.error("Lỗi xóa món:", err);
      return false;
    }
  };

  const totalItemCount = useMemo(() => {
    if (!Array.isArray(carts)) return 0;
    return carts.reduce((total, cart) => {
      const cartTotal =
        cart?.cartItems?.reduce((sum, item) => sum + (item.quantity || 0), 0) ||
        0;
      return total + cartTotal;
    }, 0);
  }, [carts]);

  return (
    <CartContext.Provider
      value={{
        carts,
        setCarts,
        isLoading,
        totalItemCount,
        loadCarts,
        addToCart,
        removeItem,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);

