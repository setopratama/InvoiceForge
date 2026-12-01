import { useState, useEffect, useRef } from 'react';
import { Download, Printer, FileText, Share2 } from 'lucide-react';
import { formatCurrency, formatDate } from '../../lib/format';
import { api } from '../../lib/api';
// @ts-ignore
import html2pdf from 'html2pdf.js';

interface Props {
  invoice: any;
  client?: any;
  pic?: any;
  settings?: any;
  company?: any;
}

export default function InvoicePreview({ invoice, client, pic, settings, company }: Props) {
  const previewRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);

  const handleDownloadPdf = async () => {
    if (typeof window === 'undefined' || isExporting) return;
    setIsExporting(true);
    try {
      const element = previewRef.current;
      if (!element) return;
      const opt = {
        margin: 0,
        filename: `${(invoice.invoice_number || 'invoice').replace(/\//g, '_')}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, logging: true },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
      };
      
      await (html2pdf as any)().set(opt).from(element).save();
    } catch (error: any) {
      console.error('Error generating PDF:', error);
      api.logError({
        message: 'Failed to generate PDF',
        details: error?.stack || error?.message || String(error)
      });
      alert('Gagal mengekspor PDF. Silakan periksa console browser untuk detail.');
    } finally {
      setIsExporting(false);
    }
  };

  if (!invoice) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-2 no-print">
        <h2 className="text-sm font-bold uppercase tracking-widest text-[#a8a29e] flex items-center gap-2">
          <FileText className="w-4 h-4" /> Live Preview
        </h2>
        <div className="flex items-center gap-2">
          <button 
            type="button"
            onClick={() => window.print()}
            className="p-2 text-[#a8a29e] hover:text-[#1c1917] transition-colors"
            title="Print"
            disabled={isExporting}
          >
            <Printer className="w-4 h-4" />
          </button>
          <button 
            type="button"
            onClick={handleDownloadPdf}
            disabled={isExporting}
            className="flex items-center gap-2 bg-[#1c1917] text-[#ffffff] py-1.5 px-3 text-[10px] font-bold uppercase tracking-widest hover:bg-stone-800 transition-colors disabled:opacity-50"
          >
            <Download className={`w-3 h-3 ${isExporting ? 'animate-bounce' : ''}`} /> 
            {isExporting ? 'Memproses...' : 'Export PDF'}
          </button>
        </div>
      </div>

      <div 
        ref={previewRef}
        style={{ backgroundColor: '#ffffff', width: '100%', minHeight: '297mm', padding: '10%', color: '#1c1917', display: 'flex', flexDirection: 'column', border: '1px solid #f5f5f4', boxSizing: 'border-box' }}
        id="invoice-print-area"
      >
        {/* Header */}
        <div className="flex justify-between items-start mb-16">
          <div>
            <div className="w-12 h-12 bg-[#1c1917] flex items-center justify-center mb-4">
              <span className="text-[#ffffff] font-bold text-xl">{(company?.name || settings?.company_name || 'CO').substring(0, 2).toUpperCase()}</span>
            </div>
            <div style={{ fontSize: '18px', fontWeight: 700, textTransform: 'uppercase', color: '#1c1917' }}>{company?.name || settings?.company_name || 'Company Name'}</div>
            <p className="text-[10px] text-[#78716c] mt-1 max-w-[200px] leading-relaxed">
              {company?.address || settings?.company_address || 'Company Address'}
            </p>
            <p className="text-[10px] text-[#78716c] mt-1 italic">{company?.email || settings?.company_email}</p>
            {(company?.phone || settings?.company_phone) && <p className="text-[10px] text-[#78716c]">{company?.phone || settings?.company_phone}</p>}
          </div>
          <div className="text-right">
            <div style={{ fontSize: '30px', fontWeight: 800, textTransform: 'uppercase', color: '#1c1917', marginBottom: '8px', lineHeight: 1 }}>Invoice</div>
            <div className="space-y-1">
              <div className="text-[10px] text-[#a8a29e] uppercase tracking-widest">Number</div>
              <div className="text-sm font-bold font-mono-industrial text-[#1c1917]">{invoice.invoice_number || 'INV/DRAFT'}</div>
            </div>
          </div>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-2 gap-12 mb-16">
          <div className="space-y-4">
            <div>
              <div className="text-[9px] font-bold uppercase tracking-widest text-[#a8a29e] mb-2">Bill To</div>
              <div className="text-sm font-bold text-[#1c1917]">{client?.name || 'Client Name'}</div>
              <div className="text-[11px] text-[#78716c] mt-1 max-w-[200px] leading-relaxed">
                {client?.address || 'Client Address'}
              </div>
              <div className="text-[11px] text-[#78716c] mt-1 italic">{client?.email}</div>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-6">
            <div className="flex justify-between border-b border-[#f5f5f4] pb-2">
              <span className="text-[9px] font-bold uppercase tracking-widest text-[#a8a29e]">Issue Date</span>
              <span className="text-xs font-medium">{formatDate(invoice.issue_date)}</span>
            </div>
            <div className="flex justify-between border-b border-[#f5f5f4] pb-2">
              <span className="text-[9px] font-bold uppercase tracking-widest text-[#a8a29e]">Due Date</span>
              <span className="text-xs font-bold">{formatDate(invoice.due_date)}</span>
            </div>

          </div>
        </div>

        {/* Table */}
        <div className="flex-1">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b-2 border-[#1c1917]">
                <th className="py-3 text-[9px] font-bold uppercase tracking-widest text-[#a8a29e]">Description</th>
                <th className="py-3 text-[9px] font-bold uppercase tracking-widest text-[#a8a29e] text-center">Qty</th>
                <th className="py-3 text-[9px] font-bold uppercase tracking-widest text-[#a8a29e] text-right">Price</th>
                <th className="py-3 text-[9px] font-bold uppercase tracking-widest text-[#a8a29e] text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f5f5f4]">
              {invoice.items.map((item: any, i: number) => (
                <tr key={i}>
                  <td className="py-4">
                    <div className="text-xs font-bold text-[#1c1917]">{item.description}</div>
                    {item.detail && <div className="text-[10px] text-[#78716c] mt-1 max-w-[250px]">{item.detail}</div>}
                  </td>
                  <td className="py-4 text-xs font-mono-industrial text-center">
                    {item.quantity} <span className="text-[9px] uppercase text-[#a8a29e] ml-1">{item.unit}</span>
                  </td>
                  <td className="py-4 text-xs font-mono-industrial text-right">
                    {formatCurrency(item.unit_price, invoice.currency).replace('Rp', '').trim()}
                  </td>
                  <td className="py-4 text-xs font-bold font-mono-industrial text-right">
                    {formatCurrency(item.quantity * item.unit_price, invoice.currency).replace('Rp', '').trim()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="mt-12 flex justify-end">
          <div className="w-64 space-y-3">
            <div className="flex justify-between items-center text-[10px] uppercase tracking-widest text-[#a8a29e]">
              <span>Subtotal</span>
              <span className="font-mono-industrial font-bold text-[#1c1917]">
                {formatCurrency(invoice.subtotal || 0, invoice.currency)}
              </span>
            </div>
            {invoice.discount?.value > 0 && (
              <div className="flex justify-between items-center text-[10px] uppercase tracking-widest text-[#a8a29e]">
                <span>Discount ({invoice.discount.value}%)</span>
                <span className="font-mono-industrial text-[#1c1917]">
                  ({formatCurrency(invoice.discount.amount || 0, invoice.currency)})
                </span>
              </div>
            )}
            {(invoice.tax?.ppn || 0) > 0 && (
              <div className="flex justify-between items-center text-[10px] uppercase tracking-widest text-[#a8a29e]">
                <span>Tax (PPN {invoice.tax.ppn}%)</span>
                <span className="font-mono-industrial text-[#1c1917]">
                  {formatCurrency(invoice.tax?.amount || 0, invoice.currency)}
                </span>
              </div>
            )}
            <div className="pt-3 border-t-2 border-[#1c1917] flex justify-between items-center">
              <span className="text-xs font-bold uppercase tracking-widest text-[#1c1917]">Total Amount</span>
              <span className="text-lg font-bold font-mono-industrial tracking-tighter">
                {formatCurrency(invoice.total || 0, invoice.currency)}
              </span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-20 grid grid-cols-2 gap-12">
          <div>
            <div className="text-[9px] font-bold uppercase tracking-widest text-[#a8a29e] mb-2">Payment Info</div>
            <div className="text-xs font-bold">{invoice.bank_info?.bank_name || (company?.bank_info?.bank_name || settings?.bank_info?.bank_name)}</div>
            <div className="text-sm font-bold font-mono-industrial mt-1 tracking-wider">{invoice.bank_info?.account_number || (company?.bank_info?.account_number || settings?.bank_info?.account_number)}</div>
            <div className="text-[10px] text-[#78716c] mt-1 uppercase tracking-wider">{invoice.bank_info?.account_name || (company?.bank_info?.account_name || settings?.bank_info?.account_name)}</div>
            
            <div className="mt-6 text-[10px] text-[#a8a29e] leading-relaxed italic">
              {invoice.notes}
            </div>
          </div>
          <div className="flex flex-col items-center">
            <div className="text-[9px] font-bold uppercase tracking-widest text-[#a8a29e] mb-4">Authorized Signature</div>
            
            <div className="h-16 flex items-center justify-center mb-4">
              {pic?.signature_path ? (
                <img 
                  src={`${api.BASE_URL}${pic.signature_path}`} 
                  alt="Signature" 
                  className="max-h-full object-contain mix-blend-multiply"
                />
              ) : (
                <div className="w-32 h-16 border border-stone-50 border-dashed"></div>
              )}
            </div>

            <div className="w-48 h-px bg-[#1c1917] mb-3"></div>
            <div className="text-xs font-bold uppercase tracking-tight">{pic?.name || 'Authorized Signatory'}</div>
            <div className="text-[10px] text-[#a8a29e] uppercase tracking-widest mt-1">{pic?.role || 'Position'}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
