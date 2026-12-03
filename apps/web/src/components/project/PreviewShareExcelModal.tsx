import React, { useMemo } from 'react';
import { Project, ProjectRecord } from '@hisab/shared';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { useToast } from '../ui/Toast';
import {
  buildExcelBlob,
  buildExcelPreviewData,
  exportProjectToExcel,
} from '@/services/exportExcel';
import { Download, Mail, MessageCircle, FileSpreadsheet } from 'lucide-react';

export interface PreviewShareExcelModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: Project;
  records: ProjectRecord[];
}

export const PreviewShareExcelModal: React.FC<PreviewShareExcelModalProps> = ({
  isOpen,
  onClose,
  project,
  records,
}) => {
  const toast = useToast();

  const preview = useMemo(
    () => buildExcelPreviewData({ project, records }),
    [project, records]
  );

  const summaryText = useMemo(() => {
    const totalRow = records.length > 0 ? preview.rows[preview.rows.length - 1] : null;
    const totalSummary = totalRow
      ? preview.headers
          .filter((h) => h !== '#' && h !== 'Created At' && totalRow[h] !== '')
          .map((h) => `${h}: ${totalRow[h]}`)
          .join(' | ')
      : '';
    return `HISAB Expense Report — ${project.name}\nRecords: ${records.length}${totalSummary ? `\nTotals: ${totalSummary}` : ''}`;
  }, [project.name, records.length, preview]);

  const handleDownload = () => {
    try {
      exportProjectToExcel({ project, records });
      toast.success('Downloaded', `Saved ${preview.filename}`);
    } catch (err) {
      toast.error('Download Failed', err instanceof Error ? err.message : 'Could not export Excel.');
    }
  };

  const handleShareWhatsApp = async () => {
    try {
      const { blob, filename } = buildExcelBlob({ project, records });
      const file = new File([blob], filename, {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `${project.name} — HISAB Report`,
          text: summaryText,
          files: [file],
        });
        toast.success('Shared', 'Excel report shared.');
        return;
      }
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') return;
    }

    const url = `https://wa.me/?text=${encodeURIComponent(summaryText)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleShareEmail = async () => {
    try {
      const { blob, filename } = buildExcelBlob({ project, records });
      const file = new File([blob], filename, {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `${project.name} — HISAB Expense Report`,
          text: summaryText,
          files: [file],
        });
        toast.success('Shared', 'Excel report shared.');
        return;
      }
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') return;
    }

    // Fallback: trigger download so user can attach it, and open mailto
    exportProjectToExcel({ project, records });
    toast.info('Excel Downloaded', 'Attach the downloaded .xlsx file to your email.');
    const mailto = `mailto:?subject=${encodeURIComponent(`${project.name} — HISAB Expense Report`)}&body=${encodeURIComponent(summaryText)}`;
    window.location.href = mailto;
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Preview & Share Excel"
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-foreground-muted">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-primary" />
            <span className="font-mono">{preview.filename}</span>
          </div>
          <span>{records.length} record(s)</span>
        </div>

        {/* Table Preview */}
        <div className="border border-border rounded-xl overflow-auto max-h-[50vh] bg-surface">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-surface-subtle sticky top-0 z-10 border-b border-border">
              <tr>
                {preview.headers.map((header) => (
                  <th
                    key={header}
                    className="px-3 py-2.5 font-semibold text-foreground whitespace-nowrap"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {preview.rows.length === 0 ? (
                <tr>
                  <td
                    colSpan={preview.headers.length}
                    className="px-3 py-8 text-center text-foreground-muted"
                  >
                    No records to preview.
                  </td>
                </tr>
              ) : (
                preview.rows.map((row, idx) => {
                  const isTotal = row['#'] === 'Total';
                  return (
                    <tr
                      key={idx}
                      className={
                        isTotal
                          ? 'bg-primary-subtle/40 font-bold text-foreground'
                          : 'hover:bg-surface-subtle/50'
                      }
                    >
                      {preview.headers.map((header) => (
                        <td
                          key={header}
                          className="px-3 py-2 whitespace-nowrap tabular-nums"
                        >
                          {String(row[header] ?? '')}
                        </td>
                      ))}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-border">
          <Button
            type="button"
            variant="outline"
            size="sm"
            leftIcon={<MessageCircle className="w-4 h-4" />}
            onClick={handleShareWhatsApp}
          >
            Share via WhatsApp
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            leftIcon={<Mail className="w-4 h-4" />}
            onClick={handleShareEmail}
          >
            Share via Email
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            leftIcon={<Download className="w-4 h-4" />}
            onClick={handleDownload}
          >
            Download .xlsx
          </Button>
        </div>
      </div>
    </Modal>
  );
};
