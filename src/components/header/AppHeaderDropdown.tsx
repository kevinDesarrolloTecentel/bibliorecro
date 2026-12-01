import Swal from 'sweetalert2'
import {
  CAvatar,
  CDropdown,
  CDropdownHeader,
  CDropdownItem,
  CDropdownMenu,
  CDropdownToggle
} from '@coreui/react-pro'
import {
  cilUser,
  cilAccountLogout,
} from '@coreui/icons'
import CIcon from '@coreui/icons-react'
import { useNavigate } from 'react-router-dom'
import useAuth from '@/hooks/auth/useAuth'
import userAvatar from '@/assets/images/user.png'
import { usePermissions } from '@/hooks/auth/usePermissions'
import { PATHS } from '@/routes'

const AppHeaderDropdown = () => {
  const navigate = useNavigate()
  const { logout, user } = useAuth()
  const { canAccessPath } = usePermissions()

  const canAccessProfile = canAccessPath(PATHS.PERFIL_PATH)

  const userName =
    user?.NICK_USUARIO 

  const handleLogout = async () => {
    const result = await Swal.fire({
      title: '¿Cerrar sesión?',
      text: '¿Estás seguro de que deseas salir del sistema?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#dc3545',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Sí, salir',
      cancelButtonText: 'Cancelar',
    })
    if (result.isConfirmed) {
      await logout()
    }
  }

  return (
    <CDropdown variant="nav-item" alignment="end">
      <CDropdownToggle className="py-0 pe-0 ms-0" caret={false}>
        <CAvatar src={userAvatar} size="md" />
      </CDropdownToggle>
      <CDropdownMenu className="pt-0">
        <CDropdownHeader className="bg-body-secondary text-body-secondary fw-semibold rounded-top mb-2">
          Cuenta
        </CDropdownHeader>
        {canAccessProfile && (
          <CDropdownItem onClick={() => navigate(PATHS.PERFIL_PATH)} style={{ cursor: 'pointer' }}>
            <CIcon icon={cilUser} className="me-2" />
            <span className="text-truncate">{userName}</span>
          </CDropdownItem>
        )}
        <CDropdownItem onClick={handleLogout} style={{ cursor: 'pointer' }}>
          <CIcon icon={cilAccountLogout} className="me-2" />
          {('Cerrar Sesión')}
        </CDropdownItem>
      </CDropdownMenu>
    </CDropdown>
  )
}

export default AppHeaderDropdown
