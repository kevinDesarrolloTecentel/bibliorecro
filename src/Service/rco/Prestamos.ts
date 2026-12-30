import apiClient from "@/Service/ApiClient";

const API_BASE_URL_PRESTAMOS = `/v1/prestamos`;

// ==========================================================================
// ==========================================================================
// PATH DASHBOARD /dashboard
// ==========================================================================
// ==========================================================================

export const DashTotalPres = async (params?: any) => {
    const { data } = await apiClient.get(`${API_BASE_URL_PRESTAMOS}/dashboard/totales`, { params });
    return data;
};

// ==========================================================================
// ==========================================================================
// PATH PRESTAMOS /biblioteca/prestamos
// ==========================================================================
// ==========================================================================

export const NuevoPrestamo = async (payload?: any) => {
    const { data } = await apiClient.post(`${API_BASE_URL_PRESTAMOS}/nuevo`, payload);
    return data;
};

export const CambioEstado = async (id: any, payload?: any) => {
    const { data } = await apiClient.put(`${API_BASE_URL_PRESTAMOS}/${id}/estado`, payload);
    return data;
};

export const CambioEstadoSancion = async (id: any, payload?: any) => {
    const { data } = await apiClient.put(`${API_BASE_URL_PRESTAMOS}/${id}/sancion`, payload);
    return data;
};

export const ExtenderFecha = async (id: any, payload?: any) => {
    const { data } = await apiClient.put(`${API_BASE_URL_PRESTAMOS}/${id}/extender`, payload);
    return data;
};

export const CambioEstadoLibro = async (id: any, payload?: any) => {
    const { data } = await apiClient.put(`${API_BASE_URL_PRESTAMOS}/${id}/danado`, payload);
    return data;
};

// ==========================================================================
// ==========================================================================
// PATH SANCIONADOS /biblioteca/sancionados
// ==========================================================================
// ==========================================================================

export const QuitarSancion = async (idSancion: any, payload?: any) => {
    const { data } = await apiClient.put(`${API_BASE_URL_PRESTAMOS}/sanciones/${idSancion}/quitar`, payload || {});
    return data;
};

export const SancionarDePorVida = async (payload?: any) => {
    const { data } = await apiClient.post(`${API_BASE_URL_PRESTAMOS}/sancionar-de-por-vida`, payload || {});
    return data;
};

// ==========================================================================
// ==========================================================================
// PATH REPORTES DE PRESTAMOS /reportes/prestamos
// ==========================================================================
// ==========================================================================

export const Pendientes = async (params?: any) => {
    const { data } = await apiClient.get(`${API_BASE_URL_PRESTAMOS}/pendientes`, { params });
    return data;
};

export const Caducados = async (params?: any) => {
    const { data } = await apiClient.get(`${API_BASE_URL_PRESTAMOS}/caducados`, { params });
    return data;
};

export const Hoy = async (params?: any) => {
    const { data } = await apiClient.get(`${API_BASE_URL_PRESTAMOS}/hoy`, { params });
    return data;
};

export const Mes = async (params?: any) => {
    const { data } = await apiClient.get(`${API_BASE_URL_PRESTAMOS}/mes`, { params });
    return data;
};

export const Anio = async (params?: any) => {
    const { data } = await apiClient.get(`${API_BASE_URL_PRESTAMOS}/anio`, { params });
    return data;
};

export const ExtensionesPrestamos = async (params?: any) => {
    const { data } = await apiClient.get(`${API_BASE_URL_PRESTAMOS}/extensiones`, { params });
    return data;
};

// ==========================================================================
// ==========================================================================
// PATH REPORTES DE USUARIOS /reportes/usuarios
// ==========================================================================
// ==========================================================================

export const listarPrestamosCedula = async (params?: any) => {
    const { data } = await apiClient.get(`${API_BASE_URL_PRESTAMOS}/reporte-por-cedula`, { params });
    return data;
};


// ==========================================================================
// ==========================================================================
// PATH PRESTAMOS Y REGISTRADOS /biblioteca/prestamos y /usuarios/registrados
// ==========================================================================
// ==========================================================================

export const buscarPrestamos = async (busqueda: string = '', page: number = 1) => {
    const params: any = { page };
    if (busqueda && busqueda.trim()) {
        params.busqueda = busqueda.trim();
    }
    const { data } = await apiClient.get(`${API_BASE_URL_PRESTAMOS}/buscar`, { params });
    return data;
};



// DESCARGAR EXCEL DE LOS REPORTES DE PRESTAMOS
 export const DescargarReporteExcelPrestamos = async (archivo: string) => {
  const { data } = await apiClient.get(
    `${API_BASE_URL_PRESTAMOS}/reportes/descargar/${encodeURIComponent(archivo)}`,
    { responseType: 'blob' },
  )
  return data
}