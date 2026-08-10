import axios from 'axios'
import Cookies from 'js-cookie'

const baseURL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api'

export const api = axios.create({ baseURL })

export const authApis = () => {
  const instance = axios.create({ baseURL })

  instance.interceptors.request.use((config) => {
    const token = Cookies.get('accessToken')

    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    return config
  })

  return instance
}


export const endpoint = {
  login: '/auth/login',
  register: '/auth/register',
  profile: '/secure/user',

}


export const USER_ENDPOINTS = {
  BASE: 'users',
  LOGIN: '/auth/login',
  CREATE: '/auth/register',
  PROFILE: 'users/profile',
  UPDATE: (id) => `/users/${id}`,
  SET_ROLE: (id) => `/users/${id}/set-role`,
  REMOVE_ROLE: (id) => `/users/${id}/remove-role`
}

export const ROLE_ENDPOINTS = {
  BASE: '/roles'
}

export const DISH_ENDPOINTS = {
  CREATE: '/dishes',
  UPDATE: (id) => `/dishes/${id}`
}

export const CATE_ENDPOINTS = {
  CREATE: '/categories',
  GET_DISHES: (id) => `/categories/${id}/dishes`,
  DELETE: (id) => `/categories/${id}`
}

export const CART_ENDPOINTS = {
  ADD_DISHES: '/cart',
  REMOVE_ITEMS: (dishId) => `/cart/{dishId}`,
  CLEAR_CART: '/cart'
}

export const ORDER_ENDPOINTS = {
  CREATE: '/orders',
  CANCEL: (id) => `/orders/${id}/cancel`
}