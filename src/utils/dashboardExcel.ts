import type { CellObject, Row, SheetOptions } from 'write-excel-file/browser'

interface ExcelReportOptions {
  nombreArchivo: string
  tituloPrincipal: string
  subtituloFiltro: string
  totalRegistros: number | string
  headers: string[]
  rows: (string | number)[][]
}

const CENTERED_COLUMN_INDICES = new Set([0, 1, 5])

const DATA_CELL_BORDER = {
  topBorderStyle: 'thin' as const,
  topBorderColor: '#E0E0E0',
  bottomBorderStyle: 'thin' as const,
  bottomBorderColor: '#E0E0E0',
  leftBorderStyle: 'thin' as const,
  leftBorderColor: '#E0E0E0',
  rightBorderStyle: 'thin' as const,
  rightBorderColor: '#E0E0E0',
}

const HEADER_CELL_BORDER = {
  topBorderStyle: 'thin' as const,
  topBorderColor: '#B0C4DE',
  bottomBorderStyle: 'medium' as const,
  bottomBorderColor: '#0F2C59',
  leftBorderStyle: 'thin' as const,
  leftBorderColor: '#B0C4DE',
  rightBorderStyle: 'thin' as const,
  rightBorderColor: '#B0C4DE',
}

/** Construye una fila de encabezado combinada (con filas nulas si `rowSpan > 1`). */
const buildMergedBannerRows = (
  value: string,
  totalCols: number,
  cellStyle: Omit<CellObject, 'value' | 'type' | 'columnSpan' | 'rowSpan'>,
  rowSpan: number = 1,
): Row[] => {
  const firstRow: Row = [
    {
      value,
      type: String,
      columnSpan: totalCols,
      ...(rowSpan > 1 ? { rowSpan } : {}),
      ...cellStyle,
    },
    ...Array.from({ length: Math.max(0, totalCols - 1) }, () => null),
  ]

  const extraRows: Row[] = Array.from({ length: Math.max(0, rowSpan - 1) }, () =>
    Array.from({ length: totalCols }, () => null),
  )

  return [firstRow, ...extraRows]
}

/** Construye la fila de encabezados de la tabla. */
const buildHeaderRow = (headers: string[]): Row =>
  headers.map((header) => ({
    value: header,
    type: String,
    height: 26,
    align: 'center',
    alignVertical: 'center',
    fontSize: 11,
    fontWeight: 'bold',
    textColor: '#FFFFFF',
    backgroundColor: '#1E5E9C',
    ...HEADER_CELL_BORDER,
  }))

/** Construye las filas de datos con el formato y alineación por columna. */
const buildDataRows = (rows: (string | number)[][]): Row[] =>
  rows.map((rowValues) =>
    rowValues.map((rawVal, colIdx) => {
      const isCentered = CENTERED_COLUMN_INDICES.has(colIdx)
      const isNumber = typeof rawVal === 'number' && !Number.isNaN(rawVal)

      const baseStyle = {
        height: 20,
        fontSize: 10,
        align: isCentered ? ('center' as const) : ('left' as const),
        alignVertical: 'center' as const,
        ...(isCentered ? {} : { indent: 1 }),
        ...DATA_CELL_BORDER,
      }

      return isNumber
        ? { value: rawVal, type: Number, ...baseStyle }
        : { value: String(rawVal ?? ''), type: String, ...baseStyle }
    }),
  )

/** Calcula el ancho óptimo de cada columna en función de encabezados y datos. */
const computeColumnWidths = (
  headers: string[],
  rows: (string | number)[][],
): NonNullable<SheetOptions<Blob>['columns']> =>
  headers.map((header, colIdx) => {
    let maxLength = Math.max(12, String(header ?? '').length)
    for (const row of rows) {
      const len = row[colIdx] !== undefined && row[colIdx] !== null ? String(row[colIdx]).length : 0
      if (len > maxLength) maxLength = len
    }
    return { width: Math.min(maxLength + 4, 45) }
  })

/** Genera y descarga el reporte Excel estilizado del Dashboard usando `write-excel-file`. */
export const generarExcelEstilizado = async ({
  nombreArchivo,
  tituloPrincipal,
  subtituloFiltro,
  totalRegistros,
  headers,
  rows,
}: ExcelReportOptions): Promise<void> => {
  const writeXlsxFile = (await import('write-excel-file/browser')).default
  const totalCols = Math.max(1, headers.length)

  const now = new Date()
  const fechaGen = `${now.toLocaleDateString('es-EC')} ${now.toLocaleTimeString('es-EC', {
    hour: '2-digit',
    minute: '2-digit',
  })}`

  const sheetData: Row[] = [
    // Filas 1-3: Título principal
    ...buildMergedBannerRows(
      tituloPrincipal.toUpperCase(),
      totalCols,
      {
        align: 'center',
        alignVertical: 'center',
        fontSize: 16,
        fontWeight: 'bold',
        textColor: '#FFFFFF',
        backgroundColor: '#1B365D',
      },
      3,
    ),
    // Fila 4: Subtítulo de filtros
    ...buildMergedBannerRows(subtituloFiltro, totalCols, {
      align: 'left',
      alignVertical: 'center',
      indent: 1,
      fontSize: 10,
      fontWeight: 'bold',
      textColor: '#333333',
      backgroundColor: '#EBF3FB',
    }),
    // Fila 5: Total y fecha de generación
    ...buildMergedBannerRows(
      `Total de registros: ${totalRegistros} | Generado: ${fechaGen}`,
      totalCols,
      {
        align: 'left',
        alignVertical: 'center',
        indent: 1,
        fontSize: 9,
        textColor: '#555555',
        backgroundColor: '#EBF3FB',
      },
    ),
    // Fila 6: Espacio en blanco
    [{ value: '', type: String, height: 8 }],
    // Fila 7: Encabezados de tabla
    buildHeaderRow(headers),
    // Filas 8+: Datos
    ...buildDataRows(rows),
  ]

  const fileName = nombreArchivo.endsWith('.xlsx') ? nombreArchivo : `${nombreArchivo}.xlsx`

  await writeXlsxFile(
    sheetData,
    {
      sheet: 'Reporte',
      showGridLines: true,
      columns: computeColumnWidths(headers, rows),
      autoFilter: {
        from: { row: 7, column: 1 },
        to: { row: 7, column: totalCols },
      },
    },
    { fontFamily: 'Calibri', worker: false },
  ).toFile(fileName)
}
