import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:8080',
})

export const setupInterceptors = (getToken) => {
  api.interceptors.request.use(async (config) => {
    const token = getToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  })
}

export default api