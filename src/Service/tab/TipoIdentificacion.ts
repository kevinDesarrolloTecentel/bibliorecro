import apiClient from "@/Service/ApiClient";

const API_BASE_URL_TIPOIDENTIFICACION = `/tab-tipoidentificacion`;

// ==========================================================================
// ==========================================================================
// PATH REGISTRADOS Y RENOVACIONES /usuarios/registrados y /usuarios/renovaciones
// ==========================================================================
// ==========================================================================

export const listarTipoIdentificacion = async () => {
    const { data } = await apiClient.get(`${API_BASE_URL_TIPOIDENTIFICACION}/tipoIdentificacions`);
    return data;
};
