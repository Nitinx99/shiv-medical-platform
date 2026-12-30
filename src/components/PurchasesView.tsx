import React, { useState } from 'react';
import { PackagePlus, Plus, Building2, CheckCircle2, Trash2 } from 'lucide-react';
import {
  EmptyState,
  Modal,
  PageHeader,
  StatusText,
  btnPrimary,
  btnSecondary,
  inputClass,
  labelClass,
} from './ui';
import { formatINR, friendlyErrorMessage, todayISO } from '../lib/firebase';
import { createOrReceivePurchase, markPurchaseReceived, saveSupplier } from '../lib/pharmacyDb';
import type {
  Medicine,
  Purchase,
  PurchaseLineItem,
  StoreSettings,
  Supplier,
  UserProfile,
} from '../types';

export function PurchasesView({
  user,
  settings,
  medicines,
  suppliers,
  purchases,
  onReload,
  onNotify,
}: {
  user: UserProfile;
  settings: StoreSettings;
  medicines: Medicine[];
  suppliers: Supplier[];
  purchases: Purchase[];
  onReload: () => Promise<void>;
  onNotify: (type: 'success' | 'error', msg: string) => void;
}) {
  const currency = settings.currency || '₹';
  const [tab, setTab] = useState<'orders' | 'suppliers'>('orders');
  const [poModalOpen, setPoModalOpen] = useState(false);
  const [supModalOpen, setSupModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [supForm, setSupForm] = useState({
    id: '',
    name: '',
    contactPerson: '',
    phone: '',
    email: '',
    address: '',
    gstNumber: '',
    paymentTerms: 'Net 30',
    outstandingBalance: 0,
    active: true,
  });

  const [poForm, setPoForm] = useState({
    invoiceNo: `PO-${Date.now().toString().slice(-6)}`,
    invoiceDate: todayISO(),
    supplierId: suppliers[0]?.id || '',
    paymentStatus: 'unpaid' as Purchase['paymentStatus'],
    receiveNow: true,
    notes: '',
  });
  const [lineItems, setLineItems] = useState<PurchaseLineItem[]>([]);

  const addLineItem = () => {
    const med = medicines[0];
    if (!med) {
      onNotify('error', 'Please add medicines to Inventory first.');
      return;
    }
    const exp = new Date(Date.now() + 270 * 86400000).toISOString().slice(0, 10);
    setLineItems((prev) => [
      ...prev,
      {
        medicineId: med.id,
        medicineName: `${med.brandName} ${med.strength}`,
        batchNo: `B${Date.now().toString().slice(-5)}`,
        expiryDate: exp,
        quantity: 20,
        purchaseRate: 50,
        mrp: 75,
        gstPercent: med.gstPercent,
        discountPercent: 0,
        lineTotal: Number((20 * 50 * (1 + med.gstPercent / 100)).toFixed(2)),
      },
    ]);
  };

  const updateLine = (idx: number, patch: Partial<PurchaseLineItem>) => {
    setLineItems((prev) =>
      prev.map((item, i) => {
        if (i !== idx) return item;
        const next = { ...item, ...patch };
        if (patch.medicineId) {
          const med = medicines.find((m) => m.id === patch.medicineId);
          if (med) {
            next.medicineName = `${med.brandName} ${med.strength}`;
            next.gstPercent = med.gstPercent;
          }
        }
        const base = next.quantity * next.purchaseRate * (1 - next.discountPercent / 100);
        next.lineTotal = Number((base * (1 + next.gstPercent / 100)).toFixed(2));
        return next;
      })
    );
  };

  const totals = lineItems.reduce(
    (acc, item) => {
      const gross = item.quantity * item.purchaseRate;
      const disc = gross * (item.discountPercent / 100);
      const taxable = gross - disc;
      const tax = taxable * (item.gstPercent / 100);
      return {
        subtotal: acc.subtotal + gross,
        discount: acc.discount + disc,
        tax: acc.tax + tax,
        grand: acc.grand + taxable + tax,
      };
    },
    { subtotal: 0, discount: 0, tax: 0, grand: 0 }
  );

  const handleSavePurchase = async (e: React.FormEvent) => {
    e.preventDefault();
    const supplier = suppliers.find((s) => s.id === poForm.supplierId) || suppliers[0];
    if (!supplier) {
      onNotify('error', 'Please add a supplier first.');
      return;
    }
    if (lineItems.length === 0) {
      onNotify('error', 'Add at least one medicine line item.');
      return;
    }
    setSaving(true);
    try {
      await createOrReceivePurchase(
        user,
        {
          invoiceNo: poForm.invoiceNo.trim(),
          invoiceDate: poForm.invoiceDate,
          supplierId: supplier.id,
          supplierName: supplier.name,
          status: poForm.receiveNow ? 'received' : 'draft',
          items: lineItems,
          subtotal: Number(totals.subtotal.toFixed(2)),
          discountTotal: Number(totals.discount.toFixed(2)),
          taxTotal: Number(totals.tax.toFixed(2)),
          grandTotal: Number(totals.grand.toFixed(2)),
          paidAmount: poForm.paymentStatus === 'paid' ? Number(totals.grand.toFixed(2)) : 0,
          paymentStatus: poForm.paymentStatus,
          notes: poForm.notes,
        },
        poForm.receiveNow
      );
      await onReload();
      setPoModalOpen(false);
      setLineItems([]);
      onNotify(
        'success',
        poForm.receiveNow
          ? 'Purchase received and batch inventory updated.'
          : 'Draft purchase order saved.'
      );
    } catch (err) {
      onNotify('error', friendlyErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleReceiveExisting = async (p: Purchase) => {
    try {
      await markPurchaseReceived(user, p);
      await onReload();
      onNotify('success', `Confirmed goods receipt for ${p.invoiceNo}. Batches added to stock.`);
    } catch (err) {
      onNotify('error', friendlyErrorMessage(err));
    }
  };

  const handleSaveSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveSupplier(user, {
        ...(supForm.id ? { id: supForm.id } : {}),
        name: supForm.name,
        contactPerson: supForm.contactPerson,
        phone: supForm.phone,
        email: supForm.email,
        address: supForm.address,
        gstNumber: supForm.gstNumber,
        paymentTerms: supForm.paymentTerms,
        outstandingBalance: Number(supForm.outstandingBalance) || 0,
        active: supForm.active,
      });
      await onReload();
      setSupModalOpen(false);
      onNotify('success', supForm.id ? 'Supplier updated.' : 'Supplier added.');
    } catch (err) {
      onNotify('error', friendlyErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Purchases & Suppliers"
        subtitle="Record supplier invoices, manage drafts, and atomically receive goods into batch stock"
        actions={
          <>
            <button
              type="button"
              onClick={() => {
                setSupForm({
                  id: '',
                  name: '',
                  contactPerson: '',
                  phone: '',
                  email: '',
                  address: '',
                  gstNumber: '',
                  paymentTerms: 'Net 30',
                  outstandingBalance: 0,
                  active: true,
                });
                setSupModalOpen(true);
              }}
              className={btnSecondary}
            >
              <Building2 className="w-4 h-4" /> Add Supplier
            </button>
            <button
              type="button"
              onClick={() => {
                setPoForm({
                  invoiceNo: `PO-${Date.now().toString().slice(-6)}`,
                  invoiceDate: todayISO(),
                  supplierId: suppliers[0]?.id || '',
                  paymentStatus: 'unpaid',
                  receiveNow: true,
                  notes: '',
                });
                setLineItems([]);
                setPoModalOpen(true);
              }}
              className={btnPrimary}
            >
              <PackagePlus className="w-4 h-4" /> New Purchase
            </button>
          </>
        }
      />

      <div className="inline-flex items-center gap-1 p-1 bg-[#efecf6] dark:bg-[#221f33] rounded-lg">
        <button
          type="button"
          onClick={() => setTab('orders')}
          className={`px-3.5 py-2 text-xs font-medium rounded-md cursor-pointer ${
            tab === 'orders'
              ? 'bg-white dark:bg-[#191726] text-[#171422] dark:text-[#f2f0f8] shadow-sm'
              : 'text-[#565269] dark:text-[#b7b3c9]'
          }`}
        >
          Purchase Orders ({purchases.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('suppliers')}
          className={`px-3.5 py-2 text-xs font-medium rounded-md cursor-pointer ${
            tab === 'suppliers'
              ? 'bg-white dark:bg-[#191726] text-[#171422] dark:text-[#f2f0f8] shadow-sm'
              : 'text-[#565269] dark:text-[#b7b3c9]'
          }`}
        >
          Suppliers ({suppliers.length})
        </button>
      </div>

      {tab === 'orders' &&
        (purchases.length === 0 ? (
          <EmptyState
            icon={<PackagePlus className="w-5 h-5" />}
            title="No purchase orders yet"
            description="Create a supplier purchase order to receive new medicine batches into inventory."
          />
        ) : (
          <div className="bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#dcdbe6] dark:border-[#2d2942] bg-[#f5f3fa]/70 dark:bg-[#221f33]/50 text-xs text-[#565269] dark:text-[#b7b3c9]">
                    <th className="py-3 px-4 font-medium">Invoice No</th>
                    <th className="py-3 px-4 font-medium">Supplier</th>
                    <th className="py-3 px-4 font-medium">Date</th>
                    <th className="py-3 px-4 font-medium">Status</th>
                    <th className="py-3 px-4 font-medium text-right">Total</th>
                    <th className="py-3 px-4 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#efecf6] dark:divide-[#2d2942]">
                  {purchases.map((p) => (
                    <tr key={p.id}>
                      <td className="py-3 px-4 font-mono text-xs">{p.invoiceNo}</td>
                      <td className="py-3 px-4">
                        <div className="font-medium">{p.supplierName}</div>
                        <div className="text-xs text-[#76728a]">
                          {(p.items || []).length} items · {p.paymentStatus}
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono text-xs tabular-nums">{p.invoiceDate}</td>
                      <td className="py-3 px-4">
                        <StatusText
                          label={p.status.replace(/_/g, ' ').toUpperCase()}
                          tone={
                            p.status === 'received'
                              ? 'success'
                              : p.status === 'cancelled' || p.status === 'returned'
                                ? 'danger'
                                : 'warning'
                          }
                        />
                      </td>
                      <td className="py-3 px-4 font-mono font-semibold text-right tabular-nums">
                        {formatINR(p.grandTotal, currency)}
                      </td>
                      <td className="py-3 px-4 text-right">
                        {p.status === 'draft' || p.status === 'ordered' ? (
                          <button
                            type="button"
                            onClick={() => handleReceiveExisting(p)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-[#5425a8] text-white hover:bg-[#451c8f] cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" /> Receive Stock
                          </button>
                        ) : (
                          <span className="text-xs text-[#76728a]">Posted</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}

      {tab === 'suppliers' &&
        (suppliers.length === 0 ? (
          <EmptyState
            icon={<Building2 className="w-5 h-5" />}
            title="No suppliers added"
            description="Register your pharmaceutical distributors to track purchase invoices and payment terms."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {suppliers.map((s) => (
              <div
                key={s.id}
                className="bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl p-5 flex flex-col justify-between"
              >
                <div>
                  <h3 className="font-semibold text-[#171422] dark:text-[#f2f0f8]">{s.name}</h3>
                  <p className="text-xs text-[#565269] dark:text-[#b7b3c9] mt-1">
                    {s.contactPerson || 'Representative'} · {s.phone}
                  </p>
                  {s.address && (
                    <p className="text-xs text-[#76728a] dark:text-[#8b86a3] mt-2">{s.address}</p>
                  )}
                  <p className="text-xs font-mono text-[#76728a] mt-2">
                    GST: {s.gstNumber || '—'} · {s.paymentTerms || 'Net 30'}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-[#efecf6] dark:border-[#2d2942] flex items-center justify-between">
                  <div className="text-xs">
                    <span className="text-[#76728a]">Balance: </span>
                    <span className="font-mono font-semibold tabular-nums">
                      {formatINR(s.outstandingBalance || 0, currency)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSupForm({
                        id: s.id,
                        name: s.name,
                        contactPerson: s.contactPerson || '',
                        phone: s.phone,
                        email: s.email || '',
                        address: s.address || '',
                        gstNumber: s.gstNumber || '',
                        paymentTerms: s.paymentTerms || 'Net 30',
                        outstandingBalance: s.outstandingBalance || 0,
                        active: s.active,
                      });
                      setSupModalOpen(true);
                    }}
                    className="text-xs font-medium text-[#5425a8] dark:text-[#b799ec] hover:underline cursor-pointer"
                  >
                    Edit
                  </button>
                </div>
              </div>
            ))}
          </div>
        ))}

      {/* New Purchase Modal */}
      <Modal
        open={poModalOpen}
        title="New Purchase Invoice"
        subtitle="Inventory is updated only when marked as received"
        onClose={() => setPoModalOpen(false)}
        size="xl"
      >
        <form onSubmit={handleSavePurchase} className="space-y-4">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className={labelClass}>Supplier *</label>
              <select
                required
                className={inputClass}
                value={poForm.supplierId}
                onChange={(e) => setPoForm({ ...poForm, supplierId: e.target.value })}
              >
                <option value="">Select supplier</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Invoice / PO No *</label>
              <input
                required
                className={inputClass}
                value={poForm.invoiceNo}
                onChange={(e) => setPoForm({ ...poForm, invoiceNo: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>Invoice Date</label>
              <input
                type="date"
                required
                className={inputClass}
                value={poForm.invoiceDate}
                onChange={(e) => setPoForm({ ...poForm, invoiceDate: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>Payment Status</label>
              <select
                className={inputClass}
                value={poForm.paymentStatus}
                onChange={(e) =>
                  setPoForm({ ...poForm, paymentStatus: e.target.value as Purchase['paymentStatus'] })
                }
              >
                <option value="unpaid">Unpaid</option>
                <option value="partial">Partial</option>
                <option value="paid">Paid</option>
              </select>
            </div>
          </div>

          <div className="pt-2">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-[#171422] dark:text-[#f2f0f8]">
                Line Items
              </span>
              <button
                type="button"
                onClick={addLineItem}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#5425a8] dark:text-[#b799ec] hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Line
              </button>
            </div>

            {lineItems.length === 0 ? (
              <p className="text-xs text-[#76728a] py-4 border border-dashed border-[#c4c6d0] dark:border-[#35304d] rounded-lg text-center">
                Click "Add Line" to add received medicine batches.
              </p>
            ) : (
              <div className="space-y-2.5">
                {lineItems.map((item, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-2 lg:grid-cols-12 gap-2 items-end p-3 rounded-lg bg-[#f5f3fa] dark:bg-[#221f33]"
                  >
                    <div className="col-span-2 lg:col-span-3">
                      <label className="text-[11px] text-[#565269] dark:text-[#b7b3c9]">Medicine</label>
                      <select
                        className="w-full mt-0.5 px-2.5 py-1.5 text-xs rounded border border-[#c4c6d0] dark:border-[#35304d] bg-white dark:bg-[#191726]"
                        value={item.medicineId}
                        onChange={(e) => updateLine(idx, { medicineId: e.target.value })}
                      >
                        {medicines.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.brandName} {m.strength}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="lg:col-span-2">
                      <label className="text-[11px] text-[#565269] dark:text-[#b7b3c9]">Batch No</label>
                      <input
                        className="w-full mt-0.5 px-2.5 py-1.5 text-xs rounded border border-[#c4c6d0] dark:border-[#35304d] bg-white dark:bg-[#191726] font-mono"
                        value={item.batchNo}
                        onChange={(e) => updateLine(idx, { batchNo: e.target.value })}
                      />
                    </div>
                    <div className="lg:col-span-2">
                      <label className="text-[11px] text-[#565269] dark:text-[#b7b3c9]">Expiry</label>
                      <input
                        type="date"
                        className="w-full mt-0.5 px-2 py-1.5 text-xs rounded border border-[#c4c6d0] dark:border-[#35304d] bg-white dark:bg-[#191726] font-mono"
                        value={item.expiryDate}
                        onChange={(e) => updateLine(idx, { expiryDate: e.target.value })}
                      />
                    </div>
                    <div className="lg:col-span-1">
                      <label className="text-[11px] text-[#565269] dark:text-[#b7b3c9]">Qty</label>
                      <input
                        type="number"
                        min={1}
                        className="w-full mt-0.5 px-2 py-1.5 text-xs rounded border border-[#c4c6d0] dark:border-[#35304d] bg-white dark:bg-[#191726] font-mono"
                        value={item.quantity}
                        onChange={(e) => updateLine(idx, { quantity: Number(e.target.value) })}
                      />
                    </div>
                    <div className="lg:col-span-2">
                      <label className="text-[11px] text-[#565269] dark:text-[#b7b3c9]">Cost / MRP</label>
                      <div className="flex gap-1 mt-0.5">
                        <input
                          type="number"
                          min={0}
                          step="0.01"
                          className="w-1/2 px-2 py-1.5 text-xs rounded border border-[#c4c6d0] dark:border-[#35304d] bg-white dark:bg-[#191726] font-mono"
                          value={item.purchaseRate}
                          onChange={(e) => updateLine(idx, { purchaseRate: Number(e.target.value) })}
                        />
                        <input
                          type="number"
                          min={0}
                          step="0.01"
                          className="w-1/2 px-2 py-1.5 text-xs rounded border border-[#c4c6d0] dark:border-[#35304d] bg-white dark:bg-[#191726] font-mono"
                          value={item.mrp}
                          onChange={(e) => updateLine(idx, { mrp: Number(e.target.value) })}
                        />
                      </div>
                    </div>
                    <div className="lg:col-span-2 flex items-center justify-between gap-2 pb-1">
                      <span className="font-mono text-xs font-semibold tabular-nums">
                        {formatINR(item.lineTotal, currency)}
                      </span>
                      <button
                        type="button"
                        onClick={() => setLineItems((prev) => prev.filter((_, i) => i !== idx))}
                        className="p-1 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 rounded cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-[#dcdbe6] dark:border-[#2d2942]">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={poForm.receiveNow}
                onChange={(e) => setPoForm({ ...poForm, receiveNow: e.target.checked })}
                className="rounded accent-[#5425a8]"
              />
              Confirm goods received immediately (adds to batch stock)
            </label>
            <div className="font-mono text-sm font-bold tabular-nums">
              Total: {formatINR(totals.grand, currency)}
            </div>
          </div>

          <div className="flex justify-end gap-2.5">
            <button type="button" onClick={() => setPoModalOpen(false)} className={btnSecondary}>
              Cancel
            </button>
            <button type="submit" disabled={saving} className={btnPrimary}>
              {saving ? 'Saving...' : poForm.receiveNow ? 'Receive & Save PO' : 'Save Draft PO'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Supplier Modal */}
      <Modal
        open={supModalOpen}
        title={supForm.id ? 'Edit Supplier' : 'Add Supplier'}
        onClose={() => setSupModalOpen(false)}
        size="md"
      >
        <form onSubmit={handleSaveSupplier} className="space-y-4">
          <div>
            <label className={labelClass}>Supplier Name *</label>
            <input
              required
              className={inputClass}
              value={supForm.name}
              onChange={(e) => setSupForm({ ...supForm, name: e.target.value })}
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Contact Person</label>
              <input
                className={inputClass}
                value={supForm.contactPerson}
                onChange={(e) => setSupForm({ ...supForm, contactPerson: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>Phone *</label>
              <input
                required
                className={inputClass}
                value={supForm.phone}
                onChange={(e) => setSupForm({ ...supForm, phone: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>GSTIN</label>
              <input
                className={inputClass}
                value={supForm.gstNumber}
                onChange={(e) => setSupForm({ ...supForm, gstNumber: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>Payment Terms</label>
              <input
                className={inputClass}
                value={supForm.paymentTerms}
                onChange={(e) => setSupForm({ ...supForm, paymentTerms: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className={labelClass}>Address</label>
            <input
              className={inputClass}
              value={supForm.address}
              onChange={(e) => setSupForm({ ...supForm, address: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button type="button" onClick={() => setSupModalOpen(false)} className={btnSecondary}>
              Cancel
            </button>
            <button type="submit" disabled={saving} className={btnPrimary}>
              {saving ? 'Saving...' : 'Save Supplier'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
