import axios, { AxiosError } from 'axios'
import { clearAuthSession } from '../utils/auth'
import store from '../store'
import { sessionExpired } from '@/slices/authSlice'


export const apiClient = axios.create({
  baseURL : import.meta.env.VITE_API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
})

// Interceptor de Petición:
apiClient.interceptors.request.use((config) => {
  if (config.data instanceof FormData && config.headers) {
    if (typeof (config.headers as any).delete === 'function') {
      ;(config.headers as any).delete('Content-Type')
    } else {
      delete config.headers['Content-Type']
    }
  }

  return config
})

// Interceptor de Respuesta: Control de Sesión Expirada (401 / 419 / 403)
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const status = error.response?.status
    const isLoginEndpoint = error.config?.url?.includes('/login')
    const errorData = error.response?.data as any
    const errorMsg = String(
      (typeof errorData === 'string' ? errorData : errorData?.message || errorData?.error) || ''
    ).toLowerCase()

    const isInactive =
      errorMsg.includes('inactiv') ||
      errorMsg.includes('bloquea') ||
      errorMsg.includes('desactiv')

    const shouldLogout =
      !isLoginEndpoint &&
      (status === 401 || status === 419 || (status === 403 && isInactive))

    if (shouldLogout) {
      try {
        window.sessionStorage.setItem('biblio_logout_reason', isInactive ? 'inactive' : 'expired')
      } catch {}
      clearAuthSession()
      store.dispatch(sessionExpired())

      const redirectParam = isInactive ? 'user_inactive=true' : 'session_expired=true'

      if (typeof window !== 'undefined' && !window.location.hash.includes('#/login')) {
        window.location.replace(`/#/login?${redirectParam}`)
      }
    }

    return Promise.reject(error)
  },
)


export default apiClient
