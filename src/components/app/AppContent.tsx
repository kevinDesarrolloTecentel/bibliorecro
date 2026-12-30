import { Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { CContainer, CSpinner } from '@coreui/react-pro'
import routes, { PATHS } from '@/routes'
import ProtectedRoute from '../guards/ProtectedRoute'
import Page403 from '@/views/pages/Errors/Page403'
import Page404 from '@/views/pages/Errors/Page404'
import { usePermissions } from '@/hooks/auth/usePermissions'

const RootRedirect = () => {
  const { canAccessPath, rutasPermitidas } = usePermissions()
  if (canAccessPath(PATHS.DASHBOARD_PATH)) {
    return <Navigate to={PATHS.DASHBOARD_PATH} replace />
  }
  const next = Array.from(rutasPermitidas)[0] || PATHS.DASHBOARD_PATH
  return <Navigate to={next} replace />
}

const AppContent = () => {
  return (
    <CContainer lg className="px-4">
      <Suspense
        fallback={
          <div className="d-flex justify-content-center align-items-center py-5" style={{ minHeight: '60vh' }}>
            <CSpinner color="primary" variant="grow" />
          </div>
        }
      >
        <Routes>
          {routes.map((route, idx) => {
            if (!route.element) return null
            const ElementComponent = route.element
            return (
              <Route
                key={idx}
                path={route.path}
                element={
                  <ProtectedRoute
                    requiredPermission={route.permission}
                    requiredRoles={route.roles}
                  >
                    <ElementComponent />
                  </ProtectedRoute>
                }
              />
            )
          })}
          <Route path="/" element={<RootRedirect />} />
          <Route path="/403" element={<Page403 />} />
          <Route path="/404" element={<Page404 />} />
          <Route path="*" element={<Page404 />} />
        </Routes>
      </Suspense>
    </CContainer>
  )
}

export default AppContent
