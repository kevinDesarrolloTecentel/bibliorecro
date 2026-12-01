import apiClient from "@/Service/ApiClient";

const API_BASE_URL_PROVEEDORLIB = `/v1/proveedorLib`


// ==========================================================================
// ==========================================================================
// PATH PROVEEDORES /libro/proveedores
// ==========================================================================
// ==========================================================================

export const NuevoProvLib = async (payload?: any) => {
    const { data } = await apiClient.post(`${API_BASE_URL_PROVEEDORLIB}/proveedor`, payload)
    return data
}

export const ActualizarProvLib = async (id: any, payload?: any) => {
    const { data } = await apiClient.put(`${API_BASE_URL_PROVEEDORLIB}/proveedor/${id}`, payload)
    return data
}

export const EliminarProvLib = async (id: any) => {
    const { data } = await apiClient.delete(`${API_BASE_URL_PROVEEDORLIB}/proveedor/${id}`)
    return data
}


// ==========================================================================
// ==========================================================================
// PATH PROVEEDORES E INVENTARIO /libro/proveedores y /biblioteca/inventario
// ==========================================================================
// ==========================================================================

export const ListarProveedorLib = async (params?: { page?: number; nombre?: string; per_page?: number }) => {
    const { data } = await apiClient.get(`${API_BASE_URL_PROVEEDORLIB}/proveedores`, { params })
    return data
}