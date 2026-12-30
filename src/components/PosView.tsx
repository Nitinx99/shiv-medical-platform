import { useMemo, useState } from 'react';
import {
  Search,
  ShoppingCart,
  Trash2,
  Printer,
  RotateCcw,
  Plus,
  Minus,
} from 'lucide-react';
import {
  EmptyState,
  PageHeader,
  StatusText,
  btnPrimary,
  inputClass,
  labelClass,
} from './ui';
import { InvoiceModal } from './InvoiceModal';
import { daysUntil, formatINR, friendlyErrorMessage } from '../lib/firebase';
import { completeSaleTransaction, processSaleReturn } from '../lib/pharmacyDb';
import type {
  Customer,
  Medicine,
  MedicineBatch,
  PaymentMethod,
  Sale,
  SaleLineItem,
  StoreSettings,
  UserProfile,
} from '../types';

export function PosView({
  user,
  settings,
  medicines,
  batches,
  customers,
  sales,
  onReload,
  onNotify,
}: {
  user: UserProfile;
  settings: StoreSettings;
  medicines: Medicine[];
  batches: MedicineBatch[];
  customers: Customer[];
  sales: Sale[];
  onReload: () => Promise<void>;
  onNotify: (type: 'success' | 'error', msg: string) => void;
}) {
  const currency = settings.currency || '₹';
  const [tab, setTab] = useState<'billing' | 'history'>('billing');
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<SaleLineItem[]>([]);
  const [customerId, setCustomerId] = useState('');
  const [walkInName, setWalkInName] = useState('');
  const [walkInPhone, setWalkInPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [paymentReference, setPaymentReference] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [activeInvoice, setActiveInvoice] = useState<Sale | null>(null);

  // Eligible FEFO batches only (exclude expired, blocked, depleted)
  const sellableBatchesByMed = useMemo(() => {
    const map = new Map<string, MedicineBatch[]>();
    batches.forEach((b) => {
      if (b.quantity <= 0) return;
      if (b.status === 'blocked' || b.status === 'expired' || daysUntil(b.expiryDate) <= 0) return;
      const list = map.get(b.medicineId) || [];
      list.push(b);
      list.sort((a, z) => a.expiryDate.localeCompare(z.expiryDate));
      map.set(b.medicineId, list);
    });
    return map;
  }, [batches]);

  const filteredMeds = useMemo(() => {
    const q = search.trim().toLowerCase();
    return medicines.filter((m) => {
      if (!q) return true;
      return (
        m.brandName.toLowerCase().includes(q) ||
        m.genericName.toLowerCase().includes(q) ||
        (m.barcode || '').toLowerCase().includes(q) ||
        (m.sku || '').toLowerCase().includes(q)
      );
    });
  }, [medicines, search]);

  const addToCart = (med: Medicine, preferredBatch?: MedicineBatch) => {
    const available = sellableBatchesByMed.get(med.id) || [];
    const batch = preferredBatch || available[0];
    if (!batch) {
      onNotify('error', `No sellable non-expired batch available for ${med.brandName}.`);
      return;
    }

    setCart((prev) => {
      const idx = prev.findIndex((i) => i.batchId === batch.id);
      if (idx >= 0) {
        const nextQty = prev[idx].quantity + 1;
        if (nextQty > batch.quantity) {
          onNotify('error', `Only ${batch.quantity} available in batch ${batch.batchNo}.`);
          return prev;
        }
        return prev.map((item, i) => {
          if (i !== idx) return item;
          const taxable = nextQty * item.unitPrice * (1 - item.discountPercent / 100);
          const taxAmount = Number((taxable * (item.gstPercent / 100)).toFixed(2));
          return {
            ...item,
            quantity: nextQty,
            taxAmount,
            lineTotal: Number((taxable + taxAmount).toFixed(2)),
          };
        });
      }

      const unitPrice = batch.saleRate || batch.mrp;
      const taxAmount = Number((unitPrice * (med.gstPercent / 100)).toFixed(2));
      return [
        ...prev,
        {
          medicineId: med.id,
          medicineName: `${med.brandName} ${med.strength}`,
          batchId: batch.id,
          batchNo: batch.batchNo,
          expiryDate: batch.expiryDate,
          hsnCode: med.hsnCode,
          quantity: 1,
          unitPrice,
          purchaseRate: batch.purchaseRate,
          discountPercent: 0,
          gstPercent: med.gstPercent,
          taxAmount,
          lineTotal: Number((unitPrice + taxAmount).toFixed(2)),
        },
      ];
    });
  };

  const updateCartItem = (batchId: string, patch: { quantity?: number; discountPercent?: number }) => {
    const batch = batches.find((b) => b.id === batchId);
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.batchId !== batchId) return item;
          let qty = patch.quantity !== undefined ? patch.quantity : item.quantity;
          if (batch && qty > batch.quantity) {
            onNotify('error', `Maximum available in batch ${batch.batchNo} is ${batch.quantity}.`);
            qty = batch.quantity;
          }
          const disc =
            patch.discountPercent !== undefined
              ? Math.min(50, Math.max(0, patch.discountPercent))
              : item.discountPercent;
          if (qty <= 0) return null;
          const taxable = qty * item.unitPrice * (1 - disc / 100);
          const taxAmount = Number((taxable * (item.gstPercent / 100)).toFixed(2));
          return {
            ...item,
            quantity: qty,
            discountPercent: disc,
            taxAmount,
            lineTotal: Number((taxable + taxAmount).toFixed(2)),
          };
        })
        .filter((x): x is SaleLineItem => x !== null)
    );
  };

  const summary = useMemo(() => {
    const subtotal = cart.reduce((acc, i) => acc + i.quantity * i.unitPrice, 0);
    const discount = cart.reduce(
      (acc, i) => acc + i.quantity * i.unitPrice * (i.discountPercent / 100),
      0
    );
    const tax = cart.reduce((acc, i) => acc + i.taxAmount, 0);
    const raw = subtotal - discount + tax;
    const grand = Math.round(raw);
    return { subtotal, discount, tax, roundOff: grand - raw, grand };
  }, [cart]);

  const handleCheckout = async () => {
    if (cart.length === 0) {
      onNotify('error', 'Add at least one medicine to the bill.');
      return;
    }
    const customer = customers.find((c) => c.id === customerId) || null;
    setSubmitting(true);
    try {
      const completed = await completeSaleTransaction(user, settings.invoicePrefix || 'SHIV', {
        customer,
        customerName: customer?.name || walkInName || 'Walk-in Customer',
        customerPhone: customer?.phone || walkInPhone,
        items: cart,
        paymentMethod,
        paymentReference,
        notes,
      });
      await onReload();
      setCart([]);
      setWalkInName('');
      setWalkInPhone('');
      setPaymentReference('');
      setNotes('');
      setActiveInvoice(completed);
      onNotify('success', `Invoice ${completed.invoiceNo} completed and stock deducted.`);
    } catch (err) {
      onNotify('error', friendlyErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleReturn = async (sale: Sale) => {
    if (sale.status === 'returned') return;
    try {
      await processSaleReturn(user, sale);
      await onReload();
      onNotify('success', `Invoice ${sale.invoiceNo} returned and batch stock restored.`);
    } catch (err) {
      onNotify('error', friendlyErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="POS & Billing"
        subtitle="FEFO batch selection automatically blocks expired and quarantined stock"
      />

      <div className="inline-flex items-center gap-1 p-1 bg-[#efecf6] dark:bg-[#221f33] rounded-lg">
        <button
          type="button"
          onClick={() => setTab('billing')}
          className={`px-3.5 py-2 text-xs font-medium rounded-md cursor-pointer ${
            tab === 'billing'
              ? 'bg-white dark:bg-[#191726] text-[#171422] dark:text-[#f2f0f8] shadow-sm'
              : 'text-[#565269] dark:text-[#b7b3c9]'
          }`}
        >
          New Bill
        </button>
        <button
          type="button"
          onClick={() => setTab('history')}
          className={`px-3.5 py-2 text-xs font-medium rounded-md cursor-pointer ${
            tab === 'history'
              ? 'bg-white dark:bg-[#191726] text-[#171422] dark:text-[#f2f0f8] shadow-sm'
              : 'text-[#565269] dark:text-[#b7b3c9]'
          }`}
        >
          Invoices & Returns ({sales.length})
        </button>
      </div>

      {tab === 'billing' ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Medicine Picker */}
          <div className="xl:col-span-7 space-y-4">
            <div className="relative">
              <Search className="w-4 h-4 text-[#76728a] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search medicine by name, generic salt, barcode, or SKU..."
                className={`${inputClass} pl-10`}
              />
            </div>

            <div className="bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl divide-y divide-[#efecf6] dark:divide-[#2d2942] max-h-[560px] overflow-y-auto">
              {filteredMeds.length === 0 ? (
                <div className="p-8 text-center text-sm text-[#76728a]">
                  No medicines match your search.
                </div>
              ) : (
                filteredMeds.map((m) => {
                  const available = sellableBatchesByMed.get(m.id) || [];
                  const fefo = available[0];
                  return (
                    <div
                      key={m.id}
                      className="p-4 flex items-center justify-between gap-4 hover:bg-[#f5f3fa]/70 dark:hover:bg-[#221f33]/40"
                    >
                      <div className="min-w-0">
                        <div className="font-semibold text-sm text-[#171422] dark:text-[#f2f0f8]">
                          {m.brandName}{' '}
                          <span className="font-normal text-[#565269] dark:text-[#b7b3c9]">
                            {m.strength}
                          </span>
                        </div>
                        <div className="text-xs text-[#76728a] dark:text-[#8b86a3] mt-0.5">
                          {m.genericName} · GST {m.gstPercent}%
                          {m.requiresPrescription ? ' · Rx' : ' · OTC'}
                        </div>
                        {fefo ? (
                          <div className="text-xs font-mono text-[#5425a8] dark:text-[#b799ec] mt-1 tabular-nums">
                            FEFO: {fefo.batchNo} · Exp {fefo.expiryDate} · Avail {fefo.quantity} ·{' '}
                            {formatINR(fefo.saleRate || fefo.mrp, currency)}
                          </div>
                        ) : (
                          <div className="text-xs text-red-600 dark:text-red-400 mt-1">
                            No valid non-expired batch in stock
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        disabled={!fefo}
                        onClick={() => addToCart(medOrThrow(m))}
                        className="px-3.5 py-2 rounded-lg bg-[#5425a8] hover:bg-[#451c8f] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        Add
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Cart & Checkout Panel */}
          <div className="xl:col-span-5 bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[#dcdbe6] dark:border-[#2d2942] pb-3">
              <div className="flex items-center gap-2 font-semibold text-base">
                <ShoppingCart className="w-4 h-4 text-[#5425a8] dark:text-[#b799ec]" />
                Current Bill ({cart.length})
              </div>
              {cart.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCart([])}
                  className="text-xs text-red-600 hover:underline cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>

            {cart.length === 0 ? (
              <p className="text-sm text-[#76728a] py-8 text-center">
                Select medicines from the left to build a GST tax invoice.
              </p>
            ) : (
              <div className="space-y-3 max-h-[260px] overflow-y-auto pr-1">
                {cart.map((item) => (
                  <div
                    key={item.batchId}
                    className="p-3 rounded-lg bg-[#f5f3fa] dark:bg-[#221f33] space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-sm font-medium truncate">{item.medicineName}</div>
                        <div className="text-[11px] font-mono text-[#76728a]">
                          Batch {item.batchNo} · Exp {item.expiryDate} · {formatINR(item.unitPrice, currency)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => updateCartItem(item.batchId, { quantity: 0 })}
                        className="text-red-600 hover:opacity-75 p-1 cursor-pointer"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            updateCartItem(item.batchId, { quantity: item.quantity - 1 })
                          }
                          className="w-7 h-7 rounded border border-[#c4c6d0] dark:border-[#35304d] bg-white dark:bg-[#191726] flex items-center justify-center cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-8 text-center font-mono text-xs font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateCartItem(item.batchId, { quantity: item.quantity + 1 })
                          }
                          className="w-7 h-7 rounded border border-[#c4c6d0] dark:border-[#35304d] bg-white dark:bg-[#191726] flex items-center justify-center cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <label className="text-[11px] text-[#565269] dark:text-[#b7b3c9] flex items-center gap-1">
                        Disc%
                        <input
                          type="number"
                          min={0}
                          max={50}
                          value={item.discountPercent}
                          onChange={(e) =>
                            updateCartItem(item.batchId, {
                              discountPercent: Number(e.target.value),
                            })
                          }
                          className="w-12 px-1.5 py-1 text-xs rounded border border-[#c4c6d0] dark:border-[#35304d] bg-white dark:bg-[#191726] font-mono text-right"
                        />
                      </label>
                      <span className="font-mono text-xs font-bold tabular-nums">
                        {formatINR(item.lineTotal, currency)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-3 pt-3 border-t border-[#dcdbe6] dark:border-[#2d2942]">
              <div>
                <label className={labelClass}>Customer</label>
                <select
                  className={inputClass}
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                >
                  <option value="">Walk-in Customer</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.phone})
                    </option>
                  ))}
                </select>
              </div>
              {!customerId && (
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    className={inputClass}
                    placeholder="Customer name"
                    value={walkInName}
                    onChange={(e) => setWalkInName(e.target.value)}
                  />
                  <input
                    className={inputClass}
                    placeholder="Phone (optional)"
                    value={walkInPhone}
                    onChange={(e) => setWalkInPhone(e.target.value)}
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className={labelClass}>Payment Mode</label>
                  <select
                    className={inputClass}
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                  >
                    <option value="upi">UPI</option>
                    <option value="cash">Cash</option>
                    <option value="card">Card</option>
                    <option value="mixed">Mixed</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Payment Ref</label>
                  <input
                    className={inputClass}
                    placeholder="Txn / UTR ID"
                    value={paymentReference}
                    onChange={(e) => setPaymentReference(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[#dcdbe6] dark:border-[#2d2942] space-y-1.5 text-xs font-mono tabular-nums">
              <div className="flex justify-between">
                <span className="font-sans text-[#565269] dark:text-[#b7b3c9]">Subtotal</span>
                <span>{formatINR(summary.subtotal, currency)}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-sans text-[#565269] dark:text-[#b7b3c9]">Discount</span>
                <span>-{formatINR(summary.discount, currency)}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-sans text-[#565269] dark:text-[#b7b3c9]">GST Tax</span>
                <span>{formatINR(summary.tax, currency)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#dcdbe6] dark:border-[#2d2942] text-base font-bold text-[#171422] dark:text-[#f2f0f8]">
                <span className="font-sans">Payable</span>
                <span>{formatINR(summary.grand, currency)}</span>
              </div>
            </div>

            <button
              type="button"
              disabled={submitting || cart.length === 0}
              onClick={handleCheckout}
              className={`${btnPrimary} w-full py-3`}
            >
              {submitting ? 'Completing Invoice...' : 'Complete Bill & Generate Invoice'}
            </button>
          </div>
        </div>
      ) : sales.length === 0 ? (
        <EmptyState
          icon={<ShoppingCart className="w-5 h-5" />}
          title="No invoices generated yet"
          description="Completed bills will appear here for printing, audit review, and stock-restoring returns."
        />
      ) : (
        <div className="bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#dcdbe6] dark:border-[#2d2942] bg-[#f5f3fa]/70 dark:bg-[#221f33]/50 text-xs text-[#565269] dark:text-[#b7b3c9]">
                  <th className="py-3 px-4 font-medium">Invoice No</th>
                  <th className="py-3 px-4 font-medium">Date</th>
                  <th className="py-3 px-4 font-medium">Customer</th>
                  <th className="py-3 px-4 font-medium">Payment</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium text-right">Amount</th>
                  <th className="py-3 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#efecf6] dark:divide-[#2d2942]">
                {sales.map((s) => (
                  <tr key={s.id}>
                    <td className="py-3 px-4 font-mono text-xs">{s.invoiceNo}</td>
                    <td className="py-3 px-4 font-mono text-xs tabular-nums">{s.saleDate}</td>
                    <td className="py-3 px-4">{s.customerName}</td>
                    <td className="py-3 px-4 text-xs uppercase">{s.paymentMethod}</td>
                    <td className="py-3 px-4">
                      <StatusText
                        label={s.status.toUpperCase()}
                        tone={s.status === 'returned' ? 'danger' : 'success'}
                      />
                    </td>
                    <td className="py-3 px-4 font-mono font-semibold text-right tabular-nums">
                      {formatINR(s.grandTotal, currency)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setActiveInvoice(s)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium bg-[#efecf6] dark:bg-[#221f33] hover:bg-[#e1dcef] cursor-pointer"
                        >
                          <Printer className="w-3.5 h-3.5" /> Invoice
                        </button>
                        {s.status === 'completed' && (
                          <button
                            type="button"
                            onClick={() => handleReturn(s)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" /> Return
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <InvoiceModal
        sale={activeInvoice}
        settings={settings}
        onClose={() => setActiveInvoice(null)}
      />
    </div>
  );
}

function medOrThrow(m: Medicine): Medicine {
  return m;
}
