import apiClient from '@/Service/ApiClient'

const API_BASE_URL_PERSONA = `/tab-persona`

// ==========================================================================
// ==========================================================================
// PATH DASHBOARD /dashboard
// ==========================================================================
// ==========================================================================

export const PersonaNueva = async (params?: any) => {
  const { data } = await apiClient.get(`${API_BASE_URL_PERSONA}/personasNuevas`, { params })
  return data
}

export const AniosDisponibles = async () => {
  const { data } = await apiClient.get(`${API_BASE_URL_PERSONA}/aniosDisponibles`)
  return data
}

export const UsuActEG = async () => {
  const { data } = await apiClient.get(`${API_BASE_URL_PERSONA}/personasEG`)
  return data
}

// ==========================================================================
// ==========================================================================
// PATH REGISTRADOS, PRESTAMOS Y SANCIONADOS /usuarios/registrados, /biblioteca/prestamos y /biblioteca/sancionados
// ==========================================================================
// ==========================================================================

export const Personas = async (payload?: any, params?: any) => {
  const { data } = await apiClient.post(`${API_BASE_URL_PERSONA}/personasRegistradas`, payload, { params })
  return data
}
export const listarPersonas = Personas
export const PersonasRegistradas = Personas


// ==========================================================================
// ==========================================================================
// PATH REGISTRADOS /usuarios/registrados
// ==========================================================================
// ==========================================================================

export const verPersonas = async (id: string | number) => {
  const { data } = await apiClient.get(`${API_BASE_URL_PERSONA}/persona/${id}`)
  return data
}

export const ObtenerFotoPersona = async (
  id: string | number,
  signal?: AbortSignal,
): Promise<Blob> => {
  const { data } = await apiClient.get(`${API_BASE_URL_PERSONA}/persona/${id}/foto`, {
    responseType: 'blob',
    signal,
  })
  return data
}

export const CrearPersonas = async (personaData?: any) => {
  const { data } = await apiClient.post(`${API_BASE_URL_PERSONA}/persona`, personaData)
  return data
}

export const PersonasNueva = async (personaData?: any) => {
  const { data } = await apiClient.post(`${API_BASE_URL_PERSONA}/personaNew`, personaData)
  return data
}

export const ActualizarPersonaNueva = async (id: string | number, personaData?: any) => {
  if (personaData instanceof FormData) {
    if (!personaData.has('_method')) {
      personaData.append('_method', 'PUT')
    }
    const { data } = await apiClient.post(`${API_BASE_URL_PERSONA}/personaNew/${id}`, personaData)
    return data
  }
  const { data } = await apiClient.put(`${API_BASE_URL_PERSONA}/personaNew/${id}`, personaData)
  return data
}

export const PersonaEstado = async (id: string | number, estadoData?: any) => {
  const { data } = await apiClient.put(`${API_BASE_URL_PERSONA}/personaEstado/${id}`, estadoData)
  return data
}

export const EliminarPersona = async (id: string | number) => {
  const { data } = await apiClient.delete(`${API_BASE_URL_PERSONA}/persona/${id}`)
  return data
}

// ==========================================================================
// ==========================================================================
// PATH REGISTRADOS Y RENOVACIONES /usuarios/registrados y /usuarios/renovaciones
// ==========================================================================
// ==========================================================================


export const PersonasE = async (params?: any) => {
  const { data } = await apiClient.get(`${API_BASE_URL_PERSONA}/personasE`, { params })
  return data
}

export const AceptarInscripcionNew = async (inscripcionData?: any) => {
  const { data } = await apiClient.post(`${API_BASE_URL_PERSONA}/aceptarNew`, inscripcionData)
  return data
}

// ==========================================================================
// ==========================================================================
// PATH REPORTES DE USUARIOS /reportes/usuarios
// ==========================================================================
// ==========================================================================

export const ListarPersonaReport = async (params?: any) => {
  const { data } = await apiClient.get(`${API_BASE_URL_PERSONA}/personasReport`, { params })
  return data
}


export const PersonasActivasReport = async (params?: any) => {
  const { data } = await apiClient.get(`${API_BASE_URL_PERSONA}/personasReportActivas`, { params })
  return data
}

export const PersonasActivasMesReport = async (params?: any) => {
  const { data } = await apiClient.get(`${API_BASE_URL_PERSONA}/personasReportActivasMes`, { params })
  return data
}

export const PersonasRenovacionesReport = async (params?: any) => {
  const { data } = await apiClient.get(`${API_BASE_URL_PERSONA}/personasReportRenovaciones`, { params })
  return data
}

export const PersonasNuevasReport = async (params?: any) => {
  const { data } = await apiClient.get(`${API_BASE_URL_PERSONA}/personasReportNuevas`, { params })
  return data
}

export const PersonasMejoresReport = async (params?: any) => {
  const { data } = await apiClient.get(`${API_BASE_URL_PERSONA}/personasReportMejores`, { params })
  return data
}

export const PersonasSancionadasReport = async (params?: any) => {
  const { data } = await apiClient.get(`${API_BASE_URL_PERSONA}/personasReportSancionadas`, { params })
  return data
}

export const PersonasPendientesRenovacionReport = async (params?: any) => {
  const { data } = await apiClient.get(`${API_BASE_URL_PERSONA}/personasReportPendientesRenovacion`, { params })
  return data
}

export const PersonasVetadasReport = async (params?: any) => {
  const { data } = await apiClient.get(`${API_BASE_URL_PERSONA}/personasReportVetadas`, { params })
  return data
}



// DESCARGAR EXCEL DE LOS REPORTES DE PERSONAS    
 export const DescargarReporteExcelPersonas = async (archivo: string) => {
  const { data } = await apiClient.get(
    `${API_BASE_URL_PERSONA}/personasReport/descargar/${encodeURIComponent(archivo)}`,
    { responseType: 'blob' },
  )
  return data
}
