
import React, {
  Suspense,
  useEffect,
} from 'react'

import {
  HashRouter,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom'

import { CSpinner, } from '@coreui/react-pro'
import { useDispatch } from 'react-redux'
import { logoutSuccess } from './slices/authSlice'
import { USER_STORAGE_KEY } from './utils/auth'

import './scss/style.scss'
import './scss/tailwind.scss'


import PublicRoute from './components/guards/PublicRoute'
import ProtectedRoute from './components/guards/ProtectedRoute'

// Containers
import DefaultLayout from './layout/DefaultLayout'

import Page403 from './views/pages/Errors/Page403'
import Page404 from './views/pages/Errors/Page404'
import Login from './views/pages/login/Login'

const Page405 = React.lazy(
  () => import('./views/pages/Errors/Page405'),
)

const Page500 = React.lazy(
  () => import('./views/pages/Errors/Page500'),
)

// Limpiar URL
const UrlSanitizer = () => {
  const location = useLocation()

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.location.pathname &&
      window.location.pathname !== '/' &&
      window.location.pathname !== '/index.html'
    ) {
      window.history.replaceState(
        null,
        '',
        `/${window.location.hash || '#/'}`,
      )
    }
  }, [location])

  return null
}

const App = () => {
  const dispatch = useDispatch()

  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if ((event.key === USER_STORAGE_KEY && !event.newValue) || event.key === null) {
        dispatch(logoutSuccess())
        if (!window.location.hash.includes('#/login')) {
          window.location.replace('/#/login')
        }
      }
    }

    window.addEventListener('storage', handleStorageChange)
    return () => window.removeEventListener('storage', handleStorageChange)
  }, [dispatch])

  return (
    <HashRouter>
      <UrlSanitizer />

      <Suspense
        fallback={
          <div className="d-flex justify-content-center align-items-center py-5" style={{ minHeight: '60vh' }}>
            <CSpinner
              color="primary"
              variant="grow"
            />
          </div>
        }
      >
        <Routes>
          {/* Login */}
          <Route
            path="/login"
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            }
          />

          {/* Status & Error Pages */}
          <Route
            path="/403"
            element={<Page403 />}
          />

          <Route
            path="/404"
            element={<Page404 />}
          />

          <Route
            path="/405"
            element={<Page405 />}
          />

          <Route
            path="/500"
            element={<Page500 />}
          />

          {/* Main Protected Layout */}
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <DefaultLayout />
              </ProtectedRoute>
            }
          />
        </Routes>
      </Suspense>
    </HashRouter>
  )
}

export default App
