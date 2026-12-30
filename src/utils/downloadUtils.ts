
import Swal from 'sweetalert2'

// Extrae la URL o nombre de archivo Excel desde la respuesta del backend
export const extraerRutaExcel = (data: any): string | null => {
  return data?.excel?.url || data?.excel?.nombre
}

// Descarga un archivo Blob en el navegador con el nombre indicado
export const descargarBlob = (blob: BlobPart, nombreArchivo: string): void => {
  const blobUrl = window.URL.createObjectURL(new Blob([blob]))
  const link = document.createElement('a')
  link.href = blobUrl
  link.setAttribute('download', nombreArchivo)
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.URL.revokeObjectURL(blobUrl)
}

// Descarga un reporte llamando al endpoint específico (Blob) a partir del nombre o URL recibida
export const descargarReporteDesdeApi = async (
  fetcher: (archivo: string) => Promise<BlobPart>,
  downloadLink: string,
): Promise<void> => {
  try {
    const archivo = String(downloadLink).split('/').pop() || String(downloadLink)
    const blob = await fetcher(archivo)
    descargarBlob(blob, archivo)
  } catch (error) {
    console.error('Error al descargar reporte:', error)
    Swal.fire({
      icon: 'error',
      title: 'Error al descargar',
      text: 'No se pudo descargar el archivo Excel del reporte.',
      confirmButtonColor: '#dc3545',
      confirmButtonText: 'Entendido',
    })
  }
}