import axios from "axios";
import Cookies from "js-cookie";

const baseURL =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080/api";

export const api = axios.create({ baseURL });

export const authApis = axios.create({ baseURL });

authApis.interceptors.request.use((config) => {
  const token = Cookies.get("accessToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

authApis.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = Cookies.get("refreshToken");

        if (!refreshToken) {
          throw new Error("Không có refresh token");
        }

        const res = await axios.post(`${baseURL}/auth/refresh-token`, {
          token: refreshToken,
        });

        const newAccessToken = res.data.accessToken;

        Cookies.set("accessToken", newAccessToken);
        if (res.data.refreshToken) {
          Cookies.set("refreshToken", res.data.refreshToken);
        }
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return authApis(originalRequest);
      } catch (refreshError) {
        Cookies.remove("accessToken");
        Cookies.remove("refreshToken");

        window.location.href = "/login";

        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  },
);

// export const authApis = () => {
//   const instance = axios.create({ baseURL });

//   instance.interceptors.request.use((config) => {
//     const token = Cookies.get("accessToken");

//     if (token) {
//       config.headers.Authorization = `Bearer ${token}`;
//     }

//     return config;
//   });

//   return instance;
// };

export const endpoint = {
  login: "/auth/login",
  register: "/auth/register",
  profile: "/secure/user",
};

export const USER_ENDPOINTS = {
  BASE: "users",
  LOGIN: "/auth/login",
  CREATE: "/auth/register",
  PROFILE: "users/profile",
  UPDATE: (id) => `/users/${id}`,
  SET_ROLE: (id) => `/users/${id}/set-role`,
  REMOVE_ROLE: (id) => `/users/${id}/remove-role`,
};

export const ROLE_ENDPOINTS = {
  BASE: "/roles",
};

export const DISH_ENDPOINTS = {
  CREATE: "/dishes",
  UPDATE: (id) => `/dishes/${id}`,
};

export const CATE_ENDPOINTS = {
  CREATE: "/categories",
  GET_DISHES: (id) => `/categories/${id}/dishes`,
  DELETE: (id) => `/categories/${id}`,
};

export const CART_ENDPOINTS = {
  ADD_DISHES: "/cart",
  REMOVE_ITEMS: (dishId) => `/cart/{dishId}`,
  CLEAR_CART: "/cart",
};

export const ORDER_ENDPOINTS = {
  CREATE: "/orders",
  CANCEL: (id) => `/orders/${id}/cancel`,
};
