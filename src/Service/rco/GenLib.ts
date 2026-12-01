import apiClient from "@/Service/ApiClient";

const API_BASE_URL_GENLIB = `/v1/generoLib`


// ==========================================================================
// ==========================================================================
// PATH GENEROS /libro/generos
// ==========================================================================
// ==========================================================================


//accion btn_guardar_genero
export const NuevoGenLib = async (payload?: any) => {
    const { data } = await apiClient.post(`${API_BASE_URL_GENLIB}/generoLi`, payload)
    return data
}

//accion btn_actualizar_genero
export const ActualizarGenLib = async (id: any, payload?: any) => {
    const { data } = await apiClient.put(`${API_BASE_URL_GENLIB}/generoLi/${id}`, payload)
    return data
}

//accion btn_eliminar_genero
export const EliminarGenLib = async (id: any) => {
    const { data } = await apiClient.delete(`${API_BASE_URL_GENLIB}/generoLi/${id}`)
    return data
}


// ==========================================================================
// ==========================================================================
// PATH GENEROS E INVENTARIO /libro/generos y /biblioteca/inventario
// ==========================================================================
// ==========================================================================

export const ListarGeneroLib = async (params?: { page?: number; nombre?: string; per_page?: number }) => {
    const { data } = await apiClient.get(`${API_BASE_URL_GENLIB}/generosLib`, { params })
    return data
}