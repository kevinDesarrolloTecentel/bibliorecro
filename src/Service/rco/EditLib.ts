import apiClient from "@/Service/ApiClient";

const API_BASE_URL_EDITLIB = `/v1/editorialLib`;


// ==========================================================================
// ==========================================================================
// PATH EDITORIALES /libro/editoriales
// ==========================================================================
// ==========================================================================

//accion btn_guardar_editorial
export const NuevaEditLib = async (payload?: any) => {
    const { data } = await apiClient.post(`${API_BASE_URL_EDITLIB}/editorial`, payload);
    return data;
};

//accion btn_actualizar_editorial
export const ActualizarEditLib = async (id: any, payload?: any) => {
    const { data } = await apiClient.put(`${API_BASE_URL_EDITLIB}/editorial/${id}`, payload);
    return data;
};

//accion btn_eliminar_editorial
export const EliminarEditLib = async (id: any) => {
    const { data } = await apiClient.delete(`${API_BASE_URL_EDITLIB}/editorial/${id}`);
    return data;
};


// ==========================================================================
// ==========================================================================
// PATH EDITORIALES E INVENTARIO /libro/editoriales y /biblioteca/inventario
// ==========================================================================
// ==========================================================================

export const ListarEditLib = async (params?: { page?: number; nombre?: string; per_page?: number }) => {
    const { data } = await apiClient.get(`${API_BASE_URL_EDITLIB}/editorials`, { params });
    return data;
};
