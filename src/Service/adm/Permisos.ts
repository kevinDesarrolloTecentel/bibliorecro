import apiClient  from "@/Service/ApiClient"

const API_BASE_URL_SEGURIDAD = `/admin-seguridad`

// ==========================================================================
// ==========================================================================                                                                         //
//  GLOBAL MIS-PERMISOS                         
// ==========================================================================                                                                       //
// ==========================================================================

export const obtenerMisPermisos = async () => {
  const { data } = await apiClient.get(`${API_BASE_URL_SEGURIDAD}/mis-permisos`)
  return data
}


// ==========================================================================
// ==========================================================================                                                                         //
// PATH PERMISOS Y ROLES /administracion/permisosyroles                        
// ==========================================================================                                                                       //
// ==========================================================================

export const obtenerCatalogo = async () => {
  const { data } = await apiClient.get(`${API_BASE_URL_SEGURIDAD}/catalogo`)
  return data
}

export const obtenerPermisosRol = async (idRol: string | number) => {
  const { data } = await apiClient.get(`${API_BASE_URL_SEGURIDAD}/roles/${idRol}/permisos`)
  return data
}

// accion btn_checkbox_permisos
export const guardarPermisosRol = async (
  idRol: string | number,
  payload: any,
) => {
  const { data } = await apiClient.put(`${API_BASE_URL_SEGURIDAD}/roles/${idRol}/permisos`, payload)
  return data
}

// accion btn_guardar_rol
export const crearRol = async (rolData?: any) => {
  const { data } = await apiClient.post(`${API_BASE_URL_SEGURIDAD}/roles`, rolData)
  return data
}

// accion btn_actualizar_rol
export const actualizarRol = async (id: string | number, rolData?: any) => {
  const { data } = await apiClient.put(`${API_BASE_URL_SEGURIDAD}/roles/${id}`, rolData)
  return data
}

//accion btn_eliminar_rol
export const eliminarRol = async (id: string | number) => {
  const { data } = await apiClient.delete(`${API_BASE_URL_SEGURIDAD}/roles/${id}`)
  return data
}


// ==========================================================================
// ==========================================================================
// PATH USUARIOS /administracion/usuarios
// ==========================================================================
// ==========================================================================

// accion btn_checkbox_roles
export const asignarRolesUsuario = async (
  idUsuario: string | number,
  roles: (number | string)[],
) => {
  const cleanRoles = roles.map(Number).filter((n) => !isNaN(n) && n > 0)
  const { data } = await apiClient.put(
    `${API_BASE_URL_SEGURIDAD}/usuarios/${idUsuario}/roles`,
    {
      ROLES: cleanRoles,
    },
  )
  return data
}


export const listarUsuariosConRoles = async () => {
  const { data } = await apiClient.get(`${API_BASE_URL_SEGURIDAD}/usuariosL`)
  return data
}


// ==========================================================================
// ==========================================================================                                                                         //
// PATH USUARIOS y PERMISOS Y ROLES /administracion/usuarios y /administracion/permisosyroles
// ==========================================================================                                                                       //
// ==========================================================================


export const listarRoles = async () => {
  const { data } = await apiClient.get(`${API_BASE_URL_SEGURIDAD}/roles`)
  return data
}