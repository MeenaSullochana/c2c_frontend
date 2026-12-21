/**
 * Reads the company-category sheet (.xlsx or .csv) in the browser and turns it into plain rows
 * for the API. Expected columns: Bank Name, Company Name, Company Category.
 */

export type CompanyImportRow = {
  /** Spreadsheet row number (header = row 1) so API errors point at the right line. */
  row: number;
  bankName: string;
  companyName: string;
  companyCategory: string;
};

export type ParsedCompanySheet = {
  rows: CompanyImportRow[];
  /** Human column names that were not found in the header row. */
  missingColumns: string[];
};

const COLUMN_ALIASES = {
  bankName: ['bankname', 'bank'],
  companyName: ['companyname', 'company'],
  companyCategory: ['companycategory', 'category'],
} as const;

const COLUMN_LABELS: Record<keyof typeof COLUMN_ALIASES, string> = {
  bankName: 'Bank Name',
  companyName: 'Company Name',
  companyCategory: 'Company Category',
};

export const COMPANY_TEMPLATE_CSV =
  'Bank Name,Company Name,Company Category\r\nHDFC Bank,Sample Company Pvt Ltd,Category A\r\nICICI Bank,Another Company Ltd,Category B\r\n';

function normalizeHeader(value: unknown): string {
  return String(value ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

function cellText(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).trim();
}

/** Turns a header + data matrix (array of rows) into import rows. Blank rows are skipped. */
export function rowsFromMatrix(matrix: unknown[][]): ParsedCompanySheet {
  if (matrix.length === 0) {
    return { rows: [], missingColumns: Object.values(COLUMN_LABELS) };
  }

  const headers = matrix[0].map(normalizeHeader);
  const indexes = {} as Record<keyof typeof COLUMN_ALIASES, number>;
  const missingColumns: string[] = [];
  (Object.keys(COLUMN_ALIASES) as Array<keyof typeof COLUMN_ALIASES>).forEach((key) => {
    const index = headers.findIndex((header) => (COLUMN_ALIASES[key] as readonly string[]).includes(header));
    indexes[key] = index;
    if (index < 0) missingColumns.push(COLUMN_LABELS[key]);
  });
  if (missingColumns.length > 0) {
    return { rows: [], missingColumns };
  }

  const rows: CompanyImportRow[] = [];
  matrix.slice(1).forEach((cells, offset) => {
    const bankName = cellText(cells[indexes.bankName]);
    const companyName = cellText(cells[indexes.companyName]);
    const companyCategory = cellText(cells[indexes.companyCategory]);
    if (!bankName && !companyName && !companyCategory) return;
    rows.push({ row: offset + 2, bankName, companyName, companyCategory });
  });
  return { rows, missingColumns: [] };
}

/** Minimal RFC-4180 CSV reader (quotes, escaped quotes, commas/newlines inside quotes). */
export function parseCsvMatrix(text: string): string[][] {
  const matrix: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;
  const source = text.replace(/^\uFEFF/, '');

  for (let i = 0; i < source.length; i += 1) {
    const char = source[i];
    if (inQuotes) {
      if (char === '"' && source[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        cell += char;
      }
    } else if (char === '"') {
      inQuotes = true;
    } else if (char === ',') {
      row.push(cell);
      cell = '';
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && source[i + 1] === '\n') i += 1;
      row.push(cell);
      matrix.push(row);
      row = [];
      cell = '';
    } else {
      cell += char;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    matrix.push(row);
  }
  return matrix;
}

export class UnsupportedFileError extends Error {
  constructor() {
    super('company.file_unsupported');
  }
}

export async function parseCompanyFile(file: File): Promise<ParsedCompanySheet> {
  const name = file.name.toLowerCase();
  if (name.endsWith('.csv')) {
    return rowsFromMatrix(parseCsvMatrix(await file.text()));
  }
  if (name.endsWith('.xlsx')) {
    // Loaded on demand so the Excel reader is not part of the main bundle.
    const { default: readXlsxFile } = await import('read-excel-file');
    return rowsFromMatrix((await readXlsxFile(file)) as unknown[][]);
  }
  throw new UnsupportedFileError();
}

export function downloadCompanyTemplate(): void {
  const blob = new Blob([COMPANY_TEMPLATE_CSV], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'company-category-template.csv';
  anchor.click();
  URL.revokeObjectURL(url);
}
