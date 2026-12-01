import apiClient from "@/Service/ApiClient";

const API_BASE_URL_ESTADOCIVIL = `/tab-estadoCivil`;

// ==========================================================================
// ==========================================================================
// PATH REGISTRADOS Y RENOVACIONES /usuarios/registrados y /usuarios/renovaciones
// ==========================================================================
// ==========================================================================

export const ListarEstadoCivil = async () => {
    const { data } = await apiClient.get(`${API_BASE_URL_ESTADOCIVIL}/estadoCivils`);
    return data;
};
