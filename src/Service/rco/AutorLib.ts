import apiClient from "@/Service/ApiClient";

const API_BASE_URL_AUTORLIB = `/v1/autorLib`

// ==========================================================================
// ==========================================================================
// PATH INVENTARIO /biblioteca/inventario
// ==========================================================================
// ==========================================================================

export const ListarAutorLib = async () => {
    const { data } = await apiClient.get(`${API_BASE_URL_AUTORLIB}/autors`)
    return data
}

// ==========================================================================
// ==========================================================================
// PATH AUTORES /libro/autores
// ==========================================================================
// ==========================================================================

export const Autores = async (params?: { page?: number; search?: string; per_page?: number }) => {
    const { data } = await apiClient.get(`${API_BASE_URL_AUTORLIB}/autores`, { params })
    return data
}

//accion btn_guardar_autor
export const NuevoAutorLib = async (payload?: any) => {
    const { data } = await apiClient.post(`${API_BASE_URL_AUTORLIB}/autor`, payload)
    return data
}

//accion btn_actualizar_autor
export const ActualizarAutorLib = async (id: any, payload?: any) => {
    const { data } = await apiClient.put(`${API_BASE_URL_AUTORLIB}/autor/${id}`, payload)
    return data
}

//accion btn_eliminar_autor
export const EliminarAutorLib = async (id: any) => {
    const { data } = await apiClient.delete(`${API_BASE_URL_AUTORLIB}/autor/${id}`)
    return data
}
