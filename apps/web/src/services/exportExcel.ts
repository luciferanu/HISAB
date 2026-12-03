import * as XLSX from 'xlsx';
import { ProjectField, Project, ProjectRecord } from '@hisab/shared';

export interface ExportExcelOptions {
  project: Project;
  records: ProjectRecord[];
  filename?: string;
}

export interface ExcelPreviewData {
  headers: string[];
  rows: Record<string, string | number | boolean>[];
  filename: string;
}

function formatCellValue(value: unknown, field: ProjectField): string | number | boolean {
  if (value === undefined || value === null || value === '') {
    return '';
  }

  switch (field.type) {
    case 'currency':
    case 'number': {
      const num = Number(value);
      return Number.isNaN(num) ? String(value) : num;
    }
    case 'checkbox':
      return Boolean(value) ? 'Yes' : 'No';
    case 'date': {
      const d = new Date(String(value));
      return Number.isNaN(d.getTime()) ? String(value) : d.toISOString().split('T')[0];
    }
    default:
      return String(value);
  }
}

export function buildExcelPreviewData({ project, records, filename }: ExportExcelOptions): ExcelPreviewData {
  const fields = [...project.fields].sort((a, b) => a.order - b.order);

  const rows = records.map((record, index) => {
    const data = record.data ?? record.values ?? {};
    const row: Record<string, string | number | boolean> = {
      '#': index + 1,
    };

    for (const field of fields) {
      row[field.name] = formatCellValue(data[field.id], field);
    }

    row['Created At'] = record.createdAt
      ? new Date(record.createdAt).toLocaleDateString('en-IN')
      : '';

    return row;
  });

  if (records.length > 0) {
    const totalsRow: Record<string, string | number | boolean> = {
      '#': 'Total',
    };

    for (const field of fields) {
      if (field.type === 'currency' || field.type === 'number') {
        const sum = records.reduce((acc, rec) => {
          const data = rec.data ?? rec.values ?? {};
          const val = Number(data[field.id] ?? 0);
          return acc + (Number.isNaN(val) ? 0 : val);
        }, 0);
        totalsRow[field.name] = sum;
      } else {
        totalsRow[field.name] = '';
      }
    }
    totalsRow['Created At'] = `${records.length} record(s)`;
    rows.push(totalsRow);
  }

  const headers =
    rows.length > 0 ? Object.keys(rows[0]) : ['#', ...fields.map((f) => f.name), 'Created At'];

  const safeFileName =
    filename ||
    `${(project.name || 'hisab-export').toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${new Date().toISOString().split('T')[0]}.xlsx`;

  return { headers, rows, filename: safeFileName };
}

function buildWorkbook(project: Project, headers: string[], rows: Record<string, string | number | boolean>[]) {
  const worksheet = XLSX.utils.json_to_sheet(rows);
  worksheet['!cols'] = headers.map((header) => {
    const maxLen = Math.max(
      header.length,
      ...rows.map((r) => String(r[header] ?? '').length)
    );
    return { wch: Math.min(Math.max(maxLen + 3, 10), 40) };
  });

  const workbook = XLSX.utils.book_new();
  const safeSheetName = (project.name || 'Records').replace(/[\\/?*[\]:]/g, '').slice(0, 31) || 'Records';
  XLSX.utils.book_append_sheet(workbook, worksheet, safeSheetName);
  return workbook;
}

export function buildExcelBlob(options: ExportExcelOptions): { blob: Blob; filename: string } {
  const { headers, rows, filename } = buildExcelPreviewData(options);
  const workbook = buildWorkbook(options.project, headers, rows);
  const wbout = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([wbout], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  return { blob, filename };
}

export function exportProjectToExcel(options: ExportExcelOptions): void {
  const { headers, rows, filename } = buildExcelPreviewData(options);
  const workbook = buildWorkbook(options.project, headers, rows);
  XLSX.writeFile(workbook, filename);
}
