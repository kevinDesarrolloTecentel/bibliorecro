import apiClient from "@/Service/ApiClient";

const API_BASE_URL_NACIONALIDAD = `/tab-nacionalidad`;

// ==========================================================================
// ==========================================================================
// PATH REGISTRADOS Y RENOVACIONES /usuarios/registrados y /usuarios/renovaciones
// ==========================================================================
// ==========================================================================

export const ListarNacionalidad = async () => {
    const { data } = await apiClient.get(`${API_BASE_URL_NACIONALIDAD}/nacionalidads`);
    return data;
};
