import apiClient from "@/Service/ApiClient";

const API_BASE_URL_GENERO = `/tab-genero`;

// ==========================================================================
// ==========================================================================
// PATH REGISTRADOS, RENOVACIONES Y REPORTES /usuarios/registrados, /usuarios/renovaciones y /reportes/usuarios
// ==========================================================================
// ==========================================================================

export const ListarGenero = async () => {
    const { data } = await apiClient.get(`${API_BASE_URL_GENERO}/generos`);
    return data;
};
