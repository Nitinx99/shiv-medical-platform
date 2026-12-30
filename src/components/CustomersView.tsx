import React, { useMemo, useState } from 'react';
import { Search, UserPlus, Users, Edit3, Eye } from 'lucide-react';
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
import { InvoiceModal } from './InvoiceModal';
import { formatINR, friendlyErrorMessage } from '../lib/firebase';
import { saveCustomer } from '../lib/pharmacyDb';
import type { Customer, Sale, StoreSettings, UserProfile } from '../types';

export function CustomersView({
  user,
  settings,
  customers,
  sales,
  onReload,
  onNotify,
}: {
  user: UserProfile;
  settings: StoreSettings;
  customers: Customer[];
  sales: Sale[];
  onReload: () => Promise<void>;
  onNotify: (type: 'success' | 'error', msg: string) => void;
}) {
  const currency = settings.currency || '₹';
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [viewing, setViewing] = useState<Customer | null>(null);
  const [invoiceSale, setInvoiceSale] = useState<Sale | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    city: 'Ahmedabad',
    pincode: '',
    allergies: '',
    notes: '',
    dataConsent: true,
    aiChatConsent: false,
    whatsappOptIn: false,
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter((c) => {
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.phone.includes(q) ||
        c.customerCode.toLowerCase().includes(q) ||
        (c.email || '').toLowerCase().includes(q)
      );
    });
  }, [customers, search]);

  const openNew = () => {
    setEditing(null);
    setForm({
      name: '',
      phone: '',
      email: '',
      address: '',
      city: 'Ahmedabad',
      pincode: '',
      allergies: '',
      notes: '',
      dataConsent: true,
      aiChatConsent: false,
      whatsappOptIn: false,
    });
    setModalOpen(true);
  };

  const openEdit = (c: Customer) => {
    setEditing(c);
    setForm({
      name: c.name,
      phone: c.phone,
      email: c.email || '',
      address: c.address || '',
      city: c.city || '',
      pincode: c.pincode || '',
      allergies: c.allergies || '',
      notes: c.notes || '',
      dataConsent: c.dataConsent,
      aiChatConsent: Boolean(c.aiChatConsent),
      whatsappOptIn: Boolean(c.whatsappOptIn),
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = form.phone.replace(/\s+/g, '');
    const duplicate = customers.find(
      (c) => c.phone.replace(/\s+/g, '') === cleanPhone && c.id !== editing?.id
    );
    if (duplicate) {
      onNotify('error', `A customer with phone ${form.phone} already exists (${duplicate.name}).`);
      return;
    }

    setSaving(true);
    try {
      await saveCustomer(user, {
        ...(editing ? { id: editing.id, customerCode: editing.customerCode } : {}),
        ...form,
      });
      await onReload();
      setModalOpen(false);
      onNotify('success', editing ? 'Customer profile updated.' : 'Permanent customer profile created.');
    } catch (err) {
      onNotify('error', friendlyErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const customerHistory = viewing
    ? sales.filter(
        (s) => s.customerId === viewing.id || (viewing.phone && s.customerPhone === viewing.phone)
      )
    : [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customer Records"
        subtitle="Permanent customer directory with duplicate phone protection, allergy notes, and privacy consent"
        actions={
          <button type="button" onClick={openNew} className={btnPrimary}>
            <UserPlus className="w-4 h-4" /> Register Customer
          </button>
        }
      />

      <div className="relative max-w-sm">
        <Search className="w-4 h-4 text-[#76728a] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, phone, customer code..."
          className={`${inputClass} pl-10`}
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Users className="w-5 h-5" />}
          title="No customer records found"
          description="Register permanent customer profiles to link bills, prescriptions, allergies, and home deliveries."
          action={
            <button type="button" onClick={openNew} className={btnPrimary}>
              <UserPlus className="w-4 h-4" /> Register Customer
            </button>
          }
        />
      ) : (
        <div className="bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#dcdbe6] dark:border-[#2d2942] bg-[#f5f3fa]/70 dark:bg-[#221f33]/50 text-xs text-[#565269] dark:text-[#b7b3c9]">
                  <th className="py-3 px-4 font-medium">Customer</th>
                  <th className="py-3 px-4 font-medium">Phone & City</th>
                  <th className="py-3 px-4 font-medium">Allergies / Consent</th>
                  <th className="py-3 px-4 font-medium text-right">Orders</th>
                  <th className="py-3 px-4 font-medium text-right">Total Spent</th>
                  <th className="py-3 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#efecf6] dark:divide-[#2d2942]">
                {filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-[#f5f3fa]/60 dark:hover:bg-[#221f33]/40">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-[#171422] dark:text-[#f2f0f8]">{c.name}</div>
                      <div className="text-xs font-mono text-[#76728a]">{c.customerCode}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-mono text-xs">{c.phone}</div>
                      <div className="text-xs text-[#76728a]">{c.city || '—'}</div>
                    </td>
                    <td className="py-3 px-4 text-xs">
                      <div className={c.allergies && c.allergies !== 'None reported' ? 'text-amber-700 dark:text-amber-400 font-medium' : 'text-[#565269] dark:text-[#b7b3c9]'}>
                        {c.allergies || 'No allergies recorded'}
                      </div>
                      <StatusText
                        label={c.dataConsent ? 'Data consent active' : 'Consent pending'}
                        tone={c.dataConsent ? 'success' : 'warning'}
                      />
                    </td>
                    <td className="py-3 px-4 font-mono text-right tabular-nums">{c.totalOrders}</td>
                    <td className="py-3 px-4 font-mono text-right font-semibold tabular-nums">
                      {formatINR(c.totalSpent, currency)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setViewing(c)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium bg-[#efecf6] dark:bg-[#221f33] hover:bg-[#e1dcef] cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" /> History
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(c)}
                          aria-label={`Edit ${c.name}`}
                          className="p-1.5 rounded-md text-[#565269] hover:bg-[#efecf6] dark:hover:bg-[#221f33] cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add/Edit Customer Modal */}
      <Modal
        open={modalOpen}
        title={editing ? `Edit ${editing.name}` : 'Register Permanent Customer'}
        subtitle="Duplicate phone numbers are automatically blocked"
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Full Name *</label>
              <input
                required
                className={inputClass}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>Mobile Number *</label>
              <input
                required
                className={inputClass}
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>Email</label>
              <input
                type="email"
                className={inputClass}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>City & Pincode</label>
              <div className="flex gap-2">
                <input
                  className={inputClass}
                  placeholder="City"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                />
                <input
                  className="w-28 px-3 py-2.5 text-sm rounded-lg border border-[#c4c6d0] dark:border-[#35304d] bg-white dark:bg-[#141220]"
                  placeholder="PIN"
                  value={form.pincode}
                  onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                />
              </div>
            </div>
          </div>
          <div>
            <label className={labelClass}>Delivery Address</label>
            <input
              className={inputClass}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Known Allergies</label>
              <input
                className={inputClass}
                placeholder="e.g., Penicillin, Sulfa drugs"
                value={form.allergies}
                onChange={(e) => setForm({ ...form, allergies: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>Care Notes</label>
              <input
                className={inputClass}
                placeholder="Refill schedule, preferences..."
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </div>
          </div>

          <div className="pt-2 space-y-2 text-sm">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.dataConsent}
                onChange={(e) => setForm({ ...form, dataConsent: e.target.checked })}
                className="rounded accent-[#5425a8]"
              />
              Customer consents to permanent profile & purchase history storage
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.whatsappOptIn}
                onChange={(e) => setForm({ ...form, whatsappOptIn: e.target.checked })}
                className="rounded accent-[#5425a8]"
              />
              Opted in for invoice & delivery status notifications
            </label>
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-[#dcdbe6] dark:border-[#2d2942]">
            <button type="button" onClick={() => setModalOpen(false)} className={btnSecondary}>
              Cancel
            </button>
            <button type="submit" disabled={saving} className={btnPrimary}>
              {saving ? 'Saving...' : 'Save Customer'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Customer History Drawer/Modal */}
      <Modal
        open={Boolean(viewing)}
        title={viewing ? `${viewing.name} · ${viewing.customerCode}` : ''}
        subtitle={viewing ? `${viewing.phone} · ${viewing.address || 'No address saved'}` : ''}
        onClose={() => setViewing(null)}
      >
        {viewing && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-lg bg-[#f5f3fa] dark:bg-[#221f33]">
                <div className="text-xs text-[#76728a]">Orders</div>
                <div className="font-mono font-bold text-lg tabular-nums mt-0.5">
                  {viewing.totalOrders}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-[#f5f3fa] dark:bg-[#221f33]">
                <div className="text-xs text-[#76728a]">Total Spent</div>
                <div className="font-mono font-bold text-lg tabular-nums mt-0.5">
                  {formatINR(viewing.totalSpent, currency)}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-[#f5f3fa] dark:bg-[#221f33]">
                <div className="text-xs text-[#76728a]">Allergies</div>
                <div className="text-xs font-semibold mt-1.5 truncate">
                  {viewing.allergies || 'None'}
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold mb-2">Linked Invoices</h3>
              {customerHistory.length === 0 ? (
                <p className="text-xs text-[#76728a] py-4">No linked invoices found yet.</p>
              ) : (
                <div className="divide-y divide-[#efecf6] dark:divide-[#2d2942] border border-[#dcdbe6] dark:border-[#2d2942] rounded-lg">
                  {customerHistory.map((s) => (
                    <div
                      key={s.id}
                      className="p-3 flex items-center justify-between gap-3 text-sm"
                    >
                      <div>
                        <div className="font-mono text-xs font-semibold">{s.invoiceNo}</div>
                        <div className="text-xs text-[#76728a] font-mono">
                          {s.saleDate} · {s.status}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-semibold tabular-nums">
                          {formatINR(s.grandTotal, currency)}
                        </span>
                        <button
                          type="button"
                          onClick={() => setInvoiceSale(s)}
                          className="text-xs font-medium text-[#5425a8] dark:text-[#b799ec] hover:underline cursor-pointer"
                        >
                          View
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      <InvoiceModal
        sale={invoiceSale}
        settings={settings}
        onClose={() => setInvoiceSale(null)}
      />
    </div>
  );
}
