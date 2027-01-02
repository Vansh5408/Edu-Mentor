import React from 'react';
import { FiDownload, FiFileText } from 'react-icons/fi';

const isSafePdfUrl = (url) => {
  if (typeof url !== 'string' || !url.trim()) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
};

const InvoiceViewer = ({ invoice }) => {
  const created = invoice?.createdAt ? new Date(invoice.createdAt) : null;
  const dateText = created && !Number.isNaN(created.getTime()) ? created.toLocaleDateString() : '—';
  const safeHref = isSafePdfUrl(invoice?.pdfUrl) ? invoice.pdfUrl : null;

  return (
    <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded bg-red-100 text-red-600 flex items-center justify-center">
          <FiFileText className="text-xl" />
        </div>
        <div>
          <p className="font-bold text-gray-900 dark:text-white">{invoice?.invoiceNumber || 'Invoice'}</p>
          <p className="text-xs text-gray-500">{dateText}</p>
        </div>
      </div>
      {safeHref ? (
        <a 
          href={safeHref} 
          target="_blank" 
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded transition-colors text-sm"
        >
          <FiDownload /> Download PDF
        </a>
      ) : (
        <span className="text-xs text-gray-400">PDF unavailable</span>
      )}
    </div>
  );
};

export default InvoiceViewer;
