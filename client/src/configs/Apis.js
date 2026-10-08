import axios from "axios";
import Cookies from "js-cookie";

const baseURL = import.meta.env.VITE_API_URL || "http://localhost:8080/api";

export const api = axios.create({ baseURL });

export const authApis = axios.create({ baseURL });

authApis.interceptors.request.use(
  (config) => {
    const token = Cookies.get("accessToken");
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

authApis.interceptors.response.use(
  (response) => {
    return response.data;
  },
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest.retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers["Authorization"] = `Bearer ${token}`;
            return authApis(originalRequest);
          })
          .catch((err) => {
            return Promise.reject(err);
          });
      }

      originalRequest.retry = true;
      isRefreshing = true;

      try {
        const refreshToken = Cookies.get("refreshToken");

        const response = await axios.post(`${baseURL}/auth/refresh-token`, {
          token: refreshToken,
        });

        const accessToken = response.data?.accessToken;

        if (!accessToken) {
          throw new Error("accessToken mới bị undefined");
        }

        Cookies.set("accessToken", accessToken);

        authApis.defaults.headers.common["Authorization"] =
          `Bearer ${accessToken}`;
        originalRequest.headers["Authorization"] = `Bearer ${accessToken}`;

        processQueue(null, accessToken);

        return authApis(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);

        Cookies.remove("accessToken");
        Cookies.remove("refreshToken");
        Cookies.remove("user");

        window.location.href = "/login";
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    const errorData = error.response?.data;
    if (errorData) {
      error.customMessage =
        errorData.message || errorData.error || "Đã xảy ra lỗi!";
      error.fieldErrors = errorData.errors || null;
      error.apiStatus = errorData.status || error.response?.status;
    }

    return Promise.reject(error);
  },
);

export const endpoint = {
  login: "/auth/login",
  register: "/auth/register",
  profile: "/secure/user",
};

export const USER_ENDPOINTS = {
  BASE: "users",
  LOGIN: "/auth/login",
  REGISTER: "/auth/register",
  PROFILE: "users/profile",
  UPDATE: (id) => `/users/${id}`,
  SET_ROLE: (id) => `/users/${id}/roles`,
  REMOVE_ROLE: (id) => `/users/${id}/roles`,
  DELETE: (id) => `/users/${id}`,
};

export const ROLE_ENDPOINTS = {
  BASE: "/roles",
  DETAIL: (id) => `/roles/${id}`,
  UPDATE: (id) => `/roles/${id}`,
  ASSIGN_PERMISSION: (id) => `/roles/${id}/assign-permission`,
  REMOVE_PERMISSION: (id) => `/roles/${id}/remove-permission`,
  DELETE: (id) => `/roles/${id}`,
};

export const PERMISSION_ENDPOINTS = {
  BASE: "/permissions",
};

export const DISH_ENDPOINTS = {
  DISHES: "/dishes/public",
  CREATE: "/dishes",
  UPDATE: (id) => `/dishes/${id}`,
  DELETE: (id) => `/dishes/${id}`,
  DISH: (id) => `/dishes/${id}/public`,
  REVIEWS: (id) => `/dishes/${id}/reviews`,
  FAVORITES: (id) => `/dishes/${id}/favorites`,
  DISCOUNT: (id) => `/dishes/${id}/discount`,
};

export const COMBO_ENDPOINTS = {
  PUBLIC: "/combos/public",
  CREATE: "/combos",
  UPDATE: (id) => `/combos/${id}`,
  DELETE: (id) => `/combos/${id}`,
};

export const CATE_ENDPOINTS = {
  CATEGORIES: "/categories",
  GET_DISHES: (id) => `/categories/${id}/dishes`,
  CATEGORY: (id) => `/categories/${id}`,
};

export const CART_ENDPOINTS = {
  CARTS: "/carts",
  UPDATE_CART: (id) => `/carts/${id}`,
  DELETE_ITEM: (id, itemId) => `/carts/${id}/items/${itemId}`,
  DELETE_CART: (id) => `/carts/${id}`,
};

export const ORDER_ENDPOINTS = {
  ORDER: "/orders",
  TRACKING: (id) => `/orders/${id}/tracking`,
  DETAIL: (id) => `/orders/${id}`,
  CANCEL: (id) => `/orders/${id}/cancel`,
  UPDATE_STATUS: (id) => `/orders/${id}`,
  SHIPPER_ACCEPT: (id) => `/orders/${id}/shipper/accept`,
  SHIPPER_DECLINE: (id) => `/orders/${id}/shipper/decline`,
};

export const RESTAURANT_ENDPOINTS = {
  GET: "/restaurants/public",
  INFO: "/restaurants/info",
  UPDATE_INFO: "/restaurants/info",
  UPDATE_STATUS: "/restaurants/status",
  GET_RES: (id) => `/restaurants/${id}/public`,
  CREATE: "/restaurants",
  GET_CATES: (id) => `/restaurants/${id}/categories/public`,
  APPROVAL: (id) => `/restaurants/${id}/approval`,
  GET_DISHES: (id) => `restaurant/${id}`,
};

export const SHIPPER_ENDPOINTS = {
  BASE: "/shippers",
  APPROVAL: (id) => `/shippers/${id}/approval`,
  ME: "/shippers/me",
  AVATAR: "/shippers/me/avatar",
  INCOME: "/shippers/me/income",
  UPDATE_LOCATION: "/shippers/location",
  STATUS: "/shippers/status",
};

export const MAPBOX_ENDPOINTS = {
  SUGGEST: "/mapbox/suggest",
  RETRIEVE: (id) => `/mapbox/retrieve/${id}`,
  DIRECTION: "/mapbox/directions",
};

export const REVIEW_ENDPOINTS = {
  CREATE: "/reviews",
  UPDATE: (id) => `/reviews/${id}`,
  BY_DISH: (dishId) => `/dishes/${dishId}/reviews`,
  REVIEW: (id) => `/reviews/${id}`,
};

export const CUSTOMER_ENDPOINTS = {
  FAVORITE_DISHES: (id) => `/customers/${id}/favorite-dishes`,
  VOUCHERS: (id) => `/customers/${id}/vouchers`,
};

export const PAYMENT_ENDPOINTS = {
  VNPAY_RETURN: "/payments/vnpay/payment-return",
  VNPAY_INVOICE: (id) => `/payments/vnpay/invoices/${id}`,
  VNPAY_WALLET_TOPUP: "/payments/vnpay/wallet-topups",
};

export const CHAT_ENDPOINTS = {
  GET_MESSAGES: (orderId) => `/orders/${orderId}/chat`,
  SEND_MESSAGE: (orderId) => `/orders/${orderId}/chat`,
};

export const SHIPPER_RATING_ENDPOINTS = {
  RATE: (orderId) => `/orders/${orderId}/rating`,
  GET_ORDER_RATING: (orderId) => `/orders/${orderId}/rating`,
  GET_SHIPPER_RATINGS: (shipperId) => `/shippers/${shipperId}/ratings`,
};

export const VOUCHER_ENDPOINTS = {
  BASE: "/vouchers",
  DETAIL: (id) => `/vouchers/${id}`,
  UPDATE: (id) => `/vouchers/${id}`,
  DELETE: (id) => `/vouchers/${id}`,
  TOGGLE_STATUS: (id) => `/vouchers/${id}/status`,
};

export const WALLET_ENDPOINTS = {
  GET_WALLET: "/wallets",
  GET_TRANSACTIONS: "/wallets/transactions",
  TOPUP_VNPAY: "/payments/vnpay/wallet-topups",
  PAY_INVOICE: (invoiceId) => `/wallets/payment/${invoiceId}`,
};

export const STAT_ENDPOINTS = {
  TOTAL_ORDERS: "/stats/orders",
  ORDER_COUNT: "/stats/orders",
  TOTAL_REVENUE: "/stats/revenue",
  AVG_RATING:(restaurantId) => `/stats/rating/${restaurantId}`,
  DAILY_ORDERS: "/stats/daily-orders",
  BEST_SELLER: "/stats/best-seller",
  MONTHLY_REVENUE: "/stats/monthly-revenue",
};
