import apiClient from "@/Service/ApiClient";

const API_BASE_URL_TIPOLIB = `/v1/tipoLib`;

// ==========================================================================
// ==========================================================================
// PATH INVENTARIO /biblioteca/inventario
// ==========================================================================
// ==========================================================================

export const ListarTipoLib = async () => {
    const { data } = await apiClient.get(`${API_BASE_URL_TIPOLIB}/tipos`);
    return data;
};
