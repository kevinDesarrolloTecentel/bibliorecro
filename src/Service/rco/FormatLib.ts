import apiClient from "@/Service/ApiClient";

const API_BASE_URL_FORMATLIB = `/v1/formatoLib`;

// ==========================================================================
// ==========================================================================
// PATH INVENTARIO /biblioteca/inventario
// ==========================================================================
// ==========================================================================

export const listarFormatLib = async () => {
    const { data } = await apiClient.get(`${API_BASE_URL_FORMATLIB}/formatos`);
    return data;
};
