import apiClient from "@/Service/ApiClient";

const API_BASE_URL_LIBROCAT = `/v1/categoriaLib`


// ==========================================================================
// ==========================================================================
// PATH CATEGORIAS /libro/categorias
// ==========================================================================
// ==========================================================================

//accion btn_guardar_categoria
export const NuevaCatLib = async (payload?: any) => {
  const { data } = await apiClient.post(`${API_BASE_URL_LIBROCAT}/categoria`, payload)
  return data
}

//accion btn_actualizar_categoria
export const ActualizarCatLib = async (id: any, payload?: any) => {
  const { data } = await apiClient.put(`${API_BASE_URL_LIBROCAT}/categoria/${id}`, payload)
  return data
}

//accion btn_eliminar_categoria
export const EliminarCatLib = async (id: any) => {
  const { data } = await apiClient.delete(`${API_BASE_URL_LIBROCAT}/categoria/${id}`)
  return data
}

// ==========================================================================
// ==========================================================================
// PATH CATEGORIAS, INVENTARIO Y REPORTES /libro/categorias, /biblioteca/inventario y /reportes/inventario
// ==========================================================================
// ==========================================================================

export const CatLibros = async (params?: { page?: number; nombre?: string; per_page?: number }) => {
  const { data } = await apiClient.get(`${API_BASE_URL_LIBROCAT}/categorias`, { params })
  return data
}
