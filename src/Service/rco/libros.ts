import apiClient from "@/Service/ApiClient";

const API_BASE_URL_LIBROS = `/v1/libros`;

// ==========================================================================
// ==========================================================================
// PATH DASHBOARD /dashboard
// ==========================================================================
// ==========================================================================


export const ReporteIngresos = async (params?: any) => {
  const { data } = await apiClient.get(`${API_BASE_URL_LIBROS}/libros/reporte-ingresos`, { params });
  return data;
};


// ==========================================================================
// ==========================================================================
// PATH REPORTES DE INVENTARIO /reportes/inventario
// ==========================================================================
// ==========================================================================


export const listarLibros = async (params?: any) => {
  const { data } = await apiClient.get(`${API_BASE_URL_LIBROS}/librosC`, {
    params,
  });
  return data;
};


export const librosPorCategoria = async (params?: any) => {
  const { data } = await apiClient.get(`${API_BASE_URL_LIBROS}/libroscategoria`, { params });
  return data;
};


export const librosBaja = async (params?: any) => {
  const { data } = await apiClient.get(`${API_BASE_URL_LIBROS}/librosbaja`, { params });
  return data;
};


// ==========================================================================
// ==========================================================================
// PATH REPORTES DE TEJUELOS /reportes/tejuelos
// ==========================================================================
// ==========================================================================


export const librosPDF = async (params?: any) => {
  const { data } = await apiClient.get(`${API_BASE_URL_LIBROS}/pdf`, { params });
  return data;
};


// ==========================================================================
// ==========================================================================
// PATH INVENTARIO /biblioteca/inventario
// ==========================================================================
// ==========================================================================


export const VerLibros = async (id: any) => {
  const { data } = await apiClient.get(`${API_BASE_URL_LIBROS}/libro/${id}`);
  return data;
};


export const NuevoLibro = async (payload?: any) => {
  const { data } = await apiClient.post(`${API_BASE_URL_LIBROS}/libro`, payload);
  return data;
};


export const ActualizarLibro = async (id: any, payload?: any) => {
  if (payload instanceof FormData) {
    if (!payload.has('_method')) {
      payload.append('_method', 'PUT');
    }
    const { data } = await apiClient.post(`${API_BASE_URL_LIBROS}/libro/${id}`, payload);
    return data;
  }
  const { data } = await apiClient.put(`${API_BASE_URL_LIBROS}/libro/${id}`, payload);
  return data;
};


export const ActivarLibro = async (id: any, payload?: any) => {
  const body = payload ?? {
    ESTADO_LIBROS: 1,
    estado: 1,
    estado_libros: 1,
    ESTADO_LIBRO: 1,
    ESTADO: 1,
  };
  const { data } = await apiClient.put(`${API_BASE_URL_LIBROS}/libro/${id}/activar`, body);
  return data;
};


export const EliminarLibro = async (id: any) => {
  const { data } = await apiClient.delete(`${API_BASE_URL_LIBROS}/libro/${id}`);
  return data;
};


// ==========================================================================
// ==========================================================================
// PATH INVENTARIO Y PRESTAMOS /biblioteca/inventario y /biblioteca/prestamos
// ==========================================================================
// ==========================================================================


export const BuscarLibros = async (payload?: any, params?: any) => {
  const { data } = await apiClient.post(
    `${API_BASE_URL_LIBROS}/librosNew`,
    payload,
    { params },
  );
  return data;
};


export const ActualizarEstado = async (id: any, payload?: any) => {
  const body = payload ?? {
    ESTADO_LIBROS: 0
  };
  const { data } = await apiClient.put(`${API_BASE_URL_LIBROS}/estado/${id}`, body);
  return data;
};


// DESCARGAR EXCEL DE LOS REPORTES DE LIBROS
 export const DescargarReporteExcelLibros = async (archivo: string) => {
  const { data } = await apiClient.get(
    `${API_BASE_URL_LIBROS}/librosC/descargar/${encodeURIComponent(archivo)}`,
    { responseType: 'blob' },
  )
  return data
}

