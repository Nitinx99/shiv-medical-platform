import { Printer } from 'lucide-react';
import { Modal, btnPrimary, btnSecondary } from './ui';
import { formatINR } from '../lib/firebase';
import type { Sale, StoreSettings } from '../types';

export function InvoiceModal({
  sale,
  settings,
  onClose,
}: {
  sale: Sale | null;
  settings: StoreSettings;
  onClose: () => void;
}) {
  if (!sale) return null;
  const currency = settings.currency || '₹';

  return (
    <Modal
      open={Boolean(sale)}
      title={`Tax Invoice · ${sale.invoiceNo}`}
      subtitle={`Issued ${sale.saleDate} · ${sale.status.toUpperCase()}`}
      onClose={onClose}
      size="xl"
    >
      <div
        id="printable-invoice"
        className="bg-white text-[#171422] border border-[#dcdbe6] rounded-xl p-6 sm:p-8"
      >
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pb-6 border-b border-[#dcdbe6]">
          <div>
            <h3 className="font-display text-xl font-bold text-[#5425a8]">
              {settings.pharmacyName}
            </h3>
            {settings.tagline && (
              <p className="text-xs text-[#565269] mt-0.5">{settings.tagline}</p>
            )}
            <p className="text-xs text-[#565269] mt-2 max-w-sm">{settings.address}</p>
            <p className="text-xs text-[#565269] mt-1 font-mono">
              DL: {settings.licenseNo || '—'} · GSTIN: {settings.gstin || '—'}
            </p>
            <p className="text-xs text-[#565269] font-mono">
              {settings.phone} · {settings.email}
            </p>
          </div>
          <div className="sm:text-right">
            <div className="text-xs font-semibold text-[#565269]">TAX INVOICE</div>
            <div className="font-mono text-base font-bold text-[#171422] mt-1 tabular-nums">
              {sale.invoiceNo}
            </div>
            <div className="text-xs text-[#565269] mt-1 font-mono tabular-nums">
              Date: {sale.saleDate}
            </div>
            <div className="text-xs text-[#565269] mt-1">
              Payment: {sale.paymentMethod.toUpperCase()} ({sale.paymentStatus})
            </div>
            {sale.paymentReference && (
              <div className="text-xs text-[#565269] font-mono">
                Ref: {sale.paymentReference}
              </div>
            )}
          </div>
        </div>

        <div className="py-4 border-b border-[#dcdbe6] flex flex-col sm:flex-row sm:justify-between gap-2 text-sm">
          <div>
            <span className="text-xs text-[#565269] block">Billed To</span>
            <span className="font-semibold text-[#171422]">{sale.customerName}</span>
            {sale.customerPhone && (
              <span className="text-xs text-[#565269] font-mono ml-2">
                {sale.customerPhone}
              </span>
            )}
          </div>
          <div className="sm:text-right">
            <span className="text-xs text-[#565269] block">Billed By</span>
            <span className="text-sm text-[#171422]">{sale.cashierName || 'Counter Staff'}</span>
          </div>
        </div>

        <div className="overflow-x-auto mt-4">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#dcdbe6] text-[#565269]">
                <th className="py-2.5 pr-3 font-semibold">#</th>
                <th className="py-2.5 pr-3 font-semibold">Medicine</th>
                <th className="py-2.5 pr-3 font-semibold">Batch</th>
                <th className="py-2.5 pr-3 font-semibold">Expiry</th>
                <th className="py-2.5 pr-3 font-semibold text-right">Qty</th>
                <th className="py-2.5 pr-3 font-semibold text-right">Rate</th>
                <th className="py-2.5 pr-3 font-semibold text-right">Disc %</th>
                <th className="py-2.5 pr-3 font-semibold text-right">GST %</th>
                <th className="py-2.5 font-semibold text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#efecf6] font-mono tabular-nums">
              {(sale.items || []).map((item, idx) => (
                <tr key={`${item.batchId}_${idx}`}>
                  <td className="py-2.5 pr-3 text-[#565269]">{idx + 1}</td>
                  <td className="py-2.5 pr-3 font-sans font-medium text-[#171422]">
                    {item.medicineName}
                    {item.hsnCode && (
                      <span className="block text-[11px] font-mono text-[#76728a]">
                        HSN {item.hsnCode}
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 pr-3">{item.batchNo}</td>
                  <td className="py-2.5 pr-3">{item.expiryDate}</td>
                  <td className="py-2.5 pr-3 text-right">{item.quantity}</td>
                  <td className="py-2.5 pr-3 text-right">{formatINR(item.unitPrice, currency)}</td>
                  <td className="py-2.5 pr-3 text-right">{item.discountPercent}%</td>
                  <td className="py-2.5 pr-3 text-right">{item.gstPercent}%</td>
                  <td className="py-2.5 text-right font-semibold">
                    {formatINR(item.lineTotal, currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-6 pt-4 border-t border-[#dcdbe6] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="text-xs text-[#565269] max-w-sm">
            <p className="font-semibold text-[#171422]">Terms & Conditions</p>
            <p className="mt-1">
              Goods once sold are accepted for return within 7 days with original invoice
              and intact strip only. Keep medicines in a cool, dry place away from children.
            </p>
          </div>
          <div className="w-full sm:w-64 space-y-1.5 text-xs font-mono tabular-nums">
            <div className="flex justify-between">
              <span className="font-sans text-[#565269]">Subtotal</span>
              <span>{formatINR(sale.subtotal, currency)}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-sans text-[#565269]">Discount</span>
              <span>-{formatINR(sale.discountTotal || 0, currency)}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-sans text-[#565269]">GST Tax</span>
              <span>{formatINR(sale.taxTotal, currency)}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-sans text-[#565269]">Round Off</span>
              <span>{formatINR(sale.roundOff || 0, currency)}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[#dcdbe6] text-sm font-bold text-[#171422]">
              <span className="font-sans">Grand Total</span>
              <span>{formatINR(sale.grandTotal, currency)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-end gap-3 no-print">
        <button type="button" onClick={onClose} className={btnSecondary}>
          Close
        </button>
        <button type="button" onClick={() => window.print()} className={btnPrimary}>
          <Printer className="w-4 h-4" />
          Print / Save PDF
        </button>
      </div>
    </Modal>
  );
}
