import apiClient from "@/Service/ApiClient"

const API_BASE_URL = `/adm-user`

// ==========================================================================
// ==========================================================================                                                                         //
//  GLOBALES LOGIN Y EL LOGOUT                         
// ==========================================================================                                                                       //
// ==========================================================================


export const login = async (credentials?: any) => {
  const { data } = await apiClient.post(`${API_BASE_URL}/login`, credentials)
  return data
}


export const logout = async () => {
  const { data } = await apiClient.post(`${API_BASE_URL}/logout`)
  return data
}


// ==========================================================================
// ==========================================================================                                                                         //
//  PATH DE PERFIL  /perfil                         
// ==========================================================================                                                                       //
// ==========================================================================


export const perfil = async () => {
  const { data } = await apiClient.get(`${API_BASE_URL}/perfil`)
  return data
}

// accion btn_guardar_perfil
export const actualizarPerfil = async (userData?: any) => {
  const { data } = await apiClient.put(`${API_BASE_URL}/perfil/actualizar`, userData)
  return data
}


// ==========================================================================
// ==========================================================================                                                                         //
//  PATH DE USUARIOS /administracion/usuarios                      
// ==========================================================================                                                                       //
// ==========================================================================

// accion btn_guardar_usuario
export const crear = async (userData?: any) => {
  const { data } = await apiClient.post(`${API_BASE_URL}/crear`, userData)
  return data
}

// accion btn_actualizar_usuario
export const actualizar = async (id: string | number, userData?: any) => {
  const { data } = await apiClient.put(`${API_BASE_URL}/actualizar/${id}`, userData)
  return data
}

// accion btn_eliminar_usuario
export const eliminar = async (id: string | number) => {
  const { data } = await apiClient.delete(`${API_BASE_URL}/eliminar/${id}`)
  return data
}