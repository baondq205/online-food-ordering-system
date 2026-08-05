import axios from 'axios'
import Cookies from 'js-cookie'

const baseURL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api'

export const api = axios.create({ baseURL })

export const endpoint = {
  login: '/auth/login',
  register: '/auth/register',
  profile: '/secure/user',

}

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
