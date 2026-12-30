
import React from 'react'

// Utilidades para formateo y manipulación de fechas en la aplicación.
export const formatFecha = (f: any): string => {
  if (!f) return 'No registrada'
  if (f === 'No registrada' || f === 'Sin inscripción') return f
  if (typeof f === 'string') {
    const trimmed = f.trim()
    if (
      !trimmed ||
      trimmed.startsWith('0000-00-00') ||
      trimmed.startsWith('0000') ||
      trimmed === '1969-12-31' ||
      trimmed.startsWith('1969-12-31')
    ) {
      return 'No registrada'
    }
    const clean = trimmed.includes('T') ? trimmed.split('T')[0] : trimmed.includes(' ') ? trimmed.split(' ')[0] : trimmed
    if (/^\d{4}-\d{2}-\d{2}$/.test(clean)) {
      const [y, m, d] = clean.split('-')
      const numY = Number(y)
      if (numY <= 0 || clean === '1969-12-31') return 'No registrada'
      return `${d}/${m}/${y}`
    }
    return clean
  }
  if (f instanceof Date && !isNaN(f.getTime())) {
    const y = f.getFullYear()
    if (y <= 0) return 'No registrada'
    const d = String(f.getDate()).padStart(2, '0')
    const m = String(f.getMonth() + 1).padStart(2, '0')
    return `${d}/${m}/${y}`
  }
  return String(f)
}

export const calcularFinUnAnio = (fecha: any): string | null => {
  if (!fecha) return null
  try {
    const s = String(fecha).trim()
    const clean = s.includes('T') ? s.split('T')[0] : s.includes(' ') ? s.split(' ')[0] : s
    if (/^\d{4}-\d{2}-\d{2}$/.test(clean)) {
      const [y, m, d] = clean.split('-')
      const nextYear = parseInt(y, 10) + 1
      return `${nextYear}-${m}-${d}`
    }
  } catch {
    return null
  }
  return null
}

// Convierte un string de fecha (YYYY-MM-DD, ISO o DD/MM/YYYY) a un objeto Date local
// con hora a mediodía para evitar cualquier desfase horario en CDatePicker.
export const aFechaLocal = (str?: string | null): Date | undefined => {
  if (!str) return undefined
  const match = String(str).match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (match) {
    const y = Number(match[1])
    const m = Number(match[2])
    const d = Number(match[3])
    return new Date(y, m - 1, d, 12, 0, 0)
  }
  const esMatch = String(str).match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})/)
  if (esMatch) {
    const d = Number(esMatch[1])
    const m = Number(esMatch[2])
    const y = Number(esMatch[3])
    return new Date(y, m - 1, d, 12, 0, 0)
  }
  return undefined
}

// Normaliza cualquier valor proveniente de un CDatePicker (Date, string o null)
// al formato estandarizado YYYY-MM-DD esperado por los modelos y la API.
export const parseDatePickerValue = (val: Date | string | null): string => {
  if (!val) return ''
  if (val instanceof Date) {
    if (isNaN(val.getTime())) return ''
    if (val.getHours() >= 18) {
      const y = val.getUTCFullYear()
      const m = String(val.getUTCMonth() + 1).padStart(2, '0')
      const d = String(val.getUTCDate()).padStart(2, '0')
      return `${y}-${m}-${d}`
    }
    const y = val.getFullYear()
    const m = String(val.getMonth() + 1).padStart(2, '0')
    const d = String(val.getDate()).padStart(2, '0')
    return `${y}-${m}-${d}`
  }
  if (typeof val === 'string') {
    const isoMatch = val.match(/^(\d{4})-(\d{2})-(\d{2})/)
    if (isoMatch) return `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`

    const esMatch = val.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})/)
    if (esMatch) {
      const d = esMatch[1].padStart(2, '0')
      const m = esMatch[2].padStart(2, '0')
      const y = esMatch[3]
      return `${y}-${m}-${d}`
    }

    const parsed = new Date(val)
    if (!isNaN(parsed.getTime())) {
      const y = parsed.getFullYear()
      const m = String(parsed.getMonth() + 1).padStart(2, '0')
      const d = String(parsed.getDate()).padStart(2, '0')
      return `${y}-${m}-${d}`
    }
  }
  return ''
}

// Calcula la edad en años a partir de una fecha de nacimiento
export const calcularEdad = (fecha: Date | string | null | undefined): number => {
  if (!fecha) return 0
  let birth: Date | null = null
  if (fecha instanceof Date) {
    birth = fecha
  } else if (typeof fecha === 'string') {
    const clean = fecha.includes('T') ? fecha.split('T')[0] : fecha.includes(' ') ? fecha.split(' ')[0] : fecha
    if (/^\d{4}-\d{2}-\d{2}$/.test(clean)) {
      const [y, m, d] = clean.split('-').map(Number)
      birth = new Date(y, m - 1, d)
    } else {
      const d = new Date(fecha)
      if (!isNaN(d.getTime())) birth = d
    }
  }
  if (!birth || isNaN(birth.getTime())) return 0
  const today = new Date()
  let age = today.getFullYear() - birth.getFullYear()
  const m = today.getMonth() - birth.getMonth()
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--
  }
  return age < 0 ? 0 : age
}

export const parseDateToTimestamp = (val: any): number => {
  if (!val) return 0
  if (val instanceof Date) return isNaN(val.getTime()) ? 0 : val.getTime()
  if (typeof val === 'number') return isNaN(val) ? 0 : val
  const s = String(val).trim()
  if (
    !s ||
    s === 'No registrada' ||
    s === 'Sin inscripción' ||
    s.startsWith('0000-00-00') ||
    s.startsWith('1970-01-01') ||
    s.startsWith('1969-12-31')
  ) {
    return 0
  }
  const dmy = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/)
  if (dmy) {
    const d = new Date(parseInt(dmy[3], 10), parseInt(dmy[2], 10) - 1, parseInt(dmy[1], 10))
    if (!isNaN(d.getTime())) return d.getTime()
  }
  const ymd = s.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})/)
  if (ymd) {
    const d = new Date(parseInt(ymd[3], 10), parseInt(ymd[2], 10) - 1, parseInt(ymd[1], 10))
    if (!isNaN(d.getTime())) return d.getTime()
  }
  const yearMatch = s.match(/\b(20[1-3]\d)\b/)
  if (yearMatch) {
    const year = parseInt(yearMatch[1], 10)
    return new Date(year, 0, 1).getTime()
  }
  const parsed = new Date(s.replace(' ', 'T')).getTime()
  if (!isNaN(parsed) && parsed > 0) return parsed
  return 0
}

/** Resalta en rojo el mes actual dentro del selector de meses de CDatePicker. */
export const renderCurrentMonthCell = (
  date: Date,
  meta: { isSelected: boolean },
): React.ReactNode => {
  const now = new Date()
  const isCurrentMonth =
    date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth()
  const rawLabel = date.toLocaleDateString('es-ES', { month: 'short' }).replace('.', '')
  const label = rawLabel.charAt(0).toUpperCase() + rawLabel.slice(1)

  if (isCurrentMonth && !meta.isSelected) {
    return React.createElement(
      'span',
      { style: { color: 'var(--cui-calendar-cell-today-color, #e55353)' } },
      label,
    )
  }
  return label
}

/** Resalta en rojo el año actual dentro del selector de años de CDatePicker. */
export const renderCurrentYearCell = (
  date: Date,
  meta: { isSelected: boolean },
): React.ReactNode => {
  const now = new Date()
  const year = date.getFullYear()

  if (year === now.getFullYear() && !meta.isSelected) {
    return React.createElement(
      'span',
      { style: { color: 'var(--cui-calendar-cell-today-color, #e55353)' } },
      year,
    )
  }
  return year
}

